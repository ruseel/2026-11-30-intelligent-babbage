import { test } from "node:test";
import assert from "node:assert/strict";
import { createZaSamsungExtension, createZaSamsungTools, ZaSamsungService, SAMSUNG_ZA_NAMESPACE } from "../src/markets/za/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { ZA_ROOT, zaRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = zaRoutes()) {
  const f = routedFetch(routes);
  return { svc: new ZaSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("za family index: the A57 family buy page is listed in the im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.za, [
    `${ZA_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${ZA_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-8gb-sm-a576bzapafa/buy/`,
    `${ZA_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-8gb-sm-a576bzapafa/`,
    `${ZA_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkeafa/`,
    `${ZA_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvafa/`,
    `${ZA_ROOT}smartphones/galaxy-a/`,
    `${ZA_ROOT}smartphones/galaxy-s24/reviews/`,
    `${ZA_ROOT}smartphones/rewarded-reviews/`,
    `${ZA_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZAPAFA", "SM-A176BZKEAFA", "SM-S741BZVVAFA"]);
});

test("za search: the A57 family buy page is listed in the im-sitemap, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${ZA_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${ZA_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /6 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "5 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${ZA_ROOT}sitemap.xml`, `${ZA_ROOT}b2c-sitemap.xml`, `${ZA_ROOT}top_sitemap.xml`, `${ZA_ROOT}im-sitemap.xml`, ZA_ROOT], "business and support maps are not read");
});

test("za search: English words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("tablet galaxy")).hits.length, 0, "no tablet family in the fixture index");
  const buds = await svc.search("earbuds");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("za getProduct: Flip8 256 GB Mint is R26,999 (promotion R24,999), low in stock; no 512 GB Flip8 is sold; 15 % VAT; no trade-in notice", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${ZA_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInText, undefined, "ZA buy pages carry no tradeInText at all");
  assert.equal(p.tradeInDiscountPrice, undefined, "ZA buy pages carry no tradeInDiscountPrice either");
  assert.equal(p.products.length, 4);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGOAFA")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Mint"]);
  assert.equal(mint.price, "26999");
  assert.deepEqual([mint.live?.price?.value, mint.live?.promotionPrice?.value, mint.live?.price?.currencyIso], [26999, 24999, "ZAR"]);
  assert.deepEqual(mint.live?.taxInfos, [{ code: "za-vat-tax", value: 15, absolute: false }]);
  assert.equal(mint.live?.stock?.stockLevelStatus, "lowStock");
  assert.equal(mint.live?.stock?.stockLevel, 1);
  const pink = p.products.find((s) => s.modelCode === "SM-F776BLIOAFA")!;
  assert.equal(pink.live?.stock?.stockLevelStatus, "inStock");
  const cream = p.products.find((s) => s.modelCode === "SM-F776BZWOAFA")!;
  assert.equal(cream.live?.stock?.stockLevelStatus, "lowStock");
  const graphite = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "graphite" } });
  assert.deepEqual(graphite.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BZKOAFA", 26999, "inStock"]]);
  assert.equal(graphite.skuCount, 4);
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } }), (e: { code?: string }) => e.code === "unknown_sku", "no 512 GB Flip8 SKU exists in South Africa");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Mint (mint)", "Pink (pink)", "Graphite (graphite)", "Cream (cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("za getProduct: S26 FE is a model option of the galaxy-s26 buy page; S26+ and S26 512 GB have no online price", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "Galaxy S26");
  assert.equal(s26.tradeInText, undefined);
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BZVVAFA", "17999", "inStock"],
    ["SM-S741BZKVAFA", undefined, undefined],
    ["SM-S741BLGVAFA", "17999", "inStock"],
  ]);
  const fe256graphite = s26.products.find((s) => s.modelCode === "SM-S741BZKVAFA")!;
  assert.equal(fe256graphite.price, undefined, "S26 FE Graphite 256 GB has no page price; getProduct does not query Toko for unpriced SKUs");
  assert.equal(fe256graphite.live, undefined);
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZKIAFA")!;
  assert.equal(s26plus.price, undefined, "S26+ Black 256 GB has no page price and Toko does not list it");
  assert.equal(s26plus.live, undefined);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZKOAFA")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value, s26base.live?.promotionPrice?.value], ["20999", 20999, 18999]);
  const s26_512 = s26.products.find((s) => s.modelCode === "SM-S942BZKPAFA")!;
  assert.equal(s26_512.price, undefined, "S26 512 GB has no page price and Toko does not list it");
  assert.equal(s26_512.live, undefined);
});

test("za per-SKU pages: A17 5G Black 128 GB has an online price; A57 Navy and S26 FE Graphite 256 GB have one too", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZKNAFA", "SM-A175FLBNAFA", "SM-A176BZKEAFA"], "the A17 (4G) pages come first");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBPAFA", "SM-A576BZAPAFA"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKEAFA");
  assert.equal(a17.name, "Galaxy-A17 5G", "the ZA JSON-LD spells the name with a hyphen");
  assert.deepEqual(a17.offers, { price: "5499", priceCurrency: "ZAR", availability: "inStock", url: `${ZA_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkeafa/` });
  assert.deepEqual([a17.live?.price?.value, a17.live?.stock?.stockLevelStatus, a17.live?.stock?.stockLevel], [5499, "inStock", 5]);
  const a57navy = await svc.getSkuPage("SM-A576BDBPAFA");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.deepEqual([a57navy.offers?.price, a57navy.offers?.availability], ["10499", "inStock"]);
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.promotionPrice?.value, a57navy.live?.stock?.stockLevelStatus], [12399, 10499, "inStock"]);
  const fe = await svc.getSkuPage("SM-S741BZKVAFA");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["16499", "outOfStock"], "the per-SKU page's JSON-LD disagrees with Toko on stock");
  assert.deepEqual([fe.live?.price?.value, fe.live?.promotionPrice?.value, fe.live?.stock?.stockLevelStatus, fe.live?.stock?.stockLevel], [17999, 16499, "inStock", 30]);
});

test("za extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createZaSamsungExtension({ fetch: routedFetch(zaRoutes()).fetch });
  assert.equal(ext.name, "samsung_za");
  assert.match(SAMSUNG_ZA_NAMESPACE.instructions, /15 % VAT/);
  assert.match(SAMSUNG_ZA_NAMESPACE.instructions, /device and grading dependent/);
  const { svc } = service();
  const tools = createZaSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_za_search", "samsung_za_get_product", "samsung_za_search_sku_pages", "samsung_za_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-s26", storage: "256" }, undefined as never, {} as never);
  assert.equal((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 13);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/za/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLGOAFA",
    "https://shop.samsung.com/za/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/za/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/za/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/zaf/trade-in/sku-devices/za/SM-F776BLGOAFA",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/za/products?productCodes=SM-F776BLGOAFA&fields=SIMPLE_INFO",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
