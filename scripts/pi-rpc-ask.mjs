/**
 * Spawn `pi --mode rpc` with built-in codemode + pi-durable-samsung extension,
 * using pi's logged-in OpenAI OAuth subscription (unsets OPENAI_API_KEY so OAuth is used),
 * send a prompt over JSONL RPC, and print tool activity + the final assistant answer.
 *
 * Usage:
 *   node scripts/pi-rpc-ask.mjs "갤럭시 S26 스펙 알려줘" [--model gpt-5.3-codex]
 */
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { resolve } from "node:path";

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const provider = flag("--provider") ?? "openai";
const model = flag("--model") ?? (provider === "fireworks" ? "accounts/fireworks/models/deepseek-v4p1-flash-1017" : "gpt-6.1-sol");
const exportHtml = flag("--export-html");
const flagValues = new Set(["--provider", "--model", "--export-html"].map((k) => { const i = args.indexOf(k); return i >= 0 ? i + 1 : -1; }));
const question = args.find((a, i) => !a.startsWith("--") && !flagValues.has(i)) ?? "갤럭시 S26 스펙 알려줘";

const extPath = resolve(process.cwd(), "scripts/pi-samsung-ext.ts");
const env = { ...process.env };
if (provider === "openai") delete env.OPENAI_API_KEY; // force pi to use its logged-in OpenAI OAuth subscription

const piArgs = [
  "--mode", "rpc",
  ...(exportHtml ? ["--session-dir", resolve(process.cwd(), "runs/pi-sessions")] : ["--no-session"]),
  "--no-builtin-tools",
  "--no-extensions",
  "--no-skills",
  "--no-context-files",
  "--no-mcp",
  "-e", "builtin:codemode",
  "-e", extPath,
  "--tools", "codemode,samsung_*",
  "--provider", provider,
  "--model", model,
];

const child = spawn("pi", piArgs, { env, stdio: ["pipe", "pipe", "pipe"] });
const stderrChunks = [];
child.stderr.on("data", (d) => stderrChunks.push(d.toString()));

const rl = createInterface({ input: child.stdout });
let answerText = "";
let toolCalls = [];
let finished = false;

rl.on("line", (line) => {
  if (!line.trim()) return;
  let ev;
  try { ev = JSON.parse(line); } catch { return; }

  if (ev.type === "response" && ev.command === "prompt" && !ev.success) {
    console.error("[rpc error]", ev.error ?? JSON.stringify(ev));
    finished = true;
    child.kill();
    return;
  }
  if (ev.type === "tool_execution_start") {
    toolCalls.push(ev.toolName);
    console.error(`[tool start] ${ev.toolName}`);
  }
  if (ev.type === "tool_execution_end") {
    console.error(`[tool end]   ${ev.toolName} (error=${Boolean(ev.isError)})`);
  }
  if (ev.type === "message_update" && ev.assistantMessageEvent?.type === "text_delta") {
    answerText += ev.assistantMessageEvent.delta ?? "";
  }
  if (ev.type === "response" && ev.command === "export_html") {
    if (ev.success) console.error(`[exported html] ${ev.data?.path ?? exportHtml}`);
    else console.error("[export_html error]", ev.error ?? JSON.stringify(ev));
    finished = true;
    child.stdin.end();
    child.kill();
    return;
  }
  if (ev.type === "agent_end") {
    if (Array.isArray(ev.messages)) {
      const last = [...ev.messages].reverse().find((m) => m.role === "assistant");
      if (last?.stopReason === "error" && last?.errorMessage) {
        console.error("[model error]", last.errorMessage);
      }
      if (!answerText && last && Array.isArray(last.content)) {
        answerText = last.content.filter((c) => c.type === "text").map((c) => c.text).join("");
      }
    }
    if (exportHtml) {
      child.stdin.write(JSON.stringify({ id: "req-export", type: "export_html", outputPath: resolve(process.cwd(), exportHtml) }) + "\n");
      return;
    }
    finished = true;
    child.stdin.end();
    child.kill();
  }
});

child.on("close", (code) => {
  if (stderrChunks.length) console.error("[pi stderr]", stderrChunks.join("").trim());
  console.log("=== TOOLS CALLED ===");
  console.log(toolCalls.join(", ") || "(none)");
  console.log("\n=== ANSWER ===");
  console.log(answerText.trim() || `(empty, exit=${code})`);
  if (!finished && code) process.exitCode = code;
});

child.stdin.write(JSON.stringify({ id: "req-1", type: "prompt", message: question }) + "\n");
