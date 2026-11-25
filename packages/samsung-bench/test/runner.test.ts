import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { invalidAnswer, prepareRunDir, runTasks, transcriptFile } from "../src/runner.ts";
import { loadTasks } from "../src/tasks.ts";
import type { Adapter, AgentResponse } from "../src/types.ts";

const tasks = loadTasks(new URL("../tasks", import.meta.url).pathname, ["q01", "q02", "q03"]);
const dir = () => mkdtempSync(join(tmpdir(), "sbench-runner-"));
const quiet = { log: () => {}, timeoutMs: 5000 };
const adapterOf = (f: (taskId: string, repeat: number) => AgentResponse | Promise<AgentResponse>, extra: Partial<Adapter> = {}): Adapter => ({ name: "test", ask: async (req, o) => f(req.taskId, o.repeat ?? 1), ...extra });
const readT = (runsDir: string, id: string, file: string) => JSON.parse(readFileSync(join(runsDir, id, "transcripts", file), "utf8"));

test("an answer that is empty, cut off by max tokens, or from a run that ended unanswered is an error, never ok", async () => {
  const runsDir = dir();
  const answers: Record<string, AgentResponse> = {
    [tasks[0]!.id]: { answer: "   \n", finishReason: "stop" },
    [tasks[1]!.id]: { answer: "The S26 costs $849.99 and then", finishReason: "length" },
    [tasks[2]!.id]: { answer: "I will look that up", submissionStatus: "unanswered (turn_limit)" },
  };
  const out = await runTasks(tasks, adapterOf((id) => answers[id]!), { ...quiet, runId: "invalid", runsDir, concurrency: 1 });
  assert.deepEqual(out.map((t) => t.status), ["error", "error", "error"]);
  assert.match(out[0]!.error!, /empty answer/);
  assert.match(out[1]!.error!, /finish_reason=length/);
  assert.match(out[2]!.error!, /unanswered/);
  assert.equal(out[1]!.response?.answer, "The S26 costs $849.99 and then", "the partial text stays in the transcript as evidence");
});

test("a normal answer stays ok; finishReason stop and submission done are fine", () => {
  assert.equal(invalidAnswer({ answer: "ok", finishReason: "stop", submissionStatus: "done" }), undefined);
  assert.equal(invalidAnswer({ answer: "ok" }), undefined, "adapters that report nothing are not penalized");
  assert.match(invalidAnswer({ answer: "ok", finishReason: "toolUse" })!, /did not end in an answer/);
});

test("repeats: every task is asked N times, files and transcripts carry the repeat", async () => {
  const runsDir = dir();
  const asked: string[] = [];
  const out = await runTasks(tasks, adapterOf((id, r) => (asked.push(`${id}#${r}`), { answer: `${id} r${r}` })), { ...quiet, runId: "rep", runsDir, concurrency: 2, repeats: 3 });
  assert.equal(out.length, 9);
  assert.equal(asked.length, 9);
  assert.deepEqual(readdirSync(join(runsDir, "rep", "transcripts")).sort(), tasks.flatMap((t) => [1, 2, 3].map((r) => `${t.id}.r${r}.json`)).sort());
  const t = readT(runsDir, "rep", transcriptFile(tasks[1]!.id, 2, 3));
  assert.equal(t.repeat, 2);
  assert.equal(t.response.answer, `${tasks[1]!.id} r2`);
});

test("a single pass keeps the old file layout (<task>.json, no repeat field)", async () => {
  const runsDir = dir();
  await runTasks(tasks.slice(0, 1), adapterOf(() => ({ answer: "x" })), { ...quiet, runId: "one", runsDir, concurrency: 1 });
  assert.deepEqual(readdirSync(join(runsDir, "one", "transcripts")), [`${tasks[0]!.id}.json`]);
  assert.equal(readT(runsDir, "one", `${tasks[0]!.id}.json`).repeat, undefined);
});

test("an adapter with per-repeat state finishes one repeat round before the next starts", async () => {
  const runsDir = dir();
  const log: string[] = [];
  let inRound = 0, overlapped = false, round = 0;
  const adapter = adapterOf(async (id, r) => {
    if (r !== round) overlapped = true;
    inRound++;
    await Promise.resolve();
    log.push(`ask ${id} r${r}`);
    inRound--;
    return { answer: "x" };
  }, { newRepeat: (r) => { assert.equal(inRound, 0, "no task may run while a new round starts"); round = r; log.push(`round ${r}`); } });
  await runTasks(tasks, adapter, { ...quiet, runId: "rounds", runsDir, concurrency: 3, repeats: 2 });
  assert.equal(overlapped, false);
  assert.deepEqual(log.filter((l) => l.startsWith("round")), ["round 1", "round 2"]);
});

test("concurrency is a cap: with N workers exactly N tasks run at once", async () => {
  const runsDir = dir();
  let inFlight = 0, peak = 0;
  const gate: (() => void)[] = [];
  const adapter = adapterOf(async () => {
    peak = Math.max(peak, ++inFlight);
    await new Promise<void>((r) => gate.push(r));
    inFlight--;
    return { answer: "x" };
  });
  const run = runTasks(tasks, adapter, { ...quiet, runId: "cap", runsDir, concurrency: 2, repeats: 2 });
  while (gate.length < 2) await new Promise((r) => setImmediate(r));
  assert.equal(inFlight, 2);
  for (let released = 0; released < 6; ) { const g = gate.shift(); if (g) (g(), released++); else await new Promise((r) => setImmediate(r)); }
  await run;
  assert.equal(peak, 2);
});

test("reusing a run id is refused instead of mixing old transcripts in; --overwrite wipes them", async () => {
  const runsDir = dir();
  await runTasks(tasks, adapterOf((id) => ({ answer: `old ${id}` })), { ...quiet, runId: "dup", runsDir, concurrency: 1 });
  writeFileSync(join(runsDir, "dup", "meta.json"), "{}");
  assert.throws(() => prepareRunDir(runsDir, "dup"), /already has results/);
  await assert.rejects(runTasks(tasks.slice(0, 1), adapterOf(() => ({ answer: "new" })), { ...quiet, runId: "dup", runsDir, concurrency: 1 }), /already has results/);
  assert.equal(readT(runsDir, "dup", `${tasks[2]!.id}.json`).response.answer, `old ${tasks[2]!.id}`, "the refused run must not touch the old files");

  await runTasks(tasks.slice(0, 1), adapterOf(() => ({ answer: "new" })), { ...quiet, runId: "dup", runsDir, concurrency: 1, overwrite: true });
  assert.deepEqual(readdirSync(join(runsDir, "dup", "transcripts")), [`${tasks[0]!.id}.json`], "old transcripts of other tasks are gone");
  assert.equal(existsSync(join(runsDir, "dup", "meta.json")), false);
});

test("a run directory that only holds request dumps still counts as fresh", () => {
  const runsDir = dir();
  mkdirSync(join(runsDir, "dumpsonly", "dumps"), { recursive: true });
  assert.doesNotThrow(() => prepareRunDir(runsDir, "dumpsonly"));
});
