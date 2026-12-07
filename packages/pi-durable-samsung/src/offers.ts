/**
 * Curated view of a SKU's offers (`OfferGuide`): offers grouped into buyer-meaningful categories, ranked, with a ready-to-say
 * headline per item / group and a top-level `summary`. Pure functions over the raw bridge-data Offer response + the AddOnData
 * catalog (names and, when present, current standalone prices of gift SKUs); no network here.
 *
 * Every amount comes from the data (bundlePricing, a catalog standalone price, discount_description, the trade-in price map,
 * or a "$X value" / "N%" statement in the offer's own title/terms). When AddOnData lists a current standalone price lower
 * than the bundle list price, `saves` is measured against that standalone price (`savesBasis: "vs_standalone"`), not against
 * list. When no amount exists the item says `valueUnknown: true` instead of guessing.
 *
 * Dates are US Eastern calendar dates (`endsOn`) plus a stable `endsInDays` count (relative "ends in 30 hours" text is not
 * emitted: it goes stale in caches).
 */
import type { AddOnDataResponse, Offer } from "./api/types.ts";
import { stripHtml } from "./text.ts";
import type { CarrierCredit, OfferGate, OfferGroup, OfferGuide, OfferItem } from "./views.ts";

const cents = (n: number) => Math.round(n * 100) / 100;
export const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

/** Titles that are internal campaign codes, not product names: "SCOM-119017 - GW8 BMSM", "ADDON-BUDS4", "SCOM-154998-MX-Shop App FTO". */
export function isCodeTitle(t: string): boolean {
  return /^(SCOM|ADDON|ADD-ON|XLOB)[-_ ]/i.test(t) || /^[A-Z0-9][A-Z0-9 _|#.\-]*$/.test(t);
}

/** Merchandising jargon in an otherwise readable title ("PC Addon to S26 F", "Wireless Charger APS"): prefer the catalog name. */
const isInternalTitle = (t: string) => isCodeTitle(t) || /\b(APS|ADDON|BMSM|SCOM|XLOB|HHP)\b/i.test(t);

/** Family names the offers carry for gift products are sometimes internal ("fresh9", "SmarTag3_Acc_Single _4Pack"): accept only product-like ones. */
const productLike = (n: string) => /^Galaxy\b/.test(n) && !n.includes("_");

/**
 * sku -> human name. First the AddOnData catalog (exact item names, e.g. "Galaxy Buds4 Pro, White"), then the family names the
 * offers themselves carry for their gift products (`bundleInfo` / `familyInfo`, e.g. "Galaxy Book5 Pro 360", "Galaxy Watch8").
 */
export function skuNames(addons: AddOnDataResponse | undefined, offers: Offer[]): Map<string, string> {
  const names = new Map<string, string>();
  for (const a of addons?.addons ?? []) {
    names.set(a.modelCode, a.name);
    for (const f of a.familyInfo ?? []) {
      const fam = a.familyName ?? a.itemName;
      if (f.modelCode && fam && !names.has(f.modelCode)) names.set(f.modelCode, f.itemName ? `${fam} ${f.itemName}` : fam);
    }
  }
  for (const o of offers) {
    for (const f of o.familyInfo ?? []) if (f.modelCode && f.pdpFamilyName && productLike(f.pdpFamilyName) && !names.has(f.modelCode)) names.set(f.modelCode, f.pdpFamilyName);
    for (const b of o.bundleInfo ?? []) {
      if (!b.familyName || !productLike(b.familyName)) continue;
      for (const list of Object.values(b.options ?? {}))
        for (const x of list) for (const sku of [x.modelCode, ...(x.product ?? [])]) if (sku && !names.has(sku)) names.set(sku, b.familyName);
    }
  }
  return names;
}

/** sku -> current standalone (sold-alone) price from AddOnData, when the catalog has one. */
export function addonPrices(addons: AddOnDataResponse | undefined): Map<string, number> {
  const prices = new Map<string, number>();
  for (const a of addons?.addons ?? []) {
    if (typeof a.currentPrice === "number") prices.set(a.modelCode, a.currentPrice);
    for (const f of a.familyInfo ?? []) {
      if (f.modelCode && typeof f.currentPrice === "number" && !prices.has(f.modelCode)) prices.set(f.modelCode, f.currentPrice);
    }
  }
  return prices;
}

/** US Eastern calendar date of an instant (samsung.com/us deals end on US days, not the UTC date). */
export const etDate = (iso: string | number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));

/** Whole US-Eastern calendar days from `now` to the offer's end date (0 = ends today). Stable in caches, unlike "ends in 30 hours". */
export function endsInDays(end: string, now: number): number {
  const [y1, m1, d1] = etDate(now).split("-").map(Number);
  const [y2, m2, d2] = etDate(end).split("-").map(Number);
  return Math.round((Date.UTC(y2!, m2! - 1, d2!) - Date.UTC(y1!, m1! - 1, d1!)) / 86_400_000);
}

const endFields = (end: string, now: number): { endsOn: string; endsInDays: number } => ({
  endsOn: etDate(end),
  endsInDays: endsInDays(end, now),
});

function gateText(g: OfferGate): string {
  const parts: string[] = [];
  if (g.campaign) parts.push(`a special campaign link/code (${g.campaign.join(", ")})`);
  if (g.carrierPlan) parts.push("a specific carrier plan");
  if (g.customerTier) parts.push("a customer tier / membership");
  if (g.couponCode) parts.push("a coupon code");
  return parts.join(" and ");
}

/** Highest credit of a TradeIn offer's device price map, non-cracked devices only. */
export function tradeInMax(o: Offer): number | undefined {
  const vals = Object.entries(o.price ?? {})
    .filter(([k, v]) => !k.endsWith("-CRACKED") && typeof v === "number")
    .map(([, v]) => v);
  return vals.length ? Math.max(...vals) : undefined;
}

/** Samsung's own instant trade-in credit: the best public (ungated) TradeIn offer. Gated carrier bill credits never count. */
export function maxInstantTradeIn(offers: Offer[], gates: Map<string, OfferGate | undefined>): number | undefined {
  const vals = offers.filter((o) => o.type === "TradeIn" && !gates.get(o.offer_id)).map((o) => tradeInMax(o) ?? 0);
  const max = Math.max(0, ...vals);
  return max > 0 ? max : undefined;
}

const CARRIER_BY_ID: [RegExp, string][] = [[/TMO_/i, "T-Mobile"], [/VZW/i, "Verizon"], [/ATT/i, "AT&T"]];

function carrierOf(o: Offer): string | undefined {
  const named = o.applicableCarrier?.find((c) => typeof c === "string" && c);
  if (named) return named;
  const ids = [...(o.trigger_tags ?? []), ...(o.carfin_trigger?.plan_ids ?? [])].join(" ");
  return CARRIER_BY_ID.find(([re]) => re.test(ids))?.[1];
}

function monthsOf(o: Offer): number | undefined {
  const fromPlan = /(\d+)\s*_?mo/i.exec((o.carfin_trigger?.plan_ids ?? []).join(" "))?.[1];
  const fromText = /(\d+)\s*(?:monthly|mo\b|month)/i.exec(stripHtml(o.description ?? ""))?.[1];
  const n = Number(fromPlan ?? fromText);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

/**
 * Carrier bill credits for one SKU: gated TradeIn offers (credit for an old device sent to the carrier) and gated Discounts
 * (credit with no trade-in). Both are paid as monthly bill credits on a carrier plan, so they are kept apart from the instant
 * credit. Offers without a dollar amount for this SKU are left out.
 */
export function carrierCredits(offers: Offer[], gates: Map<string, OfferGate | undefined>, sku: string): CarrierCredit[] {
  const instantIds = new Set(offers.filter((o) => o.type === "TradeIn" && !gates.get(o.offer_id)).map((o) => o.offer_id));
  const lists = (o: Offer, ids: Set<string>) => (o.offer_id_restriction ?? []).some((id) => ids.has(id));
  const out: CarrierCredit[] = [];
  for (const o of offers) {
    if (!gates.get(o.offer_id)?.carrierPlan || (o.type !== "TradeIn" && o.type !== "Discount")) continue;
    const maxCredit =
      o.type === "TradeIn"
        ? (tradeInMax(o) ?? o.max_offer_price)
        : (o.discount_description ?? []).find((d) => d.value !== undefined && (!d.skus || d.skus.includes(sku)))?.value;
    if (maxCredit === undefined) continue;
    const carrier = carrierOf(o);
    const months = monthsOf(o);
    const excludesInstant = lists(o, instantIds) || offers.some((x) => instantIds.has(x.offer_id) && lists(x, new Set([o.offer_id])));
    out.push({
      offerId: o.offer_id,
      title: stripHtml(o.title),
      ...(carrier ? { carrier } : {}),
      requiresTradeIn: o.type === "TradeIn",
      maxCredit,
      ...(months ? { months } : {}),
      ...(o.plan ? { plan: o.plan } : {}),
      condition: stripHtml(o.description ?? "").slice(0, 300),
      excludesInstantTradeIn: excludesInstant,
      validUntil: o.end_date,
    });
  }
  return out.sort((a, b) => (a.carrier ?? "~").localeCompare(b.carrier ?? "~") || b.maxCredit - a.maxCredit);
}

const carrierCreditLine = (c: CarrierCredit) =>
  `${c.carrier ?? "carrier"} up to ${usd(c.maxCredit)}${c.months ? ` over ${c.months} monthly bill credits` : " as bill credits"}, ${c.requiresTradeIn ? "needs a trade-in" : "no trade-in needed"}${c.plan && c.plan !== "ALL" ? `, plan ${c.plan}` : ""}`;

export type GuideInput = {
  sku: string;
  offers: Offer[]; // already filtered to the SKU's active offers (service.getOffers rules)
  gates: Map<string, OfferGate | undefined>;
  titles: Map<string, string>;
  names: Map<string, string>;
  /** Current standalone prices from AddOnData, keyed by gift SKU. */
  prices: Map<string, number>;
  now: number;
  asOf: string;
  maxInstantTradeInCredit?: number;
  carrierCredits: CarrierCredit[];
  tradeInBrands: string[];
  excludedCount: number;
  /** Gated offers omitted because includeGated was false. */
  gatedHidden?: number;
};

/** First promotional-product phrase of the terms: ... and a Case, Screen Protector, ... ("Promotional Product(s)") */
function promoProducts(terms: string): string | undefined {
  const m = /\band (?:a |an )?(.+?) \(["“]Promotional Product/i.exec(terms);
  return m?.[1] && m[1].length < 140 ? m[1] : undefined;
}

type Priced = { price: number; listPrice: number };

/**
 * Price of the gift/bundle when added with this phone, from bundlePricing. If AddOnData lists a current standalone
 * price that is lower than the bundle list price (and the bundle offer is not higher than that standalone), the
 * saving is measured against the standalone price — the list saving would overstate what the buyer actually forgoes.
 */
function priceOffer(o: Offer, sku: string, names: Map<string, string>, prices: Map<string, number>): Partial<OfferItem> & { example?: string } {
  const entries = (o.bundlePricing ?? []).filter((b) => b.modelCode === sku);
  if (!entries.length) return {};
  const distinct = new Map<string, Priced & { considered: string[] }>();
  for (const b of entries) distinct.set(`${b.msrpPrice}/${b.currentPrice}`, { price: b.currentPrice, listPrice: b.msrpPrice, considered: b.bundleSkusConsidered ?? [] });
  const list = [...distinct.values()];
  const pct = (p: Priced, ref = p.listPrice) => (ref > 0 ? Math.round((1 - p.price / ref) * 100) : 0);
  const promo = (o.promotionalSku ?? "").split("@").filter(Boolean);
  const standaloneOf = (considered: string[]) => {
    for (const s of [...promo, ...considered]) if (prices.has(s)) return prices.get(s);
    return undefined;
  };
  if (list.length === 1) {
    const p = list[0]!;
    const standalone = standaloneOf(p.considered);
    // Only use standalone when it is actually cheaper than list and the bundle is not more expensive than buying the item alone.
    if (standalone !== undefined && standalone < p.listPrice && p.price <= standalone) {
      return { price: p.price, listPrice: p.listPrice, standalonePrice: standalone, saves: cents(standalone - p.price), savesBasis: "vs_standalone" };
    }
    return { price: p.price, listPrice: p.listPrice, saves: cents(p.listPrice - p.price), percentOff: pct(p), savesBasis: "vs_list" };
  }
  // several eligible items (colors / case models): common percent, saving range, and one real example, still vs list
  // (each item may have a different standalone; a single vs_standalone figure would invent a common saving).
  const pcts = new Set(list.map((p) => pct(p)));
  const saves = list.map((p) => cents(p.listPrice - p.price));
  const ex = list.find((p) => p.considered.some((c) => promo.includes(c))) ?? list[0]!;
  const exName = ex.considered.map((c) => names.get(c)).find(Boolean);
  return {
    ...(pcts.size === 1 ? { percentOff: [...pcts][0]! } : {}),
    savesRange: [Math.min(...saves), Math.max(...saves)],
    example: `${exName ?? "one eligible item"}: ${usd(ex.price)} instead of ${usd(ex.listPrice)} (save ${usd(cents(ex.listPrice - ex.price))})`,
    savesBasis: "vs_list",
  };
}

function exclusiveWith(o: Offer, i: GuideInput, publicIds: Set<string>): string[] | undefined {
  const names = [...new Set((o.offer_id_restriction ?? []).filter((id) => publicIds.has(id)).map((id) => i.titles.get(id)).filter((t): t is string => !!t))]
    .map((t) => (isCodeTitle(t) ? "another offer" : t))
    .slice(0, 4);
  return names.length ? names : undefined;
}

function giftItem(o: Offer, i: GuideInput, publicIds: Set<string>): { item: OfferItem; name: string } {
  const title = stripHtml(o.title);
  const terms = stripHtml(o.disclaimer ?? "");
  const promo = (o.promotionalSku ?? "").split("@").filter(Boolean);
  const promoNames = [...new Set(promo.map((s) => i.names.get(s)).filter((n): n is string => !!n))];
  const resolved = promoNames[0] ?? [...new Set((o.bundlePricing ?? []).filter((b) => b.modelCode === i.sku).flatMap((b) => b.bundleSkusConsidered ?? []))].map((s) => i.names.get(s)).find(Boolean);
  const internal = isInternalTitle(title);
  const what = promoProducts(terms);
  const name = !internal ? title : (resolved ?? (what ? `Accessory deal: ${what}` : undefined));
  const { example, ...priced } = priceOffer(o, i.sku, i.names, i.prices);
  const exclusive = exclusiveWith(o, i, publicIds);
  const item: OfferItem = { headline: "", ...priced, ...endFields(o.end_date, i.now), ...(exclusive ? { exclusiveWith: exclusive } : {}) };
  if (name === undefined) {
    item.nameUnknown = true;
    if (promo[0]) item.sku = promo[0];
  }
  if (promo.length > 1 && promoNames.length > 1) item.includes = promoNames.slice(0, 3);
  const nm = name ?? `Unnamed add-on${promo[0] ? ` (SKU ${promo[0]})` : ""}`;
  const unknown = priced.saves === undefined && priced.savesRange === undefined;
  const pct = unknown ? /(\d{1,2})\s?%/.exec(title) : null;
  if (unknown) {
    item.valueUnknown = true;
    if (pct) {
      item.percentOff = Number(pct[1]);
      item.valueSource = "title";
    }
  }
  const n = promo.length > 1 ? ` bundle of ${promo.length} items` : "";
  if (item.saves !== undefined && item.price !== undefined && item.listPrice !== undefined && item.savesBasis === "vs_standalone" && item.standalonePrice !== undefined) {
    // Honest vs the price the item actually sells for alone. The larger list price is dropped from the item: models pair it with
    // this smaller saving ("list $249.99, save $4.99"), which reads as a wrong discount.
    item.headline = `${nm}${n}: ${usd(item.price)} with the phone vs ${usd(item.standalonePrice)} current standalone (save ${usd(item.saves)})`;
    delete item.listPrice;
    delete item.percentOff;
  } else if (item.saves !== undefined && item.price !== undefined && item.listPrice !== undefined) {
    item.headline = `${nm}${n}: ${usd(item.price)} instead of ${usd(item.listPrice)} (save ${usd(item.saves)}, ${item.percentOff}% off)`;
    delete item.percentOff;
  } else if (item.savesRange) item.headline = `${nm}: ${item.percentOff !== undefined ? `${item.percentOff}% off` : "discounted"} eligible items; e.g. ${example}`;
  else item.headline = `${nm}${pct ? ` — ${pct[1]}% off per the offer title` : ""}; dollar saving not stated in the data`;
  return { item, name: nm };
}

function perkItem(o: Offer, i: GuideInput): OfferItem {
  const title = stripHtml(o.title);
  const terms = stripHtml(o.disclaimer ?? "");
  const item: OfferItem = { headline: title, ...endFields(o.end_date, i.now), valueUnknown: true };
  const worth = /\(US\s*\$\s?([\d.,]+)\s*value\)/i.exec(terms);
  const pct = /(\d{1,3})\s?%/.exec(title);
  if (worth) {
    item.value = Number(worth[1]!.replace(/,/g, ""));
    item.valueSource = "terms";
    item.headline = `${title} (${usd(item.value)} value per the offer terms)`;
    delete item.valueUnknown;
  } else if (pct) {
    item.percentOff = Number(pct[1]);
    item.valueSource = "title";
  }
  return item;
}

export function buildOfferGuide(i: GuideInput): OfferGuide {
  const byId = new Map(i.offers.map((o) => [o.offer_id, o]));
  const pub = i.offers.filter((o) => !i.gates.get(o.offer_id));
  const gated = i.offers.filter((o) => i.gates.get(o.offer_id));
  const publicIds = new Set(pub.map((o) => o.offer_id));
  const groups: OfferGroup[] = [];
  let bestAddons: { item: OfferItem; name: string }[] = [];

  const appliesToPhone = (o: Offer) => (o.discount_description ?? []).some((d) => d.value !== undefined && (!d.skus || d.skus.includes(i.sku)));
  const valueOf = (o: Offer) => (o.discount_description ?? []).find((d) => d.value !== undefined && (!d.skus || d.skus.includes(i.sku)))?.value;

  // 1. instant price cuts: a public Discount whose value applies to the phone itself
  const cuts = pub.filter((o) => o.type === "Discount" && appliesToPhone(o));
  if (cuts.length) {
    const items = cuts
      .map((o): OfferItem => {
        const v = valueOf(o)!;
        const exclusive = exclusiveWith(o, i, publicIds);
        const ends = endFields(o.end_date, i.now);
        return {
          headline: `${usd(v)} instant discount${o.noTradeIn ? " when you do NOT trade in a device" : ""} (ends ${ends.endsOn})`,
          saves: v,
          ...ends,
          ...(exclusive ? { exclusiveWith: exclusive } : {}),
        };
      })
      .sort((a, b) => (b.saves ?? 0) - (a.saves ?? 0));
    groups.push({ kind: "instant_discount", headline: "Instant price cut", items });
  }

  // 2. trade-in credit
  const ti = pub.find((o) => o.type === "TradeIn");
  if (ti && i.maxInstantTradeInCredit !== undefined) {
    const exclusive = exclusiveWith(ti, i, publicIds);
    const item: OfferItem = {
      headline: `Up to ${usd(i.maxInstantTradeInCredit)} instant trade-in credit for the best eligible, non-cracked device; the actual credit depends on the device`,
      saves: i.maxInstantTradeInCredit,
      saveKind: "up_to",
      ...endFields(ti.end_date, i.now),
      ...(exclusive ? { exclusiveWith: exclusive } : {}),
    };
    groups.push({ kind: "trade_in", headline: "Trade-in credit", items: [item] });
  }

  // 3. add-on deals (Combo gifts), ranked by dollar saving; unknown last
  const gifts = pub.filter((o) => o.type === "Combo" && o.comboCategory !== "Freebies");
  if (gifts.length) {
    const rank = (x: OfferItem) => x.saves ?? x.savesRange?.[1] ?? -1;
    const named = gifts.map((o) => giftItem(o, i, publicIds)).sort((a, b) => rank(b.item) - rank(a.item));
    const items = named.map((x) => x.item);
    bestAddons = named.filter((x) => x.item.saves !== undefined);
    groups.push({
      kind: "addon_deals",
      headline: `${items.length} add-on deals: discounted prices on extra items (watch, buds, accessories) when added with the phone; not free gifts. A bundle price is for the whole bundle (do not add up its parts). savesBasis=vs_standalone is vs the current solo price, not vs list`,
      items,
    });
  }

  // 4. app / Freebies perks
  const perks = pub.filter((o) => o.type === "Combo" && o.comboCategory === "Freebies");
  if (perks.length) {
    groups.push({
      kind: "app_perks",
      headline: `${perks.length} app/service perks (free trials or app discounts via Galaxy Store / Samsung Health); not a price cut on the phone; no dollar value unless shown`,
      items: perks.map((o) => perkItem(o, i)),
    });
  }

  // 5. gated: exist but are not general prices
  if (gated.length) {
    const items = gated.map((o): OfferItem => {
      const title = stripHtml(o.title);
      const g = i.gates.get(o.offer_id)!;
      const v = o.type === "Discount" && appliesToPhone(o) ? valueOf(o) : undefined;
      const name = isCodeTitle(title) ? (v !== undefined ? `Private ${usd(v)} discount` : "Private offer") : title;
      return {
        headline: `${name}: only with ${gateText(g)}; not a general price and not an extra on top of the public offers`,
        ...(v !== undefined ? { saves: v } : { valueUnknown: true as const }),
        ...endFields(o.end_date, i.now),
      };
    });
    groups.push({ kind: "conditional", headline: `${items.length} more offers need a special link/code or plan: not available to everyone, never part of the public price, do NOT add them to the public offers`, items });
  }

  // pairs that cannot be combined, from the public offers' own restriction lists (alongside per-item exclusiveWith)
  const notes: string[] = [];
  const seen = new Set<string>();
  for (const o of pub) {
    for (const id of o.offer_id_restriction ?? []) {
      const other = byId.get(id);
      if (!other || i.gates.get(id)) continue;
      const key = [o.offer_id, id].sort().join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      notes.push(`${plainTitle(o)} and ${plainTitle(other)} cannot be combined (choose one).`);
    }
  }

  const pairNotes = notes.length;
  if (gated.length) notes.push("Conditional offers apply only with their special link/code or plan: they are not part of the public price and must not be added on top of the public offers.");

  const bits: string[] = [];
  for (const x of groups.find((g) => g.kind === "instant_discount")?.items ?? []) bits.push(x.headline);
  const t = groups.find((g) => g.kind === "trade_in")?.items[0];
  if (t) bits.push(`up to ${usd(t.saves!)} instant trade-in credit`);
  const a = groups.find((g) => g.kind === "addon_deals");
  if (a) {
    const priced = bestAddons.slice(0, 3);
    bits.push(`${a.items.length} discounted add-on deals${priced.length ? `, best: ${priced.map((x) => `${x.name} (save ${usd(x.item.saves!)}${x.item.savesBasis === "vs_standalone" ? " vs standalone" : ""})`).join(", ")}` : ""}`);
  }
  const p = groups.find((g) => g.kind === "app_perks");
  if (p) bits.push(`${p.items.length} app perks`);
  const cc = i.carrierCredits;
  const carrierSentence = cc.length
    ? ` Carrier bill credits (monthly credits on a carrier plan, not instant${cc.some((c) => c.excludesInstantTradeIn) ? "; listed as not combinable with the instant trade-in credit" : ""}): ${cc.slice(0, 6).map(carrierCreditLine).join("; ")}${cc.length > 6 ? `; ${cc.length - 6} more` : ""}.`
    : "";
  const summary = `Public offers for ${i.sku}: ${bits.join("; ")}.${pairNotes ? ` ${notes.slice(0, pairNotes).join(" ")}` : ""}${gated.length ? ` ${gated.length} more exist only with a special code or plan (not public prices; do not add them to the above).` : ""}${carrierSentence}`;

  const excluded = i.excludedCount;
  const hidden = i.gatedHidden ?? 0;
  const dropped = { total: excluded + hidden, ...(excluded ? { excludedByPageRules: excluded } : {}), ...(hidden ? { gatedHidden: hidden } : {}) };

  return {
    sku: i.sku,
    asOf: i.asOf,
    summary,
    groups,
    ...(notes.length ? { notes } : {}),
    ...(i.maxInstantTradeInCredit !== undefined ? { maxInstantTradeInCredit: i.maxInstantTradeInCredit } : {}),
    carrierCredits: i.carrierCredits,
    tradeInBrands: i.tradeInBrands,
    excludedCount: excluded,
    dropped,
  };
}

const plainTitle = (o: Offer) => {
  const t = stripHtml(o.title);
  return isCodeTitle(t) ? "another offer" : t;
};
