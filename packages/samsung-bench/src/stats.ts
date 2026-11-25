/**
 * Repeat statistics. One run per task cannot tell 9/10 from 7/10: a task that passes 60% of the time flips by chance. With
 * N repeats per task this module gives the spread (sd), a 95% t-interval over the repeat means, a Wilson interval for the
 * pooled pass rate, per-task pass rates (flaky = passed some repeats, failed others) and a paired bootstrap for A vs B.
 * Pure functions, no I/O. Scoring itself is untouched: every task-run is graded exactly as before.
 */
import type { TaskResult } from "./types.ts";

export const mean = (xs: number[]): number | null => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/** Sample standard deviation (n-1); null below two values. */
export function sd(xs: number[]): number | null {
  if (xs.length < 2) return null;
  const m = mean(xs)!;
  return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1));
}

/** Two-sided 95% Student-t critical values, df 1..30; 1.96 beyond. */
const T95 = [12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.16, 2.145, 2.131, 2.12, 2.11, 2.101, 2.093, 2.086, 2.08, 2.074, 2.069, 2.064, 2.06, 2.056, 2.052, 2.048, 2.045, 2.042];
export const tCritical95 = (df: number): number => (df < 1 ? NaN : (T95[df - 1] ?? 1.96));

export type Interval = { mean: number; sd: number; low: number; high: number; n: number };

/** Mean with a 95% t-interval over n >= 2 independent values (here: the per-repeat suite numbers). `bounds` clips the interval to the quantity's real range (a score cannot exceed 100%). */
export function interval95(xs: number[], bounds?: { min: number; max: number }): Interval | null {
  const s = sd(xs);
  if (s === null) return null;
  const m = mean(xs)!;
  const half = (tCritical95(xs.length - 1) * s) / Math.sqrt(xs.length);
  const clamp = (v: number) => (bounds ? Math.min(bounds.max, Math.max(bounds.min, v)) : v);
  return { mean: m, sd: s, low: clamp(m - half), high: clamp(m + half), n: xs.length };
}

/** Wilson score interval for k successes in n trials (95%). */
export function wilson95(k: number, n: number): { rate: number; low: number; high: number } {
  if (n === 0) return { rate: 0, low: 0, high: 1 };
  const z = 1.96, p = k / n, z2 = z * z;
  const centre = (p + z2 / (2 * n)) / (1 + z2 / n);
  const half = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / (1 + z2 / n);
  return { rate: p, low: Math.max(0, centre - half), high: Math.min(1, centre + half) };
}

export type RepeatStats = {
  repeats: number;
  /** One entry per repeat: how that pass over the suite went. */
  byRepeat: { repeat: number; tasks: number; passed: number; meanScore: number }[];
  /** Passed tasks per repeat: mean, sd and 95% interval (null with a single repeat). */
  passedPerRepeat: Interval | null;
  /** Mean score per repeat: mean, sd and 95% interval. */
  scorePerRepeat: Interval | null;
  /** All task-runs pooled: passes / runs with a Wilson interval (treats runs as independent trials). */
  pooled: { passed: number; runs: number; rate: number; low: number; high: number };
  perTask: { taskId: string; runs: number; passed: number; passRate: number; meanScore: number; sdScore: number | null; flaky: boolean }[];
  /** Tasks that passed every repeat / failed every repeat / flipped. */
  stable: { alwaysPass: number; alwaysFail: number; flaky: number };
};

export function repeatStats(results: TaskResult[]): RepeatStats {
  const repeats = Math.max(1, ...results.map((r) => r.repeat ?? 1));
  const byRepeat = Array.from({ length: repeats }, (_, i) => {
    const rs = results.filter((r) => (r.repeat ?? 1) === i + 1);
    return { repeat: i + 1, tasks: rs.length, passed: rs.filter((r) => r.pass).length, meanScore: mean(rs.map((r) => r.score)) ?? 0 };
  }).filter((r) => r.tasks > 0);
  const ids = [...new Set(results.map((r) => r.taskId))];
  const perTask = ids.map((taskId) => {
    const rs = results.filter((r) => r.taskId === taskId);
    const passed = rs.filter((r) => r.pass).length;
    return { taskId, runs: rs.length, passed, passRate: passed / rs.length, meanScore: mean(rs.map((r) => r.score))!, sdScore: sd(rs.map((r) => r.score)), flaky: passed > 0 && passed < rs.length };
  });
  const passed = results.filter((r) => r.pass).length;
  const w = wilson95(passed, results.length);
  return {
    repeats: byRepeat.length,
    byRepeat,
    passedPerRepeat: interval95(byRepeat.map((r) => r.passed), { min: 0, max: Math.max(...byRepeat.map((r) => r.tasks)) }),
    scorePerRepeat: interval95(byRepeat.map((r) => r.meanScore), { min: 0, max: 1 }),
    pooled: { passed, runs: results.length, rate: w.rate, low: w.low, high: w.high },
    perTask,
    stable: { alwaysPass: perTask.filter((t) => t.passRate === 1).length, alwaysFail: perTask.filter((t) => t.passRate === 0).length, flaky: perTask.filter((t) => t.flaky).length },
  };
}

/** Small deterministic PRNG so the bootstrap gives the same interval every time. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type PairedDiff = { tasks: number; diff: number; low: number; high: number; significant: boolean };

/**
 * A minus B on the tasks both runs have, resampling TASKS (paired bootstrap, 95% percentile interval). Each task contributes its
 * mean over repeats, so the interval reflects both which tasks are in the suite and how noisy each one is.
 * `significant` = the interval excludes 0.
 */
export function pairedBootstrap(a: TaskResult[], b: TaskResult[], pick: (r: TaskResult) => number, resamples = 4000, seed = 20261125): PairedDiff | null {
  const per = (rs: TaskResult[]) => {
    const m = new Map<string, number[]>();
    for (const r of rs) (m.get(r.taskId) ?? m.set(r.taskId, []).get(r.taskId)!).push(pick(r));
    return new Map([...m].map(([k, v]) => [k, mean(v)!]));
  };
  const pa = per(a), pb = per(b);
  const diffs = [...pa.keys()].filter((k) => pb.has(k)).map((k) => pa.get(k)! - pb.get(k)!);
  if (diffs.length < 2) return null;
  const rnd = mulberry32(seed);
  const boots: number[] = [];
  for (let i = 0; i < resamples; i++) {
    let s = 0;
    for (let j = 0; j < diffs.length; j++) s += diffs[Math.floor(rnd() * diffs.length)]!;
    boots.push(s / diffs.length);
  }
  boots.sort((x, y) => x - y);
  const low = boots[Math.floor(0.025 * resamples)]!, high = boots[Math.ceil(0.975 * resamples) - 1]!;
  return { tasks: diffs.length, diff: mean(diffs)!, low, high, significant: low > 0 || high < 0 };
}
