import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { gradeRun, inferSuite } from "../src/gradeRun.ts";
import { loadSuite } from "../src/tasks.ts";
import type { Transcript } from "../src/types.ts";

const all = loadSuite(new URL("..", import.meta.url).pathname, "all");
const us = all.filter((t) => t.id.startsWith("q")).slice(0, 2), kr = all.filter((t) => t.id.startsWith("k")).slice(0, 2);
const opts = { judge: null, maxAgeDays: 3650, strictStale: false, now: new Date("2026-11-25T01:00:00Z"), detWeight: 0.6, passThreshold: 0.7, maxAnswerChars: 6000 };
const quiet = () => {};

function runDir(id: string, files: Record<string, Partial<Transcript>>, meta?: object) {
  const runsDir = mkdtempSync(join(tmpdir(), "sbench-grade-"));
  mkdirSync(join(runsDir, id, "transcripts"), { recursive: true });
  for (const [f, t] of Object.entries(files)) {
    const taskId = f.replace(/(\.r\d+)?\.json$/, "");
    writeFileSync(join(runsDir, id, "transcripts", f), JSON.stringify({ runId: id, taskId, adapter: "t", request: {}, startedAt: "", finishedAt: "", latencyMs: 1, status: "ok", response: { answer: "no facts here" }, ...t }));
  }
  if (meta) writeFileSync(join(runsDir, id, "meta.json"), JSON.stringify(meta));
  return runsDir;
}

test("grade without meta.json keeps every transcript, kr tasks included, and infers the suite", async () => {
  const runsDir = runDir("nometa", { [`${us[0]!.id}.json`]: {}, [`${us[1]!.id}.json`]: {}, [`${kr[0]!.id}.json`]: {} });
  const g = await gradeRun(runsDir, "nometa", all, opts, quiet);
  assert.equal(g.results.length, 3);
  assert.equal(g.meta.suite, "all");
  assert.deepEqual(g.meta.tasks.sort(), [us[0]!.id, us[1]!.id, kr[0]!.id].sort());
  assert.equal(inferSuite([kr[0]!.id]), "kr");
});

test("grade without meta.json reads repeat files and keeps each repeat as its own result", async () => {
  const id = us[0]!.id;
  const runsDir = runDir("nometa-rep", { [`${id}.r1.json`]: { repeat: 1 }, [`${id}.r2.json`]: { repeat: 2 } });
  const g = await gradeRun(runsDir, "nometa-rep", all, opts, quiet);
  assert.deepEqual(g.results.map((r) => r.repeat), [1, 2]);
  assert.equal(g.meta.repeats, 2);
});

test("a task listed in meta.json whose transcript is missing is a failed result, not silently dropped", async () => {
  const runsDir = runDir("partial", { [`${us[0]!.id}.json`]: {} }, { runId: "partial", adapter: "t", suite: "us", tasks: [us[0]!.id, us[1]!.id], createdAt: "x" });
  const g = await gradeRun(runsDir, "partial", all, opts, quiet);
  assert.equal(g.results.length, 2);
  const missing = g.results.find((r) => r.taskId === us[1]!.id)!;
  assert.equal(missing.pass, false);
  assert.equal(missing.status, "error");
  assert.match(missing.failReasons.join(" "), /no transcript was written/);
});

test("transcripts that meta.json does not list (left by an earlier run with the same id) are ignored", async () => {
  const runsDir = runDir("stale", { [`${us[0]!.id}.json`]: {}, [`${us[1]!.id}.json`]: {}, [`${us[1]!.id}.r2.json`]: { repeat: 2 } }, { runId: "stale", adapter: "t", suite: "us", tasks: [us[0]!.id], repeats: 1, createdAt: "x" });
  const g = await gradeRun(runsDir, "stale", all, opts, quiet);
  assert.deepEqual(g.results.map((r) => r.taskId), [us[0]!.id]);
  assert.equal(g.ignored.length, 2);
});

test("an unknown task id is recorded as a failed result instead of being skipped", async () => {
  const runsDir = runDir("unknown", { "q99-gone.json": {} });
  const g = await gradeRun(runsDir, "unknown", all, opts, quiet);
  assert.equal(g.results.length, 1);
  assert.equal(g.results[0]!.pass, false);
  assert.match(g.results[0]!.failReasons[0]!, /task file missing/);
});

test("an error transcript (e.g. an empty answer recorded by the runner) scores 0 and fails", async () => {
  const runsDir = runDir("err", { [`${us[0]!.id}.json`]: { status: "error", error: "empty answer: the agent produced no final text" } });
  const g = await gradeRun(runsDir, "err", all, opts, quiet);
  assert.equal(g.results[0]!.score, 0);
  assert.equal(g.results[0]!.pass, false);
});
