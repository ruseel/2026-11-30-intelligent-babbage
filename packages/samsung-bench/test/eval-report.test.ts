import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { buildEvalReport, formatEval, profileMetricsOf } from "../src/evalReport.ts";
import { gradeRun } from "../src/gradeRun.ts";
import { summarize } from "../src/report.ts";
import { loadSuite } from "../src/tasks.ts";
import { isTurnLimitReached } from "../src/profile.ts";
import type { RunMeta } from "../src/meta.ts";
import type { TaskResult, Transcript } from "../src/types.ts";

const ROOT = new URL("..", import.meta.url).pathname;
const all = loadSuite(ROOT, "all");
const us = all.filter((t) => t.id.startsWith("q")).slice(0, 2);

test("isTurnLimitReached is true only for the harness turn_limit reason, not a bare toolUse finish", () => {
  assert.equal(isTurnLimitReached({ submissionStatus: "unanswered (turn_limit)" }), true);
  assert.equal(isTurnLimitReached({ turnLimitReached: true }), true);
  assert.equal(isTurnLimitReached({ submissionStatus: "done" }), false);
  assert.equal(isTurnLimitReached({ submissionStatus: "unanswered (reset)" }), false);
  assert.equal(isTurnLimitReached({ submissionStatus: undefined }), false);
  // A last turn that stopped with toolUse is how mid-run tool calls look, and also how a turn cap used to be inferred.
  assert.equal(isTurnLimitReached({ submissionStatus: "done" }), false);
});

test("profileMetricsOf copies request and turn-limit numbers off a transcript", () => {
  const tr = {
    latencyMs: 12000,
    response: {
      answer: "partial",
      submissionStatus: "unanswered (turn_limit)",
      turnLimitReached: true,
      profile: {
        taskId: "q01",
        totalMs: 11000,
        turnLimitReached: true,
        split: { modelMs: 8000, samsungMs: 2000, otherMs: 1000 },
        model: { turns: [], inputTokens: 0, outputTokens: 0, retries: 0 },
        tools: { calls: 4, failed: 2, aborted: 0, byName: {} },
        samsung: { requests: 9, duplicates: 1, notFound: 3, otherErrors: 0, retries: 0, backoffMs: 0, limiterWaitMs: 0, cache: {}, duplicatePaths: [], notFoundPaths: [], slowest: [] },
      },
    },
  } satisfies Pick<Transcript, "latencyMs" | "response">;
  assert.deepEqual(profileMetricsOf(tr), { totalMs: 11000, samsungRequests: 9, duplicates: 1, notFound: 3, failedToolCalls: 2, turnLimitReached: true });
  assert.equal(profileMetricsOf({ latencyMs: 1, response: { answer: "ok" } }), undefined);
  assert.deepEqual(profileMetricsOf({ latencyMs: 50, response: { answer: "x", submissionStatus: "unanswered (turn_limit)" } }), {
    totalMs: 50, samsungRequests: 0, duplicates: 0, notFound: 0, failedToolCalls: 0, turnLimitReached: true,
  });
});

function result(partial: Partial<TaskResult> & { taskId: string }): TaskResult {
  return {
    category: "specs",
    status: "ok",
    latencyMs: 1000,
    deterministic: { score: 1, passed: 1, graded: 1, facts: [] },
    citation: { required: false, found: [], ok: true },
    judge: { status: "ok", score: 1 },
    score: 1,
    pass: true,
    failReasons: [],
    ...partial,
  };
}

test("buildEvalReport records sha, model, cache, per-task and overall metrics, and empty types", () => {
  const a = us[0]!, b = us[1]!;
  const summary = summarize("run-a", "pi-durable:fireworks/accounts/fireworks/models/deepseek-v4p1-flash-1017", "accounts/fireworks/models/deepseek-v4p1-flash-1017", [
    result({ taskId: a.id, category: a.category, latencyMs: 5000, profile: { totalMs: 4800, samsungRequests: 10, duplicates: 2, notFound: 1, failedToolCalls: 0, turnLimitReached: false } }),
    result({ taskId: b.id, category: b.category, latencyMs: 8000, score: 0, pass: false, status: "error", failReasons: ["run ended unanswered (turn_limit) (no answer)"], deterministic: { score: 0, passed: 0, graded: 1, facts: [] }, judge: { status: "skipped" }, profile: { totalMs: 7900, samsungRequests: 4, duplicates: 0, notFound: 0, failedToolCalls: 1, turnLimitReached: true } }),
  ], { cacheScope: "task", concurrency: 4, maxTurns: 12 });
  const meta: RunMeta = {
    runId: "run-a", adapter: summary.adapter, suite: "us", tasks: [a.id, b.id], createdAt: "2026-12-01T00:00:00Z",
    gitSha: "c7bb47dabc", provider: "fireworks", model: "accounts/fireworks/models/deepseek-v4p1-flash-1017",
    config: { concurrency: 4, timeoutMs: 180000, cacheScope: "task", maxTurns: 12, samsung: { ratePerSec: 4, burst: 12, maxConcurrent: 4, retries: 2 }, httpCache: { ttlSec: 86400, store: "memory" }, env: { PI_PROVIDER: "fireworks" } },
  };
  const ev = buildEvalReport({ summary: { ...summary, suite: "us" }, meta, tasks: all });
  assert.equal(ev.gitSha, "c7bb47dabc");
  assert.equal(ev.provider, "fireworks");
  assert.equal(ev.model, "accounts/fireworks/models/deepseek-v4p1-flash-1017");
  assert.deepEqual(ev.cache, { scope: "task", http: { ttlSec: 86400, store: "memory" } });
  assert.equal(ev.overall.tasks, 2);
  assert.equal(ev.overall.passed, 1);
  assert.equal(ev.overall.samsungRequests, 14);
  assert.equal(ev.overall.duplicates, 2);
  assert.equal(ev.overall.notFound, 1);
  assert.equal(ev.overall.failedToolCalls, 1);
  assert.equal(ev.overall.turnLimitHits, 1);
  assert.equal(ev.tasks.find((t) => t.taskId === b.id)?.profile?.turnLimitReached, true);
  assert.ok(ev.typeCoverage.emptyTypes.includes("offers"));
  assert.match(formatEval(ev), /1 turn-limit hits/);
  assert.match(formatEval(ev), /0 stale facts excluded/);
  assert.match(formatEval(ev), /sha c7bb47d/);
});

test("gradeRun attaches profile metrics and a turn-limit flag from the transcript", async () => {
  const runsDir = mkdtempSync(join(tmpdir(), "sbench-eval-"));
  const id = "g1";
  mkdirSync(join(runsDir, id, "transcripts"), { recursive: true });
  const tr: Transcript = {
    runId: id, taskId: us[0]!.id, adapter: "t",
    request: { taskId: us[0]!.id, question: "", persona: { summary: "", age: 0, occupation: "", location: "" }, site: "us" },
    startedAt: "", finishedAt: "", latencyMs: 2000, status: "error", error: "run ended unanswered (turn_limit) (no answer)",
    response: {
      answer: "looking",
      submissionStatus: "unanswered (turn_limit)",
      turnLimitReached: true,
      profile: {
        taskId: us[0]!.id, totalMs: 1800, turnLimitReached: true,
        split: { modelMs: 1000, samsungMs: 500, otherMs: 300 },
        model: { turns: [], inputTokens: 0, outputTokens: 0, retries: 0 },
        tools: { calls: 3, failed: 1, aborted: 0, byName: {} },
        samsung: { requests: 5, duplicates: 1, notFound: 2, otherErrors: 0, retries: 0, backoffMs: 0, limiterWaitMs: 0, cache: {}, duplicatePaths: [], notFoundPaths: [], slowest: [] },
      },
    },
  };
  writeFileSync(join(runsDir, id, "transcripts", `${us[0]!.id}.json`), JSON.stringify(tr));
  const g = await gradeRun(runsDir, id, all, { judge: null, maxAgeDays: 3650, strictStale: false, now: new Date("2026-11-25T01:00:00Z"), detWeight: 0.6, passThreshold: 0.7, maxAnswerChars: 6000 }, () => {});
  assert.equal(g.results[0]!.profile?.turnLimitReached, true);
  assert.equal(g.results[0]!.profile?.samsungRequests, 5);
  assert.equal(g.results[0]!.profile?.notFound, 2);
  assert.equal(g.results[0]!.profile?.failedToolCalls, 1);
});
