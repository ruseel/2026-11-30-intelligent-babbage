import type { QuestionProfile } from "./profile.ts";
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
  /** ISO-8601 UTC time this fact's value was collected from samsung.com. Used for staleness; falls back to fetched_at. */
  collectedAt?: string;
  /** Verbatim text from the source that supports the value. */
  evidence: string;
  /** File under ground-truth/raw/ holding the fetched content. */
  evidence_file?: string;
  /** Why it is unverified, when verified=false. */
  note?: string;
  /** How scripts/refresh-ground-truth.ts re-derives this fact from live samsung.com. */
  refresh?: RefreshBinding;
  /** regex / contains / enum / set: an occurrence in a negated clause ("在庫ありません", "not in stock", "没有货") does not count. */
  reject_negated?: boolean;
  /** JP / CN / CA / DE: where scripts/crosscheck-raw.ts re-reads the value in the raw HTTP body, without pi-durable-samsung. */
  raw?: RawBinding;
};

/**
 * An independent derivation of a fact from one raw GET body (see src/raw-crosscheck.ts for `select`). The expected value is
 * `equals` when set, else the fact's own value (number and enum facts).
 */
export type RawBinding = { url: string; select: string; equals?: RawValue };
export type RawValue = string | number | boolean | null | string[];

/**
 * next_data: a field of the buy page's __NEXT_DATA__ product list (props.pageProps.productData.products), filtered by
 *   family (familyMktName), carrier (attributes.Carrier; "none" = attribute absent) and storage (attributes.Storage).
 *   Fields: currentPrice, msrpPrice, savings (msrp - current), stock ("Y" when every matching SKU has stockFlag Y),
 *   deliveryDate (most common), colors, storages, starRating, reviewCount.
 * page_text: the page's text (tags stripped, entities decoded) must still contain `contains`.
 * library_product / library_offers / library_carrier_credit / library_trade_in_quote / library_reviews: pi-durable-samsung SamsungService views (getProduct, getOffers, getReviews; carrier credits are per SKU).
 * computed subtract: left fact minus right fact (same task), for a price gap.
 * computed min_is: live library prices for `candidates`; the claim holds when `expect` is uniquely cheapest.
 */
export type RefreshBinding =
  | { kind: "next_data"; page: string; family: string; carrier?: string; storage?: string; field: "currentPrice" | "msrpPrice" | "savings" | "stock" | "deliveryDate" | "colors" | "storages" | "carriers" | "carrierExclusiveColors" | "starRating" | "reviewCount" }
  | { kind: "page_text"; url: string; contains: string }
  | { kind: "library_product"; family: string; storage?: string; carrier?: string; color?: string; field: "currentPrice" | "msrpPrice" | "savings" | "monthlyPrice" | "inStock" | "delivery" | "badge" | "badgeEnds" }
  | { kind: "library_offers"; family: string; field: "maxInstantTradeInCredit" | "instantDiscount" | "cannotCombine" }
  | { kind: "library_carrier_credit"; family: string; sku: string; carrier: string; requiresTradeIn: boolean; plan?: string; field: "maxCredit" | "months" | "condition" | "excludesInstant" | "offered"; /** field "offered": the claim holds when the credit exists (default) or, with false, when it does not */ expectOffered?: boolean }
  | { kind: "library_trade_in_quote"; family: string; sku?: string; query: string; deviceName: string; field: "instantCredit" | "instantCrackedCredit" | "hasCrackedCredit" | "listedInInstant" | "listedInCarrier" | "carrierCredit" | "carrierTerms" | "matched"; carrier?: string; requiresTradeIn?: boolean; /** field "matched": the claim holds when the named device is in the catalog (default) or, with false, when it is not */ expectMatched?: boolean; /** field "listedInCarrier" / "listedInInstant": with false, the claim holds when the device is not listed */ expectListed?: boolean }
  | { kind: "library_reviews"; family: string; field: "average" | "count" | "recommendPercent" }
  | { kind: "computed"; op: "subtract"; left: string; right: string }
  | { kind: "computed"; op: "min_is"; expect: string; candidates: { family: string; name: string; storage?: string; carrier?: string }[] };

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
  /** Words that label other values (good vs fair vs maximum). With rivals, the label nearest the number, in its clause first, must be a `near` word. */
  rivals?: string[];
  /** Wrong values (a confusable device's credit, a pre-tax price): the fact fails when one appears near a `near` word. */
  forbidden?: number[];
};

/**
 * Each value (or one of its aliases) must appear in the answer. `min` = how many must appear (default all).
 * With `forbidden`, the set is exact: a forbidden value stated as qualifying fails the fact (naming it only to
 * explain that it is excluded / does not qualify is fine), and value matching becomes boundary-aware so that
 * e.g. "Galaxy S26" is not counted inside "Galaxy S26+" / "Galaxy S26 Ultra" / "Galaxy S26 FE".
 */
export type SetFact = FactBase & {
  kind: "set";
  values: string[];
  aliases?: Record<string, string[]>;
  min?: number;
  forbidden?: string[];
  forbidden_aliases?: Record<string, string[]>;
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

/** samsung.com storefronts with a tool set in pi-durable-samsung. */
export type Site = "us" | "jp" | "cn" | "ca" | "ca_fr" | "de" | "fr" | "in" | "it" | "mx" | "es" | "au" | "tr" | "ch" | "ch_fr" | "sa" | "sa_en" | "uk" | "br" | "id" | "nl" | "pl" | "be" | "be_fr" | "se" | "ie" | "il" | "ae" | "ae_ar" | "at" | "no" | "sg" | "ph" | "vn" | "my" | "hk" | "hk_en" | "za" | "ro" | "pk" | "th" | "co" | "tw" | "ar" | "dk" | "fi" | "cz" | "pe" | "n_africa" | "eg" | "cl" | "pt" | "kz" | "hr" | "lt" | "levant_ar" | "gr" | "hu" | "ua" | "latin" | "si" | "levant" | "lv" | "ee" | "iq_ar" | "iq_ku" | "nz" | "sk" | "bg" | "py";
export type PersonaRef = {
  /** "authored": written for the bench where no Nemotron-Personas dataset exists (China, Canada, Italy, Mexico, Spain, Australia, Türkiye, Switzerland, Saudi Arabia, Indonesia, Netherlands, Poland, Sweden, Ireland, Israel, United Arab Emirates, Norway, Philippines, Malaysia, Hong Kong, Romania, Pakistan, Thailand, Colombia, Taiwan, Argentina, Denmark, Finland, Czechia, Peru, Algeria, Egypt, Chile, Portugal, Kazakhstan, Croatia, Luxembourg, Lithuania, Jordan, Greece, Hungary, Ukraine, Iraq, New Zealand, Slovakia, Bulgaria); such personas have no row_offset. */
  dataset: "nvidia/Nemotron-Personas-USA" | "nvidia/Nemotron-Personas-Korea" | "nvidia/Nemotron-Personas-Japan" | "nvidia/Nemotron-Personas-Germany" | "nvidia/Nemotron-Personas-France" | "nvidia/Nemotron-Personas-India" | "nvidia/Nemotron-Personas-UK" | "nvidia/Nemotron-Personas-Brazil" | "nvidia/Nemotron-Personas-Belgium" | "nvidia/Nemotron-Personas-Singapore" | "nvidia/Nemotron-Personas-Vietnam" | "authored";
  uuid: string;
  row_offset?: number;
  age: number;
  sex: string;
  occupation: string;
  /** US: city. Korea: district ("서울-노원구"). */
  city: string;
  /** US: state. Korea: province ("서울"). */
  state: string;
  /** Korea: "대한민국"; Japan: "日本" (city = prefecture, state = region); China: "中国" (city, state = province); Canada: "Canada" (city, state = province); Germany: "Deutschland" (city = Kreis, state = Bundesland); France: "France" (city = commune, state = département); Israel: "ישראל" (city, state = city); India: "India" (city = district, state = state); Italy: "Italia" (city = comune, state = regione); Mexico: "México" (city = ciudad, state = estado); Spain: "España" (city = municipio, state = comunidad autónoma); Türkiye: "Türkiye" (city = şehir, state = il); Singapore: "Singapore" (city = planning area, state = Singapore); Norway: "Norge" (city = kommune, state = fylke); United Arab Emirates: "United Arab Emirates" (city, state = emirate); Switzerland: "Schweiz" (city = Gemeinde, state = Kanton) or "Suisse" for ch_fr (city = commune, state = canton); Saudi Arabia: "السعودية" (city = مدينة, state = منطقة); Australia: "Australia" (city, state = state/territory); Brazil: "Brasil" (city = município, state = estado); Netherlands: "Nederland" (city = gemeente, state = provincie); Hong Kong: "香港" (city = district, state = 香港); Malaysia: "Malaysia" (city, state = state); Vietnam: "Việt Nam" (city = region, state = zone); Philippines: "Philippines" (city, state = province/region); Austria: "Österreich" (city, state = Bundesland); Poland: "Polska" (city, state = województwo); Belgium: "België" (city = municipality, state = region); Sweden: "Sverige" (city = kommun, state = län); South Africa: "South Africa" (city, state = province); Romania: "România" (city, state = județ); Pakistan: "Pakistan" (city, state = province); Thailand: "ประเทศไทย" (city, state = province);
      Colombia: "Colombia" (city, state = department); Taiwan: "台灣" (city, state = 台灣); Argentina: "Argentina" (city, state = province); Denmark: "Danmark" (city, state = region); Finland: "Suomi" (city, state = region); Czechia: "Česko" (city, state = region); Peru: "Perú" (city, state = region); Algeria: "Algérie" (city, state = region); Egypt: "مصر" (city, state = governorate); Chile: "Chile" (city, state = region); Portugal: "Portugal" (city, state = district); Kazakhstan: "Казахстан" (city, state = region); Croatia: "Hrvatska" (city, state = county/županija); Jordan: "الأردن" (city, state = governorate); Greece: "Ελλάδα" (city, state = region); Hungary: "Magyarország" (city, state = county); Ukraine: "Україна" (city, state = oblast); Iraq: "العراق" (city, state = governorate); New Zealand: "New Zealand" (city, state = region); Slovakia: "Slovensko" (city, state = kraj). Absent for the US. */
  country?: string;
  /** One-paragraph persona text from the dataset (`persona` field). */
  persona: string;
  /** Benchmark author's note on why this persona asks this question. */
  motivation: string;
};

export type Task = {
  id: string;
  title: string;
  category: "price_deals" | "options" | "specs" | "spec_comparison" | "availability" | "reviews" | "trade_in" | "accessibility" | "faq" | "offers"
    | "false_premise" | "abstain" | "installation_fit" | "compatibility" | "recommendation" | "returns_policy" | "warranty" | "care_plus" | "energy" | "software_updates";
  question: string;
  persona: PersonaRef;
  /** Suite language of the question (default "en"). */
  lang?: "en" | "ko" | "ja" | "zh" | "de" | "fr" | "it" | "es" | "pt" | "tr" | "ar" | "id" | "nl" | "pl" | "sv" | "he" | "nb" | "vi" | "ro" | "th" | "da" | "fi" | "cs" | "ru" | "hr" | "lt" | "el" | "hu" | "uk" | "sl" | "lv" | "et" | "ku" | "sk" | "bg";
  /** samsung.com storefront the answer must be about: us = samsung.com/us, jp = samsung.com/jp, cn = samsung.com.cn, ca = samsung.com/ca, ca_fr = samsung.com/ca_fr, de = samsung.com/de, fr = samsung.com/fr, il = samsung.com/il, in = samsung.com/in, it = samsung.com/it, mx = samsung.com/mx, es = samsung.com/es, au = samsung.com/au, tr = samsung.com/tr, ch = samsung.com/ch, ch_fr = samsung.com/ch_fr, sa = samsung.com/sa, sa_en = samsung.com/sa_en, uk = samsung.com/uk, br = shop.samsung.com/br, id = samsung.com/id, nl = samsung.com/nl, pl = samsung.com/pl, be = samsung.com/be, be_fr = samsung.com/be_fr, se = samsung.com/se, ie = shop.samsung.com/ie, ae = samsung.com/ae, ae_ar = samsung.com/ae_ar, at = samsung.com/at, no = samsung.com/no, sg = samsung.com/sg, ph = samsung.com/ph, vn = samsung.com/vn, my = samsung.com/my, hk = samsung.com/hk, hk_en = samsung.com/hk_en, za = samsung.com/za, ro = samsung.com/ro, pk = samsung.com/pk, th = samsung.com/th, co = samsung.com/co, tw = samsung.com/tw, ar = shop.samsung.com/ar, dk = samsung.com/dk, fi = samsung.com/fi, cz = samsung.com/cz, pe = samsung.com/pe, n_africa = samsung.com/n_africa, eg = samsung.com/eg, cl = samsung.com/cl, pt = samsung.com/pt, kz = samsung.com/kz_ru, hr = samsung.com/hr, lt = samsung.com/lt, gr = samsung.com/gr, hu = samsung.com/hu, ua = samsung.com/ua, latin = shop.samsung.com/latin/ecu/ec (the Ecuador view of the 9-country Latin America shop; samsung.com/latin is the AEM brochure), si = samsung.com/si, lv = samsung.com/lv, ee = samsung.com/ee, iq_ar = samsung.com/iq_ar, iq_ku = samsung.com/iq_ku, nz = samsung.com/nz, sk = samsung.com/sk, bg = samsung.com/bg, py = shop.samsung.com/latin/py. */
  site: Site;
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
  /**
   * Codemode filtering requirement (spec suite): the agent's trace must contain a codemode script that calls
   * one of `toolsAny` (and every tool in `toolsAll`, when set) and compares gathered values against each of
   * `thresholds` inside a filter/loop. Graded deterministically from the trace (src/codemode.ts) and by the
   * judge's `codemode_filter` rubric criterion, which receives the script. Mock adapters are exempt (skipped).
   */
  codemode?: { toolsAny: string[]; toolsAll?: string[]; thresholds: number[] };
};

/** What the runner sends to an agent under test. */
export type AgentRequest = {
  taskId: string;
  question: string;
  /** Persona summary, so agents can tailor tone; agents may ignore it. */
  persona: { summary: string; age: number; occupation: string; location: string };
  /** Which storefront (and so which tool set) the agent must use. */
  site: Site;
};

/** What an adapter returns. Only `answer` is required. */
export type AgentResponse = {
  answer: string;
  /** URLs the agent says it used. Also scraped from `answer`. */
  citations?: string[];
  /** Anything the adapter wants saved in the transcript (tool calls, model messages, usage...). */
  trace?: unknown[];
  usage?: { inputTokens?: number; outputTokens?: number; costUsd?: number };
  /** Why the model stopped on its last turn ("stop" = a real answer; "length" = cut off). The runner records anything else as an error. */
  finishReason?: string;
  /** How the agent's run ended ("done" = answered; e.g. "unanswered" after the maxTurns cap). The runner records anything but "done" as an error. */
  submissionStatus?: string;
  /** True when the harness stopped the run at maxTurns (status unanswered, reason turn_limit). Not inferred from a toolUse finish alone. */
  turnLimitReached?: boolean;
  /** Where the time went (pi-durable adapter with profiling on): content-free numbers, see src/profile.ts. */
  profile?: QuestionProfile;
};

/** Where the Samsung page/doc caches live: one per task (cold, order-independent), per repeat round, or for the whole run. */
export type CacheScope = "task" | "repeat" | "run";

/** Run-wide settings handed to an adapter when it is created. Adapters that have no cache or limits ignore them. */
export type AdapterOptions = {
  cacheScope: CacheScope;
  /** Tool rounds one task may take before the run is cut off as an error. */
  maxTurns: number;
  /** Shared samsung.com request limits: all tasks of the process draw from one limiter. */
  samsung: { ratePerSec: number; burst: number; maxConcurrent: number; retries: number };
  /** Record a QuestionProfile per question (model turns, tool calls, samsung.com requests). Off unless a CLI turns it on. */
  profile?: boolean;
};

export type Adapter = {
  name: string;
  ask(req: AgentRequest, opts: { signal: AbortSignal; timeoutMs: number; repeat?: number }): Promise<AgentResponse>;
  /** Called before each repeat round (1-based), with no task running: the place to reset per-repeat caches. */
  newRepeat?(repeat: number): void | Promise<void>;
  /** Run-level numbers for meta.json (request counts, limiter waits, ...). */
  summary?(): Record<string, unknown>;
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
  /** 1-based repeat of this task within the run (absent = 1, older runs). */
  repeat?: number;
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
  /** Judge score before stale criteria were dropped. Present only when some criteria were excluded. */
  rawScore?: number;
  /** Criteria (and the expired facts that justified dropping them) excluded from the official judge score. */
  staleExcluded?: { criteria: string[]; factIds: string[] };
  comment?: string;
  error?: string;
};

export type TaskResult = {
  taskId: string;
  /** 1-based repeat (absent = 1). */
  repeat?: number;
  category: Task["category"];
  status: Transcript["status"];
  latencyMs: number;
  deterministic: { score: number | null; passed: number; graded: number; facts: FactResult[] };
  citation: { required: boolean; found: string[]; ok: boolean };
  judge: JudgeResult;
  /** Codemode trace assessment, when the task declares a codemode requirement (spec suite). */
  codemode?: CodemodeAssessment;
  /** Combined 0..1 score; see README "Scoring". */
  score: number;
  pass: boolean;
  failReasons: string[];
  /** Content-free profile numbers when the adapter recorded them (pi-durable). */
  profile?: TaskProfileMetrics;
};

/** Deterministic assessment of the codemode scripts in a transcript trace (src/codemode.ts). */
export type CodemodeAssessment = {
  status: "pass" | "fail" | "skipped";
  /** How many codemode scripts the trace carried. */
  scripts: number;
  /** Samsung tools the scripts called (tools.samsung_* names found in the code). */
  toolsUsed: string[];
  /** Required thresholds found in a comparison in the code. */
  thresholdsFound: number[];
  detail: string;
};

/** Profile numbers attached to a graded task so a report can be compared without re-reading profile.json. */
export type TaskProfileMetrics = {
  totalMs: number;
  samsungRequests: number;
  duplicates: number;
  notFound: number;
  failedToolCalls: number;
  turnLimitReached: boolean;
};
