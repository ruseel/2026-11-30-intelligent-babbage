/**
 * A comparable eval record for one run: scores, per-question profile numbers, commit, model, and cache settings.
 * Written to runs/<id>/eval.json by the `eval` command.
 */
import { type TypeCoverage, evalTypeOf, formatCoverage, typeCoverage } from "./coverage.ts";
import type { RunMeta } from "./meta.ts";
import { isTurnLimitReached, type QuestionProfile } from "./profile.ts";
import type { RunSummary } from "./report.ts";
import type { Task, TaskProfileMetrics, TaskResult, Transcript } from "./types.ts";

export type { TaskProfileMetrics } from "./types.ts";

export type EvalTaskRow = {
  taskId: string;
  type: string;
  category: string;
  pass: boolean;
  score: number;
  deterministic: number | null;
  judge: number | null;
  status: TaskResult["status"];
  latencyMs: number;
  failReasons: string[];
  profile?: TaskProfileMetrics;
  staleFactsExcluded: number;
  judgeCriteriaExcluded: number;
  repeat?: number;
};

export type EvalOverall = {
  tasks: number;
  passed: number;
  passRate: number;
  meanScore: number;
  meanDeterministic: number | null;
  meanJudge: number | null;
  errors: number;
  timeouts: number;
  totalMs: number;
  meanTotalMs: number;
  samsungRequests: number;
  duplicates: number;
  notFound: number;
  failedToolCalls: number;
  turnLimitHits: number;
  /** Volatile facts skipped because their collection time expired. */
  staleFactsExcluded: number;
  /** Judge criteria dropped so expired facts cannot mark the answer wrong. */
  judgeCriteriaExcluded: number;
};

export type EvalReport = {
  runId: string;
  createdAt: string;
  gitSha?: string;
  suite: string;
  adapter: string;
  provider?: string;
  model?: string;
  judge: string;
  cache: { scope?: string; http?: { ttlSec: number; store: string; path?: string } };
  maxTurns?: number;
  concurrency?: number;
  overall: EvalOverall;
  byType: Record<string, { tasks: number; passed: number; meanScore: number }>;
  typeCoverage: TypeCoverage;
  tasks: EvalTaskRow[];
};

export function profileMetricsOf(t: Pick<Transcript, "latencyMs" | "response">): TaskProfileMetrics | undefined {
  const p = t.response?.profile as QuestionProfile | undefined;
  const turnLimitReached = isTurnLimitReached(t.response) || p?.turnLimitReached === true;
  if (!p && !turnLimitReached) return undefined;
  if (!p) return { totalMs: t.latencyMs, samsungRequests: 0, duplicates: 0, notFound: 0, failedToolCalls: 0, turnLimitReached };
  return {
    totalMs: p.totalMs,
    samsungRequests: p.samsung.requests,
    duplicates: p.samsung.duplicates,
    notFound: p.samsung.notFound,
    failedToolCalls: p.tools.failed,
    turnLimitReached,
  };
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export function overallOf(rows: EvalTaskRow[]): EvalOverall {
  const profiles = rows.map((r) => r.profile).filter((p): p is TaskProfileMetrics => !!p);
  const times = profiles.length ? profiles.map((p) => p.totalMs) : rows.map((r) => r.latencyMs);
  return {
    tasks: rows.length,
    passed: rows.filter((r) => r.pass).length,
    passRate: rows.length ? rows.filter((r) => r.pass).length / rows.length : 0,
    meanScore: mean(rows.map((r) => r.score)),
    meanDeterministic: (() => { const xs = rows.map((r) => r.deterministic).filter((x): x is number => x !== null); return xs.length ? mean(xs) : null; })(),
    meanJudge: (() => { const xs = rows.map((r) => r.judge).filter((x): x is number => x !== null); return xs.length ? mean(xs) : null; })(),
    errors: rows.filter((r) => r.status === "error").length,
    timeouts: rows.filter((r) => r.status === "timeout").length,
    totalMs: times.reduce((a, n) => a + n, 0),
    meanTotalMs: mean(times),
    samsungRequests: profiles.reduce((a, p) => a + p.samsungRequests, 0),
    duplicates: profiles.reduce((a, p) => a + p.duplicates, 0),
    notFound: profiles.reduce((a, p) => a + p.notFound, 0),
    failedToolCalls: profiles.reduce((a, p) => a + p.failedToolCalls, 0),
    turnLimitHits: rows.filter((r) => r.profile?.turnLimitReached).length,
    staleFactsExcluded: rows.reduce((a, r) => a + (r.staleFactsExcluded ?? 0), 0),
    judgeCriteriaExcluded: rows.reduce((a, r) => a + (r.judgeCriteriaExcluded ?? 0), 0),
  };
}

export function buildEvalReport(input: { summary: RunSummary; meta?: RunMeta; tasks: Task[] }): EvalReport {
  const { summary: s, meta, tasks } = input;
  const taskById = new Map(tasks.map((t) => [t.id, t]));
  const rows: EvalTaskRow[] = s.results.map((r) => {
    const task = taskById.get(r.taskId);
    const category = task?.category ?? r.category;
    return {
      taskId: r.taskId,
      type: evalTypeOf(category),
      category,
      pass: r.pass,
      score: r.score,
      deterministic: r.deterministic.score,
      judge: r.judge.score ?? null,
      status: r.status,
      latencyMs: r.latencyMs,
      failReasons: r.failReasons,
      staleFactsExcluded: r.deterministic.facts.filter((f) => f.status === "skipped_stale").length,
      judgeCriteriaExcluded: r.judge.staleExcluded?.criteria.length ?? 0,
      ...(r.profile ? { profile: r.profile } : {}),
      ...(r.repeat ? { repeat: r.repeat } : {}),
    };
  });
  const byType: EvalReport["byType"] = {};
  for (const r of rows) {
    const c = (byType[r.type] ??= { tasks: 0, passed: 0, meanScore: 0 });
    c.tasks++; if (r.pass) c.passed++; c.meanScore += r.score;
  }
  for (const c of Object.values(byType)) c.meanScore /= c.tasks;
  return {
    runId: s.runId,
    createdAt: s.gradedAt,
    gitSha: meta?.gitSha,
    suite: s.suite ?? meta?.suite ?? "us",
    adapter: s.adapter,
    provider: meta?.provider,
    model: meta?.model,
    judge: s.judge,
    cache: { scope: meta?.config?.cacheScope ?? s.cacheScope, ...(meta?.config?.httpCache ? { http: meta.config.httpCache } : {}) },
    maxTurns: meta?.config?.maxTurns ?? s.maxTurns,
    concurrency: meta?.config?.concurrency ?? s.concurrency,
    overall: overallOf(rows),
    byType,
    typeCoverage: typeCoverage(tasks),
    tasks: rows,
  };
}

const pct = (x: number | null | undefined) => (x === null || x === undefined ? "n/a" : `${(x * 100).toFixed(1)}%`);
const s1 = (ms: number) => `${(ms / 1000).toFixed(1)}s`;

export function formatEval(r: EvalReport): string {
  const o = r.overall;
  const ident = [
    `eval ${r.runId}`,
    r.gitSha ? `sha ${r.gitSha.slice(0, 7)}` : undefined,
    `suite ${r.suite}`,
    r.provider || r.model ? `model ${r.provider ?? "?"}/${r.model ?? "?"}` : `adapter ${r.adapter}`,
    `judge ${r.judge}`,
    r.cache.scope ? `cache scope ${r.cache.scope}` : undefined,
    r.cache.http ? `http cache ${r.cache.http.store} ttl ${r.cache.http.ttlSec}s` : undefined,
    r.maxTurns !== undefined ? `maxTurns ${r.maxTurns}` : undefined,
  ].filter(Boolean).join(" · ");
  const lines = [
    ident,
    `pass ${o.passed}/${o.tasks} (${pct(o.passRate)}), mean score ${pct(o.meanScore)}, deterministic ${pct(o.meanDeterministic)}, judge ${pct(o.meanJudge)}`,
    `time ${s1(o.totalMs)} total (mean ${s1(o.meanTotalMs)}), samsung.com ${o.samsungRequests} requests, ${o.duplicates} duplicates, ${o.notFound} x 404, ${o.failedToolCalls} failed tool calls, ${o.turnLimitHits} turn-limit hits, ${o.staleFactsExcluded} stale facts excluded, ${o.judgeCriteriaExcluded} stale judge criteria excluded, ${o.errors} errors, ${o.timeouts} timeouts`,
    formatCoverage(r.typeCoverage),
    "",
    ["task", "type", "pass", "score", "det", "judge", "time", "req", "dup", "404", "fail", "tlim"].join("\t"),
  ];
  for (const t of r.tasks) {
    const p = t.profile;
    lines.push([
      t.taskId + (t.repeat ? ` r${t.repeat}` : ""),
      t.type,
      t.pass ? "PASS" : "FAIL",
      pct(t.score),
      pct(t.deterministic),
      pct(t.judge),
      p ? s1(p.totalMs) : s1(t.latencyMs),
      p ? String(p.samsungRequests) : "-",
      p ? String(p.duplicates) : "-",
      p ? String(p.notFound) : "-",
      p ? String(p.failedToolCalls) : "-",
      p?.turnLimitReached ? "yes" : "no",
    ].join("\t"));
  }
  return lines.join("\n");
}
