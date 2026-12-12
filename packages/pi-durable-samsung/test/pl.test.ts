import { test } from "node:test";
import assert from "node:assert/strict";
import { createPlSamsungExtension, createPlSamsungTools, PlSamsungService, SAMSUNG_PL_NAMESPACE } from "../src/markets/pl/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { PL_ROOT, plRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = plRoutes()) {
  const f = routedFetch(routes);
  return { svc: new PlSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("pl family index: the A57 family buy page is listed in the im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.pl, [
    `${PL_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${PL_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzabeue/buy/`,
    `${PL_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzabeue/`,
    `${PL_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaaeue/`,
    `${PL_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/`,
    `${PL_ROOT}smartphones/galaxy-a/`,
    `${PL_ROOT}smartphones/galaxy-s24/reviews/`,
    `${PL_ROOT}smartphones/rewarded-reviews/`,
    `${PL_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZABEUE", "SM-A176BZAAEUE", "SM-S741BZVGEUE"]);
});

test("pl search: the A57 family buy page is listed in the im-sitemap, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${PL_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${PL_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /8 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "7 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${PL_ROOT}sitemap.xml`, `${PL_ROOT}b2c-sitemap.xml`, `${PL_ROOT}top_sitemap.xml`, `${PL_ROOT}im-sitemap.xml`, PL_ROOT], "business and support maps are not read");
});

test("pl search: Polish words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("tablet galaxy")).hits.length, 0, "no tablet family in the fixture index");
  const watch = await svc.search("zegarek");
  assert.equal(watch.hits[0]?.family, "galaxy-watch9");
  const buds = await svc.search("słuchawki");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("pl getProduct: Flip8 256 GB Zielony is 5.699 zl (promo 5.419 zl) in stock; 23 % VAT; Odkup notice, no per-device quote", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${PL_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, undefined, "PL buy pages carry no tradeInDiscountPrice");
  assert.match(p.tradeInText ?? "", /^W wariancie "Program Odkup/);
  assert.match(p.tradeInText ?? "", /3000 zł/);
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGGEUE")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Zielony"]);
  assert.equal(mint.price, "5699");
  assert.deepEqual([mint.live?.price?.value, mint.live?.promotionPrice?.value, mint.live?.price?.currencyIso], [5699, 5419, "PLN"]);
  assert.deepEqual(mint.live?.taxInfos?.map((x) => [x.code, x.value]), [["pl-vat-tax", 23]], "PL Toko taxInfos carry extra fields; only code and value are graded");
  assert.equal(mint.live?.stock?.stockLevelStatus, "inStock");
  const graphite = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "graphite" } });
  assert.deepEqual(graphite.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BZKGEUE", 5699, "inStock"], ["SM-F776BZKHEUE", 6549, "inStock"]]);
  assert.equal(graphite.skuCount, 8);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 4, "Zielony, Rozowy, Grafitowy and Kremowy 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Zielony (Mint)", "Różowy (Pink)", "Grafitowy (Graphite)", "Kremowy (Cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("pl getProduct: S26 FE is a model option of the galaxy-s26 buy page; S26+ 256 GB Bialy promotes at 5.599 zl, the other colours at 5.409 zl", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "PL_M1/M2");
  assert.match(s26.tradeInText ?? "", /Program Odkup/);
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus, s.live?.shippingETA]), [
    ["SM-S741BLGGEUE", "3899", 3519, "inStock", undefined],
    ["SM-S741BZKGEUE", "3899", 3519, "inStock", undefined],
    ["SM-S741BZVGEUE", "3899", 3519, "inStock", undefined],
  ], "page order: Pistachio, Graphite, Blueberry");
  const fe512 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("512 GB")));
  assert.deepEqual(fe512.map((s) => s.modelCode), ["SM-S741BZKIEUE"], "only Czarny has a 512 GB FE");
  const white = s26.products.find((s) => s.modelCode === "SM-S947BZWDEUE")!;
  assert.deepEqual([white.price, white.live?.price?.value, white.live?.promotionPrice?.value], ["5999", 5999, 5599]);
  const gold = s26.products.find((s) => s.modelCode === "SM-S947BZDDEUE")!;
  assert.deepEqual([gold.price, gold.live?.promotionPrice?.value], ["5999", 5409]);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZDGEUE")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value, s26base.live?.promotionPrice?.value], ["4899", 4899, 4419]);
});

test("pl per-SKU pages: A57 Navy 128 GB has a page offer and a Toko entry; A17 Gray 128 GB has a stale page offer (1.199 zl) vs Toko live (1.299 zl, promo 1.069 zl)", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZABEUE", "SM-A175FZKBEUE", "SM-A175FLBBEUE", "SM-A176BZAAEUE", "SM-A176BZADEUE", "SM-A176BZBAEUE", "SM-A176BZBDEUE", "SM-A176BZKAEUE", "SM-A176BZKDEUE"], "sorted by model code: the three A17 (4G) pages come first, then the six A17 5G pages");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBEUE", "SM-A576BDBDEUE", "SM-A576BLBBEUE", "SM-A576BLBDEUE", "SM-A576BZABEUE", "SM-A576BZADEUE", "SM-A576BZVBEUE", "SM-A576BZVDEUE"], "sorted by model code: Navy, Icyblue, Gray, Lilac");
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB"], "sorted by model code");
  const a57navy = await svc.getSkuPage("SM-A576BDBBEUE");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.deepEqual(a57navy.offers, { price: "2159", priceCurrency: "PLN", availability: "inStock", url: `${PL_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbbeue/` });
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.promotionPrice?.value, a57navy.live?.stock?.stockLevelStatus], [2529, 2159, "inStock"]);
  assert.ok(a57navy.liveFetchedAt);
  const a17gray = await svc.getSkuPage("SM-A176BZAAEUE");
  assert.equal(a17gray.name, "Galaxy A17 5G");
  assert.deepEqual(a17gray.offers, { price: "1199", priceCurrency: "PLN", availability: "inStock", url: `${PL_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaaeue/` });
  assert.deepEqual([a17gray.live?.price?.value, a17gray.live?.promotionPrice?.value, a17gray.live?.stock?.stockLevelStatus], [1299, 1069, "inStock"], "Toko live is authoritative over the stale page offer");
  assert.ok(a17gray.liveFetchedAt);
  const a17black = await svc.getSkuPage("SM-A176BZKAEUE");
  assert.deepEqual(a17black.offers, { price: "919", priceCurrency: "PLN", availability: "outOfStock", url: `${PL_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/` });
  assert.deepEqual([a17black.live?.price?.value, a17black.live?.promotionPrice?.value, a17black.live?.stock?.stockLevelStatus], [1299, 919, "outOfStock"]);
  const fe = await svc.getSkuPage("SM-S741BZVGEUE");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual(fe.offers, { price: "3519", priceCurrency: "PLN", availability: "inStock", url: `${PL_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/` });
  assert.deepEqual([fe.live?.price?.value, fe.live?.promotionPrice?.value, fe.live?.stock?.stockLevelStatus], [3899, 3519, "inStock"]);
  const a17gray256 = await svc.getSkuPage("SM-A176BZADEUE");
  assert.equal(a17gray256.live, undefined, "Toko returns only a skeleton entry for the 256 GB code, with no price");
  assert.equal(a17gray256.offers, undefined);
});

test("pl extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createPlSamsungExtension({ fetch: routedFetch(plRoutes()).fetch });
  assert.equal(ext.name, "samsung_pl");
  assert.match(SAMSUNG_PL_NAMESPACE.instructions, /23 % VAT/);
  assert.match(SAMSUNG_PL_NAMESPACE.instructions, /Odkup/);
  const { svc } = service();
  const tools = createPlSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_pl_search", "samsung_pl_get_product", "samsung_pl_search_sku_pages", "samsung_pl_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/pl/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BZKGEUE",
    "https://shop.samsung.com/pl/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/pl/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/pl/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/pol/trade-in/sku-devices/pl/SM-F776BZKGEUE",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
