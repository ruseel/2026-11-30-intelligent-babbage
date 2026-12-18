import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { SamsungService } from "../src/service.ts";
import { parseFinancing } from "../src/parse.ts";
import { endpoints } from "../src/api/endpoints.ts";
import { fakeFetch, requested } from "./fake-samsung.ts";

const now = () => new Date("2026-11-25T00:00:00Z");
const svc = () => new SamsungService({ fetch: fakeFetch, now });

test("endpoint URLs match the captured requests byte for byte", () => {
  assert.equal(endpoints.ecomData("579584"), "https://www.samsung.com/us/gapi/v1/bridge/cacheable/ecom-data?group_id=579584&component=catalog,inventory,pricing,paymentOptions&site_id=0&store_type=B2C&version=v2");
  assert.equal(endpoints.bridgeData("Specs", "579584", "SM-S948UZVEXAA"), "https://www.samsung.com/us/gapi/v1/bridge/cacheable/bridge-data?data_type=Specs&store_type=B2C&group_id=579584&modelCode=SM-S948UZVEXAA&version=v2");
  assert.equal(endpoints.bridgeData("Offer,ExchangeDevices", "579584"), "https://www.samsung.com/us/gapi/v1/bridge/cacheable/bridge-data?data_type=Offer,ExchangeDevices&store_type=B2C&group_id=579584&version=v2");
  assert.equal(endpoints.pricingPromotion("579584"), "https://www.samsung.com/us/gapi/v1/bridge/cacheable/bridge-data?data_type=PricingPromotion&store_type=B2C&group_id=579584&site_id=us&channel_code=Web&version=v2&multistore=us");
  assert.throws(() => endpoints.buyPage("smartphones", "../etc"));
  assert.equal(endpoints.buyPage("audio-devices/soundbar", "s-series-soundbars"), "https://www.samsung.com/us/audio-devices/soundbar/s-series-soundbars/");
  assert.equal(endpoints.landingPage("audio-devices/soundbar", "s-series-soundbars"), "https://www.samsung.com/us/audio-devices/soundbar/s-series-soundbars/");
  assert.throws(() => endpoints.buyPage("audio-devices/soundbar", "s-series-soundbars/../x"));
});

test("search finds families from the sitemap tree", async () => {
  const hits = await svc().search("galaxy s26 ultra");
  assert.equal(hits[0]?.family, "galaxy-s26-ultra");
  assert.equal(hits[0]?.buyUrl, "https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/");
  assert.ok(!hits.some((h) => h.family === "all-smartphones"));
});

test("search finds an S-Series soundbar line under the two-level audio-devices/soundbar category", async () => {
  const hits = await svc().search("s series soundbar");
  const series = hits.find((h) => h.family === "s-series-soundbars");
  assert.ok(series, `expected s-series-soundbars in ${hits.map((h) => h.family).join(", ")}`);
  assert.equal(series!.category, "audio-devices/soundbar");
  assert.equal(series!.buyUrl, "https://www.samsung.com/us/audio-devices/soundbar/s-series-soundbars/");
  assert.ok(!hits.some((h) => h.family === "whats-a-soundbar"), "buying-guide articles are not families");
});

test("S-Series soundbar FAQ: subwoofer inclusion varies, and listedProducts names each model", async () => {
  const f = await svc().getFaq({ family: "s-series-soundbars", category: "audio-devices/soundbar" }, { query: "subwoofer" });
  assert.equal(f.url, "https://www.samsung.com/us/audio-devices/soundbar/s-series-soundbars/");
  assert.ok(f.faq.some((q) => /subwoofer/i.test(q.question) && /varies by .*model/i.test(q.answer)));
  const names = (f.listedProducts ?? []).map((p) => p.name).join(" | ");
  assert.match(names, /HW-S800D/);
  assert.match(names, /HW-S700D/);
  assert.match(names, /All-in-one 5\.0ch.*HW-S60D/);
  assert.match(names, /HW-S50B/);
  assert.equal(f.listedProducts?.length, 6);
});

test("product overview merges SSR variants with live ecom-data prices", async () => {
  const p = await svc().getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(p.groupId, "579584");
  assert.equal(p.defaultSku, "SM-S948UZVEXAA");
  assert.equal(p.priceSource, "ecom-data");
  const v = p.variants.find((x) => x.sku === "SM-S948UZVEXAA")!;
  assert.deepEqual([v.price, v.listPrice, v.storage, v.color, v.carrier, v.inStock], [1249.99, 1599.99, "512GB", "Cobalt Violet", "Unlocked", true]);
  assert.deepEqual(p.options.Storage, ["256GB", "512GB", "1TB"]);
  assert.ok(p.options.Color!.length >= 3 && p.options.Carrier!.includes("Unlocked"));
  assert.ok(p.rating && p.rating.count > 1000);
  assert.ok(p.reviewAiSummary?.startsWith("*"));
});

test("specs, features, offers and reviews are normalized", async () => {
  const s = svc();
  const specs = await s.getSpecs({ family: "galaxy-s26-ultra", sku: "SM-S948UZVEXAA" });
  assert.equal(specs.sku, "SM-S948UZVEXAA");
  assert.ok(specs.groups.some((g) => g.group === "Display"));
  assert.deepEqual(specs.highlights[0], { name: "Processor", value: "4.74GHz, 3.6GHz" });

  const f = await s.getFeatures({ family: "galaxy-s26-ultra" });
  assert.ok(f.inTheBox.length > 0 && f.faq.length > 0);

  const o = await s.getOffers({ family: "galaxy-s26-ultra", sku: "SM-S948UZVEXAA" });
  assert.ok(o.offers.length > 0);
  assert.ok(o.offers.every((x) => Date.parse(x.validUntil) > now().getTime()));
  assert.ok(o.tradeInBrands.includes("Apple"));

  const r = await s.getReviews({ family: "galaxy-s26-ultra" });
  assert.ok(r.count > 1000 && r.reviews.length === 2); // SSR page 1
  const r2 = await s.getReviews({ family: "galaxy-s26-ultra" }, { page: 2 });
  assert.equal(r2.reviews.length, 2); // bv/reviews fixture
  assert.ok(requested.some((u) => u.includes("/bv/reviews?") && u.includes("page=2")));
});

test("compare lines up price and spec rows across families", async () => {
  const c = await svc().compare([{ family: "galaxy-s26-ultra", sku: "SM-S948UZVEXAA" }, { family: "galaxy-z-flip8" }], { specGroups: ["Display", "Battery"] });
  assert.deepEqual(c.skus, ["SM-S948UZVEXAA", "SM-F776ULGAXAA"]);
  assert.equal(c.rows[0]?.field, "Price (USD)");
  assert.ok(c.rows.some((r) => r.field.startsWith("Display /")));
  assert.ok(!c.rows.some((r) => r.field.startsWith("Camera /")));
});

test("unknown SKU gives a helpful error", async () => {
  await assert.rejects(svc().getSpecs({ family: "galaxy-s26-ultra", sku: "SM-NOPE" }), /Known: SM-S948/);
});

// ───────────────────────────── filters ported from the buy-spa bundles (research/FILTERING.md) ─────────────────────────────

/** fakeFetch with a rewrite hook per URL pattern, for what-if tests (ecom-data / offers / buy page edits). */
const patched = (rules: { match: RegExp; edit: (body: string) => string }[]): typeof fetch =>
  (async (input: string | URL | Request) => {
    const res = await fakeFetch(input);
    const url = String(input instanceof Request ? input.url : input);
    const rule = rules.find((r) => r.match.test(url));
    return rule ? new Response(rule.edit(await res.text()), { status: res.status }) : res;
  }) as typeof fetch;
const svcWith = (rules: Parameters<typeof patched>[0], at = now) => new SamsungService({ fetch: patched(rules), now: at });
const json = (edit: (j: any) => void) => (body: string) => {
  const j = JSON.parse(body);
  edit(j);
  return JSON.stringify(j);
};
const nextData = (edit: (pp: any) => void) => (html: string) =>
  html.replace(/(<script id="__NEXT_DATA__" type="application\/json">)([\s\S]*?)(<\/script>)/, (_m, a: string, b: string, c: string) => {
    const d = JSON.parse(b);
    edit(d.props.pageProps);
    return a + JSON.stringify(d) + c;
  });

test("Fold8 Ultra: exclusive color, savings, all storage tiles incl. 1TB, and a Carrier/Connectivity axis", async () => {
  const p = await svc().getProduct({ family: "galaxy-z-fold8-ultra" });
  assert.deepEqual(p.exclusiveColors, ["Green Shadow"]);
  const tb = p.variants.find((v) => v.storage === "1TB")!;
  assert.deepEqual([tb.sku, tb.color, tb.samsungComExclusive, tb.selectable, tb.availability, tb.inStock], ["SM-F976UDGFXAA", "Green Shadow", true, true, "In stock", true]);
  assert.equal(tb.savings, Math.round((tb.listPrice! - tb.price!) * 100) / 100);
  assert.equal(p.variants.find((v) => v.sku === "SM-F976UZKAATT")?.carrier, "AT&T");
  assert.equal(p.variants.find((v) => v.sku === "SM-F976UZKAATT")?.samsungComExclusive, undefined);
  assert.ok(p.options.Storage!.includes("1TB"));
  assert.deepEqual(p.outOfStockOptions, []);
  assert.equal(p.treatment, "connectivity_reordering-A");
});

test("A57: IP68 / 1.5 m comes from the buy page's legal footnote, and the OOS carrier SKU is reported, not dropped", async () => {
  const p = await svc().getProduct({ family: "galaxy-a57-5g" }, { live: false });
  assert.deepEqual([p.waterResistance?.rating, p.waterResistance?.depthMeters, p.waterResistance?.minutes], ["IP68", 1.5, 30]);
  assert.match(p.waterResistance!.note, /Not recommended for beach or pool use/);
  const att = p.variants.find((v) => v.sku === "SM-A576UDBAATT")!;
  assert.deepEqual([att.selectable, att.inStock, att.availability, att.stockStatus], [false, false, "Out of Stock", "N"]);
  assert.deepEqual(p.outOfStockOptions, ["AT&T"]);
  assert.equal(p.variants.length, 3);
  const f = await svc().getFootnotes({ family: "galaxy-a57-5g" }, { query: "water IP68" });
  assert.equal(f.footnotes.length, 1);
  assert.ok(f.total > 10 && f.footnotes[0]!.mark === "¹¹");
});

test("selectable follows the page's rule: status N is still selectable with online_to_offline; ecom_flag=false forces Out of Stock", async () => {
  const sku = "SM-F976UDGFXAA";
  const ecom = (edit: (d: any) => void) => ({ match: /ecom-data/, edit: json((j) => edit(j.data.find((x: any) => x.sku === sku))) });
  const v = async (edit: (d: any) => void) => (await svcWith([ecom(edit)]).getProduct({ family: "galaxy-z-fold8-ultra" })).variants.find((x) => x.sku === sku)!;
  const pickup = await v((d) => ((d.inventory.status = "N"), (d.catalog.online_to_offline = true)));
  assert.deepEqual([pickup.selectable, pickup.inStock, pickup.availability], [true, false, "Out of stock online (in-store pickup)"]);
  const oos = await v((d) => ((d.inventory.status = "N"), (d.catalog.online_to_offline = false)));
  assert.deepEqual([oos.selectable, oos.inStock, oos.availability], [false, false, "Out of Stock"]);
  const noEcom = await v((d) => ((d.catalog.ecom_flag = false), (d.catalog.online_to_offline = true)));
  assert.deepEqual([noEcom.selectable, noEcom.availability], [false, "Out of Stock"]);
  const pre = await v((d) => (d.inventory.status = "P"));
  assert.deepEqual([pre.selectable, pre.inStock, pre.availability], [true, false, "Pre-order / limited"]);
  // all three 1TB-less: the option value is reported as Out of Stock when every SKU with it is unselectable
  const p = await svcWith([{ match: /ecom-data/, edit: json((j) => j.data.filter((x: any) => x.sku === sku).forEach((x: any) => ((x.inventory.status = "N"), (x.catalog.online_to_offline = false)))) }]).getProduct({ family: "galaxy-z-fold8-ultra" });
  assert.deepEqual(p.outOfStockOptions, ["1TB"]);
});

test("badge only inside its date window", async () => {
  const inside = await svc().getProduct({ family: "galaxy-z-fold8-ultra" }, { live: false });
  assert.equal(inside.variants[0]?.badge, "BLACK FRIDAY");
  assert.equal(inside.variants[0]?.badgeEnds, "2026-11-29T23:59:00");
  const after = await new SamsungService({ fetch: fakeFetch, now: () => new Date("2026-12-01T00:00:00Z") }).getProduct({ family: "galaxy-z-fold8-ultra" }, { live: false });
  assert.equal(after.variants[0]?.badge, undefined);
  const before = await new SamsungService({ fetch: fakeFetch, now: () => new Date("2026-11-10T00:00:00Z") }).getProduct({ family: "galaxy-z-fold8-ultra" }, { live: false });
  assert.equal(before.variants[0]?.badge, undefined);
});

test("specs are selected by SKU; non-US SKUs are ignored; per-SKU storage and RAM", async () => {
  const s = svc();
  const tb = await s.getSpecs({ family: "galaxy-z-fold8-ultra", sku: "SM-F976UDGFXAA" });
  const gb512 = await s.getSpecs({ family: "galaxy-z-fold8-ultra", sku: "SM-F976UDGEXAA" });
  assert.deepEqual([tb.storage, tb.ram, gb512.storage, gb512.ram], ["1TB", "16GB", "512GB", "12GB"]);
  // the requested SKU is missing from the response (only a non-US SKU is left): error, not "first SKU"
  const only = svcWith([{ match: /data_type=Specs/, edit: json((j) => j.splice(0, j.length, ...j.filter((x: any) => x.modelCode === "SM-F976UZKACCT"))) }]);
  await assert.rejects(only.getSpecs({ family: "galaxy-z-fold8-ultra", sku: "SM-F976UDGEXAA" }), /No specs returned for SM-F976UDGEXAA/);
});

test("landing-page FAQ: S Pen answer, colors and storage; query is whole-word", async () => {
  const f = await svc().getFaq({ family: "galaxy-z-fold8-ultra" }, { query: "s pen" });
  assert.equal(f.total, 3);
  assert.equal(f.faq.length, 1, "colors answer contains 'depending' but not the word 'pen'");
  assert.match(f.faq[0]!.answer, /does not support S Pen/);
  const all = await svc().getFaq({ family: "galaxy-z-fold8-ultra" });
  assert.ok(all.faq.some((q) => /Green Shadow/.test(q.answer) && /Exclusive color/.test(q.answer)));
  assert.ok(all.faq.some((q) => /1 TB, 512 GB and 256 GB/.test(q.answer)));
  await assert.rejects(svc().getFaq({ family: "galaxy-a57-5g" }), /not found|HTTP 404/);
});

test("Compare JSON facts: IP rating, S Pen, storage/RAM options, device matched by model code", async () => {
  const s = svc();
  const fold = await s.getDeviceFacts({ family: "galaxy-z-fold8-ultra" });
  assert.deepEqual([fold.modelCode, fold.ipRating, fold.sPen.supported, fold.storageOptions], ["SM-F976U", "IP48", false, ["256GB", "512GB", "1TB"]]);
  const a57 = await s.getDeviceFacts({ family: "galaxy-a57-5g" }); // compare id is "galaxy-a57"
  assert.deepEqual([a57.family, a57.ipRating, a57.battery, a57.ramOptions], ["galaxy-a57", "IP68", "5,000mAh", ["8GB"]]);
  assert.ok(a57.facts.some((f) => f.label === "Build" && /IP68/.test(f.value)));
  assert.ok(a57.facts.every((f) => !/<[a-z/]/i.test(f.value)));
  assert.equal(requested.filter((u) => u.includes("asset.ecom.samsung.com")).length >= 1, true);
});

test("Compare JSON: S26 Ultra has S Pen, the S26+ record (id '-galaxy-s26+') is found by model code", async () => {
  const { findCompareDevice, compareFacts } = await import("../src/parse.ts");
  const data = JSON.parse((await (await fakeFetch("https://asset.ecom.samsung.com/public/configurator-pdp/features/smartphones.json")).text()));
  const ultra = compareFacts(findCompareDevice(data, "SM-S948UZVEXAA", "galaxy-s26-ultra")!, new Map(), "u", "t");
  assert.equal(ultra.sPen.supported, true);
  assert.equal(findCompareDevice(data, "SM-S947UZKEXAA", "galaxy-s26-plus")?.id, "-galaxy-s26+");
});

test("offers: public vs gated, max trade-in credit, cannot-combine, and the page's start/expiry/web/site rules", async () => {
  const sku = "SM-F976UDGEXAA";
  const o = await svc().getOffers({ family: "galaxy-z-fold8-ultra", sku });
  assert.equal(o.maxInstantTradeInCredit, 800);
  assert.deepEqual(o.carrierCredits, [], "an unlocked SKU has no carrier bill credits");
  const ti = o.offers.find((x) => x.type === "TradeIn")!;
  assert.deepEqual([ti.public, ti.maxCredit], [true, 800]);
  const pub = o.offers.find((x) => x.type === "Discount" && x.value === 350)!;
  assert.equal(pub.public, true);
  assert.equal(pub.validUntil, "2026-11-26T11:59:59.000Z");
  assert.ok(pub.cannotCombineWith?.length, "the no-trade-in discount lists offers it excludes");
  const gated = o.offers.filter((x) => !x.public);
  assert.ok(gated.length >= 5);
  const fto = o.offers.find((x) => x.id === "SCOM-154998-MX-Shop App FTO")!;
  assert.deepEqual(fto.gated, { campaign: ["FTOapp"] });
  const micro = o.offers.find((x) => x.type === "Discount" && x.value === 400)!;
  assert.equal(micro.public, false);
  assert.ok(micro.gated?.campaign?.includes("AppReserve"));
  // an active campaign removes the gate
  const withCamp = await svc().getOffers({ family: "galaxy-z-fold8-ultra", sku }, { campaigns: ["HHPLAG"] });
  assert.equal(withCamp.offers.find((x) => x.value === 200 && x.id.includes("Laggard"))?.public, true);
  // includeGated:false keeps public offers only
  const onlyPublic = await svc().getOffers({ family: "galaxy-z-fold8-ultra", sku }, { includeGated: false });
  assert.ok(onlyPublic.offers.length === o.offers.length - gated.length && onlyPublic.offers.every((x) => x.public));
  // page rules, injected into real offers
  const tweak = (edit: (offers: any[]) => void) => svcWith([{ match: /data_type=Offer/, edit: json((j) => edit(j.Offer.offers)) }]).getOffers({ family: "galaxy-z-fold8-ultra", sku }, { siteId: 7 });
  const r = await tweak((offers) => {
    const by = (s: string) => offers.find((x) => x.offer_id.includes(s));
    by("GW8 BMSM Q1").start_date = "2026-12-01T00:00:00.000Z";
    by("Fold8 Ultra-250 No TI IR Public").disableOnWeb = true;
    by("BMSM-30").multistores = ["us_education"];
    by("ADDON-BUDS4").applicable_sites = [1, 2];
    by("Google AI Pro").exclude_sites = [7];
  });
  const why = (id: string) => r.excluded.find((e) => e.id.includes(id))?.reason ?? "";
  assert.match(why("GW8 BMSM Q1"), /not started/);
  assert.match(why("Fold8 Ultra-250 No TI IR Public"), /disabled on web/);
  assert.match(why("BMSM-30"), /not offered in the public US store/);
  assert.match(why("ADDON-BUDS4"), /not applicable to site 7/);
  assert.match(why("Google AI Pro"), /excluded for site 7/);
  assert.equal(r.offers.length, o.offers.length - 5);
});

// Live S26 Ultra offers (trimmed, test/fixtures/offers-carrier-s26-ultra.json): the carrier SKUs carry gated bill credits next to the public $720 instant credit.
const withCarrierOffers = () => {
  const fx = JSON.parse(readFileSync(new URL("./fixtures/offers-carrier-s26-ultra.json", import.meta.url), "utf8"));
  return svcWith([{ match: /data_type=Offer/, edit: json((j) => {
    j.Offer.offers.push(...fx.offers.filter((o: any) => !j.Offer.offers.some((x: any) => x.offer_id === o.offer_id)));
    for (const [sku, ids] of Object.entries<string[]>(fx.skuOfferIdMapping)) j.Offer.skuOfferIdMapping[sku] = [...new Set([...(j.Offer.skuOfferIdMapping[sku] ?? []), ...ids])];
  }) }], () => new Date("2026-12-01T00:00:00Z"));
};
const slim = (c: any) => [c.carrier, c.requiresTradeIn, c.maxCredit, c.months, c.plan];

test("carrier SKUs: the instant trade-in max stays Samsung's $720; carrier bill credits are listed apart with carrier, plan and months", async () => {
  const s = withCarrierOffers();
  const att = await s.getOffers({ family: "galaxy-s26-ultra", sku: "SM-S948ULBAATT" });
  assert.equal(att.maxInstantTradeInCredit, 720, "the AT&T $1,200 bill credit is not an instant credit");
  assert.deepEqual(att.carrierCredits.map(slim), [["AT&T", true, 1200, 36, "UNLIMITEDPREMIUM"]]);
  assert.match(att.carrierCredits[0]!.condition, /Premium 2\.0 plan or higher/);
  assert.equal(att.carrierCredits[0]!.excludesInstantTradeIn, true);
  assert.ok(att.offers.filter((o) => o.type === "TradeIn" && !o.public).every((o) => o.maxCredit === undefined), "gated carrier TradeIn offers carry no maxCredit");

  const unlocked = await s.getOffers({ family: "galaxy-s26-ultra", sku: "SM-S948UZKAXAA" });
  assert.deepEqual([unlocked.maxInstantTradeInCredit, unlocked.carrierCredits], [720, []]);

  const hidden = await s.getOffers({ family: "galaxy-s26-ultra", sku: "SM-S948ULBAATT" }, { includeGated: false });
  assert.deepEqual(hidden.carrierCredits, [], "includeGated:false hides gated carrier credits too");

  const guide = await s.getOfferGuide({ family: "galaxy-s26-ultra", sku: "SM-S948ULBAATT" });
  assert.equal(guide.maxInstantTradeInCredit, 720);
  assert.deepEqual(guide.carrierCredits.map(slim), [["AT&T", true, 1200, 36, "UNLIMITEDPREMIUM"]]);
  assert.match(guide.summary, /up to \$720 instant trade-in credit/);
  assert.match(guide.summary, /Carrier bill credits \(monthly credits on a carrier plan, not instant[^)]*\): AT&T up to \$1,200 over 36 monthly bill credits, needs a trade-in, plan UNLIMITEDPREMIUM/);
});

test("trade-in page: max credit, promo window, 15-day ship-back rule and $25 deduction", async () => {
  const t = await svc().getTradeInInfo();
  assert.deepEqual(t.promos[0], { device: "Galaxy Z Fold8 Ultra", text: "Multitask to the max. Get up to $800 instant trade-in credit or $350 without trade-in.", maxInstantCredit: 800, discountWithoutTradeIn: 350, promoWindow: "11/16/26 – 11/26/26" });
  assert.deepEqual([t.shipBackWindowDays, t.rejectedDeviceDeduction], [15, 25]);
  assert.ok(t.keyTerms.some((k) => /charged back/.test(k)));
  assert.ok(t.keyTerms.some((k) => /cannot be combined/.test(k)));
  assert.ok(t.faq.some((q) => /15 days/.test(q.answer)));
});

test("galaxy card: rewards, bonus, fees/APR, redemption table and FAQ come from the landing page and two support answers", async () => {
  const c = await svc().getGalaxyCard();
  assert.deepEqual([c.issuer, c.network, c.annualFee, c.minAge], ["Barclays Bank Delaware", "Visa", 0, 18]);
  assert.deepEqual(c.apr, { purchasesMin: 23.74, purchasesMax: 32.49, cashAdvance: 33.49, minimumInterestCharge: 2 });
  assert.deepEqual(c.fees, { balanceTransfer: "5% (min. $5)", cashAdvance: "5% (min. $10)", foreignTransaction: "0%" });
  assert.deepEqual(c.welcomeBonus, { amount: 200, minSpend: 2000, days: 90 });
  assert.deepEqual(c.rewards.map((r) => r.ratePct), [5, 3, 2, 1]);
  assert.match(c.rewards[1]!.category, /Samsung Wallet/);
  assert.deepEqual(c.vipAdvantage, { price: 149.99, cardDiscountPct: 20, rewardsPct: 5 });
  assert.equal(c.applyUrl, "https://card.samsung.com/application");
  assert.equal(c.prequalifyNoCreditImpact, true);
  assert.deepEqual(c.redemption.find((r) => r.method === "Direct Deposit (ACH)")?.where, ["Samsung Wallet", "Samsung Servicing", "Barclays Servicing"]);
  assert.deepEqual(c.redemption.find((r) => /towards purchase/.test(r.method))?.where, ["Samsung Wallet", "Samsung.com", "Samsung Shop App"]);
  assert.deepEqual(c.redemption.find((r) => /Gift Cards/.test(r.method))?.where, ["Barclays Servicing"]);
  assert.ok(c.faq.some((q) => /Samsung device/.test(q.question) && /only be added to Samsung Wallet|only Samsung Wallet|exclusively on supported Samsung devices/.test(q.answer) && q.source.endsWith("/ANS10013094/")));
  assert.ok(c.faq.some((q) => /redeem/.test(q.question) && /2 business days/.test(q.answer)));
  assert.equal(c.fetchedAt, "2026-11-25T00:00:00.000Z");
});

test("galaxy card: a failing support page is an error, not a half-empty card", async () => {
  const flaky: typeof fetch = async (input, init) => (String(input instanceof Request ? input.url : input).includes("ANS10013111") ? new Response("nope", { status: 500 }) : fakeFetch(input, init));
  await assert.rejects(() => new SamsungService({ fetch: flaky, now, retry: { retries: 0 } }).getGalaxyCard());
});

test("financing: landing page gives how-to-apply and the Affirm footnote (pay-over-time range vs Pay in 4, $800 example)", async () => {
  const f = await svc().getFinancing();
  assert.equal(f.url, "https://www.samsung.com/us/financing/");
  assert.equal(f.buyPageUrl, "https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/");
  assert.deepEqual([f.howItWorks.chooseAtCheckout, f.howItWorks.applyInSeconds, f.howItWorks.monthlyStatements, f.howItWorks.advertisedTermsUpToMonths], [true, true, true, 24]);
  assert.deepEqual([f.affirm.payOverTimeAprMinPct, f.affirm.payOverTimeAprMaxPct, f.affirm.payIn4AprPct], [0, 36, 0]);
  assert.deepEqual([f.affirm.eligibilityCheck, f.affirm.mayNotBeAvailableEverywhere, f.affirm.downPaymentMayBeRequired], [true, true, true]);
  assert.deepEqual(f.affirm.example, { purchasePrice: 800, downPayment: 160, monthlyPayments: 12, monthlyAmount: 57.77, aprPct: 15, payIn4Payments: 4, payIn4Amount: 200, payIn4EveryWeeks: 2 });
  assert.equal(f.fetchedAt, "2026-11-25T00:00:00.000Z");
});

test("financing: buy-page plans, Pay in 4 providers and TD Bank account offers are parsed apart from Affirm", () => {
  const buyPage = {
    props: {
      pageProps: {
        staticData: {
          paymentsInfo: {
            paymentGroupInfo: [
              {
                groupName: "Samsung Financing (Pay Monthly)",
                label: "Samsung Financing (Pay Monthly)",
                plansDetails: [
                  { plan_id: "us-affirmFinancingPaymentMode_12_MONTHLY", paymentModeCode: "affirmFinancingPaymentMode", title: "{monthlyPrice}/mo for {terms} mos at 0% APR" },
                  { plan_id: "us-affirmFinancingPaymentMode_24_MONTHLY", paymentModeCode: "affirmFinancingPaymentMode", title: "{monthlyPrice}/mo for {terms} mos at 0% APR" },
                  { plan_id: "us-affirmFinancingPaymentMode_48_MONTHLY", paymentModeCode: "affirmFinancingPaymentMode", title: "{monthlyPrice}/mo for {terms} mos at 0% APR" },
                ],
              },
              {
                groupName: "Pay in 4",
                label: "Pay in 4",
                plansDetails: [
                  { plan_id: "us-klarnaPayIn4", paymentModeCode: "klarna" },
                  { plan_id: "us-affirmPayIn4", paymentModeCode: "affirm" },
                  { plan_id: "us-paypalPayIn4", paymentModeCode: "paypal" },
                ],
              },
            ],
          },
          redemption_pages: [
            {
              data: {
                disclaimer: [
                  "0% APR with equal payments for 24, 36 or 48 months on select products charged to a Samsung Financing account. The monthly payment will be the purchase amount multiplied by a repayment factor of .04167 for 24 months, a repayment factor of .02778 for 36 months, and a repayment factor of .02083 for 48 months. Subject to credit approval. The Samsung Financing account is issued by TD Bank, N.A.",
                  "No Interest if Paid in Full within 6, 12, 18 or 24 Months on select products charged to a Samsung Financing account. If the purchase balance is not paid in full within the promotional period, interest will be charged from the purchase date at the standard Purchase APR of 29.99%. Minimum interest charge is $1. The Samsung Financing account is issued by TD Bank, N.A.",
                ],
              },
            },
          ],
          taxonomyLevelData: [{ contentFragment: { items: [{ _variation: "master", disclaimer: { description: { plaintext: "In the US, Klarna Pay in 4 is available in all states except Hawaii and New Mexico. Payment options are offered by Affirm, are subject to an eligibility check, and may not be available in all states." } } }] } }],
        },
      },
    },
  };
  const landing = readFileSync(new URL("./fixtures/financing.html", import.meta.url), "utf8");
  const f = parseFinancing({ landing, buyPage }, { landing: "https://www.samsung.com/us/financing/", buyPage: "https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/" }, "2026-12-18T01:17:00.000Z");
  assert.deepEqual(f.plans.filter((p) => p.termMonths).map((p) => [p.termMonths, p.aprPct]), [[12, 0], [24, 0], [48, 0]]);
  assert.deepEqual(f.payIn4.map((p) => p.provider), ["Affirm", "Klarna", "PayPal"]);
  assert.deepEqual(f.payIn4.find((p) => p.provider === "Klarna")?.excludedStates, ["Hawaii", "New Mexico"]);
  const acct = f.samsungFinancingAccount!;
  assert.deepEqual([acct.issuer, acct.subjectToCreditApproval, acct.standardPurchaseAprPct, acct.minimumInterestCharge], ["TD Bank, N.A.", true, 29.99, 1]);
  assert.deepEqual(acct.equalPayments[0]?.termsMonths, [24, 36, 48]);
  assert.deepEqual(acct.equalPayments[0]?.repaymentFactors, [
    { months: 24, factor: 0.04167 },
    { months: 36, factor: 0.02778 },
    { months: 48, factor: 0.02083 },
  ]);
  assert.deepEqual(acct.deferredInterest[0]?.termsMonths, [6, 12, 18, 24]);
  assert.ok(f.terms.some((t) => /TD Bank/.test(t)));
});

test("reviews follow the page's gate (stock flag, pre-order flag, disableReviews)", async () => {
  const shown = await svc().getReviews({ family: "galaxy-a57-5g" });
  assert.equal(shown.shownOnSamsungCom, true);
  const mk = (edit: (pp: any) => void) => svcWith([{ match: /\/buy\/$/, edit: nextData(edit) }]).getReviews({ family: "galaxy-a57-5g" });
  const disabled = await mk((pp) => (pp.staticData.features.disableReviews = true));
  assert.deepEqual([disabled.shownOnSamsungCom, /disabled/.test(disabled.hiddenReason!)], [false, true]);
  const noStatus = await mk((pp) => pp.productData.products.forEach((p: any) => delete p.stockFlag));
  assert.match(noStatus.hiddenReason!, /no stock status/);
  const pre = await mk((pp) => {
    pp.staticData.features.enablePreorderReviews = false;
    pp.productData.products.forEach((p: any) => (p.stockFlag = "P"));
  });
  assert.match(pre.hiddenReason!, /pre-order/);
  assert.equal(pre.count, shown.count, "data is still returned, only flagged");
});

test("host allow-list: only www.samsung.com and the Compare JSON path", async () => {
  const { SamsungUsApi } = await import("../src/api/client.ts");
  const api = new SamsungUsApi({ fetch: fakeFetch });
  await assert.rejects(api.text("https://asset.ecom.samsung.com/other/thing.json"), /allowed/);
  await assert.rejects(api.text("https://example.com/x"), /allowed/);
  assert.ok((await api.getCompareFeatures("smartphones")).value.devices.length >= 4);
});

test("specs: a TV SKU has no /buy/ page, so its spec table comes from BuySpaIds (groupId) + bridge-data Specs", async () => {
  const s = await svc().getSpecs({ family: "qled-tv", category: "tvs", sku: "QN65QN1EHAFXZA" });
  const row = (group: string, name: string) => s.groups.find((g) => g.group === group)?.specs.find((x) => x.name === name)?.value;
  assert.equal(s.sku, "QN65QN1EHAFXZA");
  assert.equal(row("Dimensions", "VESA Spec"), "400 x 300 mm");
  assert.equal(row("Weight", "Set Weight without Stand (lb)"), "45.86 lb");
  assert.equal(row("Dimensions", "Set Size without Stand (WxHxD)"), "57.12 x 32.75 x 1.01 in");
  assert.equal(row("Accessibility", "Multi-output Audio"), "Yes");
  assert.equal(s.url, "https://www.samsung.com/us/tvs/qled-tv/65-inch-neo-qled-4k-tv-qn1eh-sku-qn65qn1ehafxza");
  await assert.rejects(() => svc().getSpecs({ family: "qled-tv", category: "tvs" }), /qled-tv/, "without a SKU there is nothing to fall back on");
});

test("policy: returns = Order Help return-policy article, table rows kept as 'cell | cell' lines", async () => {
  const r = await svc().getPolicy("returns");
  assert.equal(r.url, endpoints.returnPolicy());
  assert.equal(r.title, "What is Samsung's return policy?");
  const glance = r.sections.find((x) => x.heading === "Return Policy at a Glance")!.text;
  assert.match(glance, /^Return window \| 15 days from delivery \| 15 days from delivery \| 15 days from delivery$/m);
  assert.match(glance, /^Restocking fee \| 5% \(S Series and A Series phones are exempt\) \| 15% \| 5%$/m);
  const fees = await svc().getPolicy("returns", { query: "restocking fee" });
  assert.ok(fees.sections.length < fees.total);
  assert.ok(fees.sections.some((x) => /^S Series and A Series phones \| No restocking fee$/m.test(x.text)));
  assert.ok(!r.sections.some((x) => /helpful|Articles in this section/i.test(x.heading)), "page chrome is dropped");
});

test("policy: care_plus = Samsung Care+ page; footnotes are searchable and the footer is cut off", async () => {
  const c = await svc().getPolicy("care_plus");
  assert.equal(c.url, "https://www.samsung.com/us/support/samsung-care-plus/");
  const all = c.sections.map((x) => `${x.heading}\n${x.text}`).join("\n");
  assert.match(all, /Cracked screen repairs are \$0 per claim with Theft and Loss and \$29 per claim for Care\+/);
  assert.match(all, /Maximum of three \(3\) lost, stolen, and\/or unrecoverable claims within any consecutive 12-month period/);
  assert.match(all, /within 1 year/);
  assert.ok(!/Popular Searches|^Shop$/m.test(c.sections.map((x) => x.heading).join("\n")));
  const d = await svc().getPolicy("care_plus", { query: "deductible" });
  assert.ok(d.sections.some((x) => /\[4\] Deductible \$99 - \$199 applies based on your device/.test(x.text)));
  await assert.rejects(() => svc().getPolicy("warranty" as never), /Unknown policy topic/);
});

test("policy: tv_trade_in = TV haul-away terms; page chrome is dropped, key terms are searchable", async () => {
  const t = await svc().getPolicy("tv_trade_in");
  assert.equal(t.url, "https://www.samsung.com/us/tv-trade-in/terms-and-conditions/");
  assert.ok(!t.sections.some((x) => /global navigation bar/i.test(x.heading)));
  assert.match(t.title ?? "", /TV TRADE-IN/);
  const all = t.sections.map((x) => x.text).join("\n");
  assert.match(all, /Samsung will haul away your Qualifying Trade-In TV/);
  assert.match(all, /must be ready for pick up at the time of delivery/);
  assert.match(all, /return the TV to its factory settings/);
  assert.match(all, /only one \(1\) Qualifying Trade-In TV/);
  assert.match(all, /even if you return your new Qualifying Purchase/);
  assert.ok(!/SHOP open Shop Home/.test(all), "footer is cut off");
  const q = await svc().getPolicy("tv_trade_in", { query: "cables accessories" });
  assert.ok(q.sections.length >= 1 && q.sections.length < t.sections.length);
});

test("client: order-help.us.samsung.com is allowed for articles only", async () => {
  const s = svc();
  await assert.rejects(() => s.api.text("https://order-help.us.samsung.com/login"), /allowed/);
});
