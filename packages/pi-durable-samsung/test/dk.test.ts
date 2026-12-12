import { test } from "node:test";
import assert from "node:assert/strict";
import { createDkSamsungExtension, createDkSamsungTools, DkSamsungService, SAMSUNG_DK_NAMESPACE } from "../src/markets/dk/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { DK_ROOT, dkRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = dkRoutes()) {
  const f = routedFetch(routes);
  return { svc: new DkSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("dk family index: the A57 family buy page is listed in the im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.dk, [
    `${DK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${DK_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzabeub/buy/`,
    `${DK_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzabeub/`,
    `${DK_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaaeub/`,
    `${DK_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeub/`,
    `${DK_ROOT}smartphones/galaxy-a/`,
    `${DK_ROOT}smartphones/galaxy-s24/reviews/`,
    `${DK_ROOT}smartphones/rewarded-reviews/`,
    `${DK_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZABEUB", "SM-A176BZAAEUB", "SM-S741BZVGEUB"]);
});

test("dk search: the A57 family buy page is listed in the im-sitemap, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${DK_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${DK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /7 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "6 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${DK_ROOT}sitemap.xml`, `${DK_ROOT}b2c-sitemap.xml`, `${DK_ROOT}top_sitemap.xml`, `${DK_ROOT}im-sitemap.xml`, DK_ROOT], "business and support maps are not read");
});

test("dk search: Danish words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("tablet galaxy")).hits.length, 0, "no tablet family in the fixture index");
  const watch = await svc.search("smartur");
  assert.equal(watch.hits[0]?.family, "galaxy-watch9");
  const buds = await svc.search("høretelefoner");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("dk getProduct: Flip8 256 GB Mint is 10.499 kr in stock; Cream 256 GB is out of stock; Mint 512 GB has no price; 25 % moms; no tradeInText", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${DK_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "1145");
  assert.equal(p.tradeInText, undefined);
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGGEUB")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256GB | 12GB", "Mint"]);
  assert.equal(mint.price, "10499");
  assert.deepEqual([mint.live?.price?.value, mint.live?.promotionPrice, mint.live?.price?.currencyIso], [10499, undefined, "DKK"]);
  assert.deepEqual(mint.live?.taxInfos, [{ code: "dk-vat-tax", value: 25, appliedValue: null, isocode: null, absolute: false, hasInsurance: false, hasSim: false, replacement: false, additionalFee: false }], "DK Toko taxInfos carry the full tax row, unlike NO's trimmed three-field row");
  assert.equal(mint.live?.stock?.stockLevelStatus, "inStock");
  const cream = p.products.find((s) => s.modelCode === "SM-F776BZWGEUB")!;
  assert.equal(cream.price, "10499");
  assert.equal(cream.live?.stock?.stockLevelStatus, "outOfStock", "Cream 256 GB is listed with a price but Toko reports 0 in stock");
  const mint512 = p.products.find((s) => s.modelCode === "SM-F776BLGHEUB")!;
  assert.equal(mint512.price, undefined, "Mint 512 GB has no page price and Toko does not list it");
  assert.equal(mint512.live, undefined);
  const graphite = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "graphite" } });
  assert.deepEqual(graphite.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BZKHEUB", 11999, "inStock"], ["SM-F776BZKGEUB", 10499, "inStock"]], "DK page order lists 512 GB before 256 GB");
  assert.equal(graphite.skuCount, 8);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 4, "Cream, Graphite, Mint and Pink 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Mint", "Pink", "Graphite", "Cream"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("dk getProduct: S26 FE is a model option of the galaxy-s26 buy page; S26 has a running promotion; Pink Gold has no online price", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "DK_M1/M2");
  assert.equal(s26.tradeInDiscountPrice, "5340");
  assert.equal(s26.tradeInText, undefined);
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus, s.live?.shippingETA]), [
    ["SM-S741BLGGEUB", "6999", "inStock", ""],
    ["SM-S741BZKGEUB", "6999", "inStock", ""],
    ["SM-S741BZVGEUB", "6999", "inStock", ""],
  ]);
  const s26plus512 = s26.products.find((s) => s.modelCode === "SM-S947BZKGEUB")!;
  assert.deepEqual([s26plus512.price, s26plus512.live?.price?.value, s26plus512.live?.stock?.stockLevelStatus], ["12299", 12299, "lowStock"]);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZKGEUB")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value, s26base.live?.promotionPrice?.value], ["8799", 8799, 4999]);
  const s26pink256 = s26.products.find((s) => s.modelCode === "SM-S942BZDGEUB")!;
  assert.equal(s26pink256.price, undefined, "S26 Pink Gold 256 GB has no page price and Toko does not list it");
  assert.equal(s26pink256.live, undefined);
  const s26white512 = s26.products.find((s) => s.modelCode === "SM-S942BZWHEUB")!;
  assert.equal(s26white512.price, undefined, "S26 White 512 GB has no page price and Toko does not list it");
  assert.equal(s26white512.live, undefined);
});

test("dk getProduct: A57 Gray 256 GB is 5.099 kr in stock; Icyblue 128 GB has no online price", async () => {
  const { svc } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.url, `${DK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.groupName, "DK_A57");
  assert.equal(a57.products.length, 8);
  const gray256 = a57.products.find((s) => s.modelCode === "SM-A576BZADEUB")!;
  assert.deepEqual([gray256.price, gray256.live?.price?.value, gray256.live?.stock?.stockLevelStatus], ["5099", 5099, "inStock"]);
  const gray128 = a57.products.find((s) => s.modelCode === "SM-A576BZABEUB")!;
  assert.deepEqual([gray128.price, gray128.live?.price?.value], ["4499", 4499]);
  const icy128 = a57.products.find((s) => s.modelCode === "SM-A576BLBBEUB")!;
  assert.equal(icy128.price, undefined, "Icyblue 128 GB has no page price and Toko does not list it");
  assert.equal(icy128.live, undefined);
});

test("dk per-SKU pages: A57 Icyblue 128 GB has no online price; A17 Black 128 GB has a page offer and a Toko entry (low stock)", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZABEUB", "SM-A175FZAEEUB", "SM-A175FZKBEUB", "SM-A175FZKEEUB", "SM-A175FLBBEUB", "SM-A175FLBEEUB", "SM-A176BZAAEUB", "SM-A176BZADEUB", "SM-A176BZBAEUB", "SM-A176BZBDEUB", "SM-A176BZKAEUB", "SM-A176BZKDEUB"], "the six A17 (4G) pages come first");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBEUB", "SM-A576BDBDEUB", "SM-A576BLBBEUB", "SM-A576BLBDEUB", "SM-A576BZABEUB", "SM-A576BZADEUB", "SM-A576BZVBEUB", "SM-A576BZVDEUB"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB"]);
  const a57icy = await svc.getSkuPage("SM-A576BLBBEUB");
  assert.equal(a57icy.name, "Galaxy A57 5G");
  assert.equal(a57icy.offers, undefined, "the DK SKU page embeds a schema.org Product with a sku but no offer");
  assert.equal(a57icy.live, undefined, "Toko does not list the code");
  assert.ok(a57icy.liveFetchedAt);
  const a17black = await svc.getSkuPage("SM-A176BZKAEUB");
  assert.equal(a17black.name, "Galaxy A17 5G");
  assert.deepEqual(a17black.offers, { price: "2399", priceCurrency: "DKK", availability: "inStock", url: `${DK_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/` });
  assert.deepEqual([a17black.live?.price?.value, a17black.live?.stock?.stockLevelStatus], [2399, "lowStock"], "the page says inStock, but live Toko says 1 left");
  assert.ok(a17black.liveFetchedAt);
  const fe = await svc.getSkuPage("SM-S741BZVGEUB");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["6999", "inStock"]);
  assert.deepEqual([fe.live?.price?.value, fe.live?.stock?.stockLevelStatus, fe.live?.shippingETA], [6999, "inStock", ""]);
});

test("dk extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createDkSamsungExtension({ fetch: routedFetch(dkRoutes()).fetch });
  assert.equal(ext.name, "samsung_dk");
  assert.match(SAMSUNG_DK_NAMESPACE.instructions, /25 % moms/);
  assert.match(SAMSUNG_DK_NAMESPACE.instructions, /1\.145 kr/);
  const { svc } = service();
  const tools = createDkSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_dk_search", "samsung_dk_get_product", "samsung_dk_search_sku_pages", "samsung_dk_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/dk/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BZKGEUB",
    "https://shop.samsung.com/dk/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/dk/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/dk/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/dnk/trade-in/sku-devices/dk/SM-F776BZKGEUB",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/dk/products?productCodes=SM-F776BZKGEUB&fields=SIMPLE_INFO",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
