import assert from "node:assert/strict";
import { test } from "node:test";
import type { ExchangeBrand, Offer } from "../src/api/types.ts";
import { matchExchangeDevices, listExchangeDevices, tradeInQuote } from "../src/trade-in-quote.ts";

const SE3 = "946D9081-CD96-4B0B-92D4-3CEB9D9BF469";
const SE2 = "0F57D0DB-45B4-426F-A353-BE616FF860AF";
const IP16 = "5B6DD015-B4CC-4B8A-B48A-38B69CF3C236";

const brands: ExchangeBrand[] = [
  { name: "Apple", tradeIn: [{ category: "phones", devices: [
    { id: SE3, name: "iPhone SE (3rd Generation)" },
    { id: SE2, name: "iPhone SE (2nd Gen)" },
    { id: IP16, name: "iPhone 16" },
    { id: "84232AFE-06AC-415B-8EDB-A6C9081EC69F", name: "iPhone 16e" },
  ] }] },
  { name: "Samsung", tradeIn: [{ category: "phones", devices: [{ id: "2363D2D8-61D4-4F0C-8F7B-269ACFCD50AD", name: "Galaxy Z Fold6" }] }] },
];

const instant: Offer = {
  type: "TradeIn",
  offer_id: "SCOM-B2C-HHP-Everyday Trade in-Fold8-2026",
  title: "Galaxy Z Fold8 TI",
  end_date: "2026-12-31T12:00:00.000Z",
  priority: 885000,
  price: { [SE3]: 22, [`${SE3}-CRACKED`]: 15, [SE2]: 13, [IP16]: 299, [`${IP16}-CRACKED`]: 105, "2363D2D8-61D4-4F0C-8F7B-269ACFCD50AD": 800 },
  max_offer_price: 800,
  offer_id_restriction: ["SCOM-158596-ATT-1900-TI"],
};

const att: Offer = {
  type: "TradeIn",
  offer_id: "SCOM-158596-ATT-1900-TI",
  title: "Get up to $1900 off. With an eligible trade-in.",
  description: "<p>via 36 monthly bill credits with trade-in on <strong>AT&amp;T Premium 2.0 plan or higher</strong>.</p>",
  disclaimer: "Up to $1,900 off Galaxy Z Fold8 and Z Fold8 Ultra with trade-in of an eligible smartphone with min. trade-in value of $290 or more. Any condition does not apply to this credit.",
  end_date: "2026-12-31T12:00:00.000Z",
  priority: 890000,
  trigger_tags: ["CARFIN_ATT_CARFIN_UNLIMITEDPREMIUM2_ALL"],
  applicableCarrier: ["AT&T"],
  plan: "UNLIMITEDPREMIUM2",
  carfin_trigger: { plan_ids: ["ATTInstallmentPlanwithoutUpgrade_36MO"] },
  price: { [IP16]: 1900, "2363D2D8-61D4-4F0C-8F7B-269ACFCD50AD": 1900 },
  max_offer_price: 1900,
  offer_id_restriction: [instant.offer_id],
};

const gates = new Map<string, { carrierPlan: string[] } | undefined>([
  [instant.offer_id, undefined],
  [att.offer_id, { carrierPlan: att.trigger_tags! }],
]);

const quote = (query: string) => tradeInQuote({ sku: "SM-F971ULVAATT", query, asOf: "2026-12-07T13:30:56.647Z", offers: [instant, att], gates, brands });

test("listExchangeDevices walks brand.tradeIn[].devices", () => {
  assert.equal(listExchangeDevices(brands).length, 5);
});

test("matchExchangeDevices: 'iPhone SE' hits both generations and not 16e", () => {
  const names = matchExchangeDevices(listExchangeDevices(brands), "iPhone SE").map((d) => d.name).sort();
  assert.deepEqual(names, ["iPhone SE (2nd Gen)", "iPhone SE (3rd Generation)"]);
  assert.deepEqual(matchExchangeDevices(listExchangeDevices(brands), "iPhone SE (3rd Generation)").map((d) => d.name), ["iPhone SE (3rd Generation)"]);
  assert.equal(matchExchangeDevices(listExchangeDevices(brands), "iPhone SE (1st Generation)").length, 0);
  assert.deepEqual(matchExchangeDevices(listExchangeDevices(brands), "iPhone 16e").map((d) => d.name), ["iPhone 16e"]);
  assert.deepEqual(matchExchangeDevices(listExchangeDevices(brands), "iPhone 16").map((d) => d.name), ["iPhone 16"], "'iPhone 16' must not also match iPhone 16e");
});

test("tradeInQuote: iPhone SE instant credits and not in the AT&T $1,900 eligible list", () => {
  const q = quote("iPhone SE");
  assert.equal(q.maxInstantTradeInCredit, 800);
  assert.equal(q.matches.length, 2);
  const se3 = q.matches.find((m) => m.name.includes("3rd"))!;
  const se2 = q.matches.find((m) => m.name.includes("2nd"))!;
  assert.deepEqual([se3.listedInInstant, se3.instantCredit, se3.instantCrackedCredit], [true, 22, 15]);
  assert.deepEqual([se2.listedInInstant, se2.instantCredit, se2.instantCrackedCredit], [true, 13, undefined], "2nd gen has no cracked price: omit, do not invent $0");
  for (const m of q.matches) {
    assert.equal(m.carrierQuotes.length, 1);
    assert.equal(m.carrierQuotes[0]!.listed, false);
    assert.equal(m.carrierQuotes[0]!.credit, undefined);
    assert.deepEqual([m.carrierQuotes[0]!.carrier, m.carrierQuotes[0]!.offerMaxCredit, m.carrierQuotes[0]!.months, m.carrierQuotes[0]!.plan], ["AT&T", 1900, 36, "UNLIMITEDPREMIUM2"]);
    assert.equal(m.carrierQuotes[0]!.excludesInstantTradeIn, true);
    assert.match(m.carrierQuotes[0]!.terms ?? "", /min\. trade-in value of \$290/);
    assert.match(m.carrierQuotes[0]!.terms ?? "", /Any condition does not apply/);
  }
});

test("tradeInQuote: a device in the AT&T map gets that offer's credit, not just the max flag", () => {
  const ip16 = quote("iPhone 16").matches.find((m) => m.name === "iPhone 16")!;
  assert.deepEqual([ip16.instantCredit, ip16.instantCrackedCredit], [299, 105]);
  assert.deepEqual([ip16.carrierQuotes[0]!.listed, ip16.carrierQuotes[0]!.credit], [true, 1900]);
});

test("tradeInQuote: a generation the catalog does not name yields no match", () => {
  assert.deepEqual(quote("iPhone SE (1st Generation)").matches, []);
});
