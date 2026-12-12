import { test } from "node:test";
import assert from "node:assert/strict";
import { createCoSamsungExtension, createCoSamsungTools, CoSamsungService, SAMSUNG_CO_NAMESPACE } from "../src/markets/co/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { CO_ROOT, coRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = coRoutes()) {
  const f = routedFetch(routes);
  return { svc: new CoSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("co family index: the S26 buy page is in the top sitemap; per-SKU pages under series pages are SKU pages; retention is a junk family", () => {
  const idx = familyIndex(AEM_TOKO_SITES.co, [
    `${CO_ROOT}smartphones/galaxy-s26/buy/`,
    `${CO_ROOT}smartphones/galaxy-s26-ultra/buy/`,
    `${CO_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbfltc/`,
    `${CO_ROOT}smartphones/galaxy-s/galaxy-s26-fe-pistachio-512gb-sm-s741blgpltc/`,
    `${CO_ROOT}smartphones/galaxy-a/`,
    `${CO_ROOT}smartphones/galaxy-a/retention/`,
    `${CO_ROOT}smartphones/galaxy-z-flip7-fe/buy/`,
    `${CO_ROOT}smartphones/galaxy-s24/reviews/`,
    `${CO_ROOT}smartphones/rewarded-reviews/`,
    `${CO_ROOT}smartphones/galaxy-s26/compare/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-s26", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s26-ultra", listedBuyPage: true },
    { category: "smartphones", family: "retention", series: "galaxy-a", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip7-fe", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
  ]);
  assert.deepEqual(idx.skuPages, [
    { category: "smartphones", modelCode: "SM-A576BDBFLTC", url: `${CO_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbfltc/` },
    { category: "smartphones", family: "galaxy-s26", modelCode: "SM-S741BLGPLTC", url: `${CO_ROOT}smartphones/galaxy-s/galaxy-s26-fe-pistachio-512gb-sm-s741blgpltc/` },
  ]);
});

test("co search: S26 has a buy page; Flip8 and Flip9 are not sold; A57/A17 have no family page; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const s26 = await svc.search("Galaxy S26");
  assert.equal(s26.hits[0]?.buyUrl, `${CO_ROOT}smartphones/galaxy-s26/buy/`);
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.deepEqual(flip8.hits, [], "the Galaxy Z Flip8 is not sold in Colombia at all");
  assert.equal(flip8.didYouMean?.[0], "galaxy-z-flip7");
  const a57 = await svc.search("Galaxy A57");
  assert.deepEqual(a57.hits, []);
  assert.match(a57.note ?? "", /1 per-SKU pages match it \(search_sku_pages lists them\)/);
  assert.equal((await svc.search("SM-A175F")).hits.length, 0, "A17 has per-SKU pages but none is in the sitemap or linked from the home page");
  assert.match((await svc.search("SM-A175F")).note ?? "", /No SKU page in the sitemap, and no buy page read so far, has a model code starting with SM-A175F/);
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip7");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /1 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/);
  assert.deepEqual(asked.slice(0, 5), [`${CO_ROOT}sitemap.xml`, `${CO_ROOT}b2c-sitemap.xml`, `${CO_ROOT}top_sitemap.xml`, `${CO_ROOT}im-sitemap.xml`, CO_ROOT], "business and support maps are not read");
});

test("co search: Spanish words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("tableta galaxy")).hits.length, 0, "no tablet family in the fixture index");
  const watch = await svc.search("reloj galaxy");
  assert.equal(watch.hits[0]?.family, "galaxy-watch7");
});

test("co getProduct: S26 256 GB is $4.679.900 in stock with a lower Toko promotion; S26+ and S26 FE 512 GB have no page price; 19 % IVA; Estreno y Entrego headline", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(p.url, `${CO_ROOT}smartphones/galaxy-s26/buy/`);
  assert.equal(p.groupId, "14781");
  assert.equal(p.groupName, "Galaxy S26");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.deliveryMsg, "Llévalo a 24 cuotas sin interés pagando con bancos aliados");
  assert.equal(p.eipMonth, "24");
  assert.equal(p.tradeInText, "Selecciona Estreno y Entrego y recibe una oferta por tu dispositivo antiguo");
  assert.equal(p.tradeInDiscountPrice, "2561200");
  assert.equal(p.products.length, 22);
  const s26 = p.products.find((s) => s.modelCode === "SM-S942BZVKLTC")!;
  assert.deepEqual(s26.optionMappings.map((m) => m.displayName), ["Galaxy S26", "256 GB｜12 GB", "Violeta Cobalto"]);
  assert.equal(s26.price, "4679900");
  assert.equal(s26.promotionPrice, "4679900", "the buy page itself shows no promotion: its promotionPrice equals the list price");
  assert.deepEqual([s26.live?.price?.value, s26.live?.promotionPrice?.value, s26.live?.price?.currencyIso], [4679900, 3062738, "COP"], "Toko's live promotion is lower than the page's");
  assert.deepEqual(s26.live?.taxInfos, [{ code: "co-vat-tax", value: 19, absolute: false }]);
  assert.deepEqual([s26.live?.stock?.stockLevelStatus, s26.live?.stock?.stockLevel], ["inStock", 49]);
  assert.deepEqual([s26.live?.shippingETA, s26.live?.lowestInstallmentAmount, s26.live?.lowestInstallmentAmountTenure], ["Entregas: mismo día", "255228", 12]);
  const s26plus = p.products.find((s) => s.modelCode === "SM-S947BZVKLTC")!;
  assert.equal(s26plus.price, undefined, "S26+ 512 GB has no page price and Toko does not list it with a price");
  assert.equal(s26plus.live, undefined);
  const fe256 = p.products.find((s) => s.modelCode === "SM-S741BLGKLTC")!;
  assert.deepEqual([fe256.price, fe256.promotionPrice], ["4249901", "3199900"]);
  assert.deepEqual([fe256.live?.promotionPrice?.value, fe256.live?.stock?.stockLevelStatus, fe256.live?.stock?.stockLevel, fe256.live?.shippingETA], [2472635, "preOrder", 37, "Entrega a partir del 16 dic. 2026"]);
  const fe256black = p.products.find((s) => s.modelCode === "SM-S741BZKKLTC")!;
  assert.equal(fe256black.stockLevelStatus, "outOfStock", "the page lists the S26 FE 256 GB Negro as out of stock");
  assert.equal(fe256black.live?.stock?.stockLevelStatus, "preOrder", "but Toko reports 1 left, pre-order");
  const fe512 = p.products.find((s) => s.modelCode === "SM-S741BLGPLTC")!;
  assert.equal(fe512.price, undefined, "S26 FE 512 GB has no page price");
  assert.equal(fe512.live, undefined, "and its priced SKUs are not in the page's priced batch, so no live Toko entry is attached");
  const black = await svc.getProduct({ family: "galaxy-s26" }, { filter: { color: "negro" } });
  assert.equal(black.products.length, 6, "one Negro SKU per model/storage");
  assert.equal(black.skuCount, 22);
  const byStorage = await svc.getProduct({ family: "galaxy-s26" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 11, "S26, S26+ and S26 FE 512 GB across the colours");
  await assert.rejects(svc.getProduct({ family: "galaxy-s26" }, { filter: { color: "Rosa" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Violeta Cobalto (cobalt violet)", "Negro (black)", "Azul Cielo (sky blue)", "Blanco (white)", "Verde Claro (light green)", "Violeta (violet)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip7-fe");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip7-fe");
});

test("co per-SKU pages: A57 Navy 256 GB has a page offer and a Toko entry; S26 FE Pistachio 512 GB has no offer but a Toko entry; A17 codes are not in the index", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBFLTC"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy s26 fe")).map((h) => h.modelCode), ["SM-S741BLGPLTC"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), []);
  const a57 = await svc.getSkuPage("SM-A576BDBFLTC");
  assert.equal(a57.name, "Galaxy A57 5G");
  assert.deepEqual(a57.offers, { price: "2899900", priceCurrency: "COP", availability: "inStock", url: `${CO_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbfltc/` });
  assert.deepEqual([a57.live?.price?.value, a57.live?.promotionPrice?.value, a57.live?.stock?.stockLevelStatus, a57.live?.stock?.stockLevel], [2899900, 1826085, "inStock", 143]);
  assert.deepEqual(a57.live?.taxInfos, [{ code: "co-vat-tax", value: 19, absolute: false }]);
  assert.ok(a57.liveFetchedAt);
  const fe = await svc.getSkuPage("SM-S741BLGPLTC");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.equal(fe.offers, undefined, "the S26 FE Pistachio 512 GB page embeds a schema.org Product with a sku but no offer");
  assert.deepEqual([fe.live?.price?.value, fe.live?.promotionPrice?.value, fe.live?.stock?.stockLevelStatus, fe.live?.stock?.stockLevel, fe.live?.salesStatus], [5249900, 3699900, "inStock", 1, "PURCHASABLE_NOT_VISIBLE"], "Toko lists a price for it, but the store's own page shows none");
  assert.ok(fe.liveFetchedAt);
  await assert.rejects(svc.getSkuPage("SM-A175FZKHLTC"), (e: { code?: string; message?: string }) => e.code === "unknown_sku" && /SM-A175FZKHLTC/.test(e.message ?? ""));
});

test("co extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createCoSamsungExtension({ fetch: routedFetch(coRoutes()).fetch });
  assert.equal(ext.name, "samsung_co");
  assert.match(SAMSUNG_CO_NAMESPACE.instructions, /19 % IVA/);
  assert.match(SAMSUNG_CO_NAMESPACE.instructions, /2\.561\.200/);
  const { svc } = service();
  const tools = createCoSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_co_search", "samsung_co_get_product", "samsung_co_search_sku_pages", "samsung_co_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-s26", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 11);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/co/servicesv2/getTradeInSimpleInfo?productCode=SM-S942BZVKLTC",
    "https://shop.samsung.com/co/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/co/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/co/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/col/trade-in/sku-devices/co/SM-S942BZVKLTC",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/co/products?productCodes=SM-S942BZVKLTC&fields=SIMPLE_INFO",
    "https://www.samsung.com/mx/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
