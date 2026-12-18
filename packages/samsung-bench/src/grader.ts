/** Grades transcripts: deterministic fact checks first, then the optional LLM judge, then the combined score. */
import { findSamsungUrls, gradeFacts } from "./checks.ts";
import { assessCodemode, codemodeJudgeSection } from "./codemode.ts";
import { judge, weightedCriteriaScore, type JudgeConfig } from "./judge.ts";
import type { JudgeResult, Task, TaskResult, Transcript } from "./types.ts";

export type GradeOptions = {
  judge: JudgeConfig | null;
  maxAgeDays: number;
  strictStale: boolean;
  now: Date;
  /** Weight of the deterministic part when the judge ran (default 0.6). */
  detWeight: number;
  passThreshold: number;
  /** Only the first N chars of an answer are graded, so dumping text cannot buy facts (default 6000). */
  maxAnswerChars: number;
  fetchImpl?: typeof fetch;
};

export async function gradeTranscript(task: Task, t: Transcript, o: GradeOptions): Promise<TaskResult> {
  const failReasons: string[] = [];
  const answerFull = t.response?.answer ?? "";
  const answer = answerFull.slice(0, o.maxAnswerChars);
  if (answerFull.length > o.maxAnswerChars) failReasons.push(`answer truncated to ${o.maxAnswerChars} chars for grading (was ${answerFull.length})`);
  const det = gradeFacts(task.expected_facts, answer, { maxAgeDays: o.maxAgeDays, strictStale: o.strictStale, now: o.now });
  const found = findSamsungUrls(answer, t.response?.citations ?? []);
  const citation = { required: task.require_source_url === true, found, ok: task.require_source_url !== true || found.length > 0 };

  const codemode = assessCodemode(task, t.response?.trace, t.adapter);
  let jr: JudgeResult = { status: "skipped", comment: "judge disabled" };
  if (t.status !== "ok") jr = { status: "skipped", comment: `agent ${t.status}` };
  else if (o.judge) jr = await judge(task, answer, o.judge, o.fetchImpl, { maxAgeDays: o.maxAgeDays, strictStale: o.strictStale, now: o.now },
    task.codemode ? codemodeJudgeSection(task, t.response?.trace, t.adapter) : undefined);
  // No script to judge (mock self-test): codemode_filter is excluded from the judge score, like stale criteria.
  if (codemode?.status === "skipped" && jr.status === "ok" && jr.criteria?.some((c) => c.id === "codemode_filter")) {
    const keep = new Set(jr.criteria.map((c) => c.id).filter((id) => id !== "codemode_filter"));
    jr = { ...jr, rawScore: jr.rawScore ?? jr.score, score: weightedCriteriaScore(task.rubric, jr.criteria, keep) ?? jr.score };
  }
  else if (o.judge === null) jr = { status: "skipped", comment: "judge disabled (--no-judge or no key)" };

  let score: number;
  if (t.status !== "ok") { score = 0; failReasons.push(`agent ${t.status}: ${t.error ?? ""}`.trim()); }
  else if (jr.status === "ok" && det.score !== null) score = o.detWeight * det.score + (1 - o.detWeight) * jr.score!;
  else if (jr.status === "ok") score = jr.score!;
  else score = det.score ?? 0;
  if (!citation.ok) { score = Math.max(0, score - 0.1); failReasons.push("no samsung.com source URL cited (-0.1)"); }

  const criticalFails = det.facts.filter((f) => f.critical && f.status === "fail");
  for (const f of criticalFails) failReasons.push(`critical fact failed: ${f.id}`);
  if (codemode?.status === "fail") failReasons.push(`codemode filtering failed: ${codemode.detail}`);
  if (score < o.passThreshold) failReasons.push(`score ${score.toFixed(2)} < ${o.passThreshold}`);
  const pass = t.status === "ok" && criticalFails.length === 0 && codemode?.status !== "fail" && score >= o.passThreshold && citation.ok;
  return { taskId: task.id, category: task.category, status: t.status, latencyMs: t.latencyMs, deterministic: det, citation, judge: jr, ...(codemode ? { codemode } : {}), score, pass, failReasons: pass ? [] : failReasons };
}
