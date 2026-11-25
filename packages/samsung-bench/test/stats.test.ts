import assert from "node:assert/strict";
import { test } from "node:test";
import { summarize } from "../src/report.ts";
import { interval95, pairedBootstrap, repeatStats, sd, tCritical95, wilson95 } from "../src/stats.ts";
import type { TaskResult } from "../src/types.ts";

const near = (a: number, b: number, eps = 1e-3) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);
const res = (taskId: string, repeat: number | undefined, pass: boolean, score: number): TaskResult => ({
  taskId, ...(repeat ? { repeat } : {}), category: "specs", status: "ok", latencyMs: 1, deterministic: { score, passed: 0, graded: 0, facts: [] },
  citation: { required: false, found: [], ok: true }, judge: { status: "skipped" }, score, pass, failReasons: [],
});

test("sd, t critical value and the 95% interval match hand calculations", () => {
  near(sd([1, 2, 3])!, 1);
  assert.equal(sd([5]), null);
  near(tCritical95(2), 4.303);
  const i = interval95([7, 8, 9])!;
  near(i.mean, 8); near(i.sd, 1); near(i.low, 8 - (4.303 / Math.sqrt(3)), 1e-3); near(i.high, 8 + (4.303 / Math.sqrt(3)), 1e-3);
  assert.equal(interval95([7]), null, "one repeat has no spread");
  const b = interval95([0.8, 0.95, 1], { min: 0, max: 1 })!;
  assert.equal(b.high, 1, "a score interval never reaches past 100%");
  assert.ok(interval95([0.8, 0.95, 1])!.high > 1, "unbounded interval does overshoot (why the clamp exists)");
});

test("Wilson interval: 9/10 is wide, 0/0 is uninformative", () => {
  const w = wilson95(9, 10);
  near(w.rate, 0.9); near(w.low, 0.5958, 2e-3); near(w.high, 0.9821, 2e-3);
  assert.deepEqual(wilson95(0, 0), { rate: 0, low: 0, high: 1 });
});

test("9/10 and 7/10 from one run each cannot be told apart: their Wilson intervals overlap", () => {
  const a = wilson95(9, 10), b = wilson95(7, 10);
  assert.ok(a.low < b.high, "intervals overlap, so one run per task proves nothing");
});

test("repeatStats: per-repeat passes, pooled pass rate, flaky tasks", () => {
  const rs = [
    res("q01", 1, true, 1), res("q02", 1, true, 0.9), res("q03", 1, false, 0.4),
    res("q01", 2, true, 1), res("q02", 2, false, 0.5), res("q03", 2, false, 0.5),
    res("q01", 3, true, 1), res("q02", 3, true, 0.8), res("q03", 3, false, 0.3),
  ];
  const st = repeatStats(rs);
  assert.deepEqual(st.byRepeat.map((r) => r.passed), [2, 1, 2]);
  near(st.passedPerRepeat!.mean, 5 / 3); near(st.passedPerRepeat!.sd, Math.sqrt(1 / 3));
  assert.deepEqual(st.pooled, { ...st.pooled, passed: 5, runs: 9 });
  assert.deepEqual(st.stable, { alwaysPass: 1, alwaysFail: 1, flaky: 1 });
  assert.equal(st.perTask.find((t) => t.taskId === "q02")!.flaky, true);
  near(st.perTask.find((t) => t.taskId === "q02")!.passRate, 2 / 3);
});

test("summarize pools task-runs and leaves the scoring of each run untouched; a single pass has no repeat stats", () => {
  const single = summarize("r", "a", "off", [res("q01", undefined, true, 1), res("q02", undefined, false, 0.5)]);
  assert.equal(single.stats, undefined);
  assert.equal(single.repeats, undefined);
  assert.equal(single.passed, 1); assert.equal(single.tasks, 2); near(single.meanScore, 0.75);
  const rep = summarize("r", "a", "off", [res("q01", 1, true, 1), res("q01", 2, false, 0.5)]);
  assert.equal(rep.repeats, 2);
  assert.equal(rep.passed, 1); assert.equal(rep.tasks, 2);
  assert.ok(rep.stats);
});

test("paired bootstrap: a consistent gap is significant, pure noise is not, and the result is deterministic", () => {
  const ids = Array.from({ length: 10 }, (_, i) => `q${i}`);
  const a = ids.flatMap((id) => [1, 2, 3].map((r) => res(id, r, true, 0.9)));
  const b = ids.flatMap((id) => [1, 2, 3].map((r) => res(id, r, false, 0.5 + (id.charCodeAt(1) % 2) * 0.02)));
  const gap = pairedBootstrap(a, b, (r) => r.score)!;
  assert.equal(gap.significant, true);
  near(gap.diff, 0.9 - 0.51, 0.02);
  assert.deepEqual(pairedBootstrap(a, b, (r) => r.score), gap);

  const noisyA = ids.map((id, i) => res(id, 1, true, i % 2 ? 0.9 : 0.5));
  const noisyB = ids.map((id, i) => res(id, 1, true, i % 2 ? 0.5 : 0.9));
  const flat = pairedBootstrap(noisyA, noisyB, (r) => r.score)!;
  assert.equal(flat.significant, false);
  assert.equal(pairedBootstrap([res("q1", 1, true, 1)], [res("q1", 1, true, 1)], (r) => r.score), null, "needs at least 2 shared tasks");
});
