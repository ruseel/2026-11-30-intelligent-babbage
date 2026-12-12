import { test } from "node:test";
import assert from "node:assert/strict";
import { createEsSamsungExtension, createEsSamsungTools, EsSamsungService, SAMSUNG_ES_NAMESPACE } from "../src/markets/es/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { ES_ROOT, esRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = esRoutes()) {
  const f = routedFetch(routes);
  return { svc: new EsSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("es family index: Galaxy A families under the galaxy-a series page; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.es, [
    `${ES_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${ES_ROOT}smartphones/galaxy-a/galaxy-a57-5g/`,
    `${ES_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeub/buy/`,
    `${ES_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeub/`,
    `${ES_ROOT}smartphones/galaxy-a/`,
    `${ES_ROOT}smartphones/galaxy-s24/reviews/`,
    `${ES_ROOT}smartphones/rewarded-reviews/`,
    `${ES_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKDEUB"]);
});

test("es search: buy URLs include the series page; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${ES_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.series, "galaxy-a");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /10 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/);
  assert.deepEqual(asked.slice(0, 5), [`${ES_ROOT}sitemap.xml`, `${ES_ROOT}b2c-sitemap.xml`, `${ES_ROOT}top_sitemap.xml`, `${ES_ROOT}im-sitemap.xml`, ES_ROOT], "business and support maps are not read");
});

test("es search: Spanish words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("tableta galaxy")).hits.length, 0, "no tablet family in the fixture index");
  const a57 = await svc.search("galaxy a57");
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
});

test("es getProduct: flat 404 falls back to the series buy page; EUR with 21 % VAT, promotion price, no trade-in text", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(p.url, `${ES_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.ok(asked.includes(`${ES_ROOT}smartphones/galaxy-a57-5g/buy/`), "flat URL tried first");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "155");
  assert.equal(p.tradeInText, undefined, "the ES buy pages carry no tradeInText, only the discount cap");
  assert.equal(p.products.length, 12);
  const navy = p.products.find((s) => s.modelCode === "SM-A576BDBBEUB")!;
  assert.deepEqual(navy.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "128GB｜8GB", "Azul Oscuro"]);
  assert.deepEqual([navy.live?.price?.value, navy.live?.promotionPrice?.value, navy.live?.price?.currencyIso], [579, 489, "EUR"]);
  assert.deepEqual(navy.live?.taxInfos, [{ code: "es-vat-tax", value: 21, absolute: false }]);
  const gray = p.products.find((s) => s.modelCode === "SM-A576BZABEUB")!;
  assert.equal(gray.live?.stock?.stockLevelStatus, "outOfStock", "unlike Italy, the Gray 128 GB has a price in Spain but is out of stock");
  const lila = await svc.getProduct({ family: "galaxy-a57-5g" }, { filter: { color: "lila" } });
  assert.deepEqual(lila.products.map((s) => [s.modelCode, s.live?.stock?.stockLevelStatus]), [["SM-A576BZVBEUB", "inStock"], ["SM-A576BZVDEUB", "inStock"], ["SM-A576BZVHEUB", undefined]], "colour axis is OPT-027 on the A57 page");
  assert.equal(lila.skuCount, 12);
});

test("es getProduct: Flip8 Menta has no online price in Spain; Rosa 512 GB is out of stock; Grafito and Blanco are in stock", async () => {
  const { svc } = service();
  const menta = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "menta" } });
  assert.deepEqual(
    menta.products.map((s) => [s.optionMappings[1]?.displayName, s.price, s.live?.price?.value, s.live?.stock?.stockLevelStatus]),
    [
      ["256 GB｜12 GB", undefined, undefined, undefined],
      ["512 GB｜12 GB", undefined, undefined, undefined],
    ],
  );
  const rosa = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "rosa" } });
  const rosa512 = rosa.products.find((s) => s.modelCode === "SM-F776BLIHEUB")!;
  assert.equal(rosa512.price, "1499", "unlike Italy, the Rosa 512 GB has a page price in Spain");
  assert.equal(rosa512.live?.stock?.stockLevelStatus, "outOfStock");
  assert.equal(rosa512.live?.promotionPrice?.value, 1498);
  const grafito = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "grafito" } });
  assert.deepEqual(
    grafito.products.map((s) => [s.optionMappings[1]?.displayName, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus]),
    [
      ["256 GB｜12 GB", 1299, 1298, "inStock"],
      ["512 GB｜12 GB", 1499, 1498, "inStock"],
    ],
  );
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Menta (Mint)", "Rosa (Pink)", "Grafito (Graphite)", "Blanco (Cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("es getProduct: S26 FE is a model option of the galaxy-s26 buy page; Pistacho 128 GB has a price, Pistacho 512 GB has none", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "ES_M1/M2");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGGEUB", "899.01", "inStock"],
    ["SM-S741BZVGEUB", "899.01", "inStock"],
    ["SM-S741BZKGEUB", "899.01", "inStock"],
  ]);
  const fe128pistachio = s26.products.find((s) => s.modelCode === "SM-S741BLGDEUB")!;
  assert.equal(fe128pistachio.price, "799", "unlike Italy, the Pistacho 128 GB has a price in Spain");
  assert.equal(fe128pistachio.live?.price?.value, 799);
  const fe512pistachio = s26.products.find((s) => s.modelCode === "SM-S741BLGIEUB")!;
  assert.equal(fe512pistachio.price, undefined, "Pistacho 512 GB has no page price and Toko does not list it");
  assert.equal(fe512pistachio.live, undefined);
  const fe512blueberry = s26.products.find((s) => s.modelCode === "SM-S741BZVIEUB")!;
  assert.equal(fe512blueberry.price, "1098.99", "Arándano 512 GB has a page price even though the other 512 GB colours do not");
  assert.equal(fe512blueberry.live?.promotionPrice?.value, 1098);
});

test("es per-SKU pages: unlike Italy and Germany, the A17 5G has a page price in Spain but is out of stock", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A176BZADEUB", "SM-A176BZBDEUB", "SM-A176BZKDEUB"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKDEUB");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual(a17.offers, { price: "319", priceCurrency: "EUR", availability: "outOfStock", url: `${ES_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeub/` });
  assert.equal(a17.live, undefined, "Toko does not list the code");
  assert.ok(a17.liveFetchedAt);
});

test("es extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createEsSamsungExtension({ fetch: routedFetch(esRoutes()).fetch });
  assert.equal(ext.name, "samsung_es");
  assert.match(SAMSUNG_ES_NAMESPACE.instructions, /21 % VAT/);
  assert.match(SAMSUNG_ES_NAMESPACE.instructions, /live\.promotionPrice/);
  const { svc } = service();
  const tools = createEsSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_es_search", "samsung_es_get_product", "samsung_es_search_sku_pages", "samsung_es_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-a57-5g", storage: "256" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/es/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BZKGEUB",
    "https://shop.samsung.com/es/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/es/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/es/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/esp/trade-in/sku-devices/es/SM-F776BZKGEUB",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
