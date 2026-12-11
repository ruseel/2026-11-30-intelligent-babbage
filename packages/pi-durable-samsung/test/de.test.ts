import { test } from "node:test";
import assert from "node:assert/strict";
import { createDeSamsungExtension, createDeSamsungTools, DeSamsungService, SAMSUNG_DE_NAMESPACE } from "../src/markets/de/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { DE_ROOT, deRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = deRoutes()) {
  const f = routedFetch(routes);
  return { svc: new DeSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("de family index: Galaxy A families under the galaxy-a series page; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.de, [
    `${DE_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${DE_ROOT}smartphones/galaxy-a/galaxy-a57-5g/`,
    `${DE_ROOT}smartphones/galaxy-a/galaxy-a57-5g-128gb-galaxy-buds4-white-sm-a576bzabeub14/buy/`,
    `${DE_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/`,
    `${DE_ROOT}smartphones/galaxy-a/`,
    `${DE_ROOT}smartphones/galaxy-s24/reviews/`,
    `${DE_ROOT}smartphones/rewarded-reviews/`,
    `${DE_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKAEUB"]);
});

test("de search: buy URLs include the series page; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${DE_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.series, "galaxy-a");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /2 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/);
  assert.deepEqual(asked.slice(0, 5), [`${DE_ROOT}sitemap.xml`, `${DE_ROOT}b2c-sitemap.xml`, `${DE_ROOT}top_sitemap.xml`, `${DE_ROOT}im-sitemap.xml`, DE_ROOT], "business and support maps are not read");
});

test("de getProduct: flat 404 falls back to the series buy page; EUR with 19 % VAT, promotion price and footnote-free notices", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(p.url, `${DE_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.ok(asked.includes(`${DE_ROOT}smartphones/galaxy-a57-5g/buy/`), "flat URL tried first");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "375");
  assert.equal(p.tradeInText, "Tausche ein Altgerät ein und erhalte einen Vorabzug von bis zu 375 € direkt im Warenkorb. Wir akzeptieren Smartphones, Tablets und Smartwatches.");
  assert.equal(p.eipMonth, "24");
  assert.equal(p.products.length, 8);
  const navy = p.products.find((s) => s.modelCode === "SM-A576BDBBEUB")!;
  assert.deepEqual(navy.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "128GB | 8GB", "Awesome Navy"]);
  assert.deepEqual([navy.live?.price?.value, navy.live?.promotionPrice?.value, navy.live?.price?.currencyIso], [579, 521, "EUR"]);
  assert.deepEqual(navy.live?.taxInfos, [{ code: "de-vat-tax", value: 19, absolute: false }]);
  const icy = await svc.getProduct({ family: "galaxy-a57-5g" }, { filter: { color: "icyblue" } });
  assert.deepEqual(icy.products.map((s) => [s.modelCode, s.live?.stock?.stockLevelStatus]), [["SM-A576BLBBEUB", "outOfStock"], ["SM-A576BLBDEUB", "outOfStock"]], "colour axis is OPT-027 on the A57 page");
  assert.equal(icy.skuCount, 8);
});

test("de getProduct: pre-order shipping note, filters, unknown family", async () => {
  const { svc } = service();
  const mint = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "mint" } });
  assert.deepEqual(
    mint.products.map((s) => [s.optionMappings[1]?.displayName, s.live?.price?.value, s.live?.stock?.stockLevelStatus, s.live?.shippingETA ?? ""]),
    [
      ["512GB｜12GB", 1499, "outOfStock", ""],
      ["256GB｜12GB", 1299, "preOrder", "Voraussichtlicher Versand ab: 25.12.2026"],
    ],
  );
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && (e.didYouMean ?? []).includes("Mint"));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("de per-SKU pages: A17 is listed without an offer and Toko does not sell it online", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A176BZBDEUB", "SM-A176BZKAEUB"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Graphite 256GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKAEUB");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.equal(a17.offers, undefined);
  assert.equal(a17.live, undefined, "Toko answers without a code: no online price");
  assert.ok(a17.liveFetchedAt);
});

test("de extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createDeSamsungExtension({ fetch: routedFetch(deRoutes()).fetch });
  assert.equal(ext.name, "samsung_de");
  assert.match(SAMSUNG_DE_NAMESPACE.instructions, /19 % VAT/);
  assert.match(SAMSUNG_DE_NAMESPACE.instructions, /live\.promotionPrice/);
  const { svc } = service();
  const tools = createDeSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_de_search", "samsung_de_get_product", "samsung_de_search_sku_pages", "samsung_de_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-a57-5g", storage: "256" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/de/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BZKGEUB",
    "https://shop.samsung.com/de/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/de/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/de/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/deu/trade-in/sku-devices/de/SM-F776BZKGEUB",
    "https://www.samsung.com/at/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
