/** Benchmark data model. Tasks are JSON files in tasks/; see README "Task format". */

export type FactBase = {
  /** Unique within the task, e.g. "price_256gb". */
  id: string;
  /** Human description shown to the judge and in reports. */
  description: string;
  /** Only verified facts are graded deterministically. Unverified facts are shown to the judge as non-binding context. */
  verified: boolean;
  /** Prices, promos, stock, delivery dates, review counts: change often. Volatile facts go stale after GT_MAX_AGE_DAYS. */
  volatile: boolean;
  /** Relative weight in the deterministic score (default 1). */
  weight?: number;
  /** A critical fact must pass for the task to pass, whatever the score. */
  critical?: boolean;
  /** samsung.com/us page the value came from. */
  source_url: string;
  /** ISO-8601 UTC time the source was fetched. */
  fetched_at: string;
  /** Verbatim text from the source that supports the value. */
  evidence: string;
  /** File under ground-truth/raw/ holding the fetched content. */
  evidence_file?: string;
  /** Why it is unverified, when verified=false. */
  note?: string;
  /** How scripts/refresh-ground-truth.ts re-derives this fact from live samsung.com. */
  refresh?: RefreshBinding;
};

/**
 * next_data: a field of the buy page's __NEXT_DATA__ product list (props.pageProps.productData.products), filtered by
 *   family (familyMktName), carrier (attributes.Carrier; "none" = attribute absent) and storage (attributes.Storage).
 *   Fields: currentPrice, msrpPrice, savings (msrp - current), stock ("Y" when every matching SKU has stockFlag Y),
 *   deliveryDate (most common), colors, storages, starRating, reviewCount.
 * page_text: the page's text (tags stripped, entities decoded) must still contain `contains`.
 */
export type RefreshBinding =
  | { kind: "next_data"; page: string; family: string; carrier?: string; storage?: string; field: "currentPrice" | "msrpPrice" | "savings" | "stock" | "deliveryDate" | "colors" | "storages" | "starRating" | "reviewCount" }
  | { kind: "page_text"; url: string; contains: string };

/** A number in the answer within tolerance. `near` (optional) requires one of these words within `window` chars of the number. */
export type NumberFact = FactBase & {
  kind: "number";
  value: number;
  /** Absolute tolerance (default 0.01). */
  tolerance?: number;
  /** Relative tolerance, e.g. 0.05 = ±5%. Used when larger than `tolerance`. */
  tolerance_pct?: number;
  unit?: string;
  near?: string[];
  window?: number;
};

/** Each value (or one of its aliases) must appear in the answer. `min` = how many must appear (default all). */
export type SetFact = FactBase & {
  kind: "set";
  values: string[];
  aliases?: Record<string, string[]>;
  min?: number;
};

/** One value must be stated; optional `forbidden` values must not appear (catches wrong picks). */
export type EnumFact = FactBase & {
  kind: "enum";
  value: string;
  aliases?: string[];
  forbidden?: string[];
};

/** A JS regex that must match (or, with `negate`, must not match) the answer. */
export type RegexFact = FactBase & {
  kind: "regex";
  pattern: string;
  flags?: string;
  negate?: boolean;
};

/** Case-insensitive substring; `any_of` = at least one must appear. */
export type ContainsFact = FactBase & {
  kind: "contains";
  any_of: string[];
};

export type ExpectedFact = NumberFact | SetFact | EnumFact | RegexFact | ContainsFact;

export type RubricCriterion = {
  id: string;
  /** What a 2/2 answer does. */
  description: string;
  weight?: number;
};

export type PersonaRef = {
  dataset: "nvidia/Nemotron-Personas-USA" | "nvidia/Nemotron-Personas-Korea";
  uuid: string;
  row_offset: number;
  age: number;
  sex: string;
  occupation: string;
  /** US: city. Korea: district ("서울-노원구"). */
  city: string;
  /** US: state. Korea: province ("서울"). */
  state: string;
  /** Korea only: "대한민국". */
  country?: string;
  /** One-paragraph persona text from the dataset (`persona` field). */
  persona: string;
  /** Benchmark author's note on why this persona asks this question. */
  motivation: string;
};

export type Task = {
  id: string;
  title: string;
  category: "price_deals" | "options" | "specs" | "spec_comparison" | "availability" | "reviews" | "trade_in" | "accessibility" | "faq" | "offers";
  question: string;
  persona: PersonaRef;
  /** Suite language of the question (default "en"). */
  lang?: "en" | "ko";
  /** samsung.com storefront the answer must be about. */
  site: "us";
  products: string[];
  expected_facts: ExpectedFact[];
  rubric: RubricCriterion[];
  /** All source URLs used for the ground truth. */
  sources: string[];
  /** true when every critical fact is verified. */
  verified: boolean;
  /** Whether the answer must contain at least one samsung.com URL. */
  require_source_url?: boolean;
  /** Free-form notes (promo windows etc.). */
  notes?: string;
};

/** What the runner sends to an agent under test. */
export type AgentRequest = {
  taskId: string;
  question: string;
  /** Persona summary, so agents can tailor tone; agents may ignore it. */
  persona: { summary: string; age: number; occupation: string; location: string };
  site: "us";
};

/** What an adapter returns. Only `answer` is required. */
export type AgentResponse = {
  answer: string;
  /** URLs the agent says it used. Also scraped from `answer`. */
  citations?: string[];
  /** Anything the adapter wants saved in the transcript (tool calls, model messages, usage...). */
  trace?: unknown[];
  usage?: { inputTokens?: number; outputTokens?: number; costUsd?: number };
};

export type Adapter = {
  name: string;
  ask(req: AgentRequest, opts: { signal: AbortSignal; timeoutMs: number }): Promise<AgentResponse>;
  close?(): Promise<void>;
};

export type Transcript = {
  runId: string;
  taskId: string;
  adapter: string;
  request: AgentRequest;
  startedAt: string;
  finishedAt: string;
  latencyMs: number;
  status: "ok" | "error" | "timeout";
  error?: string;
  response?: AgentResponse;
};

export type FactResult = {
  id: string;
  kind: ExpectedFact["kind"];
  description: string;
  status: "pass" | "fail" | "skipped_unverified" | "skipped_stale";
  weight: number;
  critical: boolean;
  detail: string;
};

export type JudgeResult = {
  status: "ok" | "skipped" | "error";
  model?: string;
  criteria?: { id: string; score: number; max: number; reason: string }[];
  score?: number;
  comment?: string;
  error?: string;
};

export type TaskResult = {
  taskId: string;
  category: Task["category"];
  status: Transcript["status"];
  latencyMs: number;
  deterministic: { score: number | null; passed: number; graded: number; facts: FactResult[] };
  citation: { required: boolean; found: string[]; ok: boolean };
  judge: JudgeResult;
  /** Combined 0..1 score; see README "Scoring". */
  score: number;
  pass: boolean;
  failReasons: string[];
};
