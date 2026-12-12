import { test } from "node:test";
import assert from "node:assert/strict";
import { createSgSamsungExtension, createSgSamsungTools, SgSamsungService, SAMSUNG_SG_NAMESPACE } from "../src/markets/sg/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { SG_ROOT, sgRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = sgRoutes()) {
  const f = routedFetch(routes);
  return { svc: new SgSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("sg family index: the A57 buy page sits at /smartphones/galaxy-a57/buy/ (no series); bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.sg, [
    `${SG_ROOT}smartphones/galaxy-a57/buy/`,
    `${SG_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkjxsp/buy/`,
    `${SG_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkjxsp/`,
    `${SG_ROOT}smartphones/galaxy-a/`,
    `${SG_ROOT}smartphones/galaxy-s24/reviews/`,
    `${SG_ROOT}smartphones/rewarded-reviews/`,
    `${SG_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKJXSP"]);
});

test("sg search: the A57 buy URL has no series; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${SG_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${SG_ROOT}smartphones/galaxy-a57/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57");
  assert.equal(a57.hits[0]?.series, undefined);
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /10 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "9 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${SG_ROOT}sitemap.xml`, `${SG_ROOT}b2c-sitemap.xml`, `${SG_ROOT}top_sitemap.xml`, `${SG_ROOT}im-sitemap.xml`, SG_ROOT], "business and support maps are not read");
});

test("sg search: English words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("tablet galaxy")).hits.length, 0, "no tablet family in the fixture index");
  const a57 = await svc.search("galaxy a57");
  assert.equal(a57.hits[0]?.family, "galaxy-a57");
  const buds = await svc.search("earbuds");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("sg getProduct: A57 at the flat buy URL; SGD with 9 % GST, no trade-in text", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-a57" });
  assert.equal(p.url, `${SG_ROOT}smartphones/galaxy-a57/buy/`);
  assert.ok(asked.includes(`${SG_ROOT}smartphones/galaxy-a57/buy/`));
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "200");
  assert.equal(p.tradeInText, undefined, "the SG pages carry no tradeInText, only the headline amount");
  assert.equal(p.products.length, 13);
  const navy = p.products.find((s) => s.modelCode === "SM-A576BDBSXSP")!;
  assert.deepEqual(navy.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "256 GB｜8 GB", "Awesome Navy"]);
  assert.deepEqual([navy.live?.price?.value, navy.live?.promotionPrice?.value, navy.live?.price?.currencyIso], [768, undefined, "SGD"]);
  assert.deepEqual(navy.live?.taxInfos, [{ code: "sg-gst-tax-9", value: 9, appliedValue: null, isocode: null, absolute: false, hasInsurance: false, hasSim: false, replacement: false, additionalFee: false }]);
  const lilac = await svc.getProduct({ family: "galaxy-a57" }, { filter: { color: "lilac" } });
  assert.deepEqual(lilac.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-A576BZVTXSP", undefined, undefined], ["SM-A576BZVUXSP", undefined, undefined], ["SM-A576BZVSXSP", 768, "inStock"]], "colour axis is OPT-027 on the A57 page; the page lists the 12 GB variants before the 8 GB one");
  assert.equal(lilac.skuCount, 13);
});

test("sg getProduct: Flip8 Mint 256 GB is $1,678 but out of stock; Mint 512 GB and Pink have no online price", async () => {
  const { svc } = service();
  const mint = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "mint" } });
  assert.equal(mint.tradeInDiscountPrice, "679");
  assert.deepEqual(
    mint.products.map((s) => [s.optionMappings[1]?.displayName, s.price, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus, s.live?.shippingETA ?? ""]),
    [
      ["256 GB｜12 GB", "1678", 1678, undefined, "outOfStock", ""],
      ["512 GB｜12 GB", undefined, undefined, undefined, undefined, ""],
    ],
  );
  assert.equal(mint.products.find((s) => s.modelCode === "SM-F776BLGAXSP")?.live?.stock?.stockLevel, 0);
  const cream = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "cream" } });
  assert.ok(cream.products.every((s) => s.price !== undefined), "both Cream Flip8 SKUs have a page price in Singapore");
  assert.ok(cream.products.every((s) => s.live !== undefined), "Toko lists both Cream SKUs");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Mint (mint)", "Pink (pink)", "Graphite (graphite)", "Cream (cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("sg getProduct: S26 FE is a model option of the galaxy-s26 buy page; S26 Sky Blue has no online price", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "Galaxy S26");
  assert.equal(s26.tradeInDiscountPrice, "840");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGCXSP", "1168", "inStock"],
    ["SM-S741BZKCXSP", "1168", "inStock"],
    ["SM-S741BZVCXSP", "1168", "inStock"],
  ]);
  const fe128pistachio = s26.products.find((s) => s.modelCode === "SM-S741BLGBXSP")!;
  assert.equal(fe128pistachio.price, "1017.99");
  assert.equal(fe128pistachio.live?.stock?.stockLevelStatus, "inStock");
  const skyblue = s26.products.find((s) => s.modelCode === "SM-S942BLBCXSP")!;
  assert.equal(skyblue.price, undefined, "S26 Sky Blue 256 GB has no page price and Toko does not list it");
  assert.equal(skyblue.live, undefined);
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZKBXSP")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value], ["1778", 1778]);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZKCXSP")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value], ["1588", 1588]);
});

test("sg per-SKU pages: the A17 5G HAS online prices in Singapore; the second Blue code is $328 in Toko but its page is not saleable", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZADXSP", "SM-A175FZKDXSP", "SM-A175FLBDXSP", "SM-A176BZAJXSP", "SM-A176BZBHXSP", "SM-A176BZBJXSP", "SM-A176BZKJXSP"], "by score, then model code: the A17 (4G) pages score higher than the 5G pages");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBQXSP", "SM-A576BDBSXSP", "SM-A576BDBTXSP", "SM-A576BDBUXSP", "SM-A576BLBSXSP", "SM-A576BLBTXSP", "SM-A576BLBUXSP", "SM-A576BZASXSP", "SM-A576BZATXSP", "SM-A576BZAUXSP", "SM-A576BZVSXSP", "SM-A576BZVTXSP", "SM-A576BZVUXSP"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a17blue = await svc.getSkuPage("SM-A176BZBJXSP");
  assert.equal(a17blue.name, "Galaxy A17 5G");
  assert.deepEqual(a17blue.offers, { price: "428", priceCurrency: "SGD", availability: "inStock", url: `${SG_ROOT}smartphones/galaxy-a/galaxy-a17-5g-blue-128gb-sm-a176bzbjxsp/` });
  assert.deepEqual([a17blue.live?.price?.value, a17blue.live?.stock?.stockLevelStatus], [428, "inStock"]);
  assert.ok(a17blue.liveFetchedAt);
  const a17blue2 = await svc.getSkuPage("SM-A176BZBHXSP");
  assert.equal(a17blue2.name, "Galaxy A17 5G");
  assert.equal(a17blue2.offers, undefined, "the second Blue page embeds a schema.org Product with a sku but no offer (not saleable)");
  assert.deepEqual([a17blue2.live?.price?.value, a17blue2.live?.stock?.stockLevelStatus], [328, "inStock"], "Toko lists the code at $328 even though the page is not saleable");
  const a57navy = await svc.getSkuPage("SM-A576BDBQXSP");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.deepEqual(a57navy.offers, { price: "678", priceCurrency: "SGD", availability: "outOfStock", url: `${SG_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbqxsp/` });
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.stock?.stockLevelStatus], [678, "outOfStock"]);
  const fe = await svc.getSkuPage("SM-S741BZVCXSP");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["1168", "inStock"]);
  assert.deepEqual([fe.live?.price?.value, fe.live?.stock?.stockLevelStatus], [1168, "inStock"]);
});

test("sg extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createSgSamsungExtension({ fetch: routedFetch(sgRoutes()).fetch });
  assert.equal(ext.name, "samsung_sg");
  assert.match(SAMSUNG_SG_NAMESPACE.instructions, /9 % GST/);
  assert.match(SAMSUNG_SG_NAMESPACE.instructions, /live\.promotionPrice/);
  const { svc } = service();
  const tools = createSgSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_sg_search", "samsung_sg_get_product", "samsung_sg_search_sku_pages", "samsung_sg_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.map((p) => p.modelCode), ["SM-F776BLGEXSP", "SM-F776BLIEXSP", "SM-F776BZKEXSP", "SM-F776BZWEXSP"]);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/sg/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLGAXSP",
    "https://shop.samsung.com/sg/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/sg/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/sg/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/sgp/trade-in/sku-devices/sg/SM-F776BLGAXSP",
    "https://www.samsung.com/au/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
