import { test } from "node:test";
import assert from "node:assert/strict";
import { createTwSamsungExtension, createTwSamsungTools, TwSamsungService, SAMSUNG_TW_NAMESPACE } from "../src/markets/tw/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { TW_ROOT, twRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = twRoutes()) {
  const f = routedFetch(routes);
  return { svc: new TwSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("tw family index: Galaxy A per-SKU pages are SKU pages, not families; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.tw, [
    `${TW_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbtbri/buy/`,
    `${TW_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbtbri/`,
    `${TW_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a1760zkcbri/buy/`,
    `${TW_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a1760zkcbri/`,
    `${TW_ROOT}smartphones/galaxy-a/`,
    `${TW_ROOT}smartphones/galaxy-s26/reviews/`,
    `${TW_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-s26", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BDBTBRI", "SM-A1760ZKCBRI"]);
});

test("tw search: A57 and A17 have no family buy page; flip9 is not sold; S26 FE is a model option of galaxy-s26", async () => {
  const { svc, asked } = service();
  const a57 = await svc.search("Galaxy A57");
  assert.deepEqual(a57.hits, []);
  assert.match(a57.note ?? "", /10 per-SKU pages match it/);
  assert.equal((await svc.search("SM-A1760")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /No https:\/\/www\.samsung\.com\/tw\/ family matches every model word of "galaxy s26 fe"/);
  assert.match(fe.note ?? "", /3 per-SKU pages match it/);
  assert.deepEqual(asked.slice(0, 5), [`${TW_ROOT}sitemap.xml`, `${TW_ROOT}b2c-sitemap.xml`, `${TW_ROOT}top_sitemap.xml`, `${TW_ROOT}im-sitemap.xml`, TW_ROOT], "business and support maps are not read");
});

test("tw search: Traditional Chinese words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("平板 galaxy")).hits.length, 0, "no tablet family in the fixture index");
  const flip8 = await svc.search("galaxy z flip8");
  assert.equal(flip8.hits[0]?.family, "galaxy-z-flip8");
});

test("tw getProduct: Flip8 Mint has no 256 GB SKU; TWD with 5% VAT included, no promotion price, no trade-in discount key", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${TW_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, undefined, "the TW buy pages carry no tradeInDiscountPrice key in BC_GROUP");
  assert.equal(p.tradeInText, undefined);
  assert.equal(p.products.length, 7);
  assert.ok(p.services?.some((s) => s.displayName === "舊換新"));
  const mint = p.products.find((s) => s.modelCode === "SM-F7760LGPBRI")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "512GB｜12GB", "薄荷綠"]);
  assert.deepEqual([mint.price, mint.live?.price?.value, mint.live?.promotionPrice?.value, mint.live?.price?.currencyIso], ["44900", 44900, undefined, "TWD"]);
  assert.deepEqual(mint.live?.taxInfos?.map((t) => ({ code: t.code, value: t.value, absolute: t.absolute })), [{ code: "tw-vat-tax", value: 5, absolute: false }]);
  assert.equal(mint.live?.stock?.stockLevelStatus, "inStock");
  const pink256 = p.products.find((s) => s.modelCode === "SM-F7760LIOBRI")!;
  assert.equal(pink256.live?.price.value, 38900);
  assert.equal(p.products.filter((s) => s.optionMappings[1]?.displayName === "256GB｜12GB").length, 3, "Mint has no 256 GB SKU");
  assert.ok(asked.includes(`${TW_ROOT}smartphones/galaxy-z-flip8/buy/`));
});

test("tw getProduct: S26+ and S26 FE are model options of the galaxy-s26 buy page; S26 512 GB Blue and Gold are preOrder", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "S26");
  assert.equal(s26.products.length, 23);
  const s26PlusViolet256 = s26.products.find((s) => s.modelCode === "SM-S9470ZVIBRI")!;
  assert.equal(s26PlusViolet256.price, "42900");
  assert.equal(s26PlusViolet256.live?.price.value, 42900);
  assert.equal(s26PlusViolet256.live?.stock?.stockLevelStatus, "inStock");
  const s26Blue512 = s26.products.find((s) => s.modelCode === "SM-S9420LBPBRI")!;
  assert.equal(s26Blue512.price, "39900");
  assert.equal(s26Blue512.live?.stock?.stockLevelStatus, "preOrder");
  assert.equal(s26Blue512.live?.shippingETA, "2027/01/08 起陸續出貨");
  const s26Gold512 = s26.products.find((s) => s.modelCode === "SM-S9420ZDPBRI")!;
  assert.equal(s26Gold512.live?.stock?.stockLevelStatus, "preOrder");
  assert.equal(s26Gold512.live?.shippingETA, "2026/12/18 起陸續出貨");
  const feBlack = s26.products.find((s) => s.modelCode === "SM-S741BZKCBRI")!;
  assert.deepEqual(feBlack.optionMappings.map((m) => m.displayName), ["Galaxy S26 FE", "256GB｜8GB", "巧酥黑"]);
  assert.equal(feBlack.price, "25900");
  assert.equal(feBlack.live?.stock?.stockLevelStatus, "preOrder");
  const ultra = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(ultra.products.length, 13);
  assert.equal(ultra.products.find((s) => s.modelCode === "SM-S9480ZVPBRI")?.live?.stock?.stockLevelStatus, "preOrder", "1 TB Violet is preOrder in Toko");
  assert.equal(ultra.products.find((s) => s.modelCode === "SM-S9480ZKPBRI")?.live?.price.value, 67900);
});

test("tw per-SKU pages: A57 5G and A17 5G have a page price in Taiwan and are in stock", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A1760ZABBRI", "SM-A1760ZACBRI", "SM-A1760ZBBBRI", "SM-A1760ZBCBRI", "SM-A1760ZKBBRI", "SM-A1760ZKCBRI"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBSBRI", "SM-A576BDBTBRI", "SM-A576BDBUBRI", "SM-A576BLBSBRI", "SM-A576BLBTBRI", "SM-A576BLBUBRI", "SM-A576BZATBRI", "SM-A576BZVSBRI", "SM-A576BZVTBRI"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Black 256GB", "Galaxy S26 FE Light Green 256GB", "Galaxy S26 FE Blue Violet 256GB"]);
  const a17 = await svc.getSkuPage("SM-A1760ZKCBRI");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual(a17.offers, { price: "11490", priceCurrency: "TWD", availability: "inStock", url: `${TW_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a1760zkcbri/` });
  assert.equal(a17.live?.price.value, 11490, "Toko lists the code");
  assert.equal(a17.live?.stock?.stockLevelStatus, "inStock");
  assert.deepEqual(a17.live?.taxInfos?.map((t) => ({ code: t.code, value: t.value, absolute: t.absolute })), [{ code: "tw-vat-tax", value: 5, absolute: false }]);
  assert.equal(a17.live?.promotionPrice, undefined);
  assert.ok(a17.liveFetchedAt);
  const a57 = await svc.getSkuPage("SM-A576BDBTBRI");
  assert.equal(a57.name, "Galaxy A57 5G");
  assert.deepEqual(a57.offers, { price: "22490", priceCurrency: "TWD", availability: "inStock", url: `${TW_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbtbri/` });
  assert.equal(a57.live?.price.value, 22490);
  assert.equal(a57.live?.stock?.stockLevelStatus, "inStock");
});

test("tw extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createTwSamsungExtension({ fetch: routedFetch(twRoutes()).fetch });
  assert.equal(ext.name, "samsung_tw");
  assert.match(SAMSUNG_TW_NAMESPACE.instructions, /5% VAT/);
  assert.match(SAMSUNG_TW_NAMESPACE.instructions, /live\.promotionPrice/);
  const { svc, asked } = service();
  const tools = createTwSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_tw_search", "samsung_tw_get_product", "samsung_tw_search_sku_pages", "samsung_tw_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1]!.execute({ family: "galaxy-z-flip8", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4);
  const a17 = await tools[3]!.execute({ modelCode: "SM-A1760ZKCBRI" }, undefined as never, {} as never);
  assert.equal((a17.structuredOutput as { offers: { price: unknown } }).offers.price, "11490");
  assert.equal((a17.structuredOutput as { live: { price: { value: unknown } } }).live.price.value, 11490);
  assert.ok(asked.includes("https://www.samsung.com/tw/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a1760zkcbri/"));
  assert.ok(asked.includes("https://api.shop.samsung.com/tokocommercewebservices/v2/tw/products?productCodes=SM-A1760ZKCBRI&fields=SIMPLE_INFO"));
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/tw/servicesv2/getTradeInSimpleInfo?productCode=SM-F7760LIPBRI",
    "https://shop.samsung.com/tw/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/tw/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/tw/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/twn/trade-in/sku-devices/tw/SM-F7760LIPBRI",
    "https://www.samsung.com/hk/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
