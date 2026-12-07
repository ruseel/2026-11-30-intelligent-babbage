import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyNumber, applyObservation, applySet, carrierCreditValue, carrierExclusiveColors, cheapestOf, tradeInQuoteValue, monthDayDisplay, monthDayPattern,
  offerValues, parseMonthDay, patternHolds, pickVariants, priceGap, productValue, reviewValues, stampCollected,
  type ProductSnap,
} from "../src/refresh-gt.ts";
import type { NumberFact, RegexFact, SetFact } from "../src/types.ts";

const base = { verified: true, volatile: true, source_url: "https://www.samsung.com/us/smartphones/x/buy/", fetched_at: "2026-11-25T00:00:00Z", evidence: "old" };

const num = (value: number, over: Partial<NumberFact> = {}): NumberFact => ({ id: "price", kind: "number", value, description: "price", ...base, ...over });
const setF = (values: string[]): SetFact => ({ id: "colors", kind: "set", values, description: "colors", ...base });
const rx = (pattern: string, description: string): RegexFact => ({ id: "r", kind: "regex", pattern, description, ...base });

const product: ProductSnap = {
  name: "Galaxy S26 FE",
  url: "https://www.samsung.com/us/smartphones/galaxy-s26/buy/",
  fetchedAt: "2026-12-01T08:00:00Z",
  variants: [
    { title: "S26 FE 256GB Unlocked Pistachio", color: "Pistachio", storage: "256GB", carrier: "Unlocked", price: 649.99, listPrice: 649.99, monthlyPrice: 27.08, savings: 0, inStock: true, availability: "In stock", delivery: "Get it by Dec. 3", badge: "Holiday", badgeEnds: "2026-12-15" },
    { title: "S26 FE 256GB Unlocked Graphite", color: "Graphite", storage: "256GB", carrier: "Unlocked", price: 649.99, listPrice: 649.99, monthlyPrice: 27.08, savings: 0, inStock: true, availability: "In stock", delivery: "Get it by Dec. 3", badge: "Holiday", badgeEnds: "2026-12-15" },
    { title: "S26 FE 512GB Unlocked Pistachio", color: "Pistachio", storage: "512GB", carrier: "Unlocked", price: 729.99, monthlyPrice: 30.42, inStock: false, availability: "Out of Stock" },
  ],
};

test("stampCollected writes collectedAt and fetched_at together", () => {
  const f = num(1);
  stampCollected(f, "2026-12-01T09:00:00Z", { evidence: "new" });
  assert.equal(f.collectedAt, "2026-12-01T09:00:00Z");
  assert.equal(f.fetched_at, "2026-12-01T09:00:00Z");
  assert.equal(f.evidence, "new");
});

test("applyNumber updates a changed price and stamps the collection time", () => {
  const f = num(599.99);
  const r = applyNumber(f, 649.99, "2026-12-01T09:00:00Z", { evidence: "price=649.99" });
  assert.equal(r.status, "changed");
  assert.equal(f.value, 649.99);
  assert.equal(f.collectedAt, "2026-12-01T09:00:00Z");
  assert.equal(applyNumber(num(649.99), 649.99, "2026-12-01T09:00:00Z").status, "same");
});

test("applySet reports a membership change", () => {
  const f = setF(["Pistachio", "Graphite"]);
  assert.equal(applySet(f, ["Pistachio", "Graphite", "Blueberry"], "2026-12-01T09:00:00Z").status, "changed");
  assert.deepEqual(f.values, ["Pistachio", "Graphite", "Blueberry"]);
});

test("applyObservation stamps a still-true regex fact and rewrites one whose date moved; never invents a pattern when the claim dies", () => {
  const still = rx("in stock", "In stock (all colors)");
  assert.equal(applyObservation(still, { holds: true, evidence: "Mint: In stock" }, "2026-12-01T09:00:00Z").status, "same");
  assert.equal(still.verified, true);
  assert.equal(still.collectedAt, "2026-12-01T09:00:00Z");

  const delivery = rx("Dec(?:ember|\\.)?\\s*1(?!\\d)", "Delivery estimate 'Get it by Dec. 1'");
  const md = parseMonthDay("Get it by Dec. 3")!;
  const r = applyObservation(delivery, {
    holds: false,
    evidence: "Mint: Get it by Dec. 3",
    pattern: monthDayPattern(md),
    description: `Delivery estimate 'Get it by ${monthDayDisplay(md)}'`,
  }, "2026-12-01T09:00:00Z");
  assert.equal(r.status, "changed");
  assert.equal(delivery.verified, true);
  assert.ok(delivery.pattern.includes(String.raw`Dec(?:ember|\.)?\s*3`));
  assert.match(delivery.description, /Dec\. 3/);

  const badge = rx("11\\s*/\\s*29", "Black Friday badge runs until Nov 29");
  const dead = applyObservation(badge, { holds: false, evidence: "badge=null badgeEnds=null", note: "no badge on the page" }, "2026-12-01T09:00:00Z");
  assert.equal(dead.status, "unverified");
  assert.equal(badge.verified, false);
  assert.equal(badge.pattern, "11\\s*/\\s*29", "the old pattern is left in place rather than invented");
  assert.equal(badge.collectedAt, "2026-12-01T09:00:00Z");
});

test("productValue reads a variant's price, monthly, stock and delivery; mixed storage is not silently averaged", () => {
  const price = productValue(product, { storage: "256GB", carrier: "Unlocked" }, "currentPrice");
  assert.equal(price.value, 649.99);
  const monthly = productValue(product, { storage: "256GB", carrier: "Unlocked" }, "monthlyPrice");
  assert.equal(monthly.value, 27.08);
  const stock = productValue(product, { storage: "256GB", carrier: "Unlocked" }, "inStock");
  assert.equal(stock.value, true);
  assert.match(String(stock.evidence), /Pistachio: In stock/);
  const delivery = productValue(product, { storage: "256GB", carrier: "Unlocked" }, "delivery");
  assert.equal(delivery.value, "Get it by Dec. 3");
  assert.equal(productValue(product, { storage: "256GB", carrier: "Unlocked" }, "badgeEnds").value, "2026-12-15");
  assert.throws(() => productValue(product, { carrier: "Unlocked" }, "currentPrice"), /differs across variants/);
  assert.equal(pickVariants(product, { storage: "512GB" })[0]?.inStock, false);
});

test("offerValues and reviewValues surface trade-in, instant discount, stacking, and review figures", () => {
  const o = offerValues({
    asOf: "2026-12-01T08:00:00Z",
    maxInstantTradeInCredit: 720,
    details: { offers: [
      { type: "TradeIn", title: "Galaxy S26 Ultra TI", public: true, maxCredit: 720, cannotCombineWith: ["Galaxy S26 Ultra No Trade-in Instant Discount"] },
      { type: "Discount", title: "Galaxy S26 Ultra No Trade-in Instant Discount", public: true, value: 350, cannotCombineWith: ["Galaxy S26 Ultra TI"] },
    ] },
  });
  assert.equal(o.maxInstantTradeInCredit, 720);
  assert.equal(o.instantDiscount, 350);
  assert.equal(o.cannotCombine, true);
  const fromSummary = offerValues({
    maxInstantTradeInCredit: 720,
    offers: [
      { type: "TradeIn", title: "Galaxy S26 Ultra TI", public: true, maxCredit: 720, cannotCombineWith: ["Galaxy S26 Ultra No Trade-in Instant Discount"] },
      { type: "Discount", title: "Galaxy S26 Ultra No Trade-in Instant Discount", public: true, value: 400, cannotCombineWith: ["Galaxy S26 Ultra TI"] },
      { type: "Discount", title: "hidden", public: false, value: 500 },
    ],
  });
  assert.equal(fromSummary.instantDiscount, 400, "getOffers returns OfferSummary with a top-level offers list; gated discounts are ignored");
  assert.equal(fromSummary.cannotCombine, true);
  const r = reviewValues({ average: 4.8, count: 2710, recommendPercent: 71 });
  assert.equal(r.count, 2710);
  assert.equal(r.recommendPercent, 71);
});

test("computed price gap and cheapest-of list current prices without inventing a winner on a tie", () => {
  assert.equal(priceGap(1049.99, 949.99), 100);
  const w = cheapestOf([
    { name: "Galaxy A17 5G", price: 229.99 },
    { name: "Galaxy A27 5G", price: 279.99 },
    { name: "Galaxy A37 5G", price: 389.99 },
    { name: "Galaxy A57 5G", price: 499.99 },
  ]);
  assert.equal(w.name, "Galaxy A17 5G");
  assert.equal(w.unique, true);
  const tie = cheapestOf([{ name: "A", price: 10 }, { name: "B", price: 10 }]);
  assert.equal(tie.unique, false);
});

test("month/day patterns accept Korean, 'Dec. 3', and 12/3 from a live delivery string", () => {
  const md = parseMonthDay("Get it by Dec. 3");
  assert.deepEqual(md, { month: 12, day: 3 });
  assert.deepEqual(parseMonthDay("2026-11-29T12:00:00.000Z"), { month: 11, day: 29 });
  const p = monthDayPattern(md!);
  assert.ok(patternHolds({ pattern: p }, "Get it by Dec. 3"));
  assert.ok(patternHolds({ pattern: p }, "12월 3일"));
  assert.ok(patternHolds({ pattern: p }, "12/3"));
  assert.ok(!patternHolds({ pattern: p }, "Get it by Dec. 1"));
  assert.ok(!patternHolds({ pattern: p }, "Dec. 30"));
});

test("an ISO badgeEnds date holds against a pattern already rewritten to that calendar day, and a revived fact drops its old note", () => {
  const badge = rx(monthDayPattern({ month: 12, day: 6 }), "Cyber Week badge runs until Dec. 6");
  badge.note = "no longer holds at earlier time";
  const iso = "2026-12-06T07:00:00";
  const md = parseMonthDay(iso)!;
  assert.deepEqual(md, { month: 12, day: 6 });
  assert.deepEqual(parseMonthDay(badge.description), { month: 12, day: 6 });
  // The raw ISO string does not itself match the display regex, but it is the same day.
  assert.ok(!patternHolds(badge, iso));
  const r = applyObservation(badge, { holds: true, evidence: `badgeEnds=${iso}` }, "2026-12-01T09:00:00Z");
  assert.equal(r.status, "same");
  assert.equal(badge.verified, true);
  assert.equal(badge.note, undefined);
});

test("carrierCreditValue picks one carrier bill credit by carrier, trade-in need and plan, and 'offered' states the claim", () => {
  const credits = [
    { offerId: "att", carrier: "AT&T", requiresTradeIn: true, maxCredit: 1200, months: 36, plan: "UNLIMITEDPREMIUM", condition: "via 36 monthly bill credits with trade-in", excludesInstantTradeIn: true, validUntil: "2026-12-31T12:00:00.000Z" },
    { offerId: "t1", carrier: "T-Mobile", requiresTradeIn: true, maxCredit: 1000, months: 24, plan: "GO5GPLUS", condition: "x", excludesInstantTradeIn: true, validUntil: "2026-12-31T12:00:00.000Z" },
    { offerId: "t2", carrier: "T-Mobile", requiresTradeIn: true, maxCredit: 300, months: 24, plan: "ALL", condition: "y", excludesInstantTradeIn: true, validUntil: "2026-12-31T12:00:00.000Z" },
  ];
  assert.equal(carrierCreditValue(credits, { carrier: "AT&T", requiresTradeIn: true }, "maxCredit").value, 1200);
  assert.equal(carrierCreditValue(credits, { carrier: "AT&T", requiresTradeIn: true }, "months").value, 36);
  assert.equal(carrierCreditValue(credits, { carrier: "AT&T", requiresTradeIn: true }, "excludesInstant").value, true);
  assert.equal(carrierCreditValue(credits, { carrier: "T-Mobile", requiresTradeIn: true, plan: "GO5GPLUS" }, "maxCredit").value, 1000);
  assert.throws(() => carrierCreditValue(credits, { carrier: "T-Mobile", requiresTradeIn: true }, "maxCredit"), /2 matching.*add plan/);
  assert.throws(() => carrierCreditValue(credits, { carrier: "Verizon", requiresTradeIn: false }, "maxCredit"), /0 matching/);
  assert.equal(carrierCreditValue(credits, { carrier: "Verizon", requiresTradeIn: false }, "offered").value, false);
  assert.equal(carrierCreditValue(credits, { carrier: "Verizon", requiresTradeIn: false }, "offered", false).value, true, "expectOffered:false holds when there is no such credit");
  assert.equal(carrierCreditValue(credits, { carrier: "AT&T", requiresTradeIn: true }, "offered", false).value, false);
  assert.match(carrierCreditValue(credits, { carrier: "AT&T", requiresTradeIn: true }, "condition").evidence, /maxCredit=1200 months=36 plan=UNLIMITEDPREMIUM/);
});

test("carrierExclusiveColors lists colours sold under one carrier and no other", () => {
  const rows = [
    { carrier: "Unlocked", color: "Black" }, { carrier: "Unlocked", color: "Pink Gold" }, { carrier: "Unlocked", color: "Silver Shadow" },
    { carrier: "Verizon", color: "Black" }, { carrier: "AT&T", color: "Black" }, { carrier: "T-Mobile", color: "Black" },
  ];
  assert.deepEqual(carrierExclusiveColors(rows, "Unlocked"), ["Pink Gold", "Silver Shadow"]);
  assert.deepEqual(carrierExclusiveColors(rows, "Verizon"), []);
});

test("tradeInQuoteValue reads instant and carrier price-map fields for one named device", () => {
  const quote = { query: "iPhone SE", matches: [
    { name: "iPhone SE (3rd Generation)", listedInInstant: true, instantCredit: 22, instantCrackedCredit: 15, carrierQuotes: [{ carrier: "AT&T", requiresTradeIn: true, listed: false, terms: "min. trade-in value of $290 or more. Any condition does not apply to this credit." }] },
    { name: "iPhone SE (2nd Gen)", listedInInstant: true, instantCredit: 13, carrierQuotes: [{ carrier: "AT&T", requiresTradeIn: true, listed: false }] },
  ] };
  assert.equal(tradeInQuoteValue(quote, { deviceName: "iPhone SE (3rd Generation)" }, "instantCredit").value, 22);
  assert.equal(tradeInQuoteValue(quote, { deviceName: "iPhone SE (3rd Generation)" }, "instantCrackedCredit").value, 15);
  assert.equal(tradeInQuoteValue(quote, { deviceName: "iPhone SE (2nd Gen)" }, "hasCrackedCredit").value, false);
  assert.equal(tradeInQuoteValue(quote, { deviceName: "iPhone SE (3rd Generation)", carrier: "AT&T", requiresTradeIn: true }, "listedInCarrier").value, false);
  assert.equal(tradeInQuoteValue(quote, { deviceName: "iPhone SE (3rd Generation)", carrier: "AT&T", requiresTradeIn: true }, "listedInCarrier", true, false).value, true, "expectListed:false holds when the device is not in the carrier map");
  assert.throws(() => tradeInQuoteValue(quote, { deviceName: "iPhone SE (3rd Generation)", carrier: "AT&T", requiresTradeIn: true }, "carrierCredit"), /not in the AT&T price map/);
  assert.equal(tradeInQuoteValue(quote, { deviceName: "iPhone SE (1st Generation)" }, "matched").value, false);
  assert.equal(tradeInQuoteValue(quote, { deviceName: "iPhone SE (1st Generation)" }, "matched", false).value, true);
  assert.match(String(tradeInQuoteValue(quote, { deviceName: "iPhone SE (3rd Generation)", carrier: "AT&T" }, "carrierTerms").value), /\$290/);
});
