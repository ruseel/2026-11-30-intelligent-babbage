import { test } from "node:test";
import assert from "node:assert/strict";
import { createGrSamsungExtension, createGrSamsungTools, GrSamsungService, SAMSUNG_GR_NAMESPACE } from "../src/markets/gr/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { GR_ROOT, grRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = grRoutes()) {
  const f = routedFetch(routes);
  return { svc: new GrSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("gr family index: the A57 family buy page is under the galaxy-a series in the im-sitemap; A17 /buy/ pages are skipped, their plain pages are SKU pages", () => {
  const idx = familyIndex(AEM_TOKO_SITES.gr, [
    `${GR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${GR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/`,
    `${GR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/buy/`,
    `${GR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`,
    `${GR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-128gb-sm-s741bzvdeue/`,
    `${GR_ROOT}smartphones/galaxy-a/`,
    `${GR_ROOT}smartphones/galaxy-s24/reviews/`,
    `${GR_ROOT}smartphones/rewarded-reviews/`,
    `${GR_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKAEUE", "SM-S741BZVDEUE"]);
});

test("gr search: the A57 family buy page is under the galaxy-a series, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${GR_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${GR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s24-fe");
  assert.match(fe.note ?? "", /9 per-SKU pages match it/, "8 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${GR_ROOT}sitemap.xml`, `${GR_ROOT}b2c-sitemap.xml`, `${GR_ROOT}top_sitemap.xml`, `${GR_ROOT}im-sitemap.xml`, GR_ROOT], "business and support maps are not read");
});

test("gr search: Greek words map to slug words", async () => {
  const { svc } = service();
  const flip = await svc.search("φλιπ 8");
  assert.equal(flip.hits[0]?.family, "galaxy-z-flip8");
  assert.ok((await svc.search("φλιπ")).hits.some((h) => h.family === "galaxy-z-flip8"), "φλιπ finds the Flip8 family (flip7 ranks first on the bare word)");
  const tab = await svc.search("ταμπλέτα");
  assert.equal(tab.hits[0]?.family, "galaxy-tab-s9");
  const watch = await svc.search("ρολόι");
  assert.equal(watch.hits[0]?.family, "galaxy-watch");
  const buds = await svc.search("ακουστικά");
  assert.equal(buds.hits[0]?.family, "galaxy-buds");
});

test("gr getProduct: Flip8 256 GB Mint is 1,349 € inStock; Pink 256 GB has no online price; 24 % VAT; trade-in notice with no quote", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${GR_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.groupName, "GR_B8");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "0");
  assert.match(p.tradeInText ?? "", /Trade-In την παλιά σας συσκευή/);
  assert.match(p.tradeInText ?? "", /Foxway/);
  assert.equal(p.eipUse, "Y");
  assert.equal(p.eipMonth, "36");
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGGEUE")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Mint"]);
  assert.deepEqual([mint.price, mint.live?.price?.value, mint.live?.stock?.stockLevelStatus], ["1349", 1349, "inStock"]);
  assert.deepEqual(mint.live?.taxInfos?.map((t) => [t.code, t.value]), [["gr-weee-tax", 0.03], ["gr-rb-tax", 0.24], ["gr-vat-tax", 24]]);
  const mint512 = p.products.find((s) => s.modelCode === "SM-F776BLGHEUE")!;
  assert.deepEqual([mint512.price, mint512.live?.price?.value, mint512.live?.stock?.stockLevelStatus], ["1549", 1549, "inStock"]);
  const pink = p.products.find((s) => s.modelCode === "SM-F776BLIGEUE")!;
  assert.equal(pink.price, undefined, "Pink 256 GB has no page price and Toko answers a skeleton entry for it");
  assert.equal(pink.live, undefined);
  const byColor = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "mint" } });
  assert.deepEqual(byColor.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BLGGEUE", 1349, "inStock"], ["SM-F776BLGHEUE", 1549, "inStock"]], "BC_GROUP lists the 256 GB entry first");
  assert.equal(byColor.skuCount, 8);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 4, "Mint, Pink, Graphite and Cream 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Pink", "Graphite", "Cream", "Mint"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("gr getProduct: S26 256 GB is 1,149 € inStock; S26+ is priced on the page in only 4 SKUs, all inStock; S26 FE 256 GB Graphite is 899 € inStock, Pistachio and Blueberry 256 GB have no price", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "GR_M1/M2");
  assert.equal(s26.tradeInDiscountPrice, undefined, "the S26 page has no tradeInDiscountPrice");
  assert.equal(s26.tradeInText, undefined, "the S26 page has no tradeInText");
  assert.equal(s26.products.length, 26);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZKGEUE")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value, s26base.live?.promotionPrice?.value, s26base.live?.stock?.stockLevelStatus], ["1149", 1149, undefined, "inStock"], "Black 256 GB; no promotion price anywhere in Greece");
  const s26_512 = s26.products.find((s) => s.modelCode === "SM-S942BZSHEUE")!;
  assert.deepEqual([s26_512.price, s26_512.live?.price?.value, s26_512.live?.stock?.stockLevelStatus], ["1349", 1349, "inStock"], "Silver Shadow 512 GB");
  assert.deepEqual(s26base.live?.taxInfos?.map((t) => [t.code, t.value]), [["gr-weee-tax", 0.03], ["gr-rb-tax", 0.16], ["gr-vat-tax", 24]]);
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZKDEUE")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value, s26plus.live?.stock?.stockLevelStatus], ["1399.01", 1399.01, "inStock"], "S26+ 256 GB Black");
  const s26plus512 = s26.products.find((s) => s.modelCode === "SM-S947BZKGEUE")!;
  assert.deepEqual([s26plus512.price, s26plus512.live?.price?.value, s26plus512.live?.stock?.stockLevelStatus], ["1599", 1599, "inStock"], "S26+ 512 GB Black");
  const s26plus256white = s26.products.find((s) => s.modelCode === "SM-S947BZWDEUE")!;
  assert.equal(s26plus256white.price, undefined, "S26+ 256 GB White has no page price");
  assert.equal(s26plus256white.live, undefined, "Toko answers a skeleton entry for it, not ARCHIVED");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGGEUE", undefined, undefined, undefined],
    ["SM-S741BZKGEUE", "899", 899, "inStock"],
    ["SM-S741BZVGEUE", undefined, undefined, undefined],
  ]);
  const fe128 = s26.products.find((s) => s.modelCode === "SM-S741BZKDEUE")!;
  assert.deepEqual([fe128.price, fe128.live?.price?.value, fe128.live?.stock?.stockLevelStatus], ["798.99", 798.99, "inStock"]);
  const fe512 = s26.products.find((s) => s.modelCode === "SM-S741BZKIEUE")!;
  assert.deepEqual([fe512.price, fe512.live?.price?.value, fe512.live?.stock?.stockLevelStatus], ["1099", 1099, "inStock"]);
});

test("gr getProduct: S26 Ultra has only 12 SKUs; 256 GB is 1,599 €, 512 GB 1,799 €, 1 TB Black 2,199 €, all inStock; Silver Shadow 512 GB and 1 TB have no price", async () => {
  const { svc } = service();
  const u = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(u.groupName, "GR_M3");
  assert.equal(u.tradeInDiscountPrice, undefined);
  assert.equal(u.products.length, 12);
  const ultra256 = u.products.find((s) => s.modelCode === "SM-S948BZKDEUE")!;
  assert.deepEqual([ultra256.price, ultra256.live?.price?.value, ultra256.live?.promotionPrice?.value, ultra256.live?.stock?.stockLevelStatus], ["1599", 1599, undefined, "inStock"]);
  const ultra512 = u.products.find((s) => s.modelCode === "SM-S948BZKGEUE")!;
  assert.deepEqual([ultra512.price, ultra512.live?.price?.value, ultra512.live?.stock?.stockLevelStatus], ["1799", 1799, "inStock"]);
  const tb = u.products.find((s) => s.modelCode === "SM-S948BZKHEUE")!;
  assert.deepEqual([tb.price, tb.live?.price?.value, tb.live?.stock?.stockLevelStatus], ["2199", 2199, "inStock"], "1 TB Black is the only 1 TB SKU");
  const silver512 = u.products.find((s) => s.modelCode === "SM-S948BZSGEUE")!;
  assert.equal(silver512.price, undefined, "Silver Shadow 512 GB has no page price");
  assert.equal(silver512.live, undefined, "Toko answers a skeleton entry for it");
  const silverTb = u.products.find((s) => s.modelCode === "SM-S948BZSHEUE")!;
  assert.equal(silverTb.price, undefined, "Silver Shadow 1 TB has no page price");
  assert.equal(silverTb.live, undefined);
});

test("gr getProduct: A57 5G 128 GB is 589.91 € inStock; Gray 256 GB is 669.90 € inStock; Navy 256 GB is outOfStock; no 512 GB; no trade-in headline on the A57 page", async () => {
  const { svc, asked } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.url, `${GR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.ok(asked.includes(`${GR_ROOT}smartphones/galaxy-a57-5g/buy/`), "flat URL tried first");
  assert.equal(a57.groupName, "Galaxy A57 5G");
  assert.equal(a57.tradeInDiscountPrice, undefined, "the A57 page has no tradeInDiscountPrice");
  assert.equal(a57.tradeInText, undefined, "the A57 page has no tradeInText");
  assert.equal(a57.eipUse, "Y");
  assert.equal(a57.eipMonth, "36");
  assert.equal(a57.products.length, 8);
  const gray128 = a57.products.find((s) => s.modelCode === "SM-A576BZABEUE")!;
  assert.deepEqual([gray128.price, gray128.live?.price?.value, gray128.live?.promotionPrice?.value, gray128.live?.stock?.stockLevelStatus], ["589.91", 589.91, undefined, "inStock"]);
  const gray256 = a57.products.find((s) => s.modelCode === "SM-A576BZADEUE")!;
  assert.deepEqual([gray256.price, gray256.live?.price?.value, gray256.live?.promotionPrice?.value, gray256.live?.stock?.stockLevelStatus], ["669.9", 669.9, undefined, "inStock"]);
  assert.deepEqual(gray256.live?.taxInfos?.map((t) => [t.code, t.value]), [["gr-weee-tax", 0.03], ["gr-rb-tax", 0.34], ["gr-vat-tax", 24]]);
  const navy256 = a57.products.find((s) => s.modelCode === "SM-A576BDBDEUE")!;
  assert.deepEqual([navy256.price, navy256.live?.price?.value, navy256.live?.promotionPrice?.value, navy256.live?.stock?.stockLevelStatus], ["669.9", 669.9, undefined, "outOfStock"]);
  const navy128 = a57.products.find((s) => s.modelCode === "SM-A576BDBBEUE")!;
  assert.deepEqual([navy128.price, navy128.live?.price?.value, navy128.live?.stock?.stockLevelStatus], ["589.91", 589.91, "inStock"]);
});

test("gr per-SKU pages: A17 5G Black 128 GB is 299 € inStock and Black 256 GB is 459 € inStock, offer and Toko agree; A57 Navy 256 GB's page offer says inStock but Toko says outOfStock; S26 FE per-SKU pages carry a schema.org Product in Greece", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZABEUE", "SM-A175FZKBEUE", "SM-A175FZKEEUE", "SM-A175FLBBEUE", "SM-A176BZAAEUE", "SM-A176BZADEUE", "SM-A176BZBAEUE", "SM-A176BZBDEUE", "SM-A176BZKAEUE", "SM-A176BZKDEUE"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBEUE", "SM-A576BDBDEUE", "SM-A576BLBBEUE", "SM-A576BLBDEUE", "SM-A576BZABEUE", "SM-A576BZADEUE", "SM-A576BZVBEUE", "SM-A576BZVDEUE"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKAEUE");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual([a17.offers?.price, a17.offers?.availability], ["299", "inStock"]);
  assert.deepEqual([a17.live?.price?.value, a17.live?.stock?.stockLevelStatus], [299, "inStock"]);
  const a17_256 = await svc.getSkuPage("SM-A176BZKDEUE");
  assert.deepEqual([a17_256.offers?.price, a17_256.offers?.availability], ["459", "inStock"]);
  assert.deepEqual([a17_256.live?.price?.value, a17_256.live?.stock?.stockLevelStatus], [459, "inStock"]);
  const a57navy = await svc.getSkuPage("SM-A576BDBDEUE");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.deepEqual([a57navy.offers?.price, a57navy.offers?.availability], ["669.9", "inStock"], "the page offer says inStock, but BC_GROUP and Toko say outOfStock");
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.stock?.stockLevelStatus], [669.9, "outOfStock"]);
  const feBlue = await svc.getSkuPage("SM-S741BZVDEUE");
  assert.equal(feBlue.name, "Galaxy S26 FE");
  assert.deepEqual([feBlue.offers?.price, feBlue.offers?.availability], ["798.99", "inStock"]);
  assert.deepEqual([feBlue.live?.price?.value, feBlue.live?.stock?.stockLevelStatus], [798.99, "inStock"]);
  const feGraphite256 = await svc.getSkuPage("SM-S741BZKGEUE");
  assert.deepEqual([feGraphite256.offers?.price, feGraphite256.offers?.availability], ["899", "inStock"]);
  assert.deepEqual([feGraphite256.live?.price?.value, feGraphite256.live?.stock?.stockLevelStatus], [899, "inStock"]);
});

test("gr extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout, the exchange API and the CDN Toko hosts are not reachable", async () => {
  const ext = createGrSamsungExtension({ fetch: routedFetch(grRoutes()).fetch });
  assert.equal(ext.name, "samsung_gr");
  assert.match(SAMSUNG_GR_NAMESPACE.instructions, /24 % VAT/);
  assert.match(SAMSUNG_GR_NAMESPACE.instructions, /Foxway/);
  const { svc } = service();
  const tools = createGrSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_gr_search", "samsung_gr_get_product", "samsung_gr_search_sku_pages", "samsung_gr_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 8);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/gr/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLGGEUE",
    "https://shop.samsung.com/gr/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/gr/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/gr/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/grc/trade-in/sku-devices/gr/SM-F776BLGGEUE",
    "https://p1.ecom.samsung.com/v1/exchange/api/gr/trade-in/sku-devices/gr/SM-F776BLGGEUE",
    "https://p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/sku-devices/gr/SM-F776BLGGEUE",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/gr/products?productCodes=SM-F776BLGGEUE&fields=SIMPLE_INFO",
    "https://p1-smn3-api-cdn.shop.samsung.com/tokocommercewebservices/v2/gr/products?productCodes=SM-F776BLGGEUE&fields=SIMPLE_INFO",
    "https://www.samsung.com/in/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
