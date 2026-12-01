/** Aggregates graded runs into results/results.json and results/report.md (leaderboard + per-task detail). */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { formatCoverage, typeCoverage } from "./coverage.ts";
import { repeatStats, type RepeatStats } from "./stats.ts";
import type { Task, TaskResult } from "./types.ts";

export type RunSummary = {
  runId: string;
  adapter: string;
  /** Task suite of the run (us | kr | all); older runs without it are "us". */
  suite?: string;
  gradedAt: string;
  judge: string;
  tasks: number;
  passed: number;
  passRate: number;
  meanScore: number;
  meanDeterministic: number | null;
  meanJudge: number | null;
  factsPassed: number;
  factsGraded: number;
  skippedUnverified: number;
  skippedStale: number;
  errors: number;
  timeouts: number;
  medianLatencyMs: number;
  byCategory: Record<string, { tasks: number; passed: number; meanScore: number }>;
  /** Times each task was asked; `tasks`/`passed` above pool every task-run (identical to before when this is 1). */
  repeats?: number;
  /** Spread over repeats; only when repeats > 1. */
  stats?: RepeatStats;
  /** Tokens and cost summed over the transcripts' usage. */
  usage?: { inputTokens: number; outputTokens: number; costUsd: number };
  /** From meta.json: how the run was made, so two runs can be checked for like-for-like. */
  wallMs?: number;
  cacheScope?: string;
  concurrency?: number;
  maxTurns?: number;
  results: TaskResult[];
};

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export function summarize(runId: string, adapter: string, judgeName: string, results: TaskResult[], extra: Partial<Pick<RunSummary, "usage" | "wallMs" | "cacheScope" | "concurrency" | "maxTurns">> = {}): RunSummary {
  const det = results.map((r) => r.deterministic.score).filter((x): x is number => x !== null);
  const jud = results.map((r) => r.judge.score).filter((x): x is number => typeof x === "number");
  const facts = results.flatMap((r) => r.deterministic.facts);
  const lat = results.map((r) => r.latencyMs).sort((a, b) => a - b);
  const byCategory: RunSummary["byCategory"] = {};
  for (const r of results) {
    const c = (byCategory[r.category] ??= { tasks: 0, passed: 0, meanScore: 0 });
    c.tasks++; if (r.pass) c.passed++; c.meanScore += r.score;
  }
  for (const c of Object.values(byCategory)) c.meanScore /= c.tasks;
  return {
    runId, adapter, gradedAt: new Date().toISOString(), judge: judgeName,
    tasks: results.length, passed: results.filter((r) => r.pass).length, passRate: results.length ? results.filter((r) => r.pass).length / results.length : 0,
    meanScore: mean(results.map((r) => r.score)) ?? 0, meanDeterministic: mean(det), meanJudge: mean(jud),
    factsPassed: facts.filter((f) => f.status === "pass").length, factsGraded: facts.filter((f) => f.status === "pass" || f.status === "fail").length,
    skippedUnverified: facts.filter((f) => f.status === "skipped_unverified").length, skippedStale: facts.filter((f) => f.status === "skipped_stale").length,
    errors: results.filter((r) => r.status === "error").length, timeouts: results.filter((r) => r.status === "timeout").length,
    medianLatencyMs: lat.length ? lat[Math.floor(lat.length / 2)]! : 0, byCategory,
    ...(results.some((r) => (r.repeat ?? 1) > 1) ? { repeats: Math.max(...results.map((r) => r.repeat ?? 1)), stats: repeatStats(results) } : {}),
    ...Object.fromEntries(Object.entries(extra).filter(([, v]) => v !== undefined)),
    results,
  };
}

const pct = (x: number | null) => (x === null ? "n/a" : `${(x * 100).toFixed(1)}%`);

export function writeReports(runsDir: string, resultsDir: string, tasks: Task[]): { runs: RunSummary[] } {
  const runs: RunSummary[] = [];
  if (existsSync(runsDir)) {
    for (const id of readdirSync(runsDir).sort()) {
      const f = join(runsDir, id, "grades.json");
      if (existsSync(f)) runs.push(JSON.parse(readFileSync(f, "utf8")));
    }
  }
  mkdirSync(resultsDir, { recursive: true });
  const taskById = new Map(tasks.map((t) => [t.id, t]));
  writeFileSync(join(resultsDir, "results.json"), JSON.stringify({ generatedAt: new Date().toISOString(), runs: runs.map(({ results, ...s }) => ({ ...s, results: results.map((r) => ({ taskId: r.taskId, ...(r.repeat ? { repeat: r.repeat } : {}), pass: r.pass, score: r.score, deterministic: r.deterministic.score, judge: r.judge.score ?? null, status: r.status, failReasons: r.failReasons })) })) }, null, 2));

  const L: string[] = [];
  L.push(`# samsung-bench results`, "", `Generated ${new Date().toISOString()} (UTC). ${tasks.length} tasks. Per-run detail: \`results/<runId>.md\`; raw grades: \`runs/<runId>/grades.json\`.`, "");
  L.push(`| run | suite | adapter | judge | pass | mean score | deterministic | judge score | facts | stale skipped | errors/timeouts | median latency | repeats | cache | wall | tokens in/out |`, `|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|`);
  for (const r of [...runs].sort((a, b) => b.meanScore - a.meanScore)) {
    L.push(`| ${r.runId} | ${r.suite ?? "us"} | \`${r.adapter}\` | ${r.judge} | ${r.passed}/${r.tasks} | ${pct(r.meanScore)} | ${pct(r.meanDeterministic)} | ${pct(r.meanJudge)} | ${r.factsPassed}/${r.factsGraded} | ${r.skippedStale} | ${r.errors}/${r.timeouts} | ${r.medianLatencyMs} ms | ${r.repeats ?? 1} | ${r.cacheScope ?? "-"} | ${r.wallMs ? `${(r.wallMs / 1000).toFixed(0)} s` : "-"} | ${r.usage ? `${r.usage.inputTokens}/${r.usage.outputTokens}` : "-"} |`);
  }
  const rep = runs.filter((r) => r.stats);
  if (rep.length) {
    L.push("", "## Repeat statistics (runs with N > 1 repeats)", "", "Per-repeat numbers are the suite scored once per pass; the 95% interval is a t-interval over those passes. The pooled pass rate treats every task-run as a trial (Wilson 95%).", "");
    L.push(`| run | repeats | passed per repeat (mean ± sd) | 95% interval | mean score (mean ± sd) | 95% interval | pooled pass rate | tasks always pass / always fail / flaky |`, `|---|---|---|---|---|---|---|---|`);
    for (const r of rep) {
      const st = r.stats!;
      const pp = st.passedPerRepeat, sp = st.scorePerRepeat;
      L.push(`| ${r.runId} | ${st.repeats} | ${pp ? `${pp.mean.toFixed(2)} ± ${pp.sd.toFixed(2)}` : "-"} | ${pp ? `${pp.low.toFixed(1)}–${pp.high.toFixed(1)}` : "-"} | ${sp ? `${pct(sp.mean)} ± ${(sp.sd * 100).toFixed(1)}` : "-"} | ${sp ? `${pct(sp.low)}–${pct(sp.high)}` : "-"} | ${st.pooled.passed}/${st.pooled.runs} (${pct(st.pooled.rate)}; ${pct(st.pooled.low)}–${pct(st.pooled.high)}) | ${st.stable.alwaysPass} / ${st.stable.alwaysFail} / ${st.stable.flaky} |`);
    }
  }
  L.push("", "## Task type coverage", "", "Existing tasks mapped onto eval types. Empty types have no tasks yet; this report does not add any.", "", "```", formatCoverage(typeCoverage(tasks)), "```", "");
  L.push("", "## Per-task scores", "", `| task | category | ${runs.map((r) => r.runId).join(" | ")} |`, `|---|---|${runs.map(() => "---").join("|")}|`);
  for (const t of tasks) {
    const cells = runs.map((r) => {
      const xs = r.results.filter((y) => y.taskId === t.id);
      if (!xs.length) return "-";
      if (xs.length === 1) return `${xs[0]!.pass ? "✅" : "❌"} ${(xs[0]!.score * 100).toFixed(0)}`;
      return `${xs.filter((x) => x.pass).length}/${xs.length} ✅ · ${(xs.reduce((a, x) => a + x.score, 0) / xs.length * 100).toFixed(0)}`;
    });
    L.push(`| ${t.id} | ${t.category} | ${cells.join(" | ")} |`);
  }
  L.push("", "## Ground truth status", "", `| task | verified facts | unverified | volatile | fetched (UTC) |`, `|---|---|---|---|---|`);
  for (const t of tasks) {
    const v = t.expected_facts.filter((f) => f.verified), u = t.expected_facts.filter((f) => !f.verified), vol = t.expected_facts.filter((f) => f.volatile);
    const times = [...new Set(t.expected_facts.map((f) => f.fetched_at))].sort();
    L.push(`| ${t.id} | ${v.length} | ${u.length ? u.map((f) => f.id).join(", ") : "0"} | ${vol.length} | ${times[0]}${times.length > 1 ? ` … ${times[times.length - 1]}` : ""} |`);
  }
  writeFileSync(join(resultsDir, "report.md"), L.join("\n") + "\n");

  for (const r of runs) {
    const D: string[] = [`# Run ${r.runId}`, "", `Adapter \`${r.adapter}\`, judge ${r.judge}, graded ${r.gradedAt}. Pass ${r.passed}/${r.tasks}, mean score ${pct(r.meanScore)}, deterministic ${pct(r.meanDeterministic)}, judge ${pct(r.meanJudge)}.`, ""];
    D.push("| category | tasks | passed | mean score |", "|---|---|---|---|");
    for (const [c, v] of Object.entries(r.byCategory)) D.push(`| ${c} | ${v.tasks} | ${v.passed} | ${pct(v.meanScore)} |`);
    const prof = r.results.map((x) => x.profile).filter((x): x is NonNullable<typeof x> => !!x);
    if (prof.length) {
      const sum = (f: (p: (typeof prof)[number]) => number) => prof.reduce((a, p) => a + f(p), 0);
      D.push("", `Profile (${prof.length} of ${r.results.length} tasks): time ${(sum((p) => p.totalMs) / 1000).toFixed(1)} s, samsung.com ${sum((p) => p.samsungRequests)} requests, ${sum((p) => p.duplicates)} duplicates, ${sum((p) => p.notFound)} x 404, ${sum((p) => p.failedToolCalls)} failed tool calls, ${prof.filter((p) => p.turnLimitReached).length} turn-limit hits.`, "");
    }
    for (const x of r.results) {
      const t = taskById.get(x.taskId);
      D.push("", `## ${x.pass ? "✅" : "❌"} ${x.taskId}${x.repeat ? ` r${x.repeat}` : ""} (${(x.score * 100).toFixed(1)})`, "", t ? `> ${t.question}` : "", "");
      D.push(`status ${x.status}, ${x.latencyMs} ms; citation ${x.citation.ok ? "ok" : "MISSING"}${x.citation.found.length ? ` (${x.citation.found.slice(0, 3).join(", ")})` : ""}${x.profile ? `; samsung.com ${x.profile.samsungRequests} req, ${x.profile.duplicates} dup, ${x.profile.notFound} x 404, ${x.profile.failedToolCalls} failed tools${x.profile.turnLimitReached ? ", turn limit reached" : ""}` : ""}`, "");
      D.push("| fact | kind | result | detail |", "|---|---|---|---|");
      for (const f of x.deterministic.facts) D.push(`| ${f.critical ? "**" + f.id + "**" : f.id} | ${f.kind} | ${f.status} | ${f.detail.replace(/\|/g, "\\|").slice(0, 140)} |`);
      if (x.judge.status === "ok") {
        D.push("", `Judge (${x.judge.model}) ${pct(x.judge.score ?? null)}: ${x.judge.comment ?? ""}`);
        for (const c of x.judge.criteria ?? []) D.push(`- ${c.id}: ${c.score}/${c.max} ${c.reason}`);
      } else D.push("", `Judge ${x.judge.status}: ${x.judge.error ?? x.judge.comment ?? ""}`);
      if (x.failReasons.length) D.push("", `Fail reasons: ${x.failReasons.join("; ")}`);
    }
    writeFileSync(join(resultsDir, `${r.runId}.md`), D.join("\n") + "\n");
  }
  return { runs };
}
