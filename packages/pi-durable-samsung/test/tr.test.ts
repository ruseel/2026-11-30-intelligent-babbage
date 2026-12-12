import { test } from "node:test";
import assert from "node:assert/strict";
import { createTrSamsungExtension, createTrSamsungTools, TrSamsungService, SAMSUNG_TR_NAMESPACE } from "../src/markets/tr/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { TR_ROOT, trRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = trRoutes()) {
  const f = routedFetch(routes);
  return { svc: new TrSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("tr family index: the A57 family buy page is listed in the im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.tr, [
    `${TR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${TR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzabtur/buy/`,
    `${TR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzabtur/`,
    `${TR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzabtur/`,
    `${TR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgtur/`,
    `${TR_ROOT}smartphones/galaxy-a/`,
    `${TR_ROOT}smartphones/galaxy-s24/reviews/`,
    `${TR_ROOT}smartphones/rewarded-reviews/`,
    `${TR_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZABTUR", "SM-A176BZABTUR", "SM-S741BZVGTUR"]);
});

test("tr search: the A57 family buy page is listed in the im-sitemap, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${TR_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${TR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /7 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "6 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${TR_ROOT}sitemap.xml`, `${TR_ROOT}b2c-sitemap.xml`, `${TR_ROOT}top_sitemap.xml`, `${TR_ROOT}im-sitemap.xml`, TR_ROOT], "business and support maps are not read");
});

test("tr search: Turkish words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("tablet galaxy")).hits.length, 0, "no tablet family in the fixture index");
  const watch = await svc.search("saat");
  assert.equal(watch.hits[0]?.family, "galaxy-watch9");
  const buds = await svc.search("kulaklık");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("tr getProduct: Flip8 256 GB Mint is 115.999 TL in stock; Pink and Cream 512 GB have no price; 20 % KDV; Takas+ notice", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${TR_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "0");
  assert.equal(p.tradeInText, "7.000 TL Takas+ desteği fırsatı ile yepyeni bir Galaxy'ye geçiş yapın");
  assert.equal(p.products.length, 7);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGGTUR")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Mint"]);
  assert.equal(mint.price, "115999");
  assert.deepEqual([mint.live?.price?.value, mint.live?.promotionPrice, mint.live?.price?.currencyIso], [115999, undefined, "TRY"]);
  assert.deepEqual(mint.live?.taxInfos, [{ code: "tr-vat-tax", value: 20, absolute: false }]);
  assert.equal(mint.live?.stock?.stockLevelStatus, "inStock");
  const pink = p.products.find((s) => s.modelCode === "SM-F776BLIGTUR")!;
  assert.equal(pink.price, undefined, "Pink 256 GB has no page price and Toko does not list it");
  assert.equal(pink.live, undefined);
  const cream512 = p.products.find((s) => s.modelCode === "SM-F776BZWHTUR")!;
  assert.equal(cream512.price, undefined, "Cream 512 GB has no page price and Toko does not list it");
  assert.equal(cream512.live, undefined);
  const graphite = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "graphite" } });
  assert.deepEqual(graphite.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BZKGTUR", 115999, "inStock"], ["SM-F776BZKHTUR", 132999, "inStock"]]);
  assert.equal(graphite.skuCount, 7);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 3, "Pink, Graphite and Cream 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Mint (mint)", "Pembe (pink)", "Grafit Gri (graphite)", "Krem (cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("tr getProduct: S26 FE is a model option of the galaxy-s26 buy page; S26/S26+ 512 GB have no online price", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "Galaxy S26");
  assert.equal(s26.tradeInText, "Galaxy S26 FE'de geçerli 4.000 TL Takas+ desteği fırsatı ile yeni bir Galaxy'ye geçiş yapın");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus, s.live?.shippingETA]), [
    ["SM-S741BZVGTUR", "54999", "inStock", "Gönderim tarihi: Aynı gün"],
    ["SM-S741BZKGTUR", "54999", "inStock", "Gönderim tarihi: Aynı gün"],
    ["SM-S741BLGGTUR", "54999", "inStock", "Gönderim tarihi: Aynı gün"],
  ]);
  const fe512graphite = s26.products.find((s) => s.modelCode === "SM-S741BZKITUR")!;
  assert.equal(fe512graphite.price, undefined, "S26 FE Graphite 512 GB has no page price and Toko does not list it");
  assert.equal(fe512graphite.live, undefined);
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZKDTUR")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value], ["103999", 103999]);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZKGTUR")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value], ["86999", 86999]);
  const s26_512 = s26.products.find((s) => s.modelCode === "SM-S942BZKHTUR")!;
  assert.equal(s26_512.price, undefined, "S26 512 GB has no page price and Toko does not list it");
  assert.equal(s26_512.live, undefined);
});

test("tr per-SKU pages: A57 Navy 128 GB has no online price; A17 Gray 128 GB has a page offer but no Toko entry", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZABTUR", "SM-A175FZKBTUR", "SM-A175FLBBTUR", "SM-A176BZABTUR", "SM-A176BZADTUR", "SM-A176BZBBTUR", "SM-A176BZBDTUR", "SM-A176BZKBTUR", "SM-A176BZKDTUR"], "in sitemap order: the three A17 (4G) pages come first");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBTUR", "SM-A576BDBDTUR", "SM-A576BLBBTUR", "SM-A576BLBDTUR", "SM-A576BZABTUR", "SM-A576BZADTUR", "SM-A576BZVBTUR", "SM-A576BZVDTUR"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a57navy = await svc.getSkuPage("SM-A576BDBBTUR");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.equal(a57navy.offers, undefined, "the TR SKU page embeds a schema.org Product with a sku but no offer");
  assert.equal(a57navy.live, undefined, "Toko does not list the code");
  assert.ok(a57navy.liveFetchedAt);
  const a17gray = await svc.getSkuPage("SM-A176BZABTUR");
  assert.equal(a17gray.name, "Galaxy A17 5G");
  assert.deepEqual(a17gray.offers, { price: "19999", priceCurrency: "TRY", availability: "outOfStock", url: `${TR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzabtur/` });
  assert.equal(a17gray.live, undefined, "Toko does not list the Gray 128 GB code even though the page embeds an offer");
  assert.ok(a17gray.liveFetchedAt);
  const fe = await svc.getSkuPage("SM-S741BZVGTUR");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["54999", "inStock"]);
  assert.deepEqual([fe.live?.price?.value, fe.live?.stock?.stockLevelStatus, fe.live?.shippingETA], [54999, "inStock", "Gönderim tarihi: Aynı gün"]);
});

test("tr extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createTrSamsungExtension({ fetch: routedFetch(trRoutes()).fetch });
  assert.equal(ext.name, "samsung_tr");
  assert.match(SAMSUNG_TR_NAMESPACE.instructions, /20 % KDV/);
  assert.match(SAMSUNG_TR_NAMESPACE.instructions, /Takas\+/);
  const { svc } = service();
  const tools = createTrSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_tr_search", "samsung_tr_get_product", "samsung_tr_search_sku_pages", "samsung_tr_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 3);
  for (const url of [
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/tr/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BZKGTUR",
    "https://shop.samsung.com/tr/servicesv2/addToCart",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/tr/carts",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/tr/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/tur/trade-in/sku-devices/tr/SM-F776BZKGTUR",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/tr/products?productCodes=SM-F776BZKGTUR&fields=SIMPLE_INFO",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
