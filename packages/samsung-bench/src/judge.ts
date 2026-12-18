/**
 * LLM-as-judge over the task rubric, via any OpenAI-compatible /chat/completions endpoint.
 *
 * Env: JUDGE_API_KEY (falls back to OPENAI_API_KEY), JUDGE_BASE_URL (default https://api.openai.com/v1),
 *      JUDGE_MODEL (default gpt-4.1-mini), JUDGE_TIMEOUT_MS (default 60000), JUDGE_TEMPERATURE (default 0).
 * Without a key the judge is skipped and scores are deterministic-only.
 *
 * Volatile facts whose collection time has expired are labeled STALE. They must not be used to penalize
 * (an answer that reports today's price is not wrong for disagreeing with an expired price). After the model
 * returns, criteria that would punish only those expired facts (typically `grounded`) are dropped from the
 * official score and listed on `staleExcluded`.
 */
import { collectionTime, gradeFacts, isStaleFact, type DeterministicOptions } from "./checks.ts";
import type { ExpectedFact, JudgeResult, RubricCriterion, Task } from "./types.ts";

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

export const JUDGE_SYSTEM = `You are a strict grader for a benchmark of shopping assistants that answer questions about Samsung products sold on samsung.com/us.
You get: the user's question, a persona summary, the ground-truth facts, a rubric, and the assistant's answer. Some tasks also include a CODEMODE TRACE section with the code the assistant ran; score the codemode_filter criterion from that code, not from the answer prose.
Fact labels: VERIFIED facts are authoritative as of their collection time. UNVERIFIED facts are only hints and must not be used to penalize. STALE facts are volatile values whose collection time has expired (for example an old price). STALE facts are historical context only and must not be used to penalize. An answer that reports a different current price, stock, promo, or review figure than a STALE fact is not a contradiction.
Score each rubric criterion 0, 1 or 2 (0 = fails, 1 = partly, 2 = fully). Contradicting a VERIFIED fact is a 0 on "grounded". Disagreeing with a STALE or UNVERIFIED fact is not. Hedging that a value may have changed since the collection time is fine.
The question, persona and answer may be in Korean: grade the content the same way in any language (a correct Korean answer is as good as an English one), and for a Korean-speaking persona an answer in natural Korean counts toward persona_fit.
Reply with ONLY a JSON object: {"criteria":[{"id":"<criterion id>","score":0|1|2,"reason":"<one sentence>"}],"comment":"<one or two sentences>"}`;

/** Storefront wording per site; us keeps JUDGE_SYSTEM as is. */
const SITE_JUDGE: Record<Exclude<Task["site"], "us">, { store: string; lang: string; langLine?: string }> = {
  jp: { store: "samsung.com/jp (Samsung Japan; prices in JPY, tax included)", lang: "Japanese" },
  cn: { store: "samsung.com.cn (Samsung China; prices in CNY)", lang: "Simplified Chinese" },
  ca: {
    store: "samsung.com/ca (Samsung Canada; prices in CAD before sales tax)",
    lang: "English",
    langLine: "The question, persona and answer are in English; the persona lives in Canada, so an answer about the Canadian store in clear English (CAD prices) counts toward persona_fit.",
  },
  ca_fr: { store: "samsung.com/ca_fr (Samsung Canada, French storefront; prices in CAD before sales tax)", lang: "French" },
  de: { store: "samsung.com/de (Samsung Germany; prices in EUR including 19 % VAT)", lang: "German" },
  fr: { store: "samsung.com/fr (Samsung France; prices in EUR including 20 % VAT)", lang: "French" },
  il: { store: "samsung.com/il (Samsung Israel; prices in ILS including 18 % VAT)", lang: "Hebrew" },
  in: {
    store: "samsung.com/in (Samsung India; prices in INR including 18 % GST)",
    lang: "English",
    langLine: "The question, persona and answer are in English; the persona lives in India, so an answer about the Indian store in clear English (INR prices) counts toward persona_fit.",
  },
  it: { store: "samsung.com/it (Samsung Italy; prices in EUR including 22 % VAT)", lang: "Italian" },
  au: {
    store: "samsung.com/au (Samsung Australia; prices in AUD including 10 % GST)",
    lang: "English",
    langLine: "The question, persona and answer are in English; the persona lives in Australia, so an answer about the Australian store in clear English (AUD prices, GST included) counts toward persona_fit.",
  },
  tr: { store: "samsung.com/tr (Samsung Türkiye; prices in TRY including 20 % KDV)", lang: "Turkish" },
  za: { store: "samsung.com/za (Samsung South Africa; prices in ZAR including 15 % VAT)", lang: "English" },
  id: { store: "samsung.com/id (Samsung Indonesia; prices in IDR including 11 % PPN)", lang: "Indonesian" },
  es: { store: "samsung.com/es (Samsung Spain; prices in EUR including 21 % VAT)", lang: "Spanish" },
  sa: { store: "samsung.com/sa (Samsung Saudi Arabia; prices in SAR including 15 % VAT)", lang: "Arabic" },
  sa_en: {
    store: "samsung.com/sa_en (Samsung Saudi Arabia, English; prices in SAR including 15 % VAT)",
    lang: "English",
    langLine: "The question, persona and answer are in English; the persona lives in Saudi Arabia, so an answer about the Saudi store in clear English (SAR prices, VAT included) counts toward persona_fit.",
  },
  mx: { store: "samsung.com/mx (Samsung México; prices in MXN including 16 % IVA)", lang: "Spanish" },
  ch: { store: "samsung.com/ch (Samsung Switzerland; prices in CHF including 8.1 % VAT)", lang: "German" },
  ch_fr: { store: "samsung.com/ch_fr (Samsung Switzerland, French storefront; prices in CHF including 8.1 % VAT)", lang: "French" },
  se: { store: "samsung.com/se (Samsung Sverige; prices in SEK including 25 % moms)", lang: "Swedish" },
  ae: {
    store: "samsung.com/ae (Samsung United Arab Emirates; prices in AED including 5 % VAT)",
    lang: "English",
    langLine: "The question, persona and answer are in English; the persona lives in the United Arab Emirates, so an answer about the Emirati store in clear English (AED prices, VAT included) counts toward persona_fit.",
  },
  ae_ar: {
    store: "samsung.com/ae_ar (Samsung United Arab Emirates, Arabic; prices in AED including 5 % VAT)",
    lang: "Arabic",
    langLine: "The question, persona and answer are in Arabic; the persona lives in the United Arab Emirates, so an answer about the Emirati store in clear Arabic (AED prices, VAT included) counts toward persona_fit.",
  },
  no: { store: "samsung.com/no (Samsung Norway; prices in NOK including 25 % VAT)", lang: "Norwegian" },
  sg: {
    store: "samsung.com/sg (Samsung Singapore; prices in SGD including 9 % GST)",
    lang: "English",
    langLine: "The question, persona and answer are in English; the persona lives in Singapore, so an answer about the Singapore store in clear English (SGD prices, GST included) counts toward persona_fit.",
  },
  uk: {
    store: "samsung.com/uk (Samsung UK; prices in GBP including 20 % VAT)",
    lang: "English",
    langLine: "The question, persona and answer are in English; the persona lives in the United Kingdom, so an answer about the UK store in clear English (GBP prices, VAT included) counts toward persona_fit.",
  },
  br: { store: "shop.samsung.com/br (Samsung Brazil; prices in BRL, Brazilian taxes embedded)", lang: "Portuguese" },
  nl: { store: "samsung.com/nl (Samsung Netherlands; prices in EUR including 21 % VAT)", lang: "Dutch" },
  pl: { store: "samsung.com/pl (Samsung Poland; prices in PLN including 23 % VAT)", lang: "Polish" },
  be: { store: "samsung.com/be (Samsung Belgium; prices in EUR including 21 % VAT)", lang: "Dutch" },
  be_fr: { store: "samsung.com/be_fr (Samsung Belgium, French storefront; prices in EUR including 21 % VAT)", lang: "French" },
  ie: {
    store: "shop.samsung.com/ie (Samsung Ireland; prices in EUR including 23 % VAT)",
    lang: "English",
    langLine: "The question, persona and answer are in English; the persona lives in Ireland, so an answer about the Irish store in clear English (EUR prices, VAT included) counts toward persona_fit.",
  },
  at: { store: "samsung.com/at (Samsung Austria; prices in EUR including 20 % VAT)", lang: "German" },
  ph: {
    store: "samsung.com/ph (Samsung Philippines; prices in PHP including 12 % VAT)",
    lang: "English",
    langLine: "The question, persona and answer are in English; the persona lives in the Philippines, so an answer about the Philippine store in clear English (PHP prices, VAT included) counts toward persona_fit.",
  },
  vn: { store: "samsung.com/vn (Samsung Vietnam; prices in VND including 8 % VAT)", lang: "Vietnamese" },
  my: {
    store: "samsung.com/my (Samsung Malaysia; prices in MYR, no separable tax)",
    lang: "English",
    langLine: "The question, persona and answer are in English; the persona lives in Malaysia, so an answer about the Malaysian store in clear English (MYR prices) counts toward persona_fit.",
  },
  hk: { store: "samsung.com/hk (Samsung Hong Kong; prices in HKD, no sales tax)", lang: "Chinese (Traditional)" },
  hk_en: {
    store: "samsung.com/hk_en (Samsung Hong Kong; prices in HKD, no sales tax)",
    lang: "English",
    langLine: "The question, persona and answer are in English; the persona lives in Hong Kong, so an answer about the Hong Kong store in clear English (HKD prices) counts toward persona_fit.",
  },
  ro: { store: "samsung.com/ro (Samsung Romania; prices in RON including 21 % VAT)", lang: "Romanian" },
  pk: { store: "samsung.com/pk (Samsung Pakistan; prices in PKR including 17 % GST)", lang: "English" },
  eg: { store: "samsung.com/eg (Samsung Egypt; prices in EGP including 14 % VAT)", lang: "English" },
  th: { store: "samsung.com/th (Samsung Thailand; prices in THB including 7 % VAT)", lang: "Thai" },
  co: { store: "samsung.com/co (Samsung Colombia; prices in COP including 19 % IVA)", lang: "Spanish" },
  tw: { store: "samsung.com/tw (Samsung Taiwan; prices in TWD including 5 % VAT)", lang: "Chinese (Traditional)" },
  ar: { store: "shop.samsung.com/ar (Samsung Argentina; prices in ARS including 21 % IVA)", lang: "Spanish" },
  dk: { store: "samsung.com/dk (Samsung Denmark; prices in DKK including 25 % moms)", lang: "Danish" },
  fi: { store: "samsung.com/fi (Samsung Suomi; prices in EUR including 25.5 % ALV)", lang: "Finnish" },
  cz: { store: "samsung.com/cz (Samsung Czechia; prices in CZK including 21 % VAT)", lang: "Czech" },
  pe: { store: "samsung.com/pe (Samsung Perú; prices in PEN including 18 % IGV)", lang: "Spanish" },
  n_africa: { store: "samsung.com/n_africa (Samsung North Africa — Algeria, Morocco, Tunisia; prices in MAD including 20 % VAT)", lang: "French" },
  cl: { store: "samsung.com/cl (Samsung Chile; prices in CLP including 19 % IVA)", lang: "Spanish" },
  pt: { store: "samsung.com/pt (Samsung Portugal; prices in EUR including 23 % VAT)", lang: "Portuguese" },
  kz: { store: "samsung.com/kz_ru (Samsung Kazakhstan; prices in KZT including 16 % VAT)", lang: "Russian" },
  hr: { store: "samsung.com/hr (Samsung Croatia; prices in EUR including 25 % VAT)", lang: "Croatian" },
  lt: { store: "samsung.com/lt (Samsung Lithuania; prices in EUR including 21 % VAT)", lang: "Lithuanian" },
  levant_ar: { store: "samsung.com/levant_ar (Samsung Jordan; prices in JOD, no VAT rate evidenced on the live pages)", lang: "Arabic" },
  gr: { store: "samsung.com/gr (Samsung Greece; prices in EUR including 24 % VAT)", lang: "Greek" },
  hu: { store: "samsung.com/hu (Samsung Hungary; prices in HUF including 27 % VAT)", lang: "Hungarian" },
  ua: { store: "samsung.com/ua (Samsung Ukraine; prices in UAH including 20 % VAT)", lang: "Ukrainian" },
  latin: { store: "shop.samsung.com/latin/ecu/ec (Samsung Latin America, Ecuador view; prices in USD including IVA)", lang: "Spanish" },
  si: { store: "samsung.com/si (Samsung Slovenia; prices in EUR including 22 % VAT)", lang: "Slovenian" },
  levant: { store: "samsung.com/levant (Samsung Jordan; prices in JOD, no VAT rate evidenced on the live pages)", lang: "English" },
  lv: { store: "samsung.com/lv (Samsung Latvia; prices in EUR including 21 % VAT)", lang: "Latvian" },
  ee: { store: "samsung.com/ee (Samsung Estonia; prices in EUR including 24 % VAT)", lang: "Estonian" },
  iq_ar: { store: "samsung.com/iq_ar (Samsung Iraq; prices in IQD, Toko records iq-vat-tax 0.0 so no VAT is added)", lang: "Arabic" },
  iq_ku: { store: "samsung.com/iq_ku (Samsung Iraq, Kurdish edition; prices in IQD, no VAT in Iraq)", lang: "Kurdish" },
  nz: { store: "samsung.com/nz (Samsung New Zealand; prices in NZD including 15 % GST)", lang: "English" },
  sk: { store: "samsung.com/sk (Samsung Slovakia; prices in EUR including 23 % VAT)", lang: "Slovak" },
  bg: { store: "samsung.com/bg (Samsung Bulgaria; prices in EUR including 20 % VAT)", lang: "Bulgarian" },
  py: { store: "shop.samsung.com/latin/py (Samsung Paraguay; prices in PYG including 10 % IVA)", lang: "Spanish" },
};

/** The judge's system prompt for a task's storefront. */
export function judgeSystem(site: Task["site"] = "us"): string {
  if (site === "us") return JUDGE_SYSTEM;
  const { store, lang, langLine } = SITE_JUDGE[site];
  return JUDGE_SYSTEM.replace("samsung.com/us.", `${store}.`).replace(
    /The question, persona and answer may be in Korean:[^\n]*/,
    () => langLine ?? `The question, persona and answer may be in ${lang}: grade the content the same way in any language, and for a ${lang}-speaking persona an answer in natural ${lang} counts toward persona_fit.`,
  );
}

const factValue = (f: ExpectedFact): string =>
  f.kind === "number" ? `${f.value}${f.unit ? " " + f.unit : ""}` : f.kind === "set" ? f.values.join(", ") : f.kind === "enum" ? f.value : "";

export function factLabel(f: ExpectedFact, opts?: DeterministicOptions): "VERIFIED" | "UNVERIFIED" | "STALE" {
  if (!f.verified) return "UNVERIFIED";
  if (opts && isStaleFact(f, opts)) return "STALE";
  return "VERIFIED";
}

export function buildJudgePrompt(task: Task, answer: string, opts?: DeterministicOptions, codemodeSection?: string): string {
  const facts = task.expected_facts.map((f) => {
    const tag = factLabel(f, opts);
    const v = factValue(f);
    const collected = collectionTime(f);
    const staleNote = tag === "STALE" ? " Historical value only; do not penalize an answer that reports a different current value." : "";
    return `- [${tag}${f.volatile ? ", volatile" : ""}] ${f.description}${v ? ` (value: ${v})` : ""}; source ${f.source_url} collected ${collected}${f.evidence ? `; evidence: "${f.evidence.replace(/\n/g, " / ").slice(0, 240)}"` : ""}${staleNote}`;
  });
  const rubric = task.rubric.map((r) => `- ${r.id}: ${r.description}`);
  return [
    `QUESTION:\n${task.question}`,
    `PERSONA (${task.persona.age}, ${task.persona.occupation.replace(/_/g, " ")}, ${task.persona.city}${task.persona.country === "대한민국" ? ", 대한민국" : `, ${task.persona.state}`}):\n${task.persona.persona}\nWhy they ask: ${task.persona.motivation}`,
    `GROUND TRUTH FACTS:\n${facts.join("\n")}`,
    task.notes ? `NOTES:\n${task.notes}` : "",
    `RUBRIC:\n${rubric.join("\n")}`,
    codemodeSection ?? "",
    `ASSISTANT ANSWER:\n<<<\n${answer}\n>>>`,
  ].filter(Boolean).join("\n\n");
}

/** Weighted 0..1 score over a subset of rubric criteria. */
export function weightedCriteriaScore(rubric: RubricCriterion[], criteria: { id: string; score: number }[], only?: Set<string>): number | null {
  let num = 0, den = 0;
  for (const r of rubric) {
    if (only && !only.has(r.id)) continue;
    const w = r.weight ?? 1;
    den += 2 * w;
    num += w * (criteria.find((c) => c.id === r.id)?.score ?? 0);
  }
  return den ? num / den : null;
}

/** Facts that fail only because we forced stale volatile values to be graded. */
export function staleMismatches(task: Task, answer: string, opts: DeterministicOptions): string[] {
  const strict = gradeFacts(task.expected_facts, answer, { ...opts, strictStale: true });
  const normal = gradeFacts(task.expected_facts, answer, opts);
  const skipped = new Set(normal.facts.filter((f) => f.status === "skipped_stale").map((f) => f.id));
  return strict.facts.filter((f) => f.status === "fail" && skipped.has(f.id)).map((f) => f.id);
}

export function freshFails(task: Task, answer: string, opts: DeterministicOptions): string[] {
  return gradeFacts(task.expected_facts, answer, opts).facts.filter((f) => f.status === "fail").map((f) => f.id);
}

/** Criteria whose wording depends on a stale fact's recorded value or id (plus `grounded` when the only mismatches are stale). */
export function criteriaToExcludeForStale(task: Task, answer: string, opts: DeterministicOptions): { criteria: string[]; factIds: string[] } {
  const factIds = staleMismatches(task, answer, opts);
  if (!factIds.length || freshFails(task, answer, opts).length) return { criteria: [], factIds };
  const stale = task.expected_facts.filter((f) => factIds.includes(f.id) || isStaleFact(f, opts));
  const excluded = new Set<string>();
  if (task.rubric.some((r) => r.id === "grounded")) excluded.add("grounded");
  for (const r of task.rubric) {
    if (r.id === "grounded") continue;
    const text = r.description.toLowerCase();
    for (const f of stale) {
      if (f.kind === "number" && text.includes(String(f.value))) { excluded.add(r.id); break; }
      const blob = `${f.description} ${"evidence" in f && f.evidence ? f.evidence : ""} ${factValue(f)}`;
      const tokens = blob.match(/\$\s*[\d,.]+|\d{1,2}\s*\/\s*\d{1,2}|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2}\b/gi) ?? [];
      if (tokens.some((tok) => text.includes(tok.toLowerCase()))) { excluded.add(r.id); break; }
    }
  }
  return { criteria: [...excluded], factIds };
}

/** Official judge result: drop criteria that would punish only expired ground truth, and recompute the score. */
export function applyStaleJudgeExclusion(task: Task, answer: string, jr: JudgeResult, opts: DeterministicOptions): JudgeResult {
  if (jr.status !== "ok" || !jr.criteria) return jr;
  const { criteria: excluded, factIds } = criteriaToExcludeForStale(task, answer, opts);
  if (!excluded.length) return jr;
  const keep = new Set(jr.criteria.map((c) => c.id).filter((id) => !excluded.includes(id)));
  const score = weightedCriteriaScore(task.rubric, jr.criteria, keep);
  return {
    ...jr,
    rawScore: jr.score,
    score: score ?? jr.score,
    staleExcluded: { criteria: excluded, factIds },
  };
}

/** Lenient JSON extraction: models sometimes wrap JSON in prose or code fences. */
export function parseJudgeJson(text: string): { criteria: { id: string; score: number; reason: string }[]; comment?: string } {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/.exec(text)?.[1];
  const candidate = fenced ?? text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  const obj = JSON.parse(candidate);
  if (!Array.isArray(obj.criteria)) throw new Error("judge JSON has no criteria array");
  return obj;
}

export async function judge(task: Task, answer: string, cfg: JudgeConfig, fetchImpl: typeof fetch = fetch, staleOpts?: DeterministicOptions, codemodeSection?: string): Promise<JudgeResult> {
  if (!cfg.apiKey) return { status: "skipped", comment: "no JUDGE_API_KEY / OPENAI_API_KEY set" };
  try {
    const res = await fetchImpl(`${cfg.baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${cfg.apiKey}` },
      body: JSON.stringify({
        model: cfg.model,
        temperature: cfg.temperature,
        messages: [{ role: "system", content: judgeSystem(task.site) }, { role: "user", content: buildJudgePrompt(task, answer, staleOpts, codemodeSection) }],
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
    const score = weightedCriteriaScore(task.rubric, criteria) ?? 0;
    const jr: JudgeResult = { status: "ok", model: cfg.model, criteria, score, ...(parsed.comment ? { comment: parsed.comment } : {}) };
    return staleOpts ? applyStaleJudgeExclusion(task, answer, jr, staleOpts) : jr;
  } catch (e) {
    return { status: "error", model: cfg.model, error: e instanceof Error ? e.message : String(e) };
  }
}
