/**
 * samsung-bench CLI.
 *   node --experimental-strip-types src/cli.ts <run|grade|report|all> [options]
 * Options:
 *   --adapter <spec>      mock:oracle (default) | mock:naive | cli:<cmd> | module:<file>#<fn> | pi-retrieval | pi-durable
 *   --run-id <id>         default: <adapter>-<timestamp>
 *   --suite us|kr|all     task suite: us = tasks/ (default), kr = tasks-kr/, all = both
 *   --tasks q01,q05       task id prefixes (default all in the suite)
 *   --timeout-ms <n>      per task (default 180000)
 *   --concurrency <n>     default 2
 *   --no-judge            skip the LLM judge even if a key is set
 *   --max-age-days <n>    volatile facts older than this are skipped (default 3, env GT_MAX_AGE_DAYS)
 *   --strict-stale        grade volatile facts even when stale
 *   --now <iso>           grading clock (tests / replays)
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createAdapter } from "./adapters/index.ts";
import { gradeTranscript } from "./grader.ts";
import { judgeConfigFromEnv } from "./judge.ts";
import { summarize, writeReports } from "./report.ts";
import { runTasks } from "./runner.ts";
import { loadSuite } from "./tasks.ts";
import type { Transcript } from "./types.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TASKS = join(ROOT, "tasks"), RUNS = join(ROOT, "runs"), RESULTS = join(ROOT, "results");

const argv = process.argv.slice(2);
const cmd = argv[0] ?? "all";
const flag = (k: string) => argv.includes(k);
const opt = (k: string, d?: string) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };

const adapterSpec = opt("--adapter", process.env.BENCH_ADAPTER ?? "mock:oracle")!;
const runId = opt("--run-id") ?? `${adapterSpec.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 40)}-${new Date().toISOString().replace(/[:.]/g, "").slice(0, 15)}`;
const suite = opt("--suite", process.env.BENCH_SUITE ?? "us")!;
const tasks = loadSuite(ROOT, suite, opt("--tasks")?.split(","));

async function doRun() {
  console.log(`run ${runId}: ${tasks.length} tasks (suite ${suite}) via ${adapterSpec}`);
  const adapter = await createAdapter(adapterSpec, TASKS);
  try {
    await runTasks(tasks, adapter, { runId, runsDir: RUNS, timeoutMs: Number(opt("--timeout-ms", "180000")), concurrency: Number(opt("--concurrency", "2")) });
  } finally { await adapter.close?.(); }
  writeFileSync(join(RUNS, runId, "meta.json"), JSON.stringify({ runId, adapter: adapter.name, suite, createdAt: new Date().toISOString(), tasks: tasks.map((t) => t.id) }, null, 2));
}

async function doGrade(id: string) {
  const dir = join(RUNS, id, "transcripts");
  if (!existsSync(dir)) throw new Error(`no transcripts in ${dir}`);
  const jc = judgeConfigFromEnv();
  const useJudge = !flag("--no-judge") && !!jc.apiKey;
  const meta = existsSync(join(RUNS, id, "meta.json")) ? JSON.parse(readFileSync(join(RUNS, id, "meta.json"), "utf8")) : { adapter: "?" };
  const all = loadSuite(ROOT, "all");
  const results = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
    const t = JSON.parse(readFileSync(join(dir, f), "utf8")) as Transcript;
    const task = all.find((x) => x.id === t.taskId);
    if (!task) { console.warn(`  skip ${t.taskId}: task file missing`); continue; }
    const r = await gradeTranscript(task, t, {
      judge: useJudge ? jc : null,
      maxAgeDays: Number(opt("--max-age-days", process.env.GT_MAX_AGE_DAYS ?? "3")),
      strictStale: flag("--strict-stale"),
      now: new Date(opt("--now") ?? Date.now()),
      detWeight: Number(process.env.BENCH_DET_WEIGHT ?? 0.6),
      passThreshold: Number(process.env.BENCH_PASS_THRESHOLD ?? 0.7),
      maxAnswerChars: Number(process.env.BENCH_MAX_ANSWER_CHARS ?? 6000),
    });
    console.log(`  ${r.pass ? "PASS" : "FAIL"} ${r.taskId} score=${r.score.toFixed(2)} det=${r.deterministic.score?.toFixed(2) ?? "n/a"} (${r.deterministic.passed}/${r.deterministic.graded}) judge=${r.judge.status === "ok" ? r.judge.score!.toFixed(2) : r.judge.status}`);
    results.push(r);
  }
  const s = { ...summarize(id, meta.adapter, useJudge ? `${jc.model}` : "off", results), suite: meta.suite ?? "us" };
  mkdirSync(join(RUNS, id), { recursive: true });
  writeFileSync(join(RUNS, id, "grades.json"), JSON.stringify(s, null, 2));
  console.log(`graded ${id}: pass ${s.passed}/${s.tasks}, mean score ${(s.meanScore * 100).toFixed(1)}%`);
}

async function main() {
  if (cmd === "run") await doRun();
  else if (cmd === "grade") await doGrade(opt("--run-id") ?? latestRun());
  else if (cmd === "report") { writeReports(RUNS, RESULTS, loadSuite(ROOT, "all")); console.log(`wrote ${join(RESULTS, "report.md")}`); }
  else if (cmd === "all") { await doRun(); await doGrade(runId); writeReports(RUNS, RESULTS, loadSuite(ROOT, "all")); console.log(`wrote ${join(RESULTS, "report.md")}`); }
  else { console.error(`unknown command ${cmd}`); process.exit(2); }
}

function latestRun(): string {
  const ids = existsSync(RUNS) ? readdirSync(RUNS).filter((d) => existsSync(join(RUNS, d, "meta.json"))) : [];
  const sorted = ids.map((d) => ({ d, t: JSON.parse(readFileSync(join(RUNS, d, "meta.json"), "utf8")).createdAt })).sort((a, b) => a.t.localeCompare(b.t));
  if (!sorted.length) throw new Error("no runs yet");
  return sorted[sorted.length - 1]!.d;
}

main().catch((e) => { console.error(e); process.exit(1); });
