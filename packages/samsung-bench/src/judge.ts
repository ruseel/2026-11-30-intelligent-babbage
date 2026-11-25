/**
 * LLM-as-judge over the task rubric, via any OpenAI-compatible /chat/completions endpoint.
 *
 * Env: JUDGE_API_KEY (falls back to OPENAI_API_KEY), JUDGE_BASE_URL (default https://api.openai.com/v1),
 *      JUDGE_MODEL (default gpt-4.1-mini), JUDGE_TIMEOUT_MS (default 60000), JUDGE_TEMPERATURE (default 0).
 * Without a key the judge is skipped and scores are deterministic-only.
 */
import type { JudgeResult, Task } from "./types.ts";

export type JudgeConfig = { apiKey?: string; baseUrl: string; model: string; timeoutMs: number; temperature: number };

export function judgeConfigFromEnv(env: NodeJS.ProcessEnv = process.env): JudgeConfig {
  return {
    apiKey: env.JUDGE_API_KEY ?? env.OPENAI_API_KEY,
    baseUrl: (env.JUDGE_BASE_URL ?? "https://api.openai.com/v1").replace(/\/+$/, ""),
    model: env.JUDGE_MODEL ?? "gpt-4.1-mini",
    timeoutMs: Number(env.JUDGE_TIMEOUT_MS ?? 60_000),
    temperature: Number(env.JUDGE_TEMPERATURE ?? 0),
  };
}

const SYSTEM = `You are a strict grader for a benchmark of shopping assistants that answer questions about Samsung products sold on samsung.com/us.
You get: the user's question, a persona summary, the ground-truth facts (verified ones are authoritative as of their fetch time; UNVERIFIED ones are only hints and must not be used to penalize), a rubric, and the assistant's answer.
Score each rubric criterion 0, 1 or 2 (0 = fails, 1 = partly, 2 = fully). Contradicting a verified fact is a 0 on "grounded". Hedging that a value may have changed since the fetch time is fine.
The question, persona and answer may be in Korean: grade the content the same way in any language (a correct Korean answer is as good as an English one), and for a Korean-speaking persona an answer in natural Korean counts toward persona_fit.
Reply with ONLY a JSON object: {"criteria":[{"id":"<criterion id>","score":0|1|2,"reason":"<one sentence>"}],"comment":"<one or two sentences>"}`;

export function buildJudgePrompt(task: Task, answer: string): string {
  const facts = task.expected_facts.map((f) => {
    const v = f.kind === "number" ? `${f.value}${f.unit ? " " + f.unit : ""}` : f.kind === "set" ? f.values.join(", ") : f.kind === "enum" ? f.value : "";
    return `- [${f.verified ? "VERIFIED" : "UNVERIFIED"}${f.volatile ? ", volatile" : ""}] ${f.description}${v ? ` (value: ${v})` : ""}; source ${f.source_url} fetched ${f.fetched_at}${f.evidence ? `; evidence: "${f.evidence.replace(/\n/g, " / ").slice(0, 240)}"` : ""}`;
  });
  const rubric = task.rubric.map((r) => `- ${r.id}: ${r.description}`);
  return [
    `QUESTION:\n${task.question}`,
    `PERSONA (${task.persona.age}, ${task.persona.occupation.replace(/_/g, " ")}, ${task.persona.city}${task.persona.country === "대한민국" ? ", 대한민국" : `, ${task.persona.state}`}):\n${task.persona.persona}\nWhy they ask: ${task.persona.motivation}`,
    `GROUND TRUTH FACTS:\n${facts.join("\n")}`,
    task.notes ? `NOTES:\n${task.notes}` : "",
    `RUBRIC:\n${rubric.join("\n")}`,
    `ASSISTANT ANSWER:\n<<<\n${answer}\n>>>`,
  ].filter(Boolean).join("\n\n");
}

/** Lenient JSON extraction: models sometimes wrap JSON in prose or code fences. */
export function parseJudgeJson(text: string): { criteria: { id: string; score: number; reason: string }[]; comment?: string } {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/.exec(text)?.[1];
  const candidate = fenced ?? text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  const obj = JSON.parse(candidate);
  if (!Array.isArray(obj.criteria)) throw new Error("judge JSON has no criteria array");
  return obj;
}

export async function judge(task: Task, answer: string, cfg: JudgeConfig, fetchImpl: typeof fetch = fetch): Promise<JudgeResult> {
  if (!cfg.apiKey) return { status: "skipped", comment: "no JUDGE_API_KEY / OPENAI_API_KEY set" };
  try {
    const res = await fetchImpl(`${cfg.baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${cfg.apiKey}` },
      body: JSON.stringify({
        model: cfg.model,
        temperature: cfg.temperature,
        messages: [{ role: "system", content: SYSTEM }, { role: "user", content: buildJudgePrompt(task, answer) }],
      }),
      signal: AbortSignal.timeout(cfg.timeoutMs),
    });
    if (!res.ok) return { status: "error", model: cfg.model, error: `HTTP ${res.status}: ${(await res.text()).slice(0, 300)}` };
    const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const content = body.choices?.[0]?.message?.content ?? "";
    const parsed = parseJudgeJson(content);
    const byId = new Map(parsed.criteria.map((c) => [c.id, c]));
    const criteria = task.rubric.map((r) => {
      const c = byId.get(r.id);
      const score = Math.max(0, Math.min(2, Math.round(Number(c?.score ?? 0))));
      return { id: r.id, score, max: 2, reason: c?.reason ?? "(criterion missing from judge output: scored 0)" };
    });
    let num = 0, den = 0;
    for (const r of task.rubric) { const w = r.weight ?? 1; den += 2 * w; num += w * criteria.find((c) => c.id === r.id)!.score; }
    return { status: "ok", model: cfg.model, criteria, score: den ? num / den : 0, ...(parsed.comment ? { comment: parsed.comment } : {}) };
  } catch (e) {
    return { status: "error", model: cfg.model, error: e instanceof Error ? e.message : String(e) };
  }
}
