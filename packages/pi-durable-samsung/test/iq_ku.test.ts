import { test } from "node:test";
import assert from "node:assert/strict";
import { createIqKuSamsungExtension, createIqKuSamsungTools, IqKuSamsungService, SAMSUNG_IQ_KU_NAMESPACE } from "../src/markets/iq_ku/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES, aemTokoAllowList } from "../src/platforms/aem-toko/site.ts";
import { isExchangeSite, skuDevicesUrl } from "../src/platforms/aem-toko/exchange-api.ts";
import { IQ_KU_ROOT, iqKuRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = iqKuRoutes()) {
  const f = routedFetch(routes);
  return { svc: new IqKuSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-13T00:00:00Z") }), asked: f.asked };
}

/** The store's Kurdish displayNames carry U+200E left-to-right marks; write them as escapes, not invisible characters. */
const LRM = "\u200E";

test("iq_ku family index: the Flip7 family buy page is listed in top_sitemap.xml; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.iq_ku, [
    `${IQ_KU_ROOT}smartphones/galaxy-z-flip7/buy/`,
    `${IQ_KU_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzapmea/buy/`,
    `${IQ_KU_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzapmea/`,
    `${IQ_KU_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkgmea/`,
    `${IQ_KU_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/`,
    `${IQ_KU_ROOT}smartphones/galaxy-a/`,
    `${IQ_KU_ROOT}smartphones/galaxy-s25/reviews/`,
    `${IQ_KU_ROOT}smartphones/rewarded-reviews/`,
    `${IQ_KU_ROOT}smartphones/galaxy-z-flip6/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-z-flip7", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s25", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip6", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZAPMEA", "SM-A176BZKGMEA", "SM-S741BZVVMEA"]);
});

test("iq_ku search: Flip8 and Flip9 are not sold, so search points at Flip7; A57, A17 and S26 FE have per-SKU pages but no family page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.deepEqual(flip8.hits, []);
  assert.equal(flip8.didYouMean?.[0], "galaxy-z-flip7");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip7");
  const a57 = await svc.search("Galaxy A57");
  assert.deepEqual(a57.hits, []);
  assert.match(a57.note ?? "", /16 per-SKU pages match it/);
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /10 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "9 sitemap pages + the home page's duplicate link");
  assert.match((await svc.search("galaxy a17")).note ?? "", /19 per-SKU pages match it/, "18 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${IQ_KU_ROOT}sitemap.xml`, `${IQ_KU_ROOT}b2c-sitemap.xml`, `${IQ_KU_ROOT}top_sitemap.xml`, `${IQ_KU_ROOT}im-sitemap.xml`, IQ_KU_ROOT], "business and support maps are not read");
});

test("iq_ku getProduct: S26 256 GB is 1,885,000 IQD out of stock in every colour; S26+ 256 GB has no page price and no Toko entry; iq-vat-tax 0 on every priced SKU", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.url, `${IQ_KU_ROOT}smartphones/galaxy-s26/buy/`);
  assert.equal(s26.groupName, "Galaxy S26");
  assert.equal(s26.priceTaxIncluded, true);
  assert.equal(s26.tradeInDiscountPrice, undefined, "no headline trade-in amount on the iq_ku page");
  assert.equal(s26.tradeInText, undefined);
  assert.equal(s26.deliveryMsg, "ڕەنگە داواکارییەکەت پێش بەروارەکانی سەرەوە بگەیەنرێت.");
  assert.equal(s26.products.length, 22);
  const black = s26.products.find((s) => s.modelCode === "SM-S942BZKOMEA")!;
  assert.deepEqual(black.optionMappings.map((m) => m.displayName), ["Galaxy S26", `${LRM}256 GB｜12 GB${LRM}`, "ڕەش"]);
  assert.equal(black.price, "1885000");
  assert.equal(black.promotionPrice, "1885000", "the page repeats the list price when no promotion runs");
  assert.deepEqual([black.live?.price?.value, black.live?.promotionPrice?.value, black.live?.price?.currencyIso], [1885000, undefined, "IQD"]);
  assert.deepEqual(black.live?.taxInfos, [{ code: "iq-vat-tax", value: 0, absolute: false }]);
  assert.equal(black.live?.stock?.stockLevelStatus, "outOfStock");
  const s26_256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26") && s.optionMappings.some((m) => m.displayName?.includes("256 GB")));
  assert.equal(s26_256.length, 6);
  assert.ok(s26_256.every((s) => s.price === "1885000" && s.live?.stock?.stockLevelStatus === "outOfStock"), "S26 256 GB: all six colours 1,885,000 IQD, all out of stock");
  assert.deepEqual(
    s26.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-S947BZVIMEA", "SM-S947BZKIMEA", "SM-S947BLBIMEA", "SM-S947BZWIMEA", "SM-S947BLBOMEA", "SM-S947BZWOMEA", "SM-S942BLBPMEA", "SM-S942BZVPMEA", "SM-S942BZWPMEA"],
    "S26+ 256 GB (four colours), S26+ 512 GB Sky Blue / White and S26 512 GB Sky Blue / Cobalt Violet / White are unpriced",
  );
  assert.ok(s26.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "unpriced SKUs are not sent to Toko, and Toko carries no entry for them at all");
  const plus512 = s26.products.find((s) => s.modelCode === "SM-S947BZDOMEA")!;
  assert.deepEqual(plus512.optionMappings.map((m) => m.displayName), [`Galaxy S26${LRM}+${LRM}`, `${LRM}512 GB｜12 GB${LRM}`, "پەمەیی ئاڵتوونی"]);
  assert.deepEqual([plus512.price, plus512.live?.price?.value, plus512.live?.promotionPrice?.value, plus512.live?.stock?.stockLevelStatus], ["2220000", 2220000, undefined, "inStock"], "S26+ 512 GB Pink Gold: 2,220,000 IQD, no promotion, in stock");
  const s26_512 = s26.products.find((s) => s.modelCode === "SM-S942BZKPMEA")!;
  assert.deepEqual([s26_512.price, s26_512.promotionPrice, s26_512.live?.price?.value, s26_512.live?.promotionPrice?.value, s26_512.live?.stock?.stockLevelStatus], ["2000000", "1435000", 2000000, 1435000, "inStock"], "S26 512 GB Black: 2,000,000 IQD list, 1,435,000 IQD promotion, in stock");
  const byStorage = await svc.getProduct({ family: "galaxy-s26" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 12, "S26 and S26+ 512 GB SKUs on the galaxy-s26 page");
  assert.equal(byStorage.skuCount, 22);
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip7");
});

test("iq_ku getProduct: S26 Ultra 512 GB is 2,494,000 IQD with promotion 1,880,000 IQD (Black out of stock); 256 GB has no price at all; Flip7 Coralred is unpriced", async () => {
  const { svc } = service();
  const ultra = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(ultra.url, `${IQ_KU_ROOT}smartphones/galaxy-s26-ultra/buy/`);
  assert.equal(ultra.groupName, "Galaxy S26 Ultra");
  assert.equal(ultra.products.length, 16);
  assert.deepEqual(
    ultra.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-S948BZVIMEA", "SM-S948BZKIMEA", "SM-S948BLBIMEA", "SM-S948BZWIMEA", "SM-S948BLBPMEA", "SM-S948BZWPMEA"],
    "256 GB (four colours) and 1 TB Sky Blue / White are unpriced",
  );
  assert.ok(ultra.products.filter((s) => s.price === undefined).every((s) => s.live === undefined));
  const ublack = ultra.products.find((s) => s.modelCode === "SM-S948BZKOMEA")!;
  assert.deepEqual([ublack.price, ublack.promotionPrice, ublack.live?.price?.value, ublack.live?.promotionPrice?.value, ublack.live?.stock?.stockLevelStatus], ["2494000", "1880000", 2494000, 1880000, "outOfStock"]);
  assert.deepEqual(ublack.live?.taxInfos, [{ code: "iq-vat-tax", value: 0, absolute: false }]);
  const u1tb = ultra.products.find((s) => s.modelCode === "SM-S948BZKPMEA")!;
  assert.deepEqual([u1tb.price, u1tb.live?.promotionPrice?.value, u1tb.live?.stock?.stockLevelStatus], ["3010000", undefined, "inStock"], "S26 Ultra 1 TB Black: 3,010,000 IQD, no promotion, in stock");

  const flip7 = await svc.getProduct({ family: "galaxy-z-flip7" });
  assert.equal(flip7.products.length, 8);
  assert.deepEqual(
    flip7.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-F766BZRAMEA", "SM-F766BLGAMEA", "SM-F766BZREMEA"],
    "Coralred at both storages and Mint 256 GB are unpriced",
  );
  const jet = flip7.products.find((s) => s.modelCode === "SM-F766BZKAMEA")!;
  assert.deepEqual(jet.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip7", `${LRM}256 GB｜12 GB${LRM}`, "ڕەشی تۆخ"]);
  assert.deepEqual([jet.price, jet.promotionPrice, jet.live?.price?.value, jet.live?.promotionPrice?.value, jet.live?.stock?.stockLevelStatus], ["1570000", "1230000", 1570000, 1230000, "inStock"]);
  const mint512 = flip7.products.find((s) => s.modelCode === "SM-F766BLGEMEA")!;
  assert.deepEqual([mint512.price, mint512.promotionPrice, mint512.live?.stock?.stockLevelStatus], ["1804000", "1333000", "inStock"]);
});

test("iq_ku per-SKU pages: S26 FE Blueberry 256 GB and A17 5G Black 256 GB carry a Product with no offer and no Toko entry", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZACMEA", "SM-A175FZANMEA", "SM-A175FZAOMEA", "SM-A175FZKCMEA", "SM-A175FZKNMEA", "SM-A175FZKOMEA", "SM-A175FLBCMEA", "SM-A175FLBNMEA", "SM-A175FLBOMEA", "SM-A176BZAEMEA", "SM-A176BZAFMEA", "SM-A176BZAGMEA", "SM-A176BZBEMEA", "SM-A176BZBFMEA", "SM-A176BZBGMEA", "SM-A176BZKEMEA", "SM-A176BZKFMEA", "SM-A176BZKGMEA"], "in sitemap order: the nine A17 (4G) pages come first");
  assert.equal((await svc.searchSkuPages("galaxy a57")).length, 16);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const fe = await svc.getSkuPage("SM-S741BZVVMEA");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.equal(fe.offers, undefined, "the S26 FE per-SKU page carries a Product but no offer");
  assert.equal(fe.live, undefined, "Toko's answer for the S26 FE code is a codeless entry, so there is no live price");
  assert.ok(fe.liveFetchedAt);
  const a17 = await svc.getSkuPage("SM-A176BZKGMEA");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.equal(a17.offers, undefined, "the A17 per-SKU page carries a Product but no offer");
  assert.equal(a17.live, undefined, "Toko's answer for the A17 code is a codeless entry, so there is no live price");
  assert.ok(a17.liveFetchedAt);
});

test("iq_ku extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createIqKuSamsungExtension({ fetch: routedFetch(iqKuRoutes()).fetch });
  assert.equal(ext.name, "samsung_iq_ku");
  assert.match(SAMSUNG_IQ_KU_NAMESPACE.instructions, /iq-vat-tax 0/);
  assert.match(SAMSUNG_IQ_KU_NAMESPACE.instructions, /no trade-in tool/);
  const { svc } = service();
  const tools = createIqKuSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_iq_ku_search", "samsung_iq_ku_get_product", "samsung_iq_ku_search_sku_pages", "samsung_iq_ku_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-s26", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 12);
  assert.match(await svc.http.text("https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ku/products?productCodes=SM-S942BZKOMEA&fields=SIMPLE_INFO"), /SM-S942BZKOMEA/);
  const a57raw = await svc.http.text("https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ku/products?productCodes=SM-A576BZAPMEA&fields=SIMPLE_INFO");
  assert.doesNotMatch(a57raw, /SM-A576BZAPMEA/, "Toko's answer for an unknown code is a codeless entry");
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ku/servicesv2/getTradeInSimpleInfo?productCode=SM-S942BZKOMEA",
    "https://shop.samsung.com/iq_ku/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ku/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ku/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/irq/trade-in/sku-devices/iq_ku/SM-S942BZKOMEA",
    "https://p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/sku-devices/iq_ku/SM-S942BZKOMEA",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
    "https://www.samsung.com/iq_ar/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});

test("iq_ku trade-in absence is a type: the iq_ku site declares tradeIn none, so the GPV helpers refuse it at runtime and the allow-list has no sku-devices prefix", () => {
  assert.equal(AEM_TOKO_SITES.iq_ku.tradeIn.kind, "none");
  assert.equal(isExchangeSite(AEM_TOKO_SITES.iq_ku), false);
  assert.equal(isExchangeSite(AEM_TOKO_SITES.uk), true);
  assert.throws(() => skuDevicesUrl(AEM_TOKO_SITES.iq_ku, "SM-S942BZKOMEA"), (e: { code?: string; message?: string }) => e.code === "no_data" && /has no ExchangeAPI trade-in exchange/.test(e.message ?? ""));
  assert.ok(!aemTokoAllowList(AEM_TOKO_SITES.iq_ku).some((p) => p.includes("sku-devices")));
  assert.ok(aemTokoAllowList(AEM_TOKO_SITES.uk).some((p) => p.includes("sku-devices")));
});
