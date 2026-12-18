/**
 * Codemode trace assessment for tasks that declare a codemode requirement (the spec-filter suite).
 *
 * The question those tasks ask is a threshold filter ("which of these phones have a main display over
 * 6.7 inches?"), and the point is whether the agent gathers the spec values and filters them in code
 * instead of eyeballing marketing copy. Deterministically we can check the shape of that work from the
 * transcript trace: a codemode script exists, it calls the Samsung data tools, and it compares gathered
 * values against the task's thresholds inside a filter/loop. Whether it parsed the right field (main
 * display full-rectangle inches, not the cover display or rounded corners; typical battery capacity,
 * not rated) and used the right boundary operator is semantic, so the judge also receives the script
 * and scores the `codemode_filter` rubric criterion. A script that merely prints every spec and lets
 * the model filter in prose fails here: no threshold comparison in code.
 *
 * Mock adapters carry no script by construction; they are the grader self-test, so they are skipped,
 * not failed. Any other adapter with no codemode script in its trace fails: not using codemode is
 * exactly what the suite measures.
 */
import type { CodemodeAssessment, Task } from "./types.ts";

/** Codemode scripts recorded in a transcript trace, in order. */
export function codemodeScripts(trace: unknown[] | undefined): string[] {
  const out: string[] = [];
  const push = (code: unknown) => { if (typeof code === "string" && code.trim()) out.push(code); };
  const fromContent = (content: unknown) => {
    const items = typeof content === "string" ? safeParse(content) : content;
    if (!Array.isArray(items)) return;
    for (const item of items) {
      if (item && typeof item === "object" && (item as any).type === "toolCall" && (item as any).name === "codemode") {
        push((item as any).arguments?.code);
      }
    }
  };
  for (const entry of trace ?? []) {
    if (!entry || typeof entry !== "object") continue;
    const e = entry as any;
    if (e.type === "codemode_script") push(e.code);
    else if (e.type === "toolCall" && e.name === "codemode") push(e.arguments?.code);
    else if ("content" in e) fromContent(e.content);
  }
  return out;
}

function safeParse(text: string): unknown {
  try { return JSON.parse(text); } catch { return undefined; }
}

const FILTERING = /\.filter\s*\(|\bfor\s*\(|\bfor\s+await\b|\.forEach\s*\(|\.reduce\s*\(|\.flatMap\s*\(/;

/** A comparison of some value against this threshold literal, either side (`x > 6.7`, `6.7 < x`, `x >= 4900`). */
function comparesThreshold(code: string, threshold: number): boolean {
  const lit = String(threshold).replace(".", "\\.");
  return new RegExp(`(?:>=|<=|>|<|===|!==|==|!=)\\s*${lit}(?![\\d.])|(?<![\\d.])${lit}(?![\\d.])\\s*(?:>=|<=|>|<|===|!==|==|!=)`).test(code);
}

export function assessCodemode(task: Task, trace: unknown[] | undefined, adapter: string): CodemodeAssessment | undefined {
  const req = task.codemode;
  if (!req) return undefined;
  const scripts = codemodeScripts(trace);
  const code = scripts.join("\n");
  const toolsUsed = [...new Set([...code.matchAll(/\bsamsung_[a-z0-9_]+\b/g)].map((m) => m[0]))].sort();
  const thresholdsFound = req.thresholds.filter((t) => comparesThreshold(code, t));
  const base = { scripts: scripts.length, toolsUsed, thresholdsFound };
  if (adapter.startsWith("mock:")) {
    return { ...base, status: "skipped", detail: "mock adapter: no codemode script by construction (grader self-test)" };
  }
  if (!scripts.length) {
    return { ...base, status: "fail", detail: "no codemode script in the trace: the filtering was not done in code" };
  }
  const missing: string[] = [];
  if (!req.toolsAny.some((t) => toolsUsed.includes(t))) missing.push(`calls none of ${req.toolsAny.join("/")}`);
  for (const t of req.toolsAll ?? []) if (!toolsUsed.includes(t)) missing.push(`never calls ${t}`);
  if (!FILTERING.test(code)) missing.push("no filter/loop over the gathered values");
  const missingThresholds = req.thresholds.filter((t) => !thresholdsFound.includes(t));
  if (missingThresholds.length) missing.push(`no comparison against threshold(s) ${missingThresholds.join(", ")}`);
  if (missing.length) return { ...base, status: "fail", detail: `codemode script ${missing.join("; ")}` };
  return {
    ...base,
    status: "pass",
    detail: `${scripts.length} codemode script(s) call ${toolsUsed.join(", ")} and filter against ${thresholdsFound.join(", ")}`,
  };
}

/** The script excerpt the judge sees for the codemode_filter criterion (bounded; the trace keeps the full script). */
export function codemodeJudgeSection(task: Task, trace: unknown[] | undefined, adapter: string): string {
  if (!task.codemode) return "";
  const assessment = assessCodemode(task, trace, adapter);
  const scripts = codemodeScripts(trace);
  if (!scripts.length) {
    return `CODEMODE TRACE: no codemode script was recorded (${assessment?.detail ?? "no trace"}). Score codemode_filter 0 unless the deterministic assessment says it was skipped, in which case that criterion is excluded from the score.`;
  }
  const joined = scripts.map((s, i) => `--- script ${i + 1} ---\n${s}`).join("\n");
  const excerpt = joined.length > 6000 ? `${joined.slice(0, 6000)}\n[script truncated for the judge; ${joined.length} chars total]` : joined;
  return [
    `CODEMODE TRACE (deterministic assessment: ${assessment?.status} — ${assessment?.detail}):`,
    "Judge codemode_filter from this code: it must gather the candidates' spec values with the Samsung tools and filter them in code against the question's threshold(s), parsing the right field (main/unfolded display full-rectangle inches, not cover/sub display or rounded corners; typical battery capacity in mAh, not rated/minimum) with the boundary operator the question states (over vs at least). Printing all specs and filtering in prose, hard-coding the answer set, or comparing the wrong field is 0; gathering and comparing in code with a minor slip (e.g. one candidate fetched separately) is 1.",
    `<<<CODE\n${excerpt}\nCODE>>>`,
  ].join("\n");
}
