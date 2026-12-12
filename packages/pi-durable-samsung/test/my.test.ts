import { test } from "node:test";
import assert from "node:assert/strict";
import { createMySamsungExtension, createMySamsungTools, MySamsungService, SAMSUNG_MY_NAMESPACE } from "../src/markets/my/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { MY_ROOT, myRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = myRoutes()) {
  const f = routedFetch(routes);
  return { svc: new MySamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("my family index: the A57 buy page sits at /smartphones/galaxy-a57/buy/ (no series); bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.my, [
    `${MY_ROOT}smartphones/galaxy-a57/buy/`,
    `${MY_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkjxme/buy/`,
    `${MY_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkjxme/`,
    `${MY_ROOT}smartphones/galaxy-a/`,
    `${MY_ROOT}smartphones/galaxy-s24/reviews/`,
    `${MY_ROOT}smartphones/rewarded-reviews/`,
    `${MY_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKJXME"]);
});

test("my search: the A57 buy URL has no series; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${MY_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${MY_ROOT}smartphones/galaxy-a57/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57");
  assert.equal(a57.hits[0]?.series, undefined);
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /10 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "10 per-SKU pages in the fixture index");
  assert.deepEqual(asked.slice(0, 5), [`${MY_ROOT}sitemap.xml`, `${MY_ROOT}b2c-sitemap.xml`, `${MY_ROOT}top_sitemap.xml`, `${MY_ROOT}im-sitemap.xml`, MY_ROOT], "business and support maps are not read");
});

test("my search: English words map to slug words", async () => {
  const { svc } = service();
  const tablet = await svc.search("tablet galaxy");
  assert.equal(tablet.hits[0]?.family, "galaxy-tab-s9", "MY sitemaps list tablet buy pages, unlike SG");
  const a57 = await svc.search("galaxy a57");
  assert.equal(a57.hits[0]?.family, "galaxy-a57");
  const buds = await svc.search("earbuds");
  assert.equal(buds.hits[0]?.family, "galaxy-buds");
});

test("my getProduct: A57 at the flat buy URL; MYR with my-gst-tax 0, no trade-in text", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-a57" });
  assert.equal(p.url, `${MY_ROOT}smartphones/galaxy-a57/buy/`);
  assert.ok(asked.includes(`${MY_ROOT}smartphones/galaxy-a57/buy/`));
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "3510");
  assert.equal(p.tradeInText, undefined, "the MY pages carry no tradeInText, only the headline amount");
  assert.equal(p.products.length, 9);
  const navy = p.products.find((s) => s.modelCode === "SM-A576BDBSXME")!;
  assert.deepEqual(navy.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "256 GB｜8 GB", "Awesome Navy"]);
  assert.deepEqual([navy.price, navy.live], [undefined, undefined], "the 256 GB 8 GB SKUs have no online price in Malaysia");
  const navy512 = p.products.find((s) => s.modelCode === "SM-A576BDBUXME")!;
  assert.deepEqual([navy512.live?.price?.value, navy512.live?.promotionPrice?.value, navy512.live?.price?.currencyIso], [3199, undefined, "MYR"]);
  assert.deepEqual(navy512.live?.taxInfos, [{ code: "my-gst-tax", value: 0, appliedValue: null, isocode: null, absolute: false, hasInsurance: false, hasSim: false, replacement: false, additionalFee: false }]);
  const grey = await svc.getProduct({ family: "galaxy-a57" }, { filter: { color: "grey" } });
  assert.deepEqual(grey.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-A576BZATXME", 2799, "outOfStock"], ["SM-A576BZAUXME", 3199, "inStock"], ["SM-A576BZASXME", undefined, undefined]], "colour axis is OPT-027 on the A57 page; the page lists the 12 GB variants before the 8 GB one");
  assert.equal(grey.skuCount, 9);
});

test("my getProduct: Flip8 Mint and Pink 256 GB have no online price; 512 GB is RM 6,199 (promo RM 5,699), Pink 512 GB out of stock", async () => {
  const { svc } = service();
  const mint = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "mint" } });
  assert.equal(mint.tradeInDiscountPrice, "3145");
  assert.deepEqual(
    mint.products.map((s) => [s.optionMappings[1]?.displayName, s.price, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus, s.live?.shippingETA ?? ""]),
    [
      ["256 GB｜12 GB", undefined, undefined, undefined, undefined, ""],
      ["512 GB｜12 GB", "6199", 6199, 5699, "inStock", ""],
    ],
  );
  assert.equal(mint.products.find((s) => s.modelCode === "SM-F776BLGEXME")?.live?.stock?.stockLevel, 41);
  const cream = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "cream" } });
  assert.ok(cream.products.every((s) => s.price !== undefined), "both Cream Flip8 SKUs have a page price in Malaysia");
  assert.ok(cream.products.every((s) => s.live !== undefined), "Toko lists both Cream SKUs");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Mint (mint)", "Pink (pink)", "Graphite (graphite)", "Cream (cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("my getProduct: S26 FE is a model option of the galaxy-s26 buy page; only White S26/S26+ SKUs have an online price", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "Galaxy S26");
  assert.equal(s26.tradeInDiscountPrice, "3510");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGCXME", "3299", "outOfStock"],
    ["SM-S741BZKCXME", "3299", "inStock"],
    ["SM-S741BZVCXME", undefined, undefined],
  ]);
  const fe128pistachio = s26.products.find((s) => s.modelCode === "SM-S741BLGBXME")!;
  assert.equal(fe128pistachio.price, "2899");
  assert.equal(fe128pistachio.live?.stock?.stockLevelStatus, "inStock");
  const s26plusWhite = s26.products.find((s) => s.modelCode === "SM-S947BZWBXME")!;
  assert.deepEqual([s26plusWhite.price, s26plusWhite.live?.price?.value, s26plusWhite.live?.promotionPrice?.value, s26plusWhite.live?.stock?.stockLevelStatus], ["5399", 5399, 5099, "inStock"]);
  const s26White512 = s26.products.find((s) => s.modelCode === "SM-S942BZWQXME")!;
  assert.deepEqual([s26White512.price, s26White512.live?.price?.value, s26White512.live?.promotionPrice?.value, s26White512.live?.stock?.stockLevelStatus], ["5499", 5499, 4899, "outOfStock"]);
  const s26Black = s26.products.find((s) => s.modelCode === "SM-S942BZKCXME")!;
  assert.equal(s26Black.price, undefined, "S26 Black 256 GB has no page price and Toko does not list it");
  assert.equal(s26Black.live, undefined);
});

test("my per-SKU pages: the A17 5G has NO online price in Malaysia; A57 Navy 512 GB is RM 3,199 in stock; the S26 FE Blueberry 256 GB page has no Product block", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZAOXME", "SM-A175FZKOXME", "SM-A175FLBOXME", "SM-A176BZAJXME", "SM-A176BZAKXME", "SM-A176BZBJXME", "SM-A176BZBKXME", "SM-A176BZKJXME", "SM-A176BZKKXME"], "by score, then model code: the A17 (4G) pages score higher than the 5G pages");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBSXME", "SM-A576BDBTXME", "SM-A576BDBUXME", "SM-A576BLBSXME", "SM-A576BLBTXME", "SM-A576BLBUXME", "SM-A576BZASXME", "SM-A576BZATXME", "SM-A576BZAUXME"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a17blue = await svc.getSkuPage("SM-A176BZBJXME");
  assert.equal(a17blue.name, "Galaxy A17 5G");
  assert.equal(a17blue.offers, undefined, "the Blue page embeds a schema.org Product with a sku but no offer (not saleable)");
  assert.equal(a17blue.live, undefined, "Toko returns a skeleton entry for the A17 codes");
  assert.ok(a17blue.liveFetchedAt);
  const a57navy = await svc.getSkuPage("SM-A576BDBUXME");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.deepEqual(a57navy.offers, { price: "3199", priceCurrency: "MYR", availability: "inStock", url: `${MY_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-512gb-sm-a576bdbuxme/` });
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.stock?.stockLevelStatus], [3199, "inStock"]);
  await assert.rejects(svc.getSkuPage("SM-S741BZVCXME"), (e: { code?: string }) => e.code === "no_data");
});

test("my extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createMySamsungExtension({ fetch: routedFetch(myRoutes()).fetch });
  assert.equal(ext.name, "samsung_my");
  assert.match(SAMSUNG_MY_NAMESPACE.instructions, /my-gst-tax 0/);
  assert.match(SAMSUNG_MY_NAMESPACE.instructions, /live\.promotionPrice/);
  const { svc } = service();
  const tools = createMySamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_my_search", "samsung_my_get_product", "samsung_my_search_sku_pages", "samsung_my_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.map((p) => p.modelCode), ["SM-F776BLGEXME", "SM-F776BLIEXME", "SM-F776BZKEXME", "SM-F776BZWEXME"]);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/my/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BZKAXME",
    "https://shop.samsung.com/my/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/my/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/my/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/mys/trade-in/sku-devices/my/SM-F776BZKAXME",
    "https://www.samsung.com/au/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
