import { test } from "node:test";
import assert from "node:assert/strict";
import { createIqArSamsungExtension, createIqArSamsungTools, IqArSamsungService, SAMSUNG_IQ_AR_NAMESPACE } from "../src/markets/iq_ar/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES, aemTokoAllowList } from "../src/platforms/aem-toko/site.ts";
import { isExchangeSite, skuDevicesUrl } from "../src/platforms/aem-toko/exchange-api.ts";
import { IQ_AR_ROOT, iqArRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = iqArRoutes()) {
  const f = routedFetch(routes);
  return { svc: new IqArSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

/** The store's Arabic displayNames carry U+200E left-to-right marks; write them as escapes, not invisible characters. */
const LRM = "\u200E";

test("iq_ar family index: per-SKU pages are not families; family buy pages are", () => {
  const idx = familyIndex(AEM_TOKO_SITES.iq_ar, [
    `${IQ_AR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzapmea/`,
    `${IQ_AR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkgmea/`,
    `${IQ_AR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/`,
    `${IQ_AR_ROOT}smartphones/galaxy-a/`,
    `${IQ_AR_ROOT}smartphones/galaxy-z-flip7/buy/`,
    `${IQ_AR_ROOT}smartphones/galaxy-s26/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-z-flip7", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s26", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZAPMEA", "SM-A176BZKGMEA", "SM-S741BZVVMEA"]);
});

test("iq_ar search: Flip8/Flip9 are not sold, so search points at Flip7; A57, S26 FE and A17 have only per-SKU pages", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.deepEqual(flip8.hits, []);
  assert.equal(flip8.didYouMean?.[0], "galaxy-z-flip7");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip7");
  const a57 = await svc.search("galaxy a57");
  assert.deepEqual(a57.hits, [], "the A57 has no family buy page in Iraq (404)");
  assert.match(a57.note ?? "", /16 per-SKU pages match it/, "the 16 im-sitemap A57 pages");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.match(fe.note ?? "", /10 per-SKU pages match it/, "9 sitemap pages + the home page's duplicate link");
  assert.match((await svc.search("galaxy a17")).note ?? "", /19 per-SKU pages match it/, "18 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${IQ_AR_ROOT}sitemap.xml`, `${IQ_AR_ROOT}b2c-sitemap.xml`, `${IQ_AR_ROOT}top_sitemap.xml`, `${IQ_AR_ROOT}im-sitemap.xml`, IQ_AR_ROOT], "business and support maps are not read");
});

test("iq_ar getProduct: S26 256 GB is 1,885,000 IQD outOfStock, 512 GB promotion 1,435,000 IQD; S26 FE is not an option of the page", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.url, `${IQ_AR_ROOT}smartphones/galaxy-s26/buy/`);
  assert.equal(s26.groupName, "Galaxy S26");
  assert.equal(s26.priceTaxIncluded, true, "Toko taxInfos carries iq-vat-tax 0.0 and vatEligible is false, so no VAT is added");
  assert.equal(s26.tradeInDiscountPrice, undefined, "no headline trade-in amount on the iq_ar page");
  assert.equal(s26.tradeInText, undefined);
  assert.equal(s26.deliveryMsg, "قد يتم تسليم طلبك قبل التواريخ المذكورة أعلاه.");
  assert.equal(s26.products.length, 22);
  assert.equal(s26.products.filter((s) => s.price !== undefined).length, 13);
  assert.ok(!s26.products.some((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE")), "the S26 FE is not an OPT-015 option of the galaxy-s26 page in Iraq");
  const pink256 = s26.products.find((s) => s.modelCode === "SM-S942BZDOMEA")!;
  assert.deepEqual(pink256.optionMappings.map((m) => m.displayName), ["Galaxy S26", `${LRM}256 GB｜12 GB${LRM}`, "ذهبي وردي"]);
  assert.equal(pink256.price, "1885000");
  assert.equal(pink256.priceCurrency, "IQD");
  assert.deepEqual([pink256.live?.price?.value, pink256.live?.promotionPrice?.value, pink256.live?.price?.currencyIso], [1885000, undefined, "IQD"]);
  assert.deepEqual(pink256.live?.taxInfos, [{ code: "iq-vat-tax", value: 0, absolute: false }]);
  assert.equal(pink256.live?.stock?.stockLevelStatus, "outOfStock");
  const pink512 = s26.products.find((s) => s.modelCode === "SM-S942BZDPMEA")!;
  assert.deepEqual([pink512.live?.price?.value, pink512.live?.promotionPrice?.value, pink512.live?.stock?.stockLevelStatus], [2000000, 1435000, "inStock"]);
  assert.ok(s26.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "the unpriced S26 SKUs are not sent to Toko, and Toko carries no entry for them");
  const byStorage = await svc.getProduct({ family: "galaxy-s26" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 12, "S26 and S26+ each have six 512 GB SKUs on the galaxy-s26 page");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), /No buy page for galaxy-z-flip9/);
});

test("iq_ar getProduct: S26 Ultra 512 GB is 2,494,000 IQD with promotion 1,880,000 IQD; Flip7 is the newest priced Flip", async () => {
  const { svc } = service();
  const ultra = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(ultra.url, `${IQ_AR_ROOT}smartphones/galaxy-s26-ultra/buy/`);
  assert.equal(ultra.groupName, "Galaxy S26 Ultra");
  assert.equal(ultra.deliveryMsg, "قد يتم تسليم طلبك قبل التواريخ المذكورة أعلاه.");
  assert.equal(ultra.products.length, 16);
  assert.equal(ultra.products.filter((s) => s.price !== undefined).length, 10);
  const violet = ultra.products.find((s) => s.modelCode === "SM-S948BZVOMEA")!;
  assert.deepEqual(violet.optionMappings.map((m) => m.displayName), ["Galaxy S26 Ultra", `${LRM}512 GB｜12 GB${LRM}`, "بنفسجي غامق"]);
  assert.deepEqual([violet.live?.price?.value, violet.live?.promotionPrice?.value, violet.live?.stock?.stockLevelStatus], [2494000, 1880000, "inStock"]);
  const black = ultra.products.find((s) => s.modelCode === "SM-S948BZKOMEA")!;
  assert.equal(black.live?.stock?.stockLevelStatus, "outOfStock");
  assert.ok(ultra.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "the unpriced S26 Ultra SKUs (all 256 GB) are not sent to Toko");
  const flip7 = await svc.getProduct({ family: "galaxy-z-flip7" });
  assert.equal(flip7.products.length, 8);
  assert.equal(flip7.products.filter((s) => s.price !== undefined).length, 5);
  const flip256 = flip7.products.find((s) => s.modelCode === "SM-F766BDBAMEA")!;
  assert.deepEqual([flip256.live?.price?.value, flip256.live?.promotionPrice?.value, flip256.live?.stock?.stockLevelStatus], [1570000, 1230000, "inStock"]);
});

test("iq_ar per-SKU pages: A17 5G Black 256 GB, A57 Gray 256 GB and S26 FE Blueberry 256 GB carry a Product with a sku but no offer and no Toko entry", async () => {
  const { svc } = service();
  assert.equal((await svc.searchSkuPages("galaxy a17")).length, 18);
  assert.equal((await svc.searchSkuPages("galaxy a57")).length, 16);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKGMEA");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.equal(a17.offers, undefined, "the A17 5G per-SKU page carries a Product but no offer");
  assert.equal(a17.live, undefined, "Toko's answer for the A17 code is a codeless entry, so there is no live price");
  assert.ok(a17.liveFetchedAt);
  const a57 = await svc.getSkuPage("SM-A576BZAPMEA");
  assert.equal(a57.name, "Galaxy A57 5G");
  assert.equal(a57.offers, undefined, "the A57 per-SKU page carries a Product but no offer");
  assert.equal(a57.live, undefined, "Toko's answer for the A57 code is a codeless entry, so there is no live price");
  const fe = await svc.getSkuPage("SM-S741BZVVMEA");
  assert.equal(fe.offers, undefined, "the S26 FE per-SKU page carries a Product but no offer");
  assert.equal(fe.live, undefined, "Toko carries no entry for the S26 FE code");
});

test("iq_ar extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createIqArSamsungExtension({ fetch: routedFetch(iqArRoutes()).fetch });
  assert.equal(ext.name, "samsung_iq_ar");
  assert.match(SAMSUNG_IQ_AR_NAMESPACE.instructions, /iq-vat-tax 0\.0/);
  assert.match(SAMSUNG_IQ_AR_NAMESPACE.instructions, /no trade-in tool/);
  const { svc } = service();
  const tools = createIqArSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_iq_ar_search", "samsung_iq_ar_get_product", "samsung_iq_ar_search_sku_pages", "samsung_iq_ar_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-s26", storage: "512" }, undefined as never, {} as never);
  assert.equal((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 12);
  assert.match(await svc.http.text("https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ar/products?productCodes=SM-A176BZKGMEA&fields=SIMPLE_INFO"), /timeSalePromotion/);
  assert.doesNotMatch(await svc.http.text("https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ar/products?productCodes=SM-A176BZKGMEA&fields=SIMPLE_INFO"), /SM-A176BZKGMEA/, "Toko's answer for an unknown code is a codeless entry");
  const a57raw = await svc.http.text("https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ar/products?productCodes=SM-A576BZAPMEA&fields=SIMPLE_INFO");
  assert.match(a57raw, /timeSalePromotion/);
  assert.doesNotMatch(a57raw, /SM-A576BZAPMEA/, "Toko's answer for an unknown code is a codeless entry");
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ar/servicesv2/getTradeInSimpleInfo?productCode=SM-S942BZDOMEA",
    "https://shop.samsung.com/iq_ar/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ar/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ar/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/irq/trade-in/sku-devices/iq_ar/SM-S942BZDOMEA",
    "https://p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/sku-devices/iq_ar/SM-S942BZDOMEA",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
    "https://www.samsung.com/iq_ku/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});

test("iq_ar trade-in absence is a type: the IQ_AR site declares tradeIn none, so the GPV helpers refuse it at runtime and the allow-list has no sku-devices prefix", () => {
  assert.equal(AEM_TOKO_SITES.iq_ar.tradeIn.kind, "none");
  assert.equal(AEM_TOKO_SITES.iq_ar.tokoSiteCode, undefined, "the Toko store code is iq_ar itself, no override");
  assert.equal(isExchangeSite(AEM_TOKO_SITES.iq_ar), false);
  assert.equal(isExchangeSite(AEM_TOKO_SITES.uk), true);
  assert.throws(() => skuDevicesUrl(AEM_TOKO_SITES.iq_ar, "SM-S942BZDOMEA"), (e: { code?: string; message?: string }) => e.code === "no_data" && /has no ExchangeAPI trade-in exchange/.test(e.message ?? ""));
  assert.ok(!aemTokoAllowList(AEM_TOKO_SITES.iq_ar).some((p) => p.includes("sku-devices")));
  assert.ok(aemTokoAllowList(AEM_TOKO_SITES.uk).some((p) => p.includes("sku-devices")));
  assert.ok(aemTokoAllowList(AEM_TOKO_SITES.iq_ar).some((p) => p.includes("/v2/iq_ar/products?")));
});
