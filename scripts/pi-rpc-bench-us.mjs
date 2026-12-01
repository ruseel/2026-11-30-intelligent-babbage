/**
 * Run all US eval suite tasks (packages/samsung-bench/tasks/*.json) through `pi --mode rpc`
 * using pi's logged-in OpenAI OAuth subscription (OPENAI_API_KEY unset) + builtin:codemode + pi-samsung-ext.ts.
 *
 * For each task, creates:
 *   runs/pi-us-eval/sessions/<taskId>/*.jsonl   (pi session file)
 *   runs/pi-us-eval/html/<taskId>.html          (pi RPC export_html)
 *   runs/pi-us-eval/transcripts/<taskId>.json   (samsung-bench compatible transcript)
 * And writes an index summary + deterministic grading results.
 */
import { spawn } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { gradeTranscript } from "../packages/samsung-bench/src/grader.ts";

const args = process.argv.slice(2);
const flag = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const PROVIDER = flag("--provider", "openai");
const MODEL = flag("--model", PROVIDER === "fireworks" ? "accounts/fireworks/models/deepseek-v4p1-flash-1017" : "gpt-6.1-sol");
const defaultTag = MODEL.includes("deepseek-v4p1") ? "deepseek-v4.1" : MODEL.replace(/^gpt-/, "").split("/").pop();
const CONCURRENCY = Math.max(1, Number(flag("--concurrency", "2")));
const OUT_DIR = resolve(process.cwd(), flag("--out", `runs/pi-us-eval/${defaultTag}`));
const TIMEOUT_MS = Number(flag("--timeout-ms", "180000"));

const TASKS_DIR = resolve(process.cwd(), "packages/samsung-bench/tasks");
const EXT_PATH = resolve(process.cwd(), "scripts/pi-samsung-ext.ts");

mkdirSync(join(OUT_DIR, "sessions"), { recursive: true });
mkdirSync(join(OUT_DIR, "html"), { recursive: true });
mkdirSync(join(OUT_DIR, "transcripts"), { recursive: true });

const tasks = readdirSync(TASKS_DIR)
  .filter((f) => f.endsWith(".json"))
  .sort()
  .map((f) => JSON.parse(readFileSync(join(TASKS_DIR, f), "utf8")));

function runOneTask(task) {
  return new Promise((resolveTask) => {
    const t0 = Date.now();
    const sessionDir = join(OUT_DIR, "sessions", task.id);
    const htmlPath = join(OUT_DIR, "html", `${task.id}.html`);
    mkdirSync(sessionDir, { recursive: true });

    const env = { ...process.env };
    if (PROVIDER === "openai") delete env.OPENAI_API_KEY; // use pi's logged-in OpenAI OAuth subscription

    const piArgs = [
      "--mode", "rpc",
      "--session-dir", sessionDir,
      "--no-builtin-tools",
      "--no-extensions",
      "--no-skills",
      "--no-context-files",
      "--no-mcp",
      "-e", "builtin:codemode",
      "-e", EXT_PATH,
      "--tools", "codemode,samsung_*",
      "--provider", PROVIDER,
      "--model", MODEL,
    ];

    const child = spawn("pi", piArgs, { env, stdio: ["pipe", "pipe", "pipe"] });
    const stderrChunks = [];
    child.stderr.on("data", (d) => stderrChunks.push(d.toString()));

    let answerText = "";
    let errorMsg = "";
    let exportedPath = "";
    let finished = false;
    const toolCalls = [];

    const timer = setTimeout(() => {
      errorMsg = `timeout after ${TIMEOUT_MS}ms`;
      child.kill("SIGKILL");
    }, TIMEOUT_MS);

    const rl = createInterface({ input: child.stdout });
    rl.on("line", (line) => {
      if (!line.trim()) return;
      let ev;
      try { ev = JSON.parse(line); } catch { return; }

      if (ev.type === "response" && ev.command === "prompt" && !ev.success) {
        errorMsg = ev.error ?? "prompt failed";
        finished = true;
        child.kill();
        return;
      }
      if (ev.type === "response" && ev.command === "export_html") {
        if (ev.success) exportedPath = ev.data?.path ?? htmlPath;
        else errorMsg = errorMsg || (ev.error ?? "export_html failed");
        finished = true;
        child.stdin.end();
        child.kill();
        return;
      }
      if (ev.type === "tool_execution_start") {
        toolCalls.push(ev.toolName);
      }
      if (ev.type === "message_update" && ev.assistantMessageEvent?.type === "text_delta") {
        answerText += ev.assistantMessageEvent.delta ?? "";
      }
      if (ev.type === "agent_end") {
        if (Array.isArray(ev.messages)) {
          const last = [...ev.messages].reverse().find((m) => m.role === "assistant");
          if (last?.stopReason === "error" && last?.errorMessage) {
            errorMsg = last.errorMessage;
          }
          if (!answerText && last && Array.isArray(last.content)) {
            answerText = last.content.filter((c) => c.type === "text").map((c) => c.text).join("");
          }
        }
        child.stdin.write(JSON.stringify({ id: "req-export", type: "export_html", outputPath: htmlPath }) + "\n");
      }
    });

    child.on("close", (code) => {
      clearTimeout(timer);
      const latencyMs = Date.now() - t0;
      const status = errorMsg ? (errorMsg.startsWith("timeout") ? "timeout" : "error") : answerText.trim() ? "ok" : "error";
      const sessionFiles = readdirSync(sessionDir).filter((f) => f.endsWith(".jsonl"));
      const sessionPath = sessionFiles[0] ? join(sessionDir, sessionFiles[0]) : undefined;
      const transcript = {
        taskId: task.id,
        adapter: `pi-rpc:${PROVIDER}/${MODEL}`,
        startedAt: new Date(t0).toISOString(),
        latencyMs,
        status,
        ...(errorMsg ? { error: errorMsg } : status !== "ok" ? { error: `empty answer (exit=${code})` } : {}),
        request: {
          taskId: task.id,
          question: task.question,
          persona: {
            summary: task.persona.persona,
            age: task.persona.age,
            occupation: task.persona.occupation,
            location: `${task.persona.city}, ${task.persona.state}`,
          },
          site: task.site ?? "us",
        },
        response: { answer: answerText.trim() },
        meta: { toolCalls, sessionPath, htmlPath: exportedPath || undefined, stderr: stderrChunks.join("").trim() || undefined },
      };
      writeFileSync(join(OUT_DIR, "transcripts", `${task.id}.json`), JSON.stringify(transcript, null, 2));
      console.log(`[${status.toUpperCase()}] ${task.id} (${(latencyMs / 1000).toFixed(1)}s, tools=${toolCalls.length}, html=${exportedPath ? "ok" : "no"})${errorMsg ? " — " + errorMsg : ""}`);
      resolveTask({ task, transcript });
    });

    child.stdin.write(JSON.stringify({ id: "req-1", type: "prompt", message: task.question }) + "\n");
  });
}

// Run with bounded concurrency
console.log(`Running ${tasks.length} US eval tasks via pi --mode rpc (${PROVIDER}/${MODEL}, concurrency=${CONCURRENCY})...`);
const results = new Array(tasks.length);
let next = 0;
async function worker() {
  while (next < tasks.length) {
    const idx = next++;
    results[idx] = await runOneTask(tasks[idx]);
  }
}
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, tasks.length) }, () => worker()));

// Grade all transcripts deterministically (no LLM judge)
const now = new Date();
const graded = [];
for (const { task, transcript } of results) {
  const g = await gradeTranscript(task, transcript, {
    judge: null,
    maxAgeDays: 3,
    strictStale: false,
    now,
    detWeight: 1,
    passThreshold: 0.7,
    maxAnswerChars: 6000,
  });
  graded.push({ task, transcript, grade: g });
}

const passed = graded.filter((x) => x.grade.pass).length;
const meanScore = graded.reduce((a, x) => a + x.grade.score, 0) / graded.length;
writeFileSync(
  join(OUT_DIR, "summary.json"),
  JSON.stringify(
    {
      model: `${PROVIDER}/${MODEL}`,
      generatedAt: now.toISOString(),
      total: graded.length,
      passed,
      meanScore,
      tasks: graded.map(({ task, transcript, grade }) => ({
        taskId: task.id,
        category: task.category,
        status: transcript.status,
        pass: grade.pass,
        score: grade.score,
        latencyMs: transcript.latencyMs,
        tools: transcript.meta.toolCalls,
        sessionPath: transcript.meta.sessionPath,
        htmlPath: transcript.meta.htmlPath,
        failReasons: grade.failReasons,
      })),
    },
    null,
    2,
  ),
);

// Build a simple index.html linking all 15 exported HTML sessions
const rows = graded
  .map(({ task, transcript, grade }) => {
    const badge = grade.pass ? "PASS" : "FAIL";
    const color = grade.pass ? "#16a34a" : "#dc2626";
    const htmlRel = `html/${task.id}.html`;
    return `<tr>
      <td><a href="${htmlRel}">${task.id}</a></td>
      <td>${task.category}</td>
      <td style="color:${color};font-weight:bold">${badge}</td>
      <td>${(grade.score * 100).toFixed(0)}%</td>
      <td>${(transcript.latencyMs / 1000).toFixed(1)}s</td>
      <td>${transcript.meta.toolCalls.join(", ")}</td>
      <td>${grade.failReasons.join("; ")}</td>
    </tr>`;
  })
  .join("\n");

writeFileSync(
  join(OUT_DIR, "index.html"),
  `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>pi RPC US Eval Sessions</title>
<style>body{font-family:system-ui,sans-serif;margin:24px;max-width:1200px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ddd;padding:8px;text-align:left;font-size:14px}th{background:#f5f5f5}</style>
</head><body>
<h1>pi RPC US Eval Sessions (${PROVIDER}/${MODEL})</h1>
<p>Passed: <strong>${passed}/${graded.length}</strong> | Mean deterministic score: <strong>${(meanScore * 100).toFixed(1)}%</strong> | Generated: ${now.toISOString()}</p>
<table><thead><tr><th>Task (HTML)</th><th>Category</th><th>Pass</th><th>Score</th><th>Time</th><th>Tools</th><th>Fail Reasons</th></tr></thead>
<tbody>${rows}</tbody></table>
</body></html>`,
);

console.log(`\nDone! Passed: ${passed}/${graded.length}, Mean score: ${(meanScore * 100).toFixed(1)}%`);
console.log(`Index: ${join(OUT_DIR, "index.html")}`);
