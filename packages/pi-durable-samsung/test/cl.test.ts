import { test } from "node:test";
import assert from "node:assert/strict";
import { createClSamsungExtension, createClSamsungTools, ClSamsungService, SAMSUNG_CL_NAMESPACE } from "../src/markets/cl/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { CL_ROOT, clRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = clRoutes()) {
  const f = routedFetch(routes);
  return { svc: new ClSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("cl family index: A57/A17 per-SKU plain pages are SKU pages; their /buy/ pages are skipped; S26 FE per-SKU pages belong to galaxy-s26", () => {
  const idx = familyIndex(AEM_TOKO_SITES.cl, [
    `${CL_ROOT}smartphones/galaxy-s26/buy/`,
    `${CL_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbfltl/`,
    `${CL_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbfltl/buy/`,
    `${CL_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkoltl/`,
    `${CL_ROOT}smartphones/galaxy-s/galaxy-s26-fe-pistachio-512gb-sm-s741blgpltl/`,
    `${CL_ROOT}smartphones/galaxy-a/`,
    `${CL_ROOT}smartphones/galaxy-s24/reviews/`,
    `${CL_ROOT}smartphones/rewarded-reviews/`,
    `${CL_ROOT}smartphones/galaxy-z-flip7/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-s26", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip7", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BDBFLTL", "SM-A176BZKOLTL", "SM-S741BLGPLTL"]);
});

test("cl search: S26 is found; Flip8 and Flip9 are not sold; A57/A17 have no family page; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const s26 = await svc.search("Galaxy S26");
  assert.equal(s26.hits[0]?.buyUrl, `${CL_ROOT}smartphones/galaxy-s26/buy/`);
  assert.equal(s26.hits[0]?.family, "galaxy-s26");
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.deepEqual(flip8.hits, []);
  assert.equal(flip8.didYouMean?.[0], "galaxy-z-flip7");
  const a57 = await svc.search("Galaxy A57");
  assert.deepEqual(a57.hits, []);
  assert.match(a57.note ?? "", /9 per-SKU pages match it/, "8 sitemap pages + the home page's duplicate link");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip7");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /10 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "9 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${CL_ROOT}sitemap.xml`, `${CL_ROOT}b2c-sitemap.xml`, `${CL_ROOT}top_sitemap.xml`, `${CL_ROOT}im-sitemap.xml`, CL_ROOT], "business and support maps are not read");
});

test("cl search: Spanish words map to slug words", async () => {
  const { svc } = service();
  const tab = await svc.search("tableta");
  assert.equal(tab.hits[0]?.family, "galaxy-tab-s9");
  const watch = await svc.search("reloj");
  assert.equal(watch.hits[0]?.family, "galaxy-watch6");
  const buds = await svc.search("audífonos");
  assert.equal(buds.hits[0]?.family, "galaxy-buds");
});

test("cl getProduct: S26 256 GB is $1.209.990 inStock in four colours; Pink Gold and Silver Shadow have no page price; S26+ 256 GB only Black is priced; 19 % IVA; trade-in headline $523.000", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(p.url, `${CL_ROOT}smartphones/galaxy-s26/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "523000");
  assert.match(p.tradeInText ?? "", /Obtén un crédito/);
  assert.equal(p.eipUse, "Y");
  assert.equal(p.eipMonth, "12");
  assert.equal(p.outOfStockMsg, "Sin stock");
  assert.equal(p.products.length, 31);
  const violet = p.products.find((s) => s.modelCode === "SM-S942BZVKLTL")!;
  assert.deepEqual(violet.optionMappings.map((m) => m.displayName), ["Galaxy S26", "256 GB｜12 GB", "Cobalt Violet"]);
  assert.deepEqual([violet.price, violet.live?.price?.value, violet.live?.stock?.stockLevelStatus], ["1209990", 1209990, "inStock"]);
  assert.deepEqual(violet.live?.taxInfos, [{ code: "cl-vat-tax", value: 19, appliedValue: null, isocode: null, absolute: false, hasInsurance: false, hasSim: false, replacement: false, additionalFee: false }]);
  assert.equal(violet.live?.promotionPrice, undefined, "no promotion is running in Chile");
  assert.equal(violet.live?.shippingETA, "Entregas: en 1-3 días laborables");
  assert.equal(violet.live?.lowestInstallmentAmount, "100833");
  const pink = p.products.find((s) => s.modelCode === "SM-S942BZDKLTL")!;
  assert.equal(pink.price, undefined, "S26 256 GB Pink Gold has no page price");
  assert.equal(pink.live, undefined, "live is not attached to a SKU without a page price");
  const plusBlack = p.products.find((s) => s.modelCode === "SM-S947BZKJLTL")!;
  assert.deepEqual([plusBlack.price, plusBlack.live?.price?.value, plusBlack.live?.stock?.stockLevelStatus], ["1439990", 1439990, "inStock"]);
  const plusSilver = p.products.find((s) => s.modelCode === "SM-S947BZSJLTL")!;
  assert.equal(plusSilver.price, undefined, "S26+ 256 GB Silver Shadow has no page price");
  assert.equal(plusSilver.live, undefined);
  const s26_512_white = p.products.find((s) => s.modelCode === "SM-S942BZWULTL")!;
  assert.equal(s26_512_white.price, undefined, "S26 512 GB White has no page price");
  assert.equal(s26_512_white.live, undefined);
  const s26_512_violet = p.products.find((s) => s.modelCode === "SM-S942BZVULTL")!;
  assert.deepEqual([s26_512_violet.price, s26_512_violet.live?.price?.value], ["1429990", 1429990]);
  const fe256 = p.products.find((s) => s.modelCode === "SM-S741BLGKLTL")!;
  assert.deepEqual([fe256.price, fe256.live?.price?.value, fe256.live?.stock?.stockLevelStatus], ["959990", 959990, "inStock"]);
  const fe512 = p.products.find((s) => s.modelCode === "SM-S741BLGPLTL")!;
  assert.deepEqual([fe512.price, fe512.live?.price?.value, fe512.live?.stock?.stockLevelStatus], ["1189990", 1189990, "inStock"]);
  const fe128 = p.products.find((s) => s.modelCode === "SM-S741BLGJLTL")!;
  assert.deepEqual([fe128.price, fe128.live?.price?.value], ["839990", 839990]);
  const byColor = await svc.getProduct({ family: "galaxy-s26" }, { filter: { color: "cobalt violet" } });
  assert.deepEqual(byColor.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-S947BZVJLTL", undefined, undefined], ["SM-S947BZVKLTL", undefined, undefined], ["SM-S942BZVKLTL", 1209990, "inStock"], ["SM-S942BZVULTL", 1429990, "inStock"]]);
  assert.equal(byColor.skuCount, 31);
  const byStorage = await svc.getProduct({ family: "galaxy-s26" }, { filter: { storage: "256" } });
  assert.equal(byStorage.products.length, 15, "S26, S26+ and S26 FE 256 GB SKUs");
  await assert.rejects(svc.getProduct({ family: "galaxy-s26" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && (e.didYouMean?.length ?? 0) === 9 && (e.didYouMean ?? []).includes("Black (black)"));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && (e.didYouMean ?? []).includes("galaxy-z-flip7"));
});

test("cl getProduct: S26 Ultra 256 GB is $1.619.990; 512 GB White and 256 GB Pink Gold have no page price; 1 TB Black is $2.309.990", async () => {
  const { svc } = service();
  const u = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(u.groupName, "Galaxy S26 Ultra");
  assert.equal(u.tradeInDiscountPrice, "0");
  assert.equal(u.eipUse, "Y");
  assert.equal(u.eipMonth, "12");
  assert.equal(u.products.length, 16);
  const ultra256 = u.products.find((s) => s.modelCode === "SM-S948BZSJLTL")!;
  assert.deepEqual([ultra256.price, ultra256.live?.price?.value, ultra256.live?.stock?.stockLevelStatus], ["1619990", 1619990, "inStock"]);
  assert.deepEqual(ultra256.live?.taxInfos, [{ code: "cl-vat-tax", value: 19, appliedValue: null, isocode: null, absolute: false, hasInsurance: false, hasSim: false, replacement: false, additionalFee: false }]);
  const ultra512pink = u.products.find((s) => s.modelCode === "SM-S948BZDKLTL")!;
  assert.deepEqual([ultra512pink.price, ultra512pink.live?.price?.value], ["1849989", 1849989]);
  const ultra512white = u.products.find((s) => s.modelCode === "SM-S948BZWKLTL")!;
  assert.equal(ultra512white.price, undefined, "S26 Ultra 512 GB White has no page price");
  assert.equal(ultra512white.live, undefined);
  const tb = u.products.find((s) => s.modelCode === "SM-S948BZKULTL")!;
  assert.deepEqual([tb.price, tb.live?.price?.value], ["2309990", 2309990]);
  const pink256 = u.products.find((s) => s.modelCode === "SM-S948BZDJLTL")!;
  assert.equal(pink256.price, undefined, "S26 Ultra 256 GB Pink Gold has no page price");
  assert.equal(pink256.live, undefined);
});

test("cl getProduct: Flip7 is the current Flip model but its buy page carries no prices at all", async () => {
  const { svc } = service();
  const f7 = await svc.getProduct({ family: "galaxy-z-flip7" });
  assert.equal(f7.groupName, "Galaxy Z Flip7");
  assert.equal(f7.eipUse, "Y");
  assert.equal(f7.eipMonth, "24");
  assert.equal(f7.products.length, 6);
  assert.equal(f7.liveFetchedAt, undefined, "no SKU has a page price, so no live refresh runs");
  for (const p of f7.products) {
    assert.equal(p.price, undefined, `${p.modelCode} has no page price`);
    assert.equal(p.live, undefined, `${p.modelCode} has no live fields`);
  }
  assert.deepEqual(f7.products.map((s) => s.modelCode), ["SM-F766BDBJCHO", "SM-F766BDBKCHO", "SM-F766BLGJCHO", "SM-F766BLGKCHO", "SM-F766BZKJCHO", "SM-F766BZKKCHO"]);
});

test("cl per-SKU pages: A17 Black 128/256 GB have page offers and live prices; A57 pages carry no schema.org Product; S26 FE Pistachio 512 GB is $1.189.990", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZAFLTL", "SM-A175FZKFLTL", "SM-A175FLBFLTL", "SM-A176BZAOLTL", "SM-A176BZBOLTL", "SM-A176BZBQLTL", "SM-A176BZKOLTL", "SM-A176BZKQLTL"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBELTL", "SM-A576BDBFLTL", "SM-A576BLBELTL", "SM-A576BLBFLTL", "SM-A576BZAELTL", "SM-A576BZAFLTL", "SM-A576BZVELTL", "SM-A576BZVFLTL"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKOLTL");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual([a17.offers?.price, a17.offers?.availability], ["299989", "inStock"]);
  assert.deepEqual([a17.live?.price?.value, a17.live?.stock?.stockLevelStatus], [299989, "inStock"]);
  assert.deepEqual(a17.live?.taxInfos, [{ code: "cl-vat-tax", value: 19, appliedValue: null, isocode: null, absolute: false, hasInsurance: false, hasSim: false, replacement: false, additionalFee: false }]);
  const a17_256 = await svc.getSkuPage("SM-A176BZKQLTL");
  assert.deepEqual([a17_256.offers?.price, a17_256.offers?.availability], ["479990", "inStock"]);
  assert.deepEqual([a17_256.live?.price?.value, a17_256.live?.stock?.stockLevelStatus], [479990, "inStock"]);
  await assert.rejects(svc.getSkuPage("SM-A576BDBFLTL"), (e: { code?: string }) => e.code === "no_data", "the A57 per-SKU page has no schema.org Product with a sku");
  const fe = await svc.getSkuPage("SM-S741BLGPLTL");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["1189990", "inStock"]);
  assert.deepEqual([fe.live?.price?.value, fe.live?.stock?.stockLevelStatus], [1189990, "inStock"]);
});

test("cl extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createClSamsungExtension({ fetch: routedFetch(clRoutes()).fetch });
  assert.equal(ext.name, "samsung_cl");
  assert.match(SAMSUNG_CL_NAMESPACE.instructions, /19 % IVA/);
  assert.match(SAMSUNG_CL_NAMESPACE.instructions, /523\.000/);
  const { svc } = service();
  const tools = createClSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_cl_search", "samsung_cl_get_product", "samsung_cl_search_sku_pages", "samsung_cl_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-s26" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 31);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/cl/servicesv2/getTradeInSimpleInfo?productCode=SM-S942BZVKLTL",
    "https://shop.samsung.com/cl/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/cl/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/cl/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/chl/trade-in/sku-devices/cl/SM-S942BZVKLTL",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/cl/products?productCodes=SM-S942BZVKLTL&fields=SIMPLE_INFO",
    "https://www.samsung.com/co/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
