// samsung.com/ro, via the fake AEM+Toko fixtures in test/fixtures/aem-toko/ro-*.
// RO is the Romanian storefront: AEM+Toko, RON, VAT 21% included. The Flip8/S26/S26 Ultra family buy
// pages are only in top_sitemap.xml; the im-sitemap has the A57 family buy page and the A17/A57/S26 FE
// per-SKU pages, and no Flip8 per-SKU pages.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createRoSamsungExtension, createRoSamsungTools, RoSamsungService, RO_CAPABILITIES, SAMSUNG_RO_NAMESPACE } from "../src/markets/ro/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { RO_ROOT, roRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = roRoutes()) {
  const f = routedFetch(routes);
  return { svc: new RoSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("ro family index: Galaxy A families under the galaxy-a series page; reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.ro, [
    `${RO_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${RO_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzabeue/buy/`,
    `${RO_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaaeue/`,
    `${RO_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/`,
    `${RO_ROOT}smartphones/galaxy-a/`,
    `${RO_ROOT}smartphones/galaxy-s24/reviews/`,
    `${RO_ROOT}smartphones/rewarded-reviews/`,
    `${RO_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZAAEUE", "SM-S741BZVGEUE"]);
});

test("ro search: buy URLs include the series page; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${RO_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.series, "galaxy-a");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /10 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/);
  assert.deepEqual(asked.slice(0, 5), [`${RO_ROOT}sitemap.xml`, `${RO_ROOT}b2c-sitemap.xml`, `${RO_ROOT}top_sitemap.xml`, `${RO_ROOT}im-sitemap.xml`, RO_ROOT], "business and support maps are not read");
  const watch = await svc.search("ceas");
  assert.equal(watch.hits[0]?.family, "galaxy-watch9", "Romanian ceas maps to watch");
  const buds = await svc.search("căști");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro", "Romanian căști maps to buds");
  assert.equal((await svc.search("tabletă galaxy")).hits.length, 0, "no tablet family in the fixture index");
});

test("ro getProduct: RON with 21 % VAT, Romanian trade-in headline, Mint 256 GB unpriced", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${RO_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.ok(asked.includes(`${RO_ROOT}smartphones/galaxy-z-flip8/buy/`), "flat URL tried first");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInText, "Beneficiezi de discount instant când dai la schimb vechiul tău device.\nAcceptăm în programul de Trade-in ceasul, telefonul sau tableta ta veche.");
  assert.equal(p.tradeInDiscountPrice, "2043");
  assert.equal(p.products.length, 8);
  const graphite = p.products.find((s) => s.modelCode === "SM-F776BZKGEUE")!;
  assert.deepEqual(graphite.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Graphite"]);
  assert.deepEqual([graphite.price, graphite.live?.price?.value, graphite.live?.promotionPrice, graphite.live?.price?.currencyIso], ["6849", 6849, undefined, "RON"]);
  assert.deepEqual(graphite.live?.taxInfos, [
    { code: "ro-weee-tax", value: 0.1, absolute: true },
    { code: "ro-vat-tax", value: 21, absolute: false },
  ]);
  assert.deepEqual([graphite.live?.stock?.stockLevelStatus, graphite.live?.stock?.stockLevel, graphite.live?.shippingETA], ["inStock", 28, undefined]);
  const cream = p.products.find((s) => s.modelCode === "SM-F776BZWGEUE")!;
  assert.deepEqual([cream.price, cream.live?.stock?.stockLevelStatus, cream.live?.stock?.stockLevel], ["6849", "inStock", 7]);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGGEUE")!;
  assert.equal(mint.price, undefined);
  assert.equal(mint.live, undefined, "the unpriced Mint 256 GB is not sent to Toko");
  const graphites = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "graphite" } });
  assert.deepEqual(
    graphites.products.map((s) => [s.optionMappings[1]?.displayName, s.live?.price?.value, s.live?.stock?.stockLevelStatus]),
    [
      ["256 GB｜12 GB", 6849, "inStock"],
      ["512 GB｜12 GB", 7899, "inStock"],
    ],
  );
  assert.equal(graphites.skuCount, 8);
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && (e.didYouMean ?? []).includes("Mint"));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("ro getProduct: S26 page is one group (RO_M1/M2); S26 FE Blueberry 512 GB costs 0.49 lei more; Pink Gold 512 GB has no price", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(p.url, `${RO_ROOT}smartphones/galaxy-s26/buy/`);
  assert.equal(p.groupName, "RO_M1/M2", "RO BC_GROUP groupName is a store code, not the model name");
  assert.equal(p.products.length, 33);
  assert.equal(p.tradeInDiscountPrice, "2990");
  assert.equal(p.tradeInText, "Ai reducere instant prin Trade-in.\nAcceptăm în programul de Trade-in ceasul, telefonul sau tableta ta veche.");
  const s26 = p.products.find((s) => s.modelCode === "SM-S942BZKGEUE")!;
  assert.deepEqual([s26.price, s26.live?.price?.value, s26.live?.stock?.stockLevelStatus], ["5799", 5799, "inStock"]);
  const s26plus = p.products.find((s) => s.modelCode === "SM-S947BZKGEUE")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value, s26plus.live?.stock?.stockLevelStatus], ["8149", 8149, "inStock"]);
  const fe = p.products.find((s) => s.modelCode === "SM-S741BZVGEUE")!;
  assert.deepEqual([fe.price, fe.live?.price?.value, fe.live?.stock?.stockLevelStatus, fe.live?.shippingETA], ["4748.63", 4748.63, "inStock", undefined]);
  const fe512 = p.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName === "512 GB | 8 GB"));
  assert.deepEqual(
    fe512.map((s) => [s.modelCode, s.price]),
    [
      ["SM-S741BZVIEUE", "5799.12"],
      ["SM-S741BZKIEUE", "5798.63"],
      ["SM-S741BLGIEUE", "5798.63"],
    ],
  );
  assert.deepEqual(
    p.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-S942BZDGEUE", "SM-S942BZDHEUE"],
  );
  assert.ok(p.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "unpriced SKUs are not sent to Toko");
});

test("ro getProduct: A57 on the series page; colour axis is OPT-027; 512 GB exists in Romania", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(p.url, `${RO_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(p.groupName, "RO_A57", "RO BC_GROUP groupName is a store code, not the model name");
  assert.equal(p.products.length, 12);
  const gray256 = p.products.find((s) => s.modelCode === "SM-A576BZADEUE")!;
  assert.deepEqual(gray256.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "256GB | 8GB", "Awesome Gray"]);
  assert.deepEqual([gray256.live?.price?.value, gray256.live?.promotionPrice, gray256.live?.price?.currencyIso], [3459, undefined, "RON"]);
  assert.deepEqual(gray256.live?.taxInfos, [
    { code: "ro-weee-tax", value: 0.1, absolute: true },
    { code: "ro-vat-tax", value: 21, absolute: false },
  ]);
  const gray128 = p.products.find((s) => s.modelCode === "SM-A576BZABEUE")!;
  assert.deepEqual([gray128.price, gray128.live?.price?.value], ["3049.01", 3049.01]);
  const icy = p.products.find((s) => s.modelCode === "SM-A576BLBBEUE")!;
  assert.deepEqual([icy.price, icy.live?.price?.value, icy.live?.stock?.stockLevelStatus], ["3049.01", 3049.01, "inStock"]);
  const navy512 = p.products.find((s) => s.modelCode === "SM-A576BDBHEUE")!;
  assert.deepEqual([navy512.price, navy512.live?.price?.value], ["4749", 4749]);
  const icyblue = await svc.getProduct({ family: "galaxy-a57-5g" }, { filter: { color: "icyblue" } });
  assert.deepEqual(icyblue.products.map((s) => [s.modelCode, s.live?.stock?.stockLevelStatus]), [["SM-A576BLBBEUE", "inStock"], ["SM-A576BLBDEUE", "inStock"], ["SM-A576BLBHEUE", "inStock"]], "colour axis is OPT-027 on the A57 page");
  assert.equal(icyblue.skuCount, 12);
});

test("ro per-SKU pages: A17 Black 128 GB has a schema.org offer at 1.599 lei and a Toko live price of 1.599 lei; Black 256 GB has neither", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), [
    "SM-A175FZABEUE", "SM-A175FZAEEUE", "SM-A175FZKBEUE", "SM-A175FZKEEUE", "SM-A175FLBBEUE", "SM-A175FLBEEUE",
    "SM-A176BZAAEUE", "SM-A176BZADEUE", "SM-A176BZBAEUE", "SM-A176BZBDEUE", "SM-A176BZKAEUE", "SM-A176BZKDEUE",
  ]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), [
    "SM-A576BDBBEUE", "SM-A576BDBDEUE", "SM-A576BDBHEUE", "SM-A576BLBBEUE", "SM-A576BLBDEUE", "SM-A576BLBHEUE",
    "SM-A576BZABEUE", "SM-A576BZADEUE", "SM-A576BZAHEUE", "SM-A576BZVBEUE", "SM-A576BZVDEUE", "SM-A576BZVHEUE",
  ]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), [
    "Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB",
    "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB",
    "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB",
  ]);
  const a17 = await svc.getSkuPage("SM-A176BZKAEUE");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual(a17.offers, { price: "1599", priceCurrency: "RON", availability: "inStock", url: `${RO_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/` });
  assert.deepEqual([a17.live?.price?.value, a17.live?.promotionPrice, a17.live?.stock?.stockLevelStatus, a17.live?.stock?.stockLevel], [1599, undefined, "inStock", 11]);
  assert.ok(a17.liveFetchedAt);
  const a17black256 = await svc.getSkuPage("SM-A176BZKDEUE");
  assert.equal(a17black256.name, "Galaxy A17 5G");
  assert.equal(a17black256.offers, undefined);
  assert.equal(a17black256.live, undefined, "Toko does not list the code");
  const a57icy = await svc.getSkuPage("SM-A576BLBBEUE");
  assert.equal(a57icy.name, "Galaxy A57 5G");
  assert.deepEqual(a57icy.offers, { price: "3049.01", priceCurrency: "RON", availability: "inStock", url: `${RO_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-icyblue-128gb-sm-a576blbbeue/` });
  assert.deepEqual([a57icy.live?.price?.value, a57icy.live?.stock?.stockLevelStatus], [3049.01, "inStock"]);
  const fe = await svc.getSkuPage("SM-S741BZVGEUE");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual(fe.offers, { price: "4748.63", priceCurrency: "RON", availability: "inStock", url: `${RO_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/` });
  assert.deepEqual([fe.live?.price?.value, fe.live?.stock?.stockLevelStatus], [4748.63, "inStock"]);
});

test("ro extension: four replay-safe tools and no trade-in tool; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createRoSamsungExtension({ fetch: routedFetch(roRoutes()).fetch });
  assert.equal(ext.name, "samsung_ro");
  assert.match(SAMSUNG_RO_NAMESPACE.instructions, /21 % VAT/);
  assert.match(SAMSUNG_RO_NAMESPACE.instructions, /2\.043 lei/);
  assert.equal(RO_CAPABILITIES.tradeIn, false, "RO has no trade-in tool: RO_CAPABILITIES.tradeIn is false");
  const { svc } = service();
  const tools = createRoSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_ro_search", "samsung_ro_get_product", "samsung_ro_search_sku_pages", "samsung_ro_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ro/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BZKGEUE",
    "https://shop.samsung.com/ro/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ro/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ro/checkout",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/de/products?productCodes=SM-F776BZKGEUE&fields=SIMPLE_INFO",
    "https://p1.ecom.samsung.com/v1/exchange/api/rou/ro/sku-devices",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/ro/products",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});

test("ro AemTokoService: the RO site serves through the shared service too", async () => {
  const { svc } = service();
  const flip8 = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(flip8.products.length, 8);
  const mint = flip8.products.find((p) => p.modelCode === "SM-F776BLGGEUE")!;
  assert.equal(mint.live, undefined);
});
