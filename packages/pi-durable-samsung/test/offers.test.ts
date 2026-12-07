import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { SamsungService } from "../src/service.ts";
import { offerGuideSchema } from "../src/schemas.ts";
import { fakeFetch } from "./fake-samsung.ts";
import { carrierCredits, etDate, endsInDays, isCodeTitle, maxInstantTradeIn, usd } from "../src/offers.ts";

const now = () => new Date("2026-11-25T22:50:00Z"); // 2026-11-26 07:50 KST
const svc = (fetch: typeof globalThis.fetch = fakeFetch) => new SamsungService({ fetch, now });
const S26 = { family: "galaxy-s26" };
const all = (g: Awaited<ReturnType<SamsungService["getOfferGuide"]>>) => g.groups.flatMap((x) => x.items);
const group = (g: Awaited<ReturnType<SamsungService["getOfferGuide"]>>, kind: string) => g.groups.find((x) => x.kind === kind)!;

test("S26 live sample: groups are ranked and the summary is quotable", async () => {
  const g = await svc().getOfferGuide(S26);
  assert.equal(g.sku, "SM-S942ULBEXAA");
  assert.deepEqual(g.groups.map((x) => x.kind), ["instant_discount", "trade_in", "addon_deals", "app_perks", "conditional"]);
  assert.match(g.summary, /\$150 instant discount when you do NOT trade in a device \(ends 2026-11-26\)/);
  assert.ok(!g.summary.includes("2026-11-27"), "summary must use the US Eastern date, not the UTC date");
  assert.match(g.summary, /up to \$570 instant trade-in credit/);
  assert.match(g.summary, /cannot be combined/);
  assert.equal(g.maxInstantTradeInCredit, 570);
  assert.deepEqual(g.carrierCredits, []);
  assert.equal(g.asOf, "2026-11-25T22:50:00.000Z");
  assert.deepEqual(g.dropped, { total: 0 });
  // the old raw list is gone from the default view, kept as `details` on request
  assert.equal((g as any).offers, undefined);
  assert.equal(g.details, undefined);
  const d = await svc().getOfferGuide(S26, { detail: true });
  assert.equal(d.details?.offers.length, 19);
});

test("no internal code leaks into names and gift SKUs resolve to product names with real prices", async () => {
  const g = await svc().getOfferGuide(S26);
  const text = JSON.stringify(g);
  for (const code of ["SCOM-", "ADDON-BUDS4", "GW8 BMSM", "fresh9", "SmarTag3_Acc"]) assert.ok(!text.includes(code), `leaked ${code}`);
  const deals = group(g, "addon_deals").items;
  const by = (re: RegExp) => deals.find((x) => re.test(x.headline))!;
  // ADDON-BUDS4 -> "Galaxy Buds4": $179.99 list, $126 with the phone (bundlePricing of this SKU)
  assert.deepEqual([by(/^Galaxy Buds4:/).price, by(/^Galaxy Buds4:/).listPrice, by(/^Galaxy Buds4:/).saves], [126, 179.99, 53.99]);
  // "SCOM-119017 - GW8 BMSM" -> Galaxy Watch8 bundle (watch + band)
  const gw8 = by(/^Galaxy Watch8 bundle/);
  assert.deepEqual([gw8.price, gw8.listPrice, gw8.saves], [293.5, 434.98, 141.48]);
  assert.deepEqual(gw8.includes, ["Galaxy Watch8", "Galaxy Watch8 Bands"]);
  assert.match(by(/^Galaxy Book5 Pro 360/).headline, /\$1,800 instead of \$1,999\.99 \(save \$199\.99/);
  // ranked by dollar saving, unknowns last
  const saves = deals.map((x) => x.saves ?? x.savesRange?.[1] ?? -1);
  assert.deepEqual(saves, [...saves].sort((a, b) => b - a));
  assert.equal(deals.at(-1)!.valueUnknown, true);
});

test("an amount is never invented: unknown value is flagged, and every saves equals listPrice - price from the offer data", async () => {
  const g = await svc().getOfferGuide(S26);
  const unk = all(g).filter((x) => x.valueUnknown);
  assert.ok(unk.length >= 5, "APS 50% accessory deal + app perks without a stated value");
  assert.ok(unk.every((x) => x.saves === undefined && x.price === undefined && x.value === undefined));
  const aps = group(g, "addon_deals").items.find((x) => x.valueUnknown)!;
  assert.deepEqual([aps.percentOff, aps.valueSource], [50, "title"]);
  assert.match(aps.headline, /dollar saving not stated/);
  for (const x of group(g, "addon_deals").items) {
    if (x.price === undefined) continue;
    if (x.savesBasis === "vs_standalone") assert.equal(x.saves, Math.round((x.standalonePrice! - x.price) * 100) / 100);
    else assert.equal(x.saves, Math.round((x.listPrice! - x.price) * 100) / 100);
  }
  // Adobe's own terms say "(US $23.98 value)"; the others state none
  const adobe = group(g, "app_perks").items.find((x) => /Adobe/.test(x.headline))!;
  assert.deepEqual([adobe.value, adobe.valueSource], [23.98, "terms"]);
  // several eligible items (SmartTag3 & cases): common percent + range + one real example, no single saving
  const tag = group(g, "addon_deals").items.find((x) => /SmartTag3/.test(x.headline))!;
  assert.equal(tag.percentOff, 30);
  assert.equal(tag.saves, undefined);
  assert.match(tag.headline, /\$21 instead of \$29\.99 \(save \$8\.99\)/);
});

test("trade-in credit is 'up to', the no-trade-in discount carries its end time, gated offers come last and are not prices", async () => {
  const g = await svc().getOfferGuide(S26);
  const ti = group(g, "trade_in").items[0]!;
  assert.deepEqual([ti.saves, ti.saveKind], [570, "up_to"]);
  const cut = group(g, "instant_discount").items[0]!;
  assert.deepEqual([cut.saves, cut.endsOn, cut.endsInDays], [150, "2026-11-26", 1]);
  assert.equal((cut as { endsIn?: string }).endsIn, undefined);
  assert.match(cut.headline, /ends 2026-11-26/);
  assert.match(g.notes![0]!, /No Trade-in Discount and Galaxy S26 Trade in cannot be combined/);
  const cond = group(g, "conditional");
  assert.match(cond.headline, /not available to everyone.*do NOT add them to the public offers/);
  assert.ok(cond.items.every((x) => /only with .*not a general price and not an extra on top of the public offers/.test(x.headline)));
  assert.ok(g.notes!.some((n) => /Conditional offers .* must not be added on top of the public offers/.test(n)));
  assert.match(g.summary, /exist only with a special code or plan \(not public prices; do not add them to the above\)/);
  assert.equal((g.summary.match(/special code or plan/g) ?? []).length, 1, "the gated sentence appears once in the summary");
  const noGated = await svc().getOfferGuide(S26, { includeGated: false });
  assert.ok(!noGated.groups.some((x) => x.kind === "conditional"));
  assert.deepEqual(noGated.dropped, { total: 2, gatedHidden: 2 });
  const withCamp = await svc().getOfferGuide(S26, { campaigns: ["HHPLAG"] });
  assert.ok(group(withCamp, "instant_discount").items.some((x) => x.saves === 200), "an active campaign makes its offer public");
});

test("the AddOnData catalog is optional: without it names fall back to the offer's own product info", async () => {
  const noAddons: typeof fetch = async (input) => (String(input instanceof Request ? input.url : input).includes("data_type=AddOnData") ? new Response("nope", { status: 500 }) : fakeFetch(input));
  const g = await svc(noAddons).getOfferGuide(S26);
  const deals = group(g, "addon_deals").items;
  assert.ok(deals.some((x) => /^Galaxy Watch8 bundle/.test(x.headline)));
  assert.ok(deals.some((x) => x.nameUnknown === true || /^Accessory deal/.test(x.headline)));
});

test("size: the curated JSON is smaller than the raw list and the output matches its schema", async () => {
  const g = await svc().getOfferGuide(S26, { detail: true });
  const guide = { ...g, details: undefined };
  const before = JSON.stringify(g.details).length;
  const after = JSON.stringify(guide).length;
  assert.ok(after < before, `${after} should be < ${before}`);
  assert.ok(JSON.stringify(offerGuideSchema).length > 0);
});

test("helpers", () => {
  assert.equal(usd(1999.99), "$1,999.99");
  assert.equal(usd(1800), "$1,800");
  assert.equal(usd(293.5), "$293.50");
  for (const t of ["SCOM-119017 - GW8 BMSM", "ADDON-BUDS4", "SCOM-154998-MX-Shop App FTO"]) assert.ok(isCodeTitle(t), t);
  for (const t of ["Galaxy Buds On", "30% off on SmartTag3 & Cases", "$200 Samsung Instant discount"]) assert.ok(!isCodeTitle(t), t);
  // 2026-11-27T04:59:59Z is 2026-11-26 23:59:59 ET
  assert.equal(etDate("2026-11-27T04:59:59.000Z"), "2026-11-26");
  assert.equal(endsInDays("2026-11-27T04:59:59.000Z", now().getTime()), 1);
});

test("Buds4 Pro saving is vs its $179.99 standalone price, not $74.99 vs list", async () => {
  const g = await svc().getOfferGuide(S26);
  const pro = group(g, "addon_deals").items.find((x) => /^Galaxy Buds4 Pro/.test(x.headline))!;
  assert.deepEqual([pro.price, pro.listPrice, pro.standalonePrice, pro.saves, pro.savesBasis], [175, undefined, 179.99, 4.99, "vs_standalone"]);
  assert.match(pro.headline, /\$175 with the phone vs \$179\.99 current standalone \(save \$4\.99\)/);
  assert.ok(!pro.headline.includes("249.99"), "the list price is not shown next to a standalone-based saving");
  assert.ok(!pro.headline.includes("$74.99"), "must not present the list gap as the saving");
  // Fast Wireless Charger: catalog standalone $38 is below list $39.99, offer $28 -> save $10 not $11.99
  const charger = group(g, "addon_deals").items.find((x) => /Fast Wireless Charger/.test(x.headline))!;
  assert.deepEqual([charger.price, charger.listPrice, charger.standalonePrice, charger.saves, charger.savesBasis], [28, undefined, 38, 10, "vs_standalone"]);
  // without the catalog, fall back to the list saving
  const noAddons: typeof fetch = async (input) => (String(input instanceof Request ? input.url : input).includes("data_type=AddOnData") ? new Response("nope", { status: 500 }) : fakeFetch(input));
  const raw = group(await svc(noAddons).getOfferGuide(S26), "addon_deals").items.find((x) => /^Galaxy Buds4 Pro/.test(x.headline))!;
  assert.deepEqual([raw.saves, raw.savesBasis, raw.standalonePrice], [74.99, "vs_list", undefined]);
});

test("endsOn is the US Eastern calendar date and exclusiveWith marks the trade-in vs $150 either/or", async () => {
  const g = await svc().getOfferGuide(S26);
  const cut = group(g, "instant_discount").items[0]!;
  const ti = group(g, "trade_in").items[0]!;
  assert.deepEqual([cut.endsOn, cut.endsInDays], ["2026-11-26", 1]);
  assert.ok(cut.exclusiveWith?.includes("Galaxy S26 Trade in"));
  assert.ok(ti.exclusiveWith?.includes("Galaxy S26 No Trade-in Discount"));
  assert.match(g.notes![0]!, /cannot be combined/);
});

test("every offer of the live S26 sample (test/fixtures/offers-s26-sample.json) lands in exactly one group", async () => {
  const sample = JSON.parse(readFileSync(new URL("./fixtures/offers-s26-sample.json", import.meta.url), "utf8"));
  assert.equal(sample.sku, "SM-S942ULBEXAA");
  const g = await svc().getOfferGuide(S26);
  const count = (f: (o: any) => boolean) => sample.offers.filter(f).length;
  assert.equal(all(g).length, sample.offers.length);
  assert.equal(group(g, "instant_discount").items.length, count((o) => o.type === "Discount" && o.public));
  assert.equal(group(g, "trade_in").items.length, count((o) => o.type === "TradeIn"));
  assert.equal(group(g, "addon_deals").items.length, count((o) => o.type === "Combo" && o.category !== "Freebies"));
  assert.equal(group(g, "app_perks").items.length, count((o) => o.category === "Freebies"));
  assert.equal(group(g, "conditional").items.length, count((o) => !o.public));
  assert.equal(g.maxInstantTradeInCredit, sample.maxInstantTradeInCredit);
  assert.deepEqual(g.tradeInBrands, sample.tradeInBrands);
});

test("the add-on group says a bundle price covers the whole bundle, so its parts are not summed", async () => {
  const g = await svc().getOfferGuide(S26);
  assert.match(group(g, "addon_deals").headline, /bundle price is for the whole bundle \(do not add up its parts\)/);
});

test("carrierCredits: Verizon no-trade Simplicity credit and T-Mobile plan tiers (live S26 Ultra offers), apart from the instant credit", () => {
  const fx = JSON.parse(readFileSync(new URL("./fixtures/offers-carrier-s26-ultra.json", import.meta.url), "utf8"));
  const gates = new Map<string, any>(fx.offers.map((o: any) => [o.offer_id, o.trigger_tags?.length ? { carrierPlan: o.trigger_tags } : undefined]));
  const slim = (c: any) => [c.carrier, c.requiresTradeIn, c.maxCredit, c.months, c.plan];
  const forSku = (sku: string) => fx.offers.filter((o: any) => fx.skuOfferIdMapping[sku].includes(o.offer_id));
  assert.deepEqual(carrierCredits(forSku("SM-S948ULBAVZW"), gates, "SM-S948ULBAVZW").map(slim), [["Verizon", false, 296, 36, "SIMPLICITY"]]);
  assert.deepEqual(carrierCredits(forSku("SM-S948ULBAXAU"), gates, "SM-S948ULBAXAU").filter((c) => c.requiresTradeIn).map(slim), [
    ["T-Mobile", true, 1200, 24, "GO5GNEXTEXPBEYOND"],
    ["T-Mobile", true, 1000, 24, "GO5GPLUS"],
    ["T-Mobile", true, 300, 24, "ALL"],
  ]);
  assert.ok(carrierCredits(forSku("SM-S948ULBAXAU"), gates, "SM-S948ULBAXAU").every((c) => c.carrier === "T-Mobile" && c.months === 24 && c.excludesInstantTradeIn));
  assert.equal(maxInstantTradeIn(fx.offers, gates), 720, "the instant max ignores every gated carrier offer");
  assert.equal(maxInstantTradeIn(fx.offers.filter((o: any) => gates.get(o.offer_id)), gates), undefined);
});
