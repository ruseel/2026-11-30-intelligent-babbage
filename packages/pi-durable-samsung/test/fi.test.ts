import { test } from "node:test";
import assert from "node:assert/strict";
import { createFiSamsungExtension, createFiSamsungTools, FiSamsungService, SAMSUNG_FI_NAMESPACE } from "../src/markets/fi/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { FI_ROOT, fiRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = fiRoutes()) {
  const f = routedFetch(routes);
  return { svc: new FiSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("fi family index: the A57 family buy page is listed in the im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.fi, [
    `${FI_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${FI_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzabeub/buy/`,
    `${FI_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzabeub/`,
    `${FI_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaaeub/`,
    `${FI_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeub/`,
    `${FI_ROOT}smartphones/galaxy-a/`,
    `${FI_ROOT}smartphones/galaxy-s24/reviews/`,
    `${FI_ROOT}smartphones/rewarded-reviews/`,
    `${FI_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZABEUB", "SM-A176BZAAEUB", "SM-S741BZVGEUB"]);
});

test("fi search: the A57 family buy page is listed in the im-sitemap, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${FI_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${FI_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /7 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "6 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${FI_ROOT}sitemap.xml`, `${FI_ROOT}b2c-sitemap.xml`, `${FI_ROOT}top_sitemap.xml`, `${FI_ROOT}im-sitemap.xml`, FI_ROOT], "business and support maps are not read");
});

test("fi search: Finnish words map to slug words", async () => {
  const { svc } = service();
  const tab = await svc.search("tabletti");
  assert.equal(tab.hits[0]?.family, "galaxy-tab-s10");
  const watch = await svc.search("kello");
  assert.equal(watch.hits[0]?.family, "galaxy-watch9");
  const buds = await svc.search("kuulokkeet");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("fi getProduct: Flip8 256 GB is 1 369 € inStock in all colours except Cream (outOfStock); 512 GB Mint has no online price; 25.5 % ALV; trade-in headline 872 €", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${FI_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "872");
  assert.equal(p.tradeInText, undefined, "FI buy pages carry no tradeInText, only the headline amount");
  assert.equal(p.eipUse, "N");
  assert.equal(p.eipMonth, "12");
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGGEUB")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256Gt | 12Gt", "Mint"]);
  assert.deepEqual([mint.price, mint.live?.price?.value, mint.live?.stock?.stockLevelStatus], ["1369", 1369, "inStock"]);
  assert.deepEqual(mint.live?.taxInfos, [{ code: "fi-vat-tax", value: 25.5, absolute: false }]);
  assert.equal(mint.live?.promotionPrice, undefined, "no promotion price on any Flip8 SKU");
  const graphite = p.products.find((s) => s.modelCode === "SM-F776BZKGEUB")!;
  assert.equal(graphite.live?.lowestInstallmentAmount, "39.99");
  const mint512 = p.products.find((s) => s.modelCode === "SM-F776BLGHEUB")!;
  assert.equal(mint512.price, undefined, "Mint 512 GB has no page price and Toko answers a skeleton entry for it");
  assert.equal(mint512.live, undefined);
  const graphite512 = p.products.find((s) => s.modelCode === "SM-F776BZKHEUB")!;
  assert.deepEqual([graphite512.price, graphite512.live?.price?.value, graphite512.live?.stock?.stockLevelStatus], ["1569", 1569, "inStock"]);
  const cream256 = p.products.find((s) => s.modelCode === "SM-F776BZWGEUB")!;
  assert.equal(cream256.live?.stock?.stockLevelStatus, "outOfStock");
  const byColor = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "mint" } });
  assert.deepEqual(byColor.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BLGHEUB", undefined, undefined], ["SM-F776BLGGEUB", 1369, "inStock"]]);
  assert.equal(byColor.skuCount, 8);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 4, "Mint, Pink, Graphite and Cream 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Mint", "Pink", "Graphite", "Cream"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("fi getProduct: S26 FE is a model option of the galaxy-s26 buy page with promotion prices; S26 512 GB White and Pink Gold / Silver Shadow have no online price", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "FI_M1/M2");
  assert.equal(s26.tradeInDiscountPrice, "725");
  assert.equal(s26.outOfStockMsg, "Ei varastossa");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256Gt")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGGEUB", "919", 919, 899, "inStock"],
    ["SM-S741BZKGEUB", "919", 919, 899, "inStock"],
    ["SM-S741BZVGEUB", "919", 919, 899, "inStock"],
  ]);
  const fe128 = s26.products.find((s) => s.modelCode === "SM-S741BLGDEUB")!;
  assert.deepEqual([fe128.price, fe128.live?.price?.value, fe128.live?.promotionPrice?.value], ["819", 819, 799]);
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZKDEUB")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value, s26plus.live?.promotionPrice?.value, s26plus.live?.stock?.stockLevelStatus], ["1419", 1419, 999, "inStock"]);
  assert.deepEqual(s26plus.live?.taxInfos, [{ code: "fi-vat-tax", value: 25.5, absolute: false }]);
  const s26plus512violet = s26.products.find((s) => s.modelCode === "SM-S947BZVGEUB")!;
  assert.deepEqual([s26plus512violet.price, s26plus512violet.live?.price?.value, s26plus512violet.live?.promotionPrice?.value, s26plus512violet.live?.stock?.stockLevelStatus], ["1619", 1619, 1199, "lowStock"]);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZKGEUB")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value, s26base.live?.promotionPrice?.value, s26base.live?.stock?.stockLevelStatus], ["1149", 1149, 899, "inStock"]);
  const s26_512 = s26.products.find((s) => s.modelCode === "SM-S942BZSHEUB")!;
  assert.equal(s26_512.price, undefined, "S26 512 GB Silver Shadow has no page price and Toko does not list it");
  assert.equal(s26_512.live, undefined);
  const s26_512_white = s26.products.find((s) => s.modelCode === "SM-S942BZWHEUB")!;
  assert.equal(s26_512_white.price, undefined, "S26 512 GB White has no page price and Toko does not list it");
  assert.equal(s26_512_white.live, undefined);
  const pink = s26.products.find((s) => s.modelCode === "SM-S942BZDGEUB")!;
  assert.equal(pink.price, undefined, "S26 256 GB Pink Gold has no page price and Toko does not list it");
  assert.equal(pink.live, undefined);
});

test("fi getProduct: S26 Ultra 256/512 GB have promotion prices; 1 TB has none, and Pink Gold / Silver Shadow / White 1 TB and Cobalt Violet 512 GB have no online price", async () => {
  const { svc } = service();
  const u = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(u.groupName, "FI_M3");
  assert.equal(u.tradeInDiscountPrice, undefined, "the S26 Ultra page carries no tradeInDiscountPrice headline");
  assert.equal(u.products.length, 18);
  const ultra256 = u.products.find((s) => s.modelCode === "SM-S948BZSDEUB")!;
  assert.deepEqual([ultra256.price, ultra256.live?.price?.value, ultra256.live?.promotionPrice?.value, ultra256.live?.stock?.stockLevelStatus], ["1619", 1619, 1299, "inStock"]);
  const ultra512 = u.products.find((s) => s.modelCode === "SM-S948BZSGEUB")!;
  assert.deepEqual([ultra512.price, ultra512.live?.price?.value, ultra512.live?.promotionPrice?.value], ["1819", 1819, 1499]);
  const tb = u.products.find((s) => s.modelCode === "SM-S948BZSHEUB")!;
  assert.equal(tb.price, undefined, "S26 Ultra 1 TB Silver Shadow has no page price and Toko does not list it");
  assert.equal(tb.live, undefined);
  const tbBlack = u.products.find((s) => s.modelCode === "SM-S948BZKHEUB")!;
  assert.deepEqual([tbBlack.price, tbBlack.live?.price?.value, tbBlack.live?.promotionPrice], ["2219", 2219, undefined], "1 TB has a list price but no promotion price");
  const violet512 = u.products.find((s) => s.modelCode === "SM-S948BZVGEUB")!;
  assert.equal(violet512.price, undefined, "S26 Ultra 512 GB Cobalt Violet has no page price and Toko does not list it");
  assert.equal(violet512.live, undefined);
});

test("fi getProduct: A57 5G 128 GB is 599 € / promo 449 € and 256 GB is 679,01 € / promo 499 €; Awesome Icyblue 128 GB has no online price", async () => {
  const { svc } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.tradeInDiscountPrice, undefined, "the A57 page carries no tradeInDiscountPrice headline");
  assert.equal(a57.eipUse, "N");
  assert.equal(a57.eipMonth, "12");
  assert.equal(a57.products.length, 8);
  const gray128 = a57.products.find((s) => s.modelCode === "SM-A576BZABEUB")!;
  assert.deepEqual([gray128.price, gray128.live?.price?.value, gray128.live?.promotionPrice?.value, gray128.live?.stock?.stockLevelStatus], ["599", 599, 449, "inStock"]);
  const gray256 = a57.products.find((s) => s.modelCode === "SM-A576BZADEUB")!;
  assert.deepEqual([gray256.price, gray256.live?.price?.value, gray256.live?.promotionPrice?.value, gray256.live?.stock?.stockLevelStatus], ["679.01", 679.01, 499, "inStock"]);
  const navy256 = a57.products.find((s) => s.modelCode === "SM-A576BDBDEUB")!;
  assert.deepEqual([navy256.price, navy256.live?.price?.value, navy256.live?.promotionPrice?.value, navy256.live?.stock?.stockLevelStatus], ["679.01", 679.01, 499, "inStock"]);
  const icy128 = a57.products.find((s) => s.modelCode === "SM-A576BLBBEUB")!;
  assert.equal(icy128.price, undefined, "A57 Awesome Icyblue 128 GB has no page price and Toko does not list it");
  assert.equal(icy128.live, undefined);
});

test("fi per-SKU pages: A17 Black 128 GB is 299 € inStock (lowStock in Toko, no promo); A17 256 GB and A57 Icyblue 128 GB have no offer and no Toko entry; S26 FE Blueberry 128 GB's page offer is the promotion price", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A176BZAAEUB", "SM-A176BZADEUB", "SM-A176BZBAEUB", "SM-A176BZBDEUB", "SM-A176BZKAEUB", "SM-A176BZKDEUB"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBEUB", "SM-A576BDBDEUB", "SM-A576BLBBEUB", "SM-A576BLBDEUB", "SM-A576BZABEUB", "SM-A576BZADEUB", "SM-A576BZVBEUB", "SM-A576BZVDEUB"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKAEUB");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual([a17.offers?.price, a17.offers?.availability], ["299", "inStock"]);
  assert.deepEqual([a17.live?.price?.value, a17.live?.promotionPrice, a17.live?.stock?.stockLevelStatus], [299, undefined, "lowStock"]);
  const a17_256 = await svc.getSkuPage("SM-A176BZADEUB");
  assert.equal(a17_256.offers, undefined, "the Gray 256 GB page embeds a Product with no offer");
  assert.equal(a17_256.live, undefined, "Toko does not list the 256 GB code");
  assert.ok(a17_256.liveFetchedAt);
  const a57navy = await svc.getSkuPage("SM-A576BDBDEUB");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.deepEqual([a57navy.offers?.price, a57navy.offers?.availability], ["499", "inStock"], "the page offer is the promotion price, not the 679,01 € list price");
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.promotionPrice?.value, a57navy.live?.stock?.stockLevelStatus], [679.01, 499, "inStock"]);
  const a57icy = await svc.getSkuPage("SM-A576BLBBEUB");
  assert.equal(a57icy.offers, undefined, "the Icyblue 128 GB page embeds a Product with no offer");
  assert.equal(a57icy.live, undefined);
  const fe = await svc.getSkuPage("SM-S741BZVDEUB");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["799", "inStock"], "the page offer is the promotion price, not the 819 € list price");
  assert.deepEqual([fe.live?.price?.value, fe.live?.promotionPrice?.value, fe.live?.stock?.stockLevelStatus], [819, 799, "inStock"]);
});

test("fi extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createFiSamsungExtension({ fetch: routedFetch(fiRoutes()).fetch });
  assert.equal(ext.name, "samsung_fi");
  assert.match(SAMSUNG_FI_NAMESPACE.instructions, /25\.5 % ALV/);
  assert.match(SAMSUNG_FI_NAMESPACE.instructions, /872/);
  const { svc } = service();
  const tools = createFiSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_fi_search", "samsung_fi_get_product", "samsung_fi_search_sku_pages", "samsung_fi_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 8);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/fi/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLGGEUB",
    "https://shop.samsung.com/fi/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/fi/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/fi/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/fin/trade-in/sku-devices/fi/SM-F776BZKGEUB",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/fi/products?productCodes=SM-F776BLGGEUB&fields=SIMPLE_INFO",
    "https://www.samsung.com/se/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
