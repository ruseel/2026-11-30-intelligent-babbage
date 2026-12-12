import { test } from "node:test";
import assert from "node:assert/strict";
import { createIdSamsungExtension, createIdSamsungTools, IdSamsungService, SAMSUNG_ID_NAMESPACE } from "../src/markets/id/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { ID_ROOT, idRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = idRoutes()) {
  const f = routedFetch(routes);
  return { svc: new IdSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("id family index: the A57 family buy page is listed in the im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.id, [
    `${ID_ROOT}smartphones/galaxy-a57/buy/`,
    `${ID_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzaqxid/buy/`,
    `${ID_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzaqxid/`,
    `${ID_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzajxid/`,
    `${ID_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvcxid/`,
    `${ID_ROOT}smartphones/galaxy-a/`,
    `${ID_ROOT}smartphones/galaxy-s24/reviews/`,
    `${ID_ROOT}smartphones/rewarded-reviews/`,
    `${ID_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZAQXID", "SM-A176BZAJXID", "SM-S741BZVCXID"]);
});

test("id search: the A57 family buy page is listed in the im-sitemap, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${ID_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${ID_ROOT}smartphones/galaxy-a57/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /10 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "9 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${ID_ROOT}sitemap.xml`, `${ID_ROOT}b2c-sitemap.xml`, `${ID_ROOT}top_sitemap.xml`, `${ID_ROOT}im-sitemap.xml`, ID_ROOT], "business and support maps are not read");
});

test("id search: Indonesian words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("tablet galaxy")).hits.length, 0, "no tablet family in the fixture index");
  const watch = await svc.search("jam");
  assert.equal(watch.hits[0]?.family, "galaxy-watch9");
  const buds = await svc.search("earbuds");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("id getProduct: Flip8 512 GB Mint is 23.999.000 Rp in stock; only Cream 256 GB has a price; 11 % PPN; trade-in notice with a cap", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${ID_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "8900000");
  assert.match(p.tradeInText ?? "", /Rp1 Juta hingga Rp8\.9 Juta/);
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGEXID")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "512 GB｜12 GB", "Mint"]);
  assert.equal(mint.price, "23999000");
  assert.deepEqual([mint.live?.price?.value, mint.live?.promotionPrice, mint.live?.price?.currencyIso], [23999000, undefined, "IDR"]);
  assert.deepEqual(mint.live?.taxInfos, [{ code: "id-vat-tax", value: 11, absolute: false }]);
  assert.equal(mint.live?.stock?.stockLevelStatus, "inStock");
  const mint256 = p.products.find((s) => s.modelCode === "SM-F776BLGAXID")!;
  assert.equal(mint256.price, undefined, "Mint 256 GB has no page price and Toko does not list it");
  assert.equal(mint256.live, undefined);
  const cream256 = p.products.find((s) => s.modelCode === "SM-F776BZWAXID")!;
  assert.deepEqual([cream256.price, cream256.live?.price?.value, cream256.live?.stock?.stockLevelStatus], ["19999000", 19999000, "outOfStock"]);
  const cream512 = p.products.find((s) => s.modelCode === "SM-F776BZWEXID")!;
  assert.deepEqual([cream512.price, cream512.live?.stock?.stockLevelStatus], ["23999000", "outOfStock"]);
  const graphite = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "graphite" } });
  assert.deepEqual(graphite.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BZKAXID", undefined, undefined], ["SM-F776BZKEXID", 23999000, "inStock"]]);
  assert.equal(graphite.skuCount, 8);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 4, "Mint, Pink, Graphite and Cream 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Mint (mint)", "Pink (pink)", "Graphite (graphite)", "Cream (cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("id getProduct: S26 FE is a model option of the galaxy-s26 buy page; S26+ and S26 512 GB have no online price", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "Galaxy S26");
  assert.match(s26.tradeInText ?? "", /Rp6\.900\.000/);
  assert.equal(s26.tradeInDiscountPrice, "6900000");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGCXID", "13999000", "inStock"],
    ["SM-S741BZKCXID", "13999000", "inStock"],
    ["SM-S741BZVCXID", "13999000", "inStock"],
  ]);
  const fe512pistachio = s26.products.find((s) => s.modelCode === "SM-S741BLGHXID")!;
  assert.equal(fe512pistachio.price, undefined, "S26 FE Pistachio 512 GB has no page price and Toko does not list it");
  assert.equal(fe512pistachio.live, undefined);
  const fe512graphite = s26.products.find((s) => s.modelCode === "SM-S741BZKHXID")!;
  assert.deepEqual([fe512graphite.price, fe512graphite.live?.price?.value], ["17999000", 17999000]);
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZDBXID")!;
  assert.equal(s26plus.price, undefined, "S26+ has no online price in Indonesia");
  assert.equal(s26plus.live, undefined);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZVCXID")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value], ["17499000", 17499000]);
  const s26_512 = s26.products.find((s) => s.modelCode === "SM-S942BZKQXID")!;
  assert.equal(s26_512.price, undefined, "S26 512 GB has no page price and Toko does not list it");
  assert.equal(s26_512.live, undefined);
});

test("id getProduct: the A57 family buy page carries no prices at all, so it returns no live fields", async () => {
  const { svc } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57" });
  assert.equal(a57.groupName, "Galaxy A57 5G");
  assert.equal(a57.products.length, 12);
  assert.ok(a57.products.every((s) => s.price === undefined && s.live === undefined), "BC_GROUP has no prices; Toko is only reached through the per-SKU pages");
  assert.equal(a57.liveFetchedAt, undefined);
  assert.match(a57.tradeInText ?? "", /Tukarkan unit lama Anda/);
});

test("id per-SKU pages: A57 Gray 256 GB is 9.499.000 Rp in stock; A57 Navy 12 GB 256 GB and A17 Gray 128 GB have no online price", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A176BZAJXID", "SM-A176BZAKXID", "SM-A176BZBJXID", "SM-A176BZBKXID", "SM-A176BZKJXID", "SM-A176BZKKXID"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBQXID", "SM-A576BDBSXID", "SM-A576BDBTXID", "SM-A576BLBQXID", "SM-A576BLBSXID", "SM-A576BLBTXID", "SM-A576BZAQXID", "SM-A576BZASXID", "SM-A576BZATXID", "SM-A576BZVQXID", "SM-A576BZVSXID", "SM-A576BZVTXID"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB SM", "Galaxy S26 FE Pistachio 256GB SM", "Galaxy S26 FE Pistachio 512GB SM", "Galaxy S26 FE Graphite 128GB SM", "Galaxy S26 FE Graphite 256GB SM", "Galaxy S26 FE Graphite 512GB SM", "Galaxy S26 FE Blueberry 128GB SM", "Galaxy S26 FE Blueberry 256GB SM", "Galaxy S26 FE Blueberry 512GB SM"], "the live ID slugs are …-sm-sm-<code>, and skuHit strips only one -sm-<code> suffix, so the name keeps a trailing SM");
  const a57gray = await svc.getSkuPage("SM-A576BZASXID");
  assert.equal(a57gray.name, "Galaxy A57 5G");
  assert.deepEqual(a57gray.offers, { price: "9499000", priceCurrency: "IDR", availability: "inStock", url: `${ID_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzasxid/` });
  assert.deepEqual([a57gray.live?.price?.value, a57gray.live?.stock?.stockLevelStatus], [9499000, "inStock"]);
  assert.deepEqual(a57gray.live?.taxInfos, [{ code: "id-vat-tax", value: 11, absolute: false }]);
  assert.ok(a57gray.liveFetchedAt);
  const a57navy = await svc.getSkuPage("SM-A576BDBTXID");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.equal(a57navy.offers, undefined, "the ID SKU page embeds a schema.org Product with a sku but no offer");
  assert.equal(a57navy.live, undefined, "Toko does not list the code");
  assert.ok(a57navy.liveFetchedAt);
  const a17gray = await svc.getSkuPage("SM-A176BZAJXID");
  assert.equal(a17gray.name, "Galaxy A17 5G");
  assert.equal(a17gray.offers, undefined, "the ID SKU page embeds a schema.org Product with a sku but no offer");
  assert.equal(a17gray.live, undefined, "Toko does not list the code");
  assert.ok(a17gray.liveFetchedAt);
  const fe = await svc.getSkuPage("SM-S741BZVBXID");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["11999000", "inStock"]);
  assert.deepEqual([fe.live?.price?.value, fe.live?.stock?.stockLevelStatus], [11999000, "inStock"]);
});

test("id extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout, the CDN Toko host and the exchange API are not reachable", async () => {
  const ext = createIdSamsungExtension({ fetch: routedFetch(idRoutes()).fetch });
  assert.equal(ext.name, "samsung_id");
  assert.match(SAMSUNG_ID_NAMESPACE.instructions, /11 % PPN/);
  assert.match(SAMSUNG_ID_NAMESPACE.instructions, /Rp1 Juta hingga Rp8\.9 Juta/);
  const { svc } = service();
  const tools = createIdSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_id_search", "samsung_id_get_product", "samsung_id_search_sku_pages", "samsung_id_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/id/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLGEXID",
    "https://shop.samsung.com/id/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/id/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/id/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/idn/trade-in/sku-devices/id/SM-F776BLGEXID",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/id/products?productCodes=SM-F776BLGEXID&fields=SIMPLE_INFO",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
