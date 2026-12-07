/**
 * Pure helpers for re-collecting volatile ground truth. The live fetch lives in
 * scripts/refresh-ground-truth.ts; this module is what unit tests pin, with no network.
 */
import type { ExpectedFact, NumberFact, RegexFact, SetFact } from "./types.ts";

export const isoNow = (d = new Date()): string => d.toISOString().replace(/\.\d+Z$/, "Z");

/** Stamp a fact with the time its value was collected from samsung.com. */
export function stampCollected<T extends ExpectedFact>(fact: T, at: string, extra: Record<string, unknown> = {}): T {
  return Object.assign(fact, { fetched_at: at, collectedAt: at }, extra);
}

export function applyNumber(fact: NumberFact, value: number, at: string, extra: Record<string, unknown> = {}): { status: "same" | "changed"; before: number; after: number } {
  const before = fact.value;
  const changed = Math.abs(value - before) > 1e-9;
  stampCollected(fact, at, { value, verified: true, ...extra });
  return { status: changed ? "changed" : "same", before, after: value };
}

export function applySet(fact: SetFact, values: string[], at: string, extra: Record<string, unknown> = {}): { status: "same" | "changed"; before: string[]; after: string[] } {
  const before = [...fact.values];
  const changed = [...before].sort().join("|") !== [...values].sort().join("|");
  stampCollected(fact, at, { values, verified: true, ...extra });
  return { status: changed ? "changed" : "same", before, after: values };
}

/**
 * Update a regex/contains fact from a live observation. If the claim still holds, only evidence and
 * the collection time change. If it no longer holds but a replacement pattern and description are
 * provided (e.g. a new delivery date), the fact is rewritten to the new claim. Otherwise it is left
 * unverified — never invent a passing pattern.
 */
export function applyObservation(
  fact: ExpectedFact,
  observed: { holds: boolean; evidence: string; pattern?: string; description?: string; note?: string },
  at: string,
  extra: Record<string, unknown> = {},
): { status: "same" | "changed" | "unverified"; at: string } {
  if (observed.holds) {
    const desc = observed.description ?? fact.description;
    const pattern = observed.pattern && "pattern" in fact ? observed.pattern : undefined;
    const changed = Boolean(pattern && "pattern" in fact && fact.pattern !== pattern) || desc !== fact.description;
    stampCollected(fact, at, { verified: true, evidence: observed.evidence, note: undefined, ...(pattern ? { pattern } : {}), ...(desc !== fact.description ? { description: desc } : {}), ...extra });
    return { status: changed ? "changed" : "same", at };
  }
  if (observed.pattern && observed.description && "pattern" in fact) {
    stampCollected(fact, at, { verified: true, evidence: observed.evidence, pattern: observed.pattern, description: observed.description, note: undefined, ...extra });
    return { status: "changed", at };
  }
  stampCollected(fact, at, { verified: false, evidence: observed.evidence, note: observed.note ?? `no longer holds at ${at}`, ...extra });
  return { status: "unverified", at };
}

export type VariantSnap = {
  title?: string;
  color?: string;
  storage?: string;
  carrier?: string;
  price?: number;
  listPrice?: number;
  monthlyPrice?: number;
  savings?: number;
  inStock?: boolean;
  availability?: string;
  delivery?: string;
  badge?: string;
  badgeEnds?: string;
};

export type ProductSnap = { name: string; url?: string; fetchedAt?: string; variants: VariantSnap[] };

export type OfferItemSnap = { type: string; title: string; public?: boolean; value?: number; maxCredit?: number; cannotCombineWith?: string[] };
export type OfferSnap = {
  asOf?: string;
  maxInstantTradeInCredit?: number;
  carrierCredits?: CarrierCreditSnap[];
  notes?: string[];
  /** OfferSummary from getOffers puts the list here. OfferGuide nests it under details.offers. */
  offers?: OfferItemSnap[];
  details?: { offers: OfferItemSnap[] };
};

export type ReviewSnap = { average: number; count: number; recommendPercent?: number };

export type VariantSel = { storage?: string; carrier?: string; color?: string };

export function pickVariants(product: ProductSnap, sel: VariantSel = {}): VariantSnap[] {
  return product.variants.filter((v) =>
    (sel.storage === undefined || v.storage === sel.storage) &&
    (sel.carrier === undefined || v.carrier === sel.carrier) &&
    (sel.color === undefined || v.color === sel.color),
  );
}

const evSel = (sel: VariantSel, n: number) =>
  `${sel.carrier ? `${sel.carrier} ` : ""}${sel.storage ?? "any storage"}${sel.color ? ` ${sel.color}` : ""} (${n} variants)`;

export function productValue(product: ProductSnap, sel: VariantSel, field: "currentPrice" | "msrpPrice" | "savings" | "monthlyPrice" | "inStock" | "delivery" | "badge" | "badgeEnds"): { value: unknown; evidence: string } {
  const selV = pickVariants(product, sel);
  if (!selV.length) throw new Error(`no variant for ${product.name} ${JSON.stringify(sel)}`);
  const one = (f: (v: VariantSnap) => unknown, label: string) => {
    const vs = [...new Set(selV.map(f).map((x) => JSON.stringify(x ?? null)))];
    if (vs.length > 1) throw new Error(`${label} differs across variants: ${vs.join(", ")}`);
    return JSON.parse(vs[0]!);
  };
  const prefix = `getProduct(${product.name}) ${evSel(sel, selV.length)}`;
  switch (field) {
    case "currentPrice": { const value = one((v) => v.price, field); return { value, evidence: `${prefix}: price=${value}` }; }
    case "msrpPrice": { const value = one((v) => v.listPrice ?? v.price, field); return { value, evidence: `${prefix}: listPrice=${value}` }; }
    case "savings": { const value = one((v) => v.savings ?? (v.listPrice != null && v.price != null ? Math.round((v.listPrice - v.price) * 100) / 100 : 0), field); return { value, evidence: `${prefix}: savings=${value}` }; }
    case "monthlyPrice": { const value = one((v) => v.monthlyPrice, field); return { value, evidence: `${prefix}: monthlyPrice=${value}` }; }
    case "inStock": {
      const all = selV.every((v) => v.inStock === true);
      const evidence = selV.map((v) => `${v.color ?? v.title ?? "?"}: ${v.availability ?? (v.inStock ? "In stock" : "not in stock")}${v.delivery ? `, ${v.delivery}` : ""}`).join("; ");
      return { value: all, evidence: `${prefix}: ${evidence}` };
    }
    case "delivery": {
      const evidence = selV.map((v) => `${v.color ?? v.title ?? "?"}: ${v.delivery ?? "no delivery estimate"}`).join("; ");
      const dates = [...new Set(selV.map((v) => (v.delivery ?? "").trim()).filter(Boolean))];
      return { value: dates.length === 1 ? dates[0] : dates, evidence: `${prefix}: ${evidence}` };
    }
    case "badge": { const value = one((v) => v.badge ?? null, field); return { value, evidence: `${prefix}: badge=${JSON.stringify(value)}` }; }
    case "badgeEnds": { const value = one((v) => v.badgeEnds ?? null, field); return { value, evidence: `${prefix}: badge=${JSON.stringify(selV[0]?.badge ?? null)} badgeEnds=${JSON.stringify(value)}` }; }
  }
}

export type CarrierCreditSnap = {
  offerId: string;
  carrier?: string;
  requiresTradeIn: boolean;
  maxCredit: number;
  months?: number;
  plan?: string;
  condition: string;
  excludesInstantTradeIn: boolean;
  validUntil: string;
};
export type CarrierCreditSel = { carrier: string; requiresTradeIn: boolean; plan?: string };

/**
 * One carrier bill credit of a SKU (getOffers().carrierCredits), picked by carrier, trade-in requirement and optional plan.
 * `offered` never throws on a miss: it is the claim "this credit exists" (or, with expectOffered false, "it does not").
 */
export function carrierCreditValue(
  credits: CarrierCreditSnap[],
  sel: CarrierCreditSel,
  field: "maxCredit" | "months" | "condition" | "excludesInstant" | "offered",
  expectOffered = true,
): { value: unknown; evidence: string } {
  const hit = credits.filter((c) => c.carrier === sel.carrier && c.requiresTradeIn === sel.requiresTradeIn && (sel.plan === undefined || c.plan === sel.plan));
  const what = `${sel.carrier} ${sel.requiresTradeIn ? "trade-in" : "no-trade-in"} bill credit${sel.plan ? ` (plan ${sel.plan})` : ""}`;
  if (field === "offered") {
    const value = (hit.length > 0) === expectOffered;
    return { value, evidence: `getOffers carrierCredits: ${hit.length ? hit.map((c) => `${what} $${c.maxCredit}`).join("; ") : `no ${what} among ${credits.length} carrier credits (${credits.map((c) => `${c.carrier} ${c.requiresTradeIn ? "TI" : "noTI"}`).join(", ") || "none"})`}` };
  }
  if (hit.length !== 1) throw new Error(`${what}: ${hit.length} matching carrier credits${hit.length ? " (add plan)" : ""}`);
  const c = hit[0]!;
  const ev = `getOffers carrierCredits: ${what}: maxCredit=${c.maxCredit} months=${c.months ?? "?"} plan=${c.plan ?? "?"} excludesInstantTradeIn=${c.excludesInstantTradeIn} validUntil=${c.validUntil} "${c.condition}"`;
  switch (field) {
    case "maxCredit": return { value: c.maxCredit, evidence: ev };
    case "months": if (c.months === undefined) throw new Error(`${what}: no month count`); return { value: c.months, evidence: ev };
    case "condition": return { value: c.condition, evidence: ev };
    case "excludesInstant": return { value: c.excludesInstantTradeIn, evidence: ev };
  }
}

/** Colours sold only under `carrier` within one family: absent from every other carrier's SKUs. */
export function carrierExclusiveColors(rows: { carrier?: string; color?: string }[], carrier: string): string[] {
  const colors = (pick: (c: string | undefined) => boolean) => new Set(rows.filter((r) => pick(r.carrier) && r.color).map((r) => r.color!));
  const elsewhere = colors((c) => c !== carrier);
  return [...colors((c) => c === carrier)].filter((c) => !elsewhere.has(c));
}


export type TradeInQuoteSnap = {
  query?: string;
  matches: {
    name: string;
    listedInInstant: boolean;
    instantCredit?: number;
    instantCrackedCredit?: number;
    carrierQuotes: { carrier?: string; requiresTradeIn: boolean; listed: boolean; credit?: number; terms?: string; condition?: string }[];
  }[];
};

export type TradeInQuoteSel = { deviceName: string; carrier?: string; requiresTradeIn?: boolean };

/**
 * One named device in getTradeInQuote().matches, plus optional carrier quote fields.
 * `matched` never throws on a miss: it is the claim "the catalog lists this device name"
 * (or, with expectMatched false, that it does not).
 */
export function tradeInQuoteValue(
  quote: TradeInQuoteSnap,
  sel: TradeInQuoteSel,
  field: "instantCredit" | "instantCrackedCredit" | "hasCrackedCredit" | "listedInInstant" | "listedInCarrier" | "carrierCredit" | "carrierTerms" | "matched",
  expectMatched = true,
  expectListed = true,
): { value: unknown; evidence: string } {
  const hit = quote.matches.filter((m) => m.name === sel.deviceName);
  if (field === "matched") {
    const value = (hit.length > 0) === expectMatched;
    return { value, evidence: `getTradeInQuote query=${JSON.stringify(quote.query)} device=${JSON.stringify(sel.deviceName)}: ${hit.length ? "listed" : `not in matches (${quote.matches.map((m) => m.name).join(", ") || "none"})`}` };
  }
  if (hit.length !== 1) throw new Error(`getTradeInQuote device ${JSON.stringify(sel.deviceName)}: ${hit.length} matches`);
  const m = hit[0]!;
  const evBase = `getTradeInQuote "${m.name}": listedInInstant=${m.listedInInstant} instantCredit=${m.instantCredit ?? "none"} instantCrackedCredit=${m.instantCrackedCredit ?? "none"}`;
  if (field === "listedInInstant") return { value: m.listedInInstant === expectListed, evidence: evBase };
  if (field === "hasCrackedCredit") return { value: m.instantCrackedCredit !== undefined, evidence: evBase };
  if (field === "instantCredit") {
    if (m.instantCredit === undefined) throw new Error(`${m.name}: not in the instant price map`);
    return { value: m.instantCredit, evidence: evBase };
  }
  if (field === "instantCrackedCredit") {
    if (m.instantCrackedCredit === undefined) throw new Error(`${m.name}: no cracked instant credit listed`);
    return { value: m.instantCrackedCredit, evidence: evBase };
  }
  const cqs = m.carrierQuotes.filter((c) => (sel.carrier === undefined || c.carrier === sel.carrier) && (sel.requiresTradeIn === undefined || c.requiresTradeIn === sel.requiresTradeIn));
  if (cqs.length !== 1) throw new Error(`${m.name}: ${cqs.length} carrier quotes for ${sel.carrier ?? "any"}`);
  const c = cqs[0]!;
  const evC = `${evBase}; ${c.carrier ?? "carrier"} listed=${c.listed} credit=${c.credit ?? "none"}`;
  if (field === "listedInCarrier") return { value: c.listed === expectListed, evidence: evC };
  if (field === "carrierCredit") {
    if (c.credit === undefined) throw new Error(`${m.name}: not in the ${c.carrier ?? "carrier"} price map`);
    return { value: c.credit, evidence: evC };
  }
  if (field === "carrierTerms") {
    const text = c.terms ?? c.condition ?? "";
    if (!text) throw new Error(`${m.name}: no carrier terms`);
    return { value: text, evidence: evC + ` terms="${text.slice(0, 240)}"` };
  }
  throw new Error(`unknown field ${field}`);
}

export function offerValues(offers: OfferSnap): { maxInstantTradeInCredit: number | undefined; instantDiscount: number | undefined; cannotCombine: boolean; evidence: string } {
  const publicOffers = (offers.details?.offers ?? offers.offers ?? []).filter((o) => o.public !== false);
  const trade = publicOffers.filter((o) => o.type === "TradeIn" || /trade-?in/i.test(o.title));
  const discounts = publicOffers.filter((o) => o.type === "Discount" || /no trade/i.test(o.title));
  const maxInstantTradeInCredit = offers.maxInstantTradeInCredit ?? (trade.length ? Math.max(...trade.map((o) => o.maxCredit ?? o.value ?? 0)) : undefined);
  const instantDiscount = discounts.length ? Math.max(...discounts.map((o) => o.value ?? 0)) : undefined;
  const cannotCombine = trade.some((o) => (o.cannotCombineWith ?? []).some((t) => discounts.some((d) => d.title === t)))
    || discounts.some((o) => (o.cannotCombineWith ?? []).some((t) => trade.some((d) => d.title === t)))
    || (offers.notes ?? []).some((n) => /cannot be combined|can't be combined|not combinable|can't stack|cannot stack/i.test(n));
  const evTrade = trade.map((o) => `"${o.title}" maxCredit=${o.maxCredit ?? o.value}`).join("; ");
  const evDisc = discounts.map((o) => `"${o.title}" value=${o.value} cannotCombineWith=${JSON.stringify(o.cannotCombineWith ?? [])}`).join("; ");
  return { maxInstantTradeInCredit, instantDiscount, cannotCombine, evidence: `getOffers: maxInstantTradeInCredit=${maxInstantTradeInCredit}; ${evTrade}; ${evDisc}` };
}

export function reviewValues(reviews: ReviewSnap): { average: number; count: number; recommendPercent: number | undefined; evidence: string } {
  return {
    average: reviews.average,
    count: reviews.count,
    recommendPercent: reviews.recommendPercent,
    evidence: `getReviews: average=${reviews.average}, count=${reviews.count}, recommendPercent=${reviews.recommendPercent}`,
  };
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"] as const;
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;

/** Parse a badge end, delivery string, or ISO date into a calendar month/day (UTC date when ISO). */
export function parseMonthDay(raw: string): { month: number; day: number } | undefined {
  const s = raw.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (iso) return { month: Number(iso[2]), day: Number(iso[3]) };
  const slash = /(\d{1,2})\s*\/\s*(\d{1,2})/.exec(s);
  if (slash) return { month: Number(slash[1]), day: Number(slash[2]) };
  const named = new RegExp(`\\b(${MONTHS.join("|")})[a-z]*\\.?\\s+(\\d{1,2})\\b`, "i").exec(s);
  if (named) return { month: MONTHS.indexOf(named[1]!.slice(0, 3).toLowerCase() as (typeof MONTHS)[number]) + 1, day: Number(named[2]) };
  return undefined;
}

/** Regex that accepts Korean "M월 D일", "Month D", and "M/D" for a calendar date. */
export function monthDayPattern(md: { month: number; day: number }): string {
  const short = MONTH_NAMES[md.month - 1]!.slice(0, 3);
  const full = MONTH_NAMES[md.month - 1]!;
  return `${md.month}\\s*월\\s*${md.day}\\s*일|${short}(?:${full.slice(3)}|\\.)?\\s*${md.day}(?!\\d)|${md.month}\\s*/\\s*${md.day}(?!\\d)`;
}

export function monthDayDisplay(md: { month: number; day: number }): string {
  return `${MONTH_NAMES[md.month - 1]!.slice(0, 3)}. ${md.day}`;
}

export function priceGap(left: number, right: number): number {
  return Math.round((left - right) * 100) / 100;
}

export function cheapestOf(rows: { name: string; price: number }[]): { name: string; price: number; unique: boolean; evidence: string } {
  if (!rows.length) throw new Error("no prices to compare");
  const sorted = [...rows].sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
  const best = sorted[0]!;
  const unique = sorted.length === 1 || sorted[1]!.price > best.price;
  const evidence = rows.map((r) => `${r.name} $${r.price}`).join("; ");
  return { name: best.name, price: best.price, unique, evidence: `Unlocked prices: ${evidence}` };
}

/** Whether a regex fact's pattern still matches the live evidence (e.g. "In stock" / a date). */
export function patternHolds(fact: Pick<RegexFact, "pattern">, evidence: string): boolean {
  return new RegExp(fact.pattern, "i").test(evidence);
}
