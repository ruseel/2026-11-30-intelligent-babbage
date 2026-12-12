import { test } from "node:test";
import assert from "node:assert/strict";
import { createSeSamsungExtension, createSeSamsungTools, SeSamsungService, SAMSUNG_SE_NAMESPACE } from "../src/markets/se/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { SE_ROOT, seRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = seRoutes()) {
  const f = routedFetch(routes);
  return { svc: new SeSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("se family index: the A57 family buy page is listed in the im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.se, [
    `${SE_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${SE_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzabeub/buy/`,
    `${SE_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzabeub/`,
    `${SE_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaaeub/`,
    `${SE_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeub/`,
    `${SE_ROOT}smartphones/galaxy-a/`,
    `${SE_ROOT}smartphones/galaxy-s24/reviews/`,
    `${SE_ROOT}smartphones/rewarded-reviews/`,
    `${SE_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZABEUB", "SM-A176BZAAEUB", "SM-S741BZVGEUB"]);
});

test("se search: the A57 family buy page is listed in the im-sitemap, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${SE_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${SE_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /7 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "6 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${SE_ROOT}sitemap.xml`, `${SE_ROOT}b2c-sitemap.xml`, `${SE_ROOT}top_sitemap.xml`, `${SE_ROOT}im-sitemap.xml`, SE_ROOT], "business and support maps are not read");
});

test("se search: Swedish words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("surfplatta")).hits.length, 0, "no tablet family in the fixture index");
  const watch = await svc.search("klocka");
  assert.equal(watch.hits[0]?.family, "galaxy-watch9");
  const buds = await svc.search("hörlurar");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("se getProduct: Flip8 256 GB Mint is 15.490 kr in stock; Cream 256 GB is out of stock; Mint 512 GB has no price; 25 % moms; no trade-in text", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${SE_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "9601");
  assert.equal(p.tradeInText, undefined, "SE buy pages carry no tradeInText, only the headline figure");
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGGEUB")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256GB | 12GB", "Mint"]);
  assert.equal(mint.price, "15490");
  assert.deepEqual([mint.live?.price?.value, mint.live?.promotionPrice, mint.live?.price?.currencyIso], [15490, undefined, "SEK"]);
  assert.deepEqual(mint.live?.taxInfos, [
    { code: "se-weee-tax", value: 0, absolute: true },
    { code: "se-chemical-tax", value: 0, absolute: true },
    { code: "se-copyfee-tax", value: 0, absolute: true },
    { code: "se-vat-tax", value: 25, absolute: false },
  ]);
  assert.equal(mint.live?.stock?.stockLevelStatus, "inStock");
  assert.equal(mint.live?.shippingETA, "", "Toko returns an empty shippingETA for SE SKUs");
  const cream = p.products.find((s) => s.modelCode === "SM-F776BZWGEUB")!;
  assert.equal(cream.price, "15490");
  assert.equal(cream.live?.stock?.stockLevelStatus, "outOfStock", "Cream 256 GB is priced but out of stock");
  const mint512 = p.products.find((s) => s.modelCode === "SM-F776BLGHEUB")!;
  assert.equal(mint512.price, undefined, "Mint 512 GB has no page price and Toko does not list it");
  assert.equal(mint512.live, undefined);
  const graphite = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "graphite" } });
  assert.deepEqual(graphite.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BZKGEUB", 15490, "inStock"], ["SM-F776BZKHEUB", 17990, "inStock"]]);
  assert.equal(graphite.skuCount, 8);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 4, "Cream, Mint, Graphite and Pink 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Mint", "Pink", "Graphite", "Cream"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("se getProduct: S26 FE is a model option of the galaxy-s26 buy page, with a running promotion; Pink Gold and Silver Shadow have no online price", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "SE_M1/M2");
  assert.equal(s26.tradeInDiscountPrice, "7931");
  assert.equal(s26.tradeInText, undefined);
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGGEUB", "10690", 8690, "inStock"],
    ["SM-S741BZKGEUB", "10690", 8690, "inStock"],
    ["SM-S741BZVGEUB", "10690", 8690, "inStock"],
  ]);
  const fe128 = s26.products.find((s) => s.modelCode === "SM-S741BLGDEUB")!;
  assert.deepEqual([fe128.price, fe128.live?.promotionPrice?.value], ["9490", 7490]);
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZKGEUB")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value, s26plus.live?.stock?.stockLevelStatus], ["18490", 18490, "lowStock"]);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZKGEUB")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value], ["12990", 12990]);
  const pinkGold = s26.products.find((s) => s.modelCode === "SM-S942BZDGEUB")!;
  assert.equal(pinkGold.price, undefined, "S26 Pink Gold 256 GB has no page price and Toko does not list it");
  assert.equal(pinkGold.live, undefined);
  const white512 = s26.products.find((s) => s.modelCode === "SM-S942BZWHEUB")!;
  assert.equal(white512.price, undefined, "S26 White 512 GB has no page price and Toko does not list it");
  assert.equal(white512.live, undefined);
});

test("se per-SKU pages: A57 Navy 128 GB has a page offer and Toko live; A17 Black 128 GB has a page offer and Toko live (low stock); S26 FE Blueberry 256 GB shows the promotion price", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A176BZAAEUB", "SM-A176BZADEUB", "SM-A176BZBAEUB", "SM-A176BZBDEUB", "SM-A176BZKAEUB", "SM-A176BZKDEUB"], "same score for all six: model-code order");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBEUB", "SM-A576BDBDEUB", "SM-A576BLBBEUB", "SM-A576BLBDEUB", "SM-A576BZABEUB", "SM-A576BZADEUB", "SM-A576BZVBEUB", "SM-A576BZVDEUB"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB"]);
  const a57navy = await svc.getSkuPage("SM-A576BDBBEUB");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.deepEqual(a57navy.offers, { price: "6490", priceCurrency: "SEK", availability: "inStock", url: `${SE_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbbeub/` });
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.stock?.stockLevelStatus], [6490, "inStock"]);
  assert.ok(a57navy.liveFetchedAt);
  const a17black = await svc.getSkuPage("SM-A176BZKAEUB");
  assert.equal(a17black.name, "Galaxy A17 5G");
  assert.deepEqual(a17black.offers, { price: "3490", priceCurrency: "SEK", availability: "inStock", url: `${SE_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/` });
  assert.deepEqual([a17black.live?.price?.value, a17black.live?.stock?.stockLevelStatus], [3490, "lowStock"]);
  assert.ok(a17black.liveFetchedAt);
  const fe = await svc.getSkuPage("SM-S741BZVGEUB");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["8690", "inStock"], "the SKU page offer shows the promotion price");
  assert.deepEqual([fe.live?.price?.value, fe.live?.promotionPrice?.value, fe.live?.stock?.stockLevelStatus], [10690, 8690, "inStock"]);
});

test("se extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createSeSamsungExtension({ fetch: routedFetch(seRoutes()).fetch });
  assert.equal(ext.name, "samsung_se");
  assert.match(SAMSUNG_SE_NAMESPACE.instructions, /25 % moms/);
  assert.match(SAMSUNG_SE_NAMESPACE.instructions, /9 601 kr/);
  const { svc } = service();
  const tools = createSeSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_se_search", "samsung_se_get_product", "samsung_se_search_sku_pages", "samsung_se_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/se/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BZKGEUB",
    "https://shop.samsung.com/se/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/se/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/se/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/swe/trade-in/sku-devices/se/SM-F776BZKGEUB",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/se/products?productCodes=SM-F776BZKGEUB&fields=SIMPLE_INFO",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
