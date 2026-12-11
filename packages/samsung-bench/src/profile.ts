/**
 * Where one question's time went, recorded in process with no exporter or collector.
 *
 * Two sources feed a question's profile:
 *   - the pi-durable harness telemetry (an in-memory recorder passed to Harness.open): model turns with their tokens, tool calls with
 *     their outcome;
 *   - the samsung.com client's observer: HTTP attempts, backoffs, cache lookups. The limiter and the family catalog are shared by
 *     parallel questions, so the observer is one function for the process and the question an event belongs to comes from an
 *     AsyncLocalStorage set around the question.
 * Only names, counts, times and samsung.com URLs are kept, never the prompt, the answer or a response body.
 */
import { AsyncLocalStorage } from "node:async_hooks";

/** The samsung.com client's events (pi-durable-samsung src/core/observe.ts), restated so this module needs no import of the library. */
export type SamsungEvent =
  | { type: "request"; url: string; attempt: number; status: number | "error"; waitMs: number; ms: number }
  | { type: "backoff"; url: string; ms: number }
  | { type: "cache"; layer: string; key: string; hit: boolean }
  /** A samsung_* tool answered with an error value instead of throwing: counted as a failed call of that tool. */
  | { type: "tool_error"; tool: string; code: string };

/** A settled telemetry span, as much of pi-telemetry's StoredSpan as the profile reads. */
export type Span = { name: string; startedMs: number; endedMs: number; attributes: Record<string, unknown>; events: readonly { name: string; timeMs: number }[] };

/** A samsung event with the time it was reported (performance.now()). */
export type TimedEvent = { at: number; event: SamsungEvent };

export type Turn = { ms: number; firstChunkMs: number | null; inputTokens: number; outputTokens: number; stop: string };
export type ToolTally = { calls: number; failed: number; aborted: number; ms: number };
export type Count = { path: string; count: number };

export type QuestionProfile = {
  taskId: string;
  totalMs: number;
  /** True when the harness ended this question at the maxTurns cap (`turn_limit`). False unless that reason was recorded. */
  turnLimitReached: boolean;
  /** totalMs split into model turns, time with a samsung.com request queued or in flight, and the rest (sandbox, harness, parsing). */
  split: { modelMs: number; samsungMs: number; otherMs: number };
  model: { turns: Turn[]; inputTokens: number; outputTokens: number; retries: number };
  /** Every tool call the harness ran: `codemode` and the samsung_* tools its scripts called. */
  tools: { calls: number; failed: number; aborted: number; byName: Record<string, ToolTally> };
  samsung: {
    /** HTTP attempts, retries included. */
    requests: number;
    /** First attempts at a URL this question had already requested. */
    duplicates: number;
    notFound: number;
    /** Failed attempts other than 404 (403/5xx/network). */
    otherErrors: number;
    retries: number;
    backoffMs: number;
    limiterWaitMs: number;
    cache: Record<string, { hits: number; misses: number }>;
    /** Every duplicated URL path with its duplicate count, most first. */
    duplicatePaths: Count[];
    notFoundPaths: Count[];
    /** The five longest attempts (limiter wait excluded). */
    slowest: { path: string; ms: number; status: number | "error" }[];
  };
};

export type Stat = { mean: number; p50: number; p90: number; max: number };

export type ProfileAggregate = {
  questions: number;
  totalMs: Stat;
  /** Shares of the summed totalMs. */
  share: { model: number; samsung: number; other: number };
  turns: Stat;
  tokens: { input: number; output: number };
  modelRetries: number;
  tools: { calls: number; failed: number; aborted: number };
  samsung: { requests: number; duplicates: number; notFound: number; otherErrors: number; retries: number; backoffMs: number; limiterWaitMs: number; cache: Record<string, { hits: number; misses: number }> };
  topDuplicates: Count[];
  turnLimitHits: number;
};

type Recorder = { samsung: TimedEvent[]; modelRetries: number };
const current = new AsyncLocalStorage<Recorder>();

/** The observer to give every samsung.com client of the process. Outside a profiled question it does nothing. */
export const observeSamsung = (event: SamsungEvent): void => void current.getStore()?.samsung.push({ at: performance.now(), event });

/** Count one model-API retry for the question in progress. */
export const noteModelRetry = (): void => void (current.getStore() && current.getStore()!.modelRetries++);

/**
 * Run one question with a profile. `run` gets the telemetry recorder to hand the harness; `spans` reads its settled spans afterwards.
 * The profile is returned next to the value, also when `run` throws (then `error` is set and the value is absent).
 */
export async function profileQuestion<T, Tel>(
  taskId: string,
  telemetry: Tel,
  spans: (telemetry: Tel) => Promise<Span[]>,
  run: (telemetry: Tel) => Promise<T>,
): Promise<{ value?: T; error?: unknown; profile: QuestionProfile }> {
  const rec: Recorder = { samsung: [], modelRetries: 0 };
  const t0 = performance.now();
  let value: T | undefined, error: unknown, failed = false;
  try {
    value = await current.run(rec, () => run(telemetry));
  } catch (e) {
    (failed = true), (error = e);
  }
  const totalMs = performance.now() - t0;
  const profile = summarizeQuestion({ taskId, totalMs, spans: await spans(telemetry), samsung: rec.samsung, modelRetries: rec.modelRetries });
  return failed ? { error, profile } : { value: value as T, profile };
}

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const round = (n: number) => Math.round(n);
const pathOf = (url: string) => {
  try {
    const u = new URL(url);
    return `${u.hostname === "www.samsung.com" ? "" : u.hostname}${u.pathname}${u.search}`;
  } catch {
    return url;
  }
};
const top = (m: Map<string, number>, n: number, min = 1): Count[] =>
  [...m].filter(([, c]) => c >= min).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n).map(([path, count]) => ({ path, count }));

/** Length of the union of [start, end] intervals. */
export function unionMs(intervals: [number, number][]): number {
  const s = [...intervals].sort((a, b) => a[0] - b[0]);
  let total = 0, end = -Infinity;
  for (const [a, b] of s) {
    if (b <= end) continue;
    total += b - Math.max(a, end);
    end = b;
  }
  return total;
}

/**
 * True when the harness ended the run at the conversation turn cap (`unanswered` + reason `turn_limit`).
 * A last model turn that stopped with `toolUse` is not enough: that also happens on a mid-run tool call.
 */
export function isTurnLimitReached(input: { submissionStatus?: string; turnLimitReached?: boolean } | undefined): boolean {
  if (!input) return false;
  if (input.turnLimitReached === true) return true;
  return /\bturn_limit\b/.test(input.submissionStatus ?? "");
}

/** Pure: the profile of one question from its spans and samsung events. */
export function summarizeQuestion(input: { taskId: string; totalMs: number; spans: Span[]; samsung: TimedEvent[]; modelRetries: number; turnLimitReached?: boolean }): QuestionProfile {
  const turns: Turn[] = input.spans
    .filter((s) => s.name === "pi.ai.request")
    .sort((a, b) => a.startedMs - b.startedMs)
    .map((s) => {
      const a = s.attributes;
      const first = s.events.find((e) => e.name === "pi.ai.first_chunk");
      return {
        ms: round(s.endedMs - s.startedMs),
        firstChunkMs: first ? round(first.timeMs) : null,
        inputTokens: num(a["usage.input"]) + num(a["usage.cache_read"]) + num(a["usage.cache_write"]),
        outputTokens: num(a["usage.output"]),
        stop: String(a["stop"] ?? "?"),
      };
    });

  const byName: Record<string, ToolTally> = {};
  for (const s of input.spans) {
    const a = s.attributes;
    if (s.name !== "pi.durable.phase" || a["task.name"] !== "pi.tool" || a["phase"] !== "call") continue;
    const t = (byName[String(a["tool.name"])] ??= { calls: 0, failed: 0, aborted: 0, ms: 0 });
    t.calls++;
    t.ms += round(s.endedMs - s.startedMs);
    if (a["outcome"] === "faulted") t.failed++;
    if (a["outcome"] === "aborted") t.aborted++;
  }

  const seen = new Set<string>(), dup = new Map<string, number>(), nf = new Map<string, number>();
  const cache: Record<string, { hits: number; misses: number }> = {};
  const busy: [number, number][] = [];
  const attempts: { path: string; ms: number; status: number | "error" }[] = [];
  const sam = { requests: 0, duplicates: 0, notFound: 0, otherErrors: 0, retries: 0, backoffMs: 0, limiterWaitMs: 0 };
  for (const { at, event: e } of input.samsung) {
    if (e.type === "request") {
      sam.requests++;
      sam.limiterWaitMs += e.waitMs;
      busy.push([at - e.ms - e.waitMs, at]);
      attempts.push({ path: pathOf(e.url), ms: round(e.ms), status: e.status });
      if (e.attempt > 0) sam.retries++;
      else if (seen.has(e.url)) (sam.duplicates++, dup.set(pathOf(e.url), (dup.get(pathOf(e.url)) ?? 0) + 1));
      seen.add(e.url);
      if (e.status === 404) (sam.notFound++, nf.set(pathOf(e.url), (nf.get(pathOf(e.url)) ?? 0) + 1));
      else if (e.status === "error" || e.status >= 400) sam.otherErrors++;
    } else if (e.type === "backoff") sam.backoffMs += e.ms;
    else if (e.type === "tool_error") (byName[e.tool] ??= { calls: 0, failed: 0, aborted: 0, ms: 0 }).failed++;
    else {
      const c = (cache[e.layer] ??= { hits: 0, misses: 0 });
      e.hit ? c.hits++ : c.misses++;
    }
  }

  const tally = Object.values(byName);
  const modelMs = turns.reduce((a, t) => a + t.ms, 0);
  const samsungMs = round(unionMs(busy));
  const totalMs = round(input.totalMs);
  return {
    taskId: input.taskId,
    totalMs,
    turnLimitReached: input.turnLimitReached === true,
    split: { modelMs, samsungMs, otherMs: Math.max(0, totalMs - modelMs - samsungMs) },
    model: { turns, inputTokens: turns.reduce((a, t) => a + t.inputTokens, 0), outputTokens: turns.reduce((a, t) => a + t.outputTokens, 0), retries: input.modelRetries },
    tools: { calls: tally.reduce((a, t) => a + t.calls, 0), failed: tally.reduce((a, t) => a + t.failed, 0), aborted: tally.reduce((a, t) => a + t.aborted, 0), byName },
    samsung: { ...sam, backoffMs: round(sam.backoffMs), limiterWaitMs: round(sam.limiterWaitMs), cache, duplicatePaths: top(dup, Infinity), notFoundPaths: top(nf, Infinity), slowest: attempts.sort((a, b) => b.ms - a.ms).slice(0, 5) },
  };
}

const stat = (xs: number[]): Stat => {
  if (!xs.length) return { mean: 0, p50: 0, p90: 0, max: 0 };
  const s = [...xs].sort((a, b) => a - b);
  const q = (p: number) => s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)]!;
  return { mean: round(s.reduce((a, b) => a + b, 0) / s.length), p50: q(0.5), p90: q(0.9), max: s[s.length - 1]! };
};

/** Pure: totals and distributions over questions. Duplicate counts per path are summed across questions. */
export function aggregate(ps: QuestionProfile[]): ProfileAggregate {
  const sum = (f: (p: QuestionProfile) => number) => ps.reduce((a, p) => a + f(p), 0);
  const total = sum((p) => p.totalMs) || 1;
  const cache: Record<string, { hits: number; misses: number }> = {};
  const dup = new Map<string, number>();
  for (const p of ps) {
    for (const [k, c] of Object.entries(p.samsung.cache)) ((cache[k] ??= { hits: 0, misses: 0 }).hits += c.hits), (cache[k].misses += c.misses);
    for (const d of p.samsung.duplicatePaths) dup.set(d.path, (dup.get(d.path) ?? 0) + d.count);
  }
  return {
    questions: ps.length,
    totalMs: stat(ps.map((p) => p.totalMs)),
    share: { model: sum((p) => p.split.modelMs) / total, samsung: sum((p) => p.split.samsungMs) / total, other: sum((p) => p.split.otherMs) / total },
    turns: stat(ps.map((p) => p.model.turns.length)),
    tokens: { input: sum((p) => p.model.inputTokens), output: sum((p) => p.model.outputTokens) },
    modelRetries: sum((p) => p.model.retries),
    tools: { calls: sum((p) => p.tools.calls), failed: sum((p) => p.tools.failed), aborted: sum((p) => p.tools.aborted) },
    samsung: {
      requests: sum((p) => p.samsung.requests), duplicates: sum((p) => p.samsung.duplicates), notFound: sum((p) => p.samsung.notFound), otherErrors: sum((p) => p.samsung.otherErrors),
      retries: sum((p) => p.samsung.retries), backoffMs: sum((p) => p.samsung.backoffMs), limiterWaitMs: sum((p) => p.samsung.limiterWaitMs), cache,
    },
    topDuplicates: top(dup, 5),
    turnLimitHits: sum((p) => (p.turnLimitReached ? 1 : 0)),
  };
}

const s1 = (ms: number) => `${(ms / 1000).toFixed(1)} s`;
const pct = (x: number) => `${Math.round(x * 100)}%`;
const cacheText = (c: Record<string, { hits: number; misses: number }>) =>
  Object.keys(c).length ? Object.entries(c).sort().map(([k, v]) => `${k} ${v.hits} hit / ${v.misses} miss`).join(", ") : "no lookups";

/** The multi-line summary of one question. */
export function formatQuestion(p: QuestionProfile): string {
  const t = p.totalMs || 1, s = p.samsung;
  const tools = Object.entries(p.tools.byName).sort((a, b) => b[1].calls - a[1].calls).map(([n, v]) => `${n} ${v.calls}${v.failed ? ` (${v.failed} failed)` : ""}${v.aborted ? ` (${v.aborted} aborted)` : ""}`);
  const lines = [
    `${p.taskId}: total ${s1(p.totalMs)} = model ${s1(p.split.modelMs)} (${pct(p.split.modelMs / t)}) + samsung.com ${s1(p.split.samsungMs)} (${pct(p.split.samsungMs / t)}) + other ${s1(p.split.otherMs)} (${pct(p.split.otherMs / t)})`,
    `  model    ${p.model.turns.length} turns: ${p.model.turns.map((x) => `${s1(x.ms)}${x.firstChunkMs !== null ? ` (first chunk ${s1(x.firstChunkMs)})` : ""}${x.stop === "stop" || x.stop === "toolUse" ? "" : ` [${x.stop}]`}`).join(", ") || "-"}`,
    `  tokens   ${p.model.inputTokens} in / ${p.model.outputTokens} out; model API retries ${p.model.retries}`,
    `  tools    ${p.tools.calls} calls, ${p.tools.failed} failed, ${p.tools.aborted} aborted${tools.length ? `: ${tools.join(", ")}` : ""}`,
    `  samsung  ${s.requests} requests, ${s.duplicates} duplicates${s.requests ? ` (${pct(s.duplicates / s.requests)})` : ""}, ${s.notFound} x 404, ${s.otherErrors} other errors; retries ${s.retries} (backoff ${s1(s.backoffMs)}); limiter wait ${s1(s.limiterWaitMs)}`,
    `  cache    ${cacheText(s.cache)}`,
  ];
  if (p.turnLimitReached) lines.push("  limit    turn limit reached");
  if (s.duplicatePaths.length) lines.push(`  dupes    ${s.duplicatePaths.slice(0, 5).map((d) => `${d.count}x ${d.path}`).join("\n           ")}`);
  if (s.slowest.length) lines.push(`  slowest  ${s.slowest.slice(0, 3).map((x) => `${s1(x.ms)} ${x.status} ${x.path}`).join("\n           ")}`);
  if (s.notFoundPaths.length) lines.push(`  404s     ${s.notFoundPaths.slice(0, 5).map((d) => `${d.count}x ${d.path}`).join("\n           ")}`);
  return lines.join("\n");
}

/** One row per question plus the aggregate, for a bench run. */
export function formatRun(ps: QuestionProfile[], agg: ProfileAggregate = aggregate(ps)): string {
  const head = ["task", "total", "model", "samsung", "other", "turns", "tok in", "tok out", "req", "dup", "404", "err", "retry", "wait", "cache h/m", "tools", "fail", "tlim"];
  const hm = (c: Record<string, { hits: number; misses: number }>) => {
    const v = Object.values(c);
    return `${v.reduce((a, x) => a + x.hits, 0)}/${v.reduce((a, x) => a + x.misses, 0)}`;
  };
  const rows = ps.map((p) => [p.taskId, s1(p.totalMs), s1(p.split.modelMs), s1(p.split.samsungMs), s1(p.split.otherMs), String(p.model.turns.length), String(p.model.inputTokens), String(p.model.outputTokens), String(p.samsung.requests), String(p.samsung.duplicates), String(p.samsung.notFound), String(p.samsung.otherErrors), String(p.samsung.retries), s1(p.samsung.limiterWaitMs), hm(p.samsung.cache), String(p.tools.calls), String(p.tools.failed), p.turnLimitReached ? "yes" : ""]);
  const a = agg, sa = a.samsung;
  rows.push(["ALL", s1(ps.reduce((x, p) => x + p.totalMs, 0)), s1(ps.reduce((x, p) => x + p.split.modelMs, 0)), s1(ps.reduce((x, p) => x + p.split.samsungMs, 0)), s1(ps.reduce((x, p) => x + p.split.otherMs, 0)), String(ps.reduce((x, p) => x + p.model.turns.length, 0)), String(a.tokens.input), String(a.tokens.output), String(sa.requests), String(sa.duplicates), String(sa.notFound), String(sa.otherErrors), String(sa.retries), s1(sa.limiterWaitMs), hm(sa.cache), String(a.tools.calls), String(a.tools.failed), String(a.turnLimitHits)]);
  const w = head.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i]!.length)));
  const line = (r: string[]) => r.map((c, i) => (i === 0 ? c.padEnd(w[i]!) : c.padStart(w[i]!))).join("  ");
  return [
    line(head),
    ...rows.slice(0, -1).map(line),
    line(rows[rows.length - 1]!),
    `${a.questions} questions: total mean ${s1(a.totalMs.mean)}, p50 ${s1(a.totalMs.p50)}, p90 ${s1(a.totalMs.p90)}, max ${s1(a.totalMs.max)}; time share model ${pct(a.share.model)}, samsung.com ${pct(a.share.samsung)}, other ${pct(a.share.other)}`,
    `turns mean ${a.turns.mean} (max ${a.turns.max}); model API retries ${a.modelRetries}; turn-limit hits ${a.turnLimitHits}; samsung ${sa.requests} requests, ${sa.duplicates} duplicates${sa.requests ? ` (${pct(sa.duplicates / sa.requests)})` : ""}, ${sa.notFound} x 404; cache ${cacheText(sa.cache)}`,
    ...(a.topDuplicates.length ? [`most duplicated: ${a.topDuplicates.map((d) => `${d.count}x ${d.path}`).join(", ")}`] : []),
  ].join("\n");
}

/** What `runs/<id>/profile.json` and `ask.ts` write: the per-question profiles and their aggregate. */
export type ProfileFile = { runId: string; createdAt: string; questions: QuestionProfile[]; aggregate: ProfileAggregate };

export const profileFile = (runId: string, questions: QuestionProfile[]): ProfileFile => ({ runId, createdAt: new Date().toISOString(), questions, aggregate: aggregate(questions) });

/** Before/after table of two aggregates (A = before, B = after). */
export function formatCompare(a: ProfileFile, b: ProfileFile): string {
  const A = a.aggregate, B = b.aggregate;
  const rows: [string, number, number, (n: number) => string][] = [
    ["questions", A.questions, B.questions, String],
    ["total mean", A.totalMs.mean, B.totalMs.mean, s1],
    ["total p50", A.totalMs.p50, B.totalMs.p50, s1],
    ["total p90", A.totalMs.p90, B.totalMs.p90, s1],
    ["model share", A.share.model, B.share.model, pct],
    ["samsung.com share", A.share.samsung, B.share.samsung, pct],
    ["turns mean", A.turns.mean, B.turns.mean, String],
    ["input tokens", A.tokens.input, B.tokens.input, String],
    ["output tokens", A.tokens.output, B.tokens.output, String],
    ["samsung requests", A.samsung.requests, B.samsung.requests, String],
    ["duplicates", A.samsung.duplicates, B.samsung.duplicates, String],
    ["404s", A.samsung.notFound, B.samsung.notFound, String],
    ["other errors", A.samsung.otherErrors, B.samsung.otherErrors, String],
    ["samsung retries", A.samsung.retries, B.samsung.retries, String],
    ["limiter wait", A.samsung.limiterWaitMs, B.samsung.limiterWaitMs, s1],
    ["tool calls", A.tools.calls, B.tools.calls, String],
    ["failed tool calls", A.tools.failed, B.tools.failed, String],
    ["turn-limit hits", A.turnLimitHits, B.turnLimitHits, String],
  ];
  const change = (x: number, y: number) => (x === 0 ? (y === 0 ? "0%" : "new") : `${y >= x ? "+" : ""}${Math.round(((y - x) / x) * 100)}%`);
  const cells = rows.map(([n, x, y, f]) => [n, f(x), f(y), change(x, y)]);
  const head = ["", `A ${a.runId}`, `B ${b.runId}`, "B vs A"];
  const w = head.map((h, i) => Math.max(h.length, ...cells.map((c) => c[i]!.length)));
  const line = (r: string[]) => r.map((c, i) => (i === 0 ? c.padEnd(w[i]!) : c.padStart(w[i]!))).join("  ");
  const note = A.questions !== B.questions ? `\nnote: different question counts (${A.questions} vs ${B.questions}): not like-for-like` : "";
  return [line(head), ...cells.map(line)].join("\n") + note + "\nnote: one run per side is one sample; rerun both before reading a small change as real";
}

/** Label for a question in a run table. A runner status other than ok is appended, so an error that still has a profile is visible. */
export const profileTaskId = (taskId: string, status?: string, repeat?: number) =>
  `${taskId}${repeat ? ` r${repeat}` : ""}${status && status !== "ok" ? ` [${status}]` : ""}`;

/** Opening line of a bench profile printout. A question that returned a response is included even when the runner marked it an error. */
export function profileHeading(have: number, total: number): string {
  if (have === total) return `profile (${have} of ${total} questions):`;
  const n = total - have;
  return `profile (${have} of ${total} questions; ${n} timeout or thrown error had no profile):`;
}

/** Default ask output directory: down to milliseconds, and a numeric suffix if that path already exists. */
export function uniqueAskDir(now: Date, exists: (p: string) => boolean, root = "runs"): string {
  const stamp = now.toISOString().replace(/[:.]/g, "").slice(0, 20);
  const base = `${root}/ask-${stamp}`;
  if (!exists(base)) return base;
  for (let i = 2; i < 1000; i++) {
    const p = `${base}-${i}`;
    if (!exists(p)) return p;
  }
  throw new Error(`could not find a free ask dir under ${base}`);
}
