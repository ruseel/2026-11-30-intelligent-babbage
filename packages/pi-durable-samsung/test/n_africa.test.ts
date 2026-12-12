import { test } from "node:test";
import assert from "node:assert/strict";
import { createNAfricaSamsungExtension, createNAfricaSamsungTools, NAfricaSamsungService, SAMSUNG_N_AFRICA_NAMESPACE } from "../src/markets/n_africa/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { NA_ROOT, naRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = naRoutes()) {
  const f = routedFetch(routes);
  return { svc: new NAfricaSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("n_africa family index: the A57 family buy page is listed in the im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.n_africa, [
    `${NA_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${NA_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-8gb-sm-a576bzapmwd/buy/`,
    `${NA_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-8gb-sm-a576bzapmwd/`,
    `${NA_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkemwd/`,
    `${NA_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmwd/`,
    `${NA_ROOT}smartphones/galaxy-a/`,
    `${NA_ROOT}smartphones/galaxy-s24/reviews/`,
    `${NA_ROOT}smartphones/rewarded-reviews/`,
    `${NA_ROOT}smartphones/galaxy-z-flip6/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip6", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZAPMWD", "SM-A176BZKEMWD", "SM-S741BZVVMWD"]);
});

test("n_africa search: the A57 family buy page is listed in the im-sitemap, so search finds it; flip8/flip9 are not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const s26 = await svc.search("Galaxy S26");
  assert.equal(s26.hits[0]?.buyUrl, `${NA_ROOT}smartphones/galaxy-s26/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${NA_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip6", "the newest Flip listed is the Flip6, not the Flip8");
  const flip8 = await svc.search("galaxy z flip8");
  assert.deepEqual(flip8.hits, []);
  assert.equal(flip8.didYouMean?.[0], "galaxy-z-flip6");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /4 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "3 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${NA_ROOT}sitemap.xml`, `${NA_ROOT}b2c-sitemap.xml`, `${NA_ROOT}top_sitemap.xml`, `${NA_ROOT}im-sitemap.xml`, NA_ROOT], "business and support maps are not read");
});

test("n_africa search: French words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("tablette galaxy")).hits[0]?.family, "galaxy-tab-s8");
  const buds = await svc.search("écouteurs");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("n_africa getProduct: S26 FE is a model option of the galaxy-s26 buy page; S26+ 256 GB Cobalt Violet and S26 512 GB Black have no online price; 20 % VAT; no trade-in notice", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(p.url, `${NA_ROOT}smartphones/galaxy-s26/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInText, undefined, "n_africa buy pages carry no tradeInText at all");
  assert.equal(p.tradeInDiscountPrice, undefined, "n_africa buy pages carry no tradeInDiscountPrice either");
  assert.equal(p.deliveryMsg, "Les offres seront appliquées automatiquement dans le panier.");
  assert.equal(p.products.length, 19);
  const fe256 = p.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGVMWD", "7990.01", 7990.01, "inStock"],
    ["SM-S741BZKVMWD", undefined, undefined, undefined],
    ["SM-S741BZVVMWD", "7990.01", 7990.01, "outOfStock"],
  ]);
  const fe256graphite = p.products.find((s) => s.modelCode === "SM-S741BZKVMWD")!;
  assert.equal(fe256graphite.price, undefined, "S26 FE Graphite 256 GB has no page price; getProduct does not query Toko for unpriced SKUs");
  assert.equal(fe256graphite.live, undefined);
  const pistachio = p.products.find((s) => s.modelCode === "SM-S741BLGVMWD")!;
  assert.ok(pistachio.live?.taxInfos?.some((t) => t.code === "ma-vat-tax" && t.value === 20), "prices include 20 % Moroccan VAT");
  assert.equal(pistachio.live?.promotionPrice, undefined, "the S26 FE has no promotion price");
  const s26plus = p.products.find((s) => s.modelCode === "SM-S947BZKIMWD")!;
  assert.equal(s26plus.price, undefined, "S26+ Black 256 GB has no page price and Toko does not list it");
  assert.equal(s26plus.live, undefined);
  const s26base = p.products.find((s) => s.modelCode === "SM-S942BZKOMWD")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value, s26base.live?.promotionPrice?.value, s26base.live?.price?.currencyIso], ["10990", 10990, 9980, "MAD"]);
  const s26_512 = p.products.find((s) => s.modelCode === "SM-S942BZKPMWD")!;
  assert.equal(s26_512.price, undefined, "S26 512 GB Black has no page price and Toko does not list it");
  assert.equal(s26_512.live, undefined);
  const s26plus512 = p.products.find((s) => s.modelCode === "SM-S947BZKOMWD")!;
  assert.deepEqual([s26plus512.price, s26plus512.live?.price?.value, s26plus512.live?.promotionPrice?.value, s26plus512.live?.stock?.stockLevelStatus], ["14990", 14990, 13610.92, "outOfStock"]);
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip6");
});

test("n_africa getProduct: S26 Ultra 256 GB Pink Gold and 1 TB Black/Sky Blue have no online price; 512 GB Silver Shadow has no promotion", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(p.groupName, "Galaxy S26 Ultra");
  assert.equal(p.products.length, 15);
  const pink256 = p.products.find((s) => s.modelCode === "SM-S948BZSIMWD")!;
  assert.equal(pink256.price, undefined, "S26 Ultra 256 GB Pink Gold has no page price and Toko does not list it");
  assert.equal(pink256.live, undefined);
  const silver512 = p.products.find((s) => s.modelCode === "SM-S948BZSOMWD")!;
  assert.deepEqual([silver512.price, silver512.live?.price?.value, silver512.live?.promotionPrice?.value, silver512.live?.stock?.stockLevelStatus], ["16990", 16990, undefined, "inStock"]);
  const silver256 = p.products.find((s) => s.modelCode === "SM-S948BZDIMWD")!;
  assert.deepEqual([silver256.price, silver256.live?.price?.value, silver256.live?.promotionPrice?.value, silver256.live?.stock?.stockLevelStatus], ["14990", 14990, 13610.92, "outOfStock"]);
  const tb = p.products.filter((s) => s.optionMappings.some((m) => m.displayName?.startsWith("1 TB")));
  assert.deepEqual(tb.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus]), [
    ["SM-S948BZVPMWD", "20990", "inStock"],
    ["SM-S948BZKPMWD", undefined, undefined],
    ["SM-S948BLBPMWD", undefined, undefined],
    ["SM-S948BZWPMWD", "20990", "inStock"],
  ]);
});

test("n_africa getProduct: A57 5G sells only 256 GB|8 GB at 6 249 MAD with no promotion; Gray is out of stock", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(p.url, `${NA_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(p.groupName, "Galaxy A57 5G ", "the page's BC_GROUP groupName carries a trailing space, verbatim");
  assert.equal(p.products.length, 4);
  assert.deepEqual(p.products.map((s) => [s.modelCode, s.price, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus]), [
    ["SM-A576BDBPMWD", "6249", 6249, undefined, "inStock"],
    ["SM-A576BLBPMWD", "6249", 6249, undefined, "inStock"],
    ["SM-A576BZAPMWD", "6249", 6249, undefined, "outOfStock"],
    ["SM-A576BZVPMWD", "6249", 6249, undefined, "inStock"],
  ]);
  assert.deepEqual(p.products[0]!.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "256Go | 8Go", "Awesome Navy"]);
});

test("n_africa per-SKU pages: A17 5G Black 128 GB has an online price; A57 Navy and S26 FE Pistachio 256 GB have one too", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), [
    "SM-A175FZACMWD", "SM-A175FZANMWD", "SM-A175FZAOMWD", "SM-A175FZKCMWD", "SM-A175FZKNMWD", "SM-A175FZKOMWD", "SM-A175FLBCMWD", "SM-A175FLBNMWD", "SM-A175FLBOMWD",
    "SM-A176BZAEMWD", "SM-A176BZAFMWD", "SM-A176BZAGMWD", "SM-A176BZBEMWD", "SM-A176BZBFMWD", "SM-A176BZBGMWD", "SM-A176BZKEMWD", "SM-A176BZKFMWD", "SM-A176BZKGMWD",
  ], "the A17 (4G) pages come first");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBPMWD", "SM-A576BLBPMWD", "SM-A576BZAMMWD", "SM-A576BZAVMWD", "SM-A576BZVPMWD"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Blueberry 256GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKEMWD");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual(a17.offers, { price: "2749.01", priceCurrency: "MAD", availability: "inStock", url: `${NA_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkemwd/` });
  assert.deepEqual([a17.live?.price?.value, a17.live?.stock?.stockLevelStatus, a17.live?.stock?.stockLevel], [2749.01, "inStock", 3]);
  const a57navy = await svc.getSkuPage("SM-A576BDBPMWD");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.deepEqual([a57navy.offers?.price, a57navy.offers?.availability], ["6249", "inStock"]);
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.promotionPrice?.value, a57navy.live?.stock?.stockLevelStatus], [6249, undefined, "inStock"]);
  const fe = await svc.getSkuPage("SM-S741BLGVMWD");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["7990.01", "inStock"]);
  assert.deepEqual([fe.live?.price?.value, fe.live?.stock?.stockLevelStatus], [7990.01, "inStock"]);
});

test("n_africa extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout, the exchange API and the n_africa Toko path are not reachable", async () => {
  const ext = createNAfricaSamsungExtension({ fetch: routedFetch(naRoutes()).fetch });
  assert.equal(ext.name, "samsung_n_africa");
  assert.match(SAMSUNG_N_AFRICA_NAMESPACE.instructions, /20 % VAT/);
  assert.match(SAMSUNG_N_AFRICA_NAMESPACE.instructions, /not DZD/);
  const { svc } = service();
  const tools = createNAfricaSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_n_africa_search", "samsung_n_africa_get_product", "samsung_n_africa_search_sku_pages", "samsung_n_africa_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-s26", storage: "256" }, undefined as never, {} as never);
  assert.equal((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 11);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ma/servicesv2/getTradeInSimpleInfo?productCode=SM-S942BZKOMWD",
    "https://shop.samsung.com/ma/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ma/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ma/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/mar/trade-in/sku-devices/n_africa/SM-S942BZKOMWD",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/ma/products?productCodes=SM-S942BZKOMWD&fields=SIMPLE_INFO",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/n_africa/products?productCodes=SM-S942BZKOMWD&fields=SIMPLE_INFO",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
