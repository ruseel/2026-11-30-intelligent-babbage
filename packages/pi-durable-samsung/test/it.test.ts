import { test } from "node:test";
import assert from "node:assert/strict";
import { createItSamsungExtension, createItSamsungTools, ItSamsungService, SAMSUNG_IT_NAMESPACE } from "../src/markets/it/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { IT_ROOT, itRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = itRoutes()) {
  const f = routedFetch(routes);
  return { svc: new ItSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("it family index: Galaxy A families under the galaxy-a series page; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.it, [
    `${IT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${IT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/`,
    `${IT_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/buy/`,
    `${IT_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`,
    `${IT_ROOT}smartphones/galaxy-a/`,
    `${IT_ROOT}smartphones/galaxy-s24/reviews/`,
    `${IT_ROOT}smartphones/rewarded-reviews/`,
    `${IT_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKAEUE"]);
});

test("it search: buy URLs include the series page; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${IT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.series, "galaxy-a");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /3 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/);
  assert.deepEqual(asked.slice(0, 5), [`${IT_ROOT}sitemap.xml`, `${IT_ROOT}b2c-sitemap.xml`, `${IT_ROOT}top_sitemap.xml`, `${IT_ROOT}im-sitemap.xml`, IT_ROOT], "business and support maps are not read");
});

test("it search: Italian words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("tablet galaxy")).hits.length, 0, "no tablet family in the fixture index");
  const a57 = await svc.search("galaxy a57");
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
});

test("it getProduct: flat 404 falls back to the series buy page; EUR with 22 % VAT, promotion price, no trade-in text", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(p.url, `${IT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.ok(asked.includes(`${IT_ROOT}smartphones/galaxy-a57-5g/buy/`), "flat URL tried first");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "98");
  assert.equal(p.tradeInText, undefined, "the IT buy pages carry no tradeInText, only the discount cap");
  assert.equal(p.products.length, 8);
  const navy = p.products.find((s) => s.modelCode === "SM-A576BDBBEUE")!;
  assert.deepEqual(navy.optionMappings.map((m) => m.displayName), ["Galaxy A57", "128 GB｜8 GB", "Awesome Navy"]);
  assert.equal(navy.price, undefined, "Navy 128 GB has no page price and Toko does not list it");
  assert.equal(navy.live, undefined);
  const gray = p.products.find((s) => s.modelCode === "SM-A576BZABEUE")!;
  assert.deepEqual([gray.live?.price?.value, gray.live?.promotionPrice?.value, gray.live?.price?.currencyIso], [599.9, 599, "EUR"]);
  assert.deepEqual(gray.live?.taxInfos, [{ code: "it-vat-tax", value: 22, absolute: false }]);
  const icy = await svc.getProduct({ family: "galaxy-a57-5g" }, { filter: { color: "icyblue" } });
  assert.deepEqual(icy.products.map((s) => [s.modelCode, s.live?.stock?.stockLevelStatus]), [["SM-A576BLBBEUE", "inStock"], ["SM-A576BLBDEUE", "inStock"]], "colour axis is OPT-027 on the A57 page");
  assert.equal(icy.skuCount, 8);
});

test("it getProduct: Flip8 Mint is in stock at 1 579 € list / 1 349 € promo; Cream 512 GB is in stock too", async () => {
  const { svc } = service();
  const mint = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "mint" } });
  assert.deepEqual(
    mint.products.map((s) => [s.optionMappings[1]?.displayName, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus, s.live?.shippingETA ?? ""]),
    [
      ["256 GB｜12 GB", 1379, 1179, "inStock", ""],
      ["512 GB｜12 GB", 1579, 1349, "inStock", ""],
    ],
  );
  const cream = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "cream" } });
  const cream512 = cream.products.find((s) => s.modelCode === "SM-F776BZWHEUE")!;
  assert.equal(cream512.price, "1579", "unlike France, the Cream 512 GB has a page price in Italy");
  assert.equal(cream512.live?.stock?.stockLevelStatus, "inStock");
  assert.equal(cream512.live?.promotionPrice?.value, 1419);
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Mint", "Pink", "Graphite", "Cream"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("it getProduct: S26 FE is a model option of the galaxy-s26 buy page; Pistachio 128 GB has no online price", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "IT_M1/M2");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGGEUB", "919", "inStock"],
    ["SM-S741BZKGEUB", "919", "inStock"],
    ["SM-S741BZVGEUB", "919", "inStock"],
  ]);
  const fe128pistachio = s26.products.find((s) => s.modelCode === "SM-S741BLGDEUB")!;
  assert.equal(fe128pistachio.price, undefined, "Pistachio 128 GB has no page price and Toko does not list it");
  assert.equal(fe128pistachio.live, undefined);
});

test("it per-SKU pages: like Germany, the A17 5G has no online price in Italy", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A176BZBDEUE", "SM-A176BZKAEUE"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Graphite 256GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKAEUE");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.equal(a17.offers, undefined, "the IT SKU page embeds a schema.org Product with a sku but no offer");
  assert.equal(a17.live, undefined, "Toko does not list the code");
  assert.ok(a17.liveFetchedAt);
});

test("it extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createItSamsungExtension({ fetch: routedFetch(itRoutes()).fetch });
  assert.equal(ext.name, "samsung_it");
  assert.match(SAMSUNG_IT_NAMESPACE.instructions, /22 % VAT/);
  assert.match(SAMSUNG_IT_NAMESPACE.instructions, /live\.promotionPrice/);
  const { svc } = service();
  const tools = createItSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_it_search", "samsung_it_get_product", "samsung_it_search_sku_pages", "samsung_it_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-a57-5g", storage: "256" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/it/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BZKGEUE",
    "https://shop.samsung.com/it/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/it/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/it/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/ita/trade-in/sku-devices/it/SM-F776BZKGEUE",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
