import { test } from "node:test";
import assert from "node:assert/strict";
import { createPeSamsungExtension, createPeSamsungTools, PeSamsungService, SAMSUNG_PE_NAMESPACE } from "../src/markets/pe/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { PE_ROOT, peRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = peRoutes()) {
  const f = routedFetch(routes);
  return { svc: new PeSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("pe family index: the S26 buy page is in the top sitemap; per-SKU pages under series pages are SKU pages; retention is a junk family", () => {
  const idx = familyIndex(AEM_TOKO_SITES.pe, [
    `${PE_ROOT}smartphones/galaxy-s26/buy/`,
    `${PE_ROOT}smartphones/galaxy-s26-ultra/buy/`,
    `${PE_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbnltp/`,
    `${PE_ROOT}smartphones/galaxy-s/galaxy-s26-fe-pistachio-512gb-sm-s741blgqltp/`,
    `${PE_ROOT}smartphones/galaxy-a/`,
    `${PE_ROOT}smartphones/galaxy-a/retention/`,
    `${PE_ROOT}smartphones/galaxy-z-flip7-fe/buy/`,
    `${PE_ROOT}smartphones/galaxy-s24/reviews/`,
    `${PE_ROOT}smartphones/rewarded-reviews/`,
    `${PE_ROOT}smartphones/galaxy-s26/compare/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-s26", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s26-ultra", listedBuyPage: true },
    { category: "smartphones", family: "retention", series: "galaxy-a", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip7-fe", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
  ]);
  assert.deepEqual(idx.skuPages, [
    { category: "smartphones", modelCode: "SM-A576BDBNLTP", url: `${PE_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbnltp/` },
    { category: "smartphones", family: "galaxy-s26", modelCode: "SM-S741BLGQLTP", url: `${PE_ROOT}smartphones/galaxy-s/galaxy-s26-fe-pistachio-512gb-sm-s741blgqltp/` },
  ]);
});

test("pe search: S26 has a buy page; Flip8 and Flip9 are not sold; A57/A17 have no family page; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const s26 = await svc.search("Galaxy S26");
  assert.equal(s26.hits[0]?.buyUrl, `${PE_ROOT}smartphones/galaxy-s26/buy/`);
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.deepEqual(flip8.hits, [], "the Galaxy Z Flip8 is not sold in Peru at all");
  assert.equal(flip8.didYouMean?.[0], "galaxy-z-flip7");
  const a57 = await svc.search("Galaxy A57");
  assert.deepEqual(a57.hits, []);
  assert.match(a57.note ?? "", /6 per-SKU pages match it \(search_sku_pages lists them\)/);
  const a17 = await svc.search("Galaxy A17");
  assert.deepEqual(a17.hits, []);
  assert.match(a17.note ?? "", /2 per-SKU pages match it \(search_sku_pages lists them\)/);
  assert.match((await svc.search("SM-A175F")).note ?? "", /No SKU page in the sitemap, and no buy page read so far, has a model code starting with SM-A175F/);
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip7");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /10 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/);
  assert.deepEqual(asked.slice(0, 5), [`${PE_ROOT}sitemap.xml`, `${PE_ROOT}b2c-sitemap.xml`, `${PE_ROOT}top_sitemap.xml`, `${PE_ROOT}im-sitemap.xml`, PE_ROOT], "business and support maps are not read");
});

test("pe search: Spanish words map to slug words", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.search("tableta galaxy")).hits.map((h) => h.family), ["galaxy-tab-s9", "galaxy-tab-s10"], "tableta maps to tab");
  assert.equal((await svc.search("reloj galaxy")).hits.length, 0, "no watch family in the fixture index");
});

test("pe getProduct: S26 512 GB is S/ 5,599.01 in stock with a lower Toko promotion; S26 256 GB and S26+ have no page price; 18 % IGV; Plan Canje headline", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(p.url, `${PE_ROOT}smartphones/galaxy-s26/buy/`);
  assert.equal(p.groupId, "14768");
  assert.equal(p.groupName, "Galaxy S26");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.deliveryMsg, undefined);
  assert.equal(p.eipMonth, "18");
  assert.equal(p.tradeInText, "¡Ahorra más con Plan Canje Galaxy!");
  assert.equal(p.tradeInDiscountPrice, "3180");
  assert.equal(p.products.length, 25);
  const s26 = p.products.find((s) => s.modelCode === "SM-S942BZVVLTP")!;
  assert.deepEqual(s26.optionMappings.map((m) => m.displayName), ["Galaxy S26", "512 GB｜12 GB", "Cobalt Violet"]);
  assert.equal(s26.price, "5599.01");
  assert.equal(s26.promotionPrice, undefined, "the buy page itself shows no promotion at all");
  assert.deepEqual([s26.live?.price?.value, s26.live?.promotionPrice?.value, s26.live?.price?.currencyIso], [5599.01, 3999, "PEN"], "Toko's live promotion is lower than the page's");
  assert.deepEqual(s26.live?.taxInfos, [{ code: "pe-vat-tax", value: 18, appliedValue: null, isocode: null, absolute: false, hasInsurance: false, hasSim: false, replacement: false, additionalFee: false }]);
  assert.deepEqual([s26.live?.stock?.stockLevelStatus, s26.live?.stock?.stockLevel], ["inStock", 37]);
  assert.deepEqual([s26.live?.shippingETA, s26.live?.lowestInstallmentAmount, s26.live?.lowestInstallmentAmountTenure], ["Entregas: en 1-2 días laborables", "222.17", 18]);
  const s26_256 = p.products.find((s) => s.modelCode === "SM-S942BZVMLTP")!;
  assert.equal(s26_256.price, undefined, "S26 256 GB has no page price");
  assert.equal(s26_256.live, undefined, "and its priced SKUs are not in the page's priced batch, so no live Toko entry is attached");
  const s26plus = p.products.find((s) => s.modelCode === "SM-S947BZVLLTP")!;
  assert.equal(s26plus.price, undefined, "S26+ 256 GB has no page price");
  assert.equal(s26plus.live, undefined);
  const fe256 = p.products.find((s) => s.modelCode === "SM-S741BLGMLTP")!;
  assert.deepEqual([fe256.price, fe256.promotionPrice], ["3799", undefined]);
  assert.deepEqual([fe256.live?.promotionPrice?.value, fe256.live?.stock?.stockLevelStatus, fe256.live?.stock?.stockLevel, fe256.live?.shippingETA], [2799, "inStock", 10, "Entregas: en 1-2 días laborables"]);
  const fe512 = p.products.find((s) => s.modelCode === "SM-S741BLGQLTP")!;
  assert.equal(fe512.price, undefined, "S26 FE 512 GB has no page price");
  assert.equal(fe512.live, undefined, "and its priced SKUs are not in the page's priced batch, so no live Toko entry is attached");
  const black = await svc.getProduct({ family: "galaxy-s26" }, { filter: { color: "Black" } });
  assert.equal(black.products.length, 4, "one Black SKU per model/storage that has Black (S26 and S26+ only; the S26 FE has no Black)");
  assert.equal(black.skuCount, 25);
  const byStorage = await svc.getProduct({ family: "galaxy-s26" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 11, "S26, S26+ and S26 FE 512 GB across the colours");
  await assert.rejects(svc.getProduct({ family: "galaxy-s26" }, { filter: { color: "Rosa" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Cobalt Violet (cobalt violet)", "Black (black)", "Graphite (graphite)", "Sky Blue (sky blue)", "White (white)", "Pistachio (light green)", "Blueberry (blue violet)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip7");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip7");
});

test("pe getProduct: S26 Ultra 256 GB is S/ 6,299.01 in stock only in Black; 512 GB is S/ 7,099 in stock in all five colours", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(p.groupId, "14776");
  assert.equal(p.groupName, "Galaxy S26 Ultra");
  assert.equal(p.products.length, 12);
  const u256black = p.products.find((s) => s.modelCode === "SM-S948BZKLLEP")!;
  assert.deepEqual([u256black.price, u256black.live?.promotionPrice?.value, u256black.live?.stock?.stockLevelStatus], ["6299.01", 4799, "inStock"]);
  const u256violet = p.products.find((s) => s.modelCode === "SM-S948BZVLLTP")!;
  assert.equal(u256violet.price, undefined, "S26 Ultra 256 GB Cobalt Violet has no page price");
  assert.equal(u256violet.live, undefined);
  const u512 = p.products.find((s) => s.modelCode === "SM-S948BZVMLTP")!;
  assert.deepEqual([u512.price, u512.live?.promotionPrice?.value, u512.live?.stock?.stockLevelStatus], ["7099", 5299, "inStock"]);
  const u1tb = p.products.find((s) => s.modelCode === "SM-S948BZDVLTP")!;
  assert.deepEqual([u1tb.price, u1tb.live?.stock?.stockLevelStatus], ["8699", "inStock"]);
});

test("pe per-SKU pages: A57 Gray 256 GB has a page offer and a Toko entry; A57 Navy 256 GB has no Product at all; A17 Black 256 GB is the 4G model", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBNLTP", "SM-A576BDBZLTP", "SM-A576BZANLTP", "SM-A576BZVNLTP", "SM-A576BZVZLTP"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy s26 fe")).map((h) => h.modelCode), ["SM-S741BLGLLTP", "SM-S741BLGMLTP", "SM-S741BLGQLTP", "SM-S741BZKLLTP", "SM-S741BZKMLTP", "SM-S741BZKQLTP", "SM-S741BZVLLTP", "SM-S741BZVMLTP", "SM-S741BZVQLTP"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZKKLTP", "SM-A175FLBKLTP"]);
  const a57 = await svc.getSkuPage("SM-A576BZANLTP");
  assert.equal(a57.name, "Galaxy A57 5G");
  assert.deepEqual(a57.offers, { price: "1899", priceCurrency: "PEN", availability: "inStock", url: `${PE_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzanltp/` });
  assert.deepEqual([a57.live?.price?.value, a57.live?.promotionPrice?.value, a57.live?.stock?.stockLevelStatus, a57.live?.stock?.stockLevel], [2399, 1899, "inStock", 28]);
  assert.deepEqual(a57.live?.taxInfos, [{ code: "pe-vat-tax", value: 18, appliedValue: null, isocode: null, absolute: false, hasInsurance: false, hasSim: false, replacement: false, additionalFee: false }]);
  assert.ok(a57.liveFetchedAt);
  const navy512 = await svc.getSkuPage("SM-A576BDBZLTP");
  assert.equal(navy512.name, "Galaxy A57 5G");
  assert.deepEqual([navy512.offers?.price, navy512.live?.price?.value, navy512.live?.promotionPrice?.value, navy512.live?.stock?.stockLevelStatus], ["2499", 3299, 2499, "inStock"]);
  await assert.rejects(svc.getSkuPage("SM-A576BDBNLTP"), (e: { code?: string; message?: string }) => e.code === "no_data" && /has no schema\.org Product with a sku/.test(e.message ?? ""));
  const a17 = await svc.getSkuPage("SM-A175FZKKLTP");
  assert.equal(a17.name, "Galaxy A17");
  assert.deepEqual([a17.offers?.price, a17.live?.price?.value, a17.live?.promotionPrice?.value, a17.live?.stock?.stockLevelStatus, a17.live?.stock?.stockLevel], ["1149", 1549, 1149, "inStock", 1]);
  const fe = await svc.getSkuPage("SM-S741BLGMLTP");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.live?.price?.value, fe.live?.promotionPrice?.value, fe.live?.stock?.stockLevelStatus], ["2799", 3799, 2799, "inStock"]);
  await assert.rejects(svc.getSkuPage("SM-A175FZKLLTP"), (e: { code?: string; message?: string }) => e.code === "unknown_sku" && /SM-A175FZKLLTP/.test(e.message ?? ""));
});

test("pe extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createPeSamsungExtension({ fetch: routedFetch(peRoutes()).fetch });
  assert.equal(ext.name, "samsung_pe");
  assert.match(SAMSUNG_PE_NAMESPACE.instructions, /18 % IGV/);
  assert.match(SAMSUNG_PE_NAMESPACE.instructions, /3,180/);
  const { svc } = service();
  const tools = createPeSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_pe_search", "samsung_pe_get_product", "samsung_pe_search_sku_pages", "samsung_pe_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-s26", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 11);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/pe/servicesv2/getTradeInSimpleInfo?productCode=SM-S942BZVMLTP",
    "https://shop.samsung.com/pe/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/pe/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/pe/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/per/trade-in/sku-devices/pe/SM-S942BZVMLTP",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/pe/products?productCodes=SM-S942BZVMLTP&fields=SIMPLE_INFO",
    "https://www.samsung.com/mx/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
