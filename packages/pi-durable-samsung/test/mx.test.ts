import { test } from "node:test";
import assert from "node:assert/strict";
import { createMxSamsungExtension, createMxSamsungTools, MxSamsungService, SAMSUNG_MX_NAMESPACE } from "../src/markets/mx/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { MX_ROOT, mxRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = mxRoutes()) {
  const f = routedFetch(routes);
  return { svc: new MxSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("mx family index: no A57 family (its buy page is a 404); per-SKU /buy/ pages are not families or SKU pages", () => {
  const idx = familyIndex(AEM_TOKO_SITES.mx, [
    `${MX_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzajltm/buy/`,
    `${MX_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzajltm/`,
    `${MX_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkrltm/`,
    `${MX_ROOT}smartphones/galaxy-a/`,
    `${MX_ROOT}smartphones/galaxy-s24/reviews/`,
    `${MX_ROOT}smartphones/rewarded-reviews/`,
    `${MX_ROOT}smartphones/galaxy-z-flip8/buy/`,
    `${MX_ROOT}smartphones/galaxy-s26/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s26", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZAJLTM", "SM-A176BZKRLTM"]);
});

test("mx search: A57 and A17 have no family page, only per-SKU pages; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const a57 = await svc.search("Galaxy A57");
  assert.deepEqual(a57.hits, []);
  assert.match(a57.note ?? "", /1 per-SKU pages match it \(search_sku_pages lists them\)/);
  assert.equal((await svc.search("SM-A576B")).hits.length, 0, "A57 has SKU pages but no owning family");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no owning family");
  const a17 = await svc.search("galaxy a17");
  assert.deepEqual(a17.hits, []);
  assert.match(a17.note ?? "", /3 per-SKU pages match it/);
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /3 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/);
  assert.deepEqual(asked.slice(0, 5), [`${MX_ROOT}sitemap.xml`, `${MX_ROOT}b2c-sitemap.xml`, `${MX_ROOT}top_sitemap.xml`, `${MX_ROOT}im-sitemap.xml`, MX_ROOT], "business and support maps are not read");
});

test("mx search: Spanish words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("tableta galaxy")).hits.length, 0, "no tablet family in the fixture index");
  assert.equal((await svc.search("galaxy z flip8")).hits[0]?.family, "galaxy-z-flip8");
});

test("mx getProduct: Flip8 Rosa 512 GB is in stock at $32,999 MXN; Grafito 512 GB is the same price on pre-order; Menta and Crema have no page price", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${MX_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "16930");
  assert.match(p.tradeInText ?? "", /Recibe una bonificación desde \$200 hasta \$16,930/);
  assert.equal(p.products.length, 5);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGKLTM")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "512 GB｜12 GB", "Menta"]);
  assert.equal(mint.price, undefined, "Menta 512 GB has no page price");
  assert.equal(mint.live, undefined);
  const rosa = p.products.find((s) => s.modelCode === "SM-F776BLIKLTM")!;
  assert.deepEqual([rosa.live?.price?.value, rosa.live?.promotionPrice, rosa.live?.price?.currencyIso], [32999, undefined, "MXN"]);
  assert.deepEqual(rosa.live?.taxInfos, [{ code: "mx-vat-tax", value: 16, absolute: false }]);
  assert.equal(rosa.live?.stock?.stockLevelStatus, "inStock");
  const graphite = p.products.find((s) => s.modelCode === "SM-F776BZKKLTM")!;
  assert.equal(graphite.live?.stock?.stockLevelStatus, "preOrder");
  assert.equal(graphite.live?.price?.value, 32999);
  const rosaOnly = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "rosa" } });
  assert.deepEqual(rosaOnly.products.map((s) => [s.modelCode, s.live?.stock?.stockLevelStatus]), [["SM-F776BLIKLTM", "inStock"]]);
  assert.equal(rosaOnly.skuCount, 5);
  const storage512 = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(storage512.products.length, 4);
  assert.ok(asked.includes(`${MX_ROOT}smartphones/galaxy-z-flip8/buy/`));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Menta (mint)", "Rosa (pink)", "Grafito (graphite)", "Crema (cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
  await assert.rejects(svc.getProduct({ family: "galaxy-a57-5g" }), (e: { code?: string }) => e.code === "unknown_family");
});

test("mx getProduct: S26 and S26+ have no online price; only the S26 FE 256 GB SKUs are priced, at $19,299", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "Galaxy S26");
  assert.equal(s26.products.length, 23);
  const base = s26.products.find((s) => s.modelCode === "SM-S942BZDVLTM")!;
  assert.deepEqual(base.optionMappings.map((m) => m.displayName), ["Galaxy S26", "512 GB｜12 GB", "Oro Rosado"]);
  assert.equal(base.price, undefined, "Galaxy S26 has no page price in Mexico");
  assert.equal(base.live, undefined);
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGMLTM", "19299", "inStock"],
    ["SM-S741BZKMLTM", "19299", "inStock"],
    ["SM-S741BZVMLTM", "19299", "inStock"],
  ]);
  assert.equal(s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE")).length, 3, "no 128 GB S26 FE in Mexico");
});

test("mx per-SKU pages: the A17 5G and A57 5G pages carry no offer; Toko lists them but out of stock", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A176BZBRLTM", "SM-A176BZKRLTM"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 256GB"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BZAJLTM"]);
  const a17 = await svc.getSkuPage("SM-A176BZKRLTM");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.equal(a17.offers, undefined, "the MX SKU page embeds a schema.org Product with a sku but no offer");
  assert.equal(a17.live?.price?.value, 4599.01);
  assert.equal(a17.live?.price?.currencyIso, "MXN");
  assert.equal(a17.live?.stock?.stockLevelStatus, "outOfStock");
  assert.equal(a17.live?.salesStatus, "PDP_NOT_AVAILABLE");
  assert.ok(a17.liveFetchedAt);
  const a57 = await svc.getSkuPage("SM-A576BZAJLTM");
  assert.equal(a57.name, "Galaxy A57 5G");
  assert.equal(a57.offers, undefined);
  assert.equal(a57.live?.price?.value, 10999);
  assert.equal(a57.live?.stock?.stockLevelStatus, "outOfStock");
  assert.equal(a57.live?.salesStatus, "ARCHIVED");
});

test("mx extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createMxSamsungExtension({ fetch: routedFetch(mxRoutes()).fetch });
  assert.equal(ext.name, "samsung_mx");
  assert.match(SAMSUNG_MX_NAMESPACE.instructions, /16 % IVA/);
  assert.match(SAMSUNG_MX_NAMESPACE.instructions, /no family buy page in Mexico/);
  const { svc } = service();
  const tools = createMxSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_mx_search", "samsung_mx_get_product", "samsung_mx_search_sku_pages", "samsung_mx_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/mx/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLIKLTM",
    "https://shop.samsung.com/mx/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/mx/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/mx/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/mex/trade-in/sku-devices/mx/SM-F776BLIKLTM",
    "https://p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/sku-devices/mx/SM-F776BLIKLTM",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
