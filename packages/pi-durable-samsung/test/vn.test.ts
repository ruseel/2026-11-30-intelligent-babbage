import { test } from "node:test";
import assert from "node:assert/strict";
import { createVnSamsungExtension, createVnSamsungTools, VnSamsungService, SAMSUNG_VN_NAMESPACE } from "../src/markets/vn/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { VN_ROOT, vnRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = vnRoutes()) {
  const f = routedFetch(routes);
  return { svc: new VnSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("vn family index: the A57 family buy page is listed in the im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.vn, [
    `${VN_ROOT}smartphones/galaxy-a57/buy/`,
    `${VN_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzaqxxv/buy/`,
    `${VN_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzaqxxv/`,
    `${VN_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzahxxv/`,
    `${VN_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvcxxv/`,
    `${VN_ROOT}smartphones/galaxy-a/`,
    `${VN_ROOT}smartphones/galaxy-s24/reviews/`,
    `${VN_ROOT}smartphones/rewarded-reviews/`,
    `${VN_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZAQXXV", "SM-A176BZAHXXV", "SM-S741BZVCXXV"]);
});

test("vn search: the A57 family buy page is listed in the im-sitemap, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${VN_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${VN_ROOT}smartphones/galaxy-a57/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /8 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "7 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${VN_ROOT}sitemap.xml`, `${VN_ROOT}b2c-sitemap.xml`, `${VN_ROOT}top_sitemap.xml`, `${VN_ROOT}im-sitemap.xml`, VN_ROOT], "business and support maps are not read");
});

test("vn search: Vietnamese words map to slug words", async () => {
  const { svc } = service();
  const watch = await svc.search("đồng hồ");
  assert.equal(watch.hits[0]?.family, "galaxy-watch9");
  const buds = await svc.search("tai nghe");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
  const tab = await svc.search("máy tính bảng");
  assert.equal(tab.hits[0]?.family, "galaxy-tab-s10");
  const flip = await svc.search("điện thoại gập flip8");
  assert.equal(flip.hits[0]?.family, "galaxy-z-flip8");
});

test("vn getProduct: Flip8 256 GB Mint is 31.990.000 ₫ in stock; all eight SKUs priced; 8 % VAT; Thu Cũ Đổi Mới notice", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${VN_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "21250000");
  assert.equal(p.tradeinUse, "N");
  assert.equal(p.deliveryMsg, "Hãy chọn màu sắc yêu thích của bạn ngay hôm nay.");
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGAXXV")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Xanh Mint"]);
  assert.equal(mint.price, "31990000");
  assert.deepEqual([mint.live?.price?.value, mint.live?.promotionPrice, mint.live?.price?.currencyIso], [31990000, undefined, "VND"]);
  assert.deepEqual(mint.live?.taxInfos, [{ code: "vn-vat-tax-new-8%", value: 8, appliedValue: null, isocode: null, absolute: false, hasInsurance: false, hasSim: false, replacement: false, additionalFee: false }]);
  assert.equal(mint.live?.stock?.stockLevelStatus, "inStock");
  const graphite = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "graphite" } });
  assert.deepEqual(graphite.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BZKAXXV", 31990000, "inStock"], ["SM-F776BZKEXXV", 37990000, "inStock"]]);
  assert.equal(graphite.skuCount, 8);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 4, "all four 512 GB colours are priced");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Xanh Mint (mint)", "Hồng Rosé (pink)", "Đen Graphite (graphite)", "Trắng Cream (cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("vn getProduct: S26 FE is a model option of the galaxy-s26 buy page; S26 256 GB Vàng Hồng and S26+ 512 GB have no online price", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "Galaxy S26");
  assert.equal(s26.tradeInDiscountPrice, "18590000");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus, s.live?.shippingETA]), [
    ["SM-S741BLGCXXV", "21990000", "inStock", undefined],
    ["SM-S741BZKCXXV", "21990000", "inStock", undefined],
    ["SM-S741BZVCXXV", "21990000", "inStock", undefined],
  ]);
  const fe512graphite = s26.products.find((s) => s.modelCode === "SM-S741BZKHXXV")!;
  assert.equal(fe512graphite.price, undefined, "S26 FE Graphite 512 GB has no page price and Toko does not list it");
  assert.equal(fe512graphite.live, undefined);
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S942BZDCXXV")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value], ["29990001", 29990001]);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S947BZVBXXV")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value], ["33990000", 33990000]);
  const s26_256gold = s26.products.find((s) => s.modelCode === "SM-S947BZDBXXV")!;
  assert.equal(s26_256gold.price, undefined, "S26 256 GB Vàng Hồng has no page price and Toko does not list it");
  assert.equal(s26_256gold.live, undefined);
  const s26plus_512gold = s26.products.find((s) => s.modelCode === "SM-S942BZDQXXV")!;
  assert.equal(s26plus_512gold.price, undefined, "S26+ 512 GB Vàng Hồng has no page price and Toko does not list it");
  assert.equal(s26plus_512gold.live, undefined);
  const s26_512gold = s26.products.find((s) => s.modelCode === "SM-S947BZDCXXV")!;
  assert.deepEqual([s26_512gold.price, s26_512gold.live?.price?.value, s26_512gold.live?.stock?.stockLevelStatus], ["39990000", 39990000, "outOfStock"]);
});

test("vn per-SKU pages: A57 Navy 128 GB has a page offer and a live promotion price; A17 Gray 128 GB has a page offer but no Toko entry; S26 FE pages carry no schema.org Product", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A176BZAHXXV", "SM-A176BZAJXXV", "SM-A176BZAKXXV", "SM-A176BZBHXXV", "SM-A176BZBJXXV", "SM-A176BZBKXXV", "SM-A176BZKHXXV", "SM-A176BZKJXXV", "SM-A176BZKKXXV"], "in model-code order");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBQXXV", "SM-A576BDBSXXV", "SM-A576BDBTXXV", "SM-A576BLBQXXV", "SM-A576BLBSXXV", "SM-A576BLBTXXV", "SM-A576BZAQXXV", "SM-A576BZASXXV", "SM-A576BZATXXV", "SM-A576BZVQXXV", "SM-A576BZVSXXV", "SM-A576BZVTXXV"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB"], "score, then model code");
  const a57navy = await svc.getSkuPage("SM-A576BDBQXXV");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.deepEqual(a57navy.offers, { price: "12990000", priceCurrency: "VND", availability: "inStock", url: `${VN_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbqxxv/` });
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.promotionPrice?.value, a57navy.live?.stock?.stockLevelStatus], [13490280, 12990000, "inStock"]);
  const a17gray = await svc.getSkuPage("SM-A176BZAHXXV");
  assert.equal(a17gray.name, "Galaxy A17 5G");
  assert.deepEqual(a17gray.offers, { price: "5189000", priceCurrency: "VND", availability: "outOfStock", url: `${VN_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzahxxv/` });
  assert.equal(a17gray.live, undefined, "Toko does not list the Gray 128 GB code even though the page embeds an offer");
  assert.ok(a17gray.liveFetchedAt);
  await assert.rejects(svc.getSkuPage("SM-S741BLGCXXV"), (e: { code?: string }) => e.code === "no_data", "the VN S26 FE page embeds no schema.org Product with a sku");
});

test("vn extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createVnSamsungExtension({ fetch: routedFetch(vnRoutes()).fetch });
  assert.equal(ext.name, "samsung_vn");
  assert.match(SAMSUNG_VN_NAMESPACE.instructions, /8 % VAT/);
  assert.match(SAMSUNG_VN_NAMESPACE.instructions, /Thu Cũ Đổi Mới/);
  const { svc } = service();
  const tools = createVnSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_vn_search", "samsung_vn_get_product", "samsung_vn_search_sku_pages", "samsung_vn_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/vn/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLGAXXV",
    "https://shop.samsung.com/vn/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/vn/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/vn/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/vnm/trade-in/sku-devices/vn/SM-F776BLGAXXV",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
