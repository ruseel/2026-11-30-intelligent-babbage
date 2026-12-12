import { test } from "node:test";
import assert from "node:assert/strict";
import { createThSamsungExtension, createThSamsungTools, ThSamsungService, SAMSUNG_TH_NAMESPACE } from "../src/markets/th/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { TH_ROOT, thRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = thRoutes()) {
  const f = routedFetch(routes);
  return { svc: new ThSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("th family index: the A57 family buy page is listed in the im-sitemap; A17 /buy/ pages are skipped, their plain pages are SKU pages", () => {
  const idx = familyIndex(AEM_TOKO_SITES.th, [
    `${TH_ROOT}smartphones/galaxy-a57/buy/`,
    `${TH_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkjthl/buy/`,
    `${TH_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkjthl/`,
    `${TH_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-128gb-sm-s741bzvbthl/`,
    `${TH_ROOT}smartphones/galaxy-a/`,
    `${TH_ROOT}smartphones/galaxy-s24/reviews/`,
    `${TH_ROOT}smartphones/rewarded-reviews/`,
    `${TH_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKJTHL", "SM-S741BZVBTHL"]);
});

test("th search: the A57 family buy page is listed in the im-sitemap, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${TH_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${TH_ROOT}smartphones/galaxy-a57/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /7 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "6 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${TH_ROOT}sitemap.xml`, `${TH_ROOT}b2c-sitemap.xml`, `${TH_ROOT}top_sitemap.xml`, `${TH_ROOT}im-sitemap.xml`, TH_ROOT], "business and support maps are not read");
});

test("th search: Thai words map to slug words", async () => {
  const { svc } = service();
  const tab = await svc.search("แท็บเล็ต");
  assert.equal(tab.hits[0]?.family, "galaxy-tab-s10-fe");
  const watch = await svc.search("นาฬิกา");
  assert.equal(watch.hits[0]?.family, "galaxy-watch9");
  const buds = await svc.search("หูฟัง");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("th getProduct: Flip8 256 GB is ฿42,900 inStock in all colours; 512 GB Mint and Pink have no online price; 7 % VAT; trade-in headline ฿25,200", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${TH_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "25200");
  assert.equal(p.tradeInText, undefined, "TH buy pages carry no tradeInText, only the headline amount");
  assert.equal(p.eipUse, "Y");
  assert.equal(p.eipMonth, "10");
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGATHL")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Mint"]);
  assert.deepEqual([mint.price, mint.live?.price?.value, mint.live?.stock?.stockLevelStatus], ["42900", 42900, "inStock"]);
  assert.deepEqual(mint.live?.taxInfos, [{ code: "th-vat-tax", value: 7, absolute: false }]);
  assert.equal(mint.live?.lowestInstallmentAmount, "715.00");
  const mint512 = p.products.find((s) => s.modelCode === "SM-F776BLGETHL")!;
  assert.equal(mint512.price, undefined, "Mint 512 GB has no page price and Toko answers a skeleton entry for it");
  assert.equal(mint512.live, undefined);
  const graphite512 = p.products.find((s) => s.modelCode === "SM-F776BZKETHL")!;
  assert.deepEqual([graphite512.price, graphite512.live?.price?.value, graphite512.live?.stock?.stockLevelStatus], ["50900", 50900, "inStock"]);
  const byColor = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "mint" } });
  assert.deepEqual(byColor.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BLGATHL", 42900, "inStock"], ["SM-F776BLGETHL", undefined, undefined]]);
  assert.equal(byColor.skuCount, 8);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 4, "Mint, Pink, Graphite and Cream 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Mint (mint)", "Pink (pink)", "Graphite (graphite)", "Cream (cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("th getProduct: S26 FE is a model option of the galaxy-s26 buy page with promotion prices; S26 512 GB only White is priced; Pink Gold has no price anywhere", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "Galaxy S26");
  assert.equal(s26.tradeInDiscountPrice, "25200");
  assert.equal(s26.outOfStockMsg, "สินค้าหมด");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGCTHL", "28900", 28900, 24900, "inStock"],
    ["SM-S741BZKCTHL", "28900", 28900, 24900, "inStock"],
    ["SM-S741BZVCTHL", "28900", 28900, 24900, "inStock"],
  ]);
  const fe128 = s26.products.find((s) => s.modelCode === "SM-S741BLGBTHL")!;
  assert.deepEqual([fe128.price, fe128.live?.price?.value, fe128.live?.promotionPrice?.value], ["24900", 24900, 20900]);
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZSBTHL")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value, s26plus.live?.promotionPrice?.value], ["45900", 45900, 31900]);
  assert.deepEqual(s26plus.live?.taxInfos, [{ code: "th-vat-tax", value: 7, absolute: false }]);
  const s26plus512violet = s26.products.find((s) => s.modelCode === "SM-S947BZVCTHL")!;
  assert.deepEqual([s26plus512violet.price, s26plus512violet.live?.price?.value, s26plus512violet.live?.promotionPrice?.value], ["53900", 53900, 39900]);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZSCTHL")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value, s26base.live?.promotionPrice?.value, s26base.live?.stock?.stockLevelStatus], ["38900", 38900, 29900, "inStock"]);
  const s26_512 = s26.products.find((s) => s.modelCode === "SM-S942BZSQTHL")!;
  assert.equal(s26_512.price, undefined, "S26 512 GB Silver Shadow has no page price and Toko does not list it");
  assert.equal(s26_512.live, undefined);
  const s26_512_white = s26.products.find((s) => s.modelCode === "SM-S942BZWQTHL")!;
  assert.deepEqual([s26_512_white.price, s26_512_white.live?.price?.value, s26_512_white.live?.promotionPrice?.value], ["46900", 46900, 32900]);
  const pink = s26.products.find((s) => s.modelCode === "SM-S942BZDCTHL")!;
  assert.equal(pink.price, undefined, "S26 256 GB Pink Gold has no page price and Toko does not list it");
  assert.equal(pink.live, undefined);
});

test("th getProduct: S26 Ultra 256/512 GB have promotion prices except Pink Gold; 1 TB has no online price", async () => {
  const { svc } = service();
  const u = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(u.groupName, "Galaxy S26 Ultra");
  assert.equal(u.tradeInDiscountPrice, "25200");
  assert.equal(u.products.length, 18);
  const ultra256 = u.products.find((s) => s.modelCode === "SM-S948BZSBTHL")!;
  assert.deepEqual([ultra256.price, ultra256.live?.price?.value, ultra256.live?.promotionPrice?.value, ultra256.live?.stock?.stockLevelStatus], ["50900", 50900, 43900, "inStock"]);
  const ultra512 = u.products.find((s) => s.modelCode === "SM-S948BZSCTHL")!;
  assert.deepEqual([ultra512.price, ultra512.live?.price?.value, ultra512.live?.promotionPrice?.value], ["58900", 58900, 51900]);
  const tb = u.products.find((s) => s.modelCode === "SM-S948BZSQTHL")!;
  assert.equal(tb.price, undefined, "S26 Ultra 1 TB has no page price and Toko does not list it");
  assert.equal(tb.live, undefined);
  const pink = u.products.find((s) => s.modelCode === "SM-S948BZDBTHL")!;
  assert.equal(pink.price, undefined, "S26 Ultra 256 GB Pink Gold has no page price and Toko does not list it");
  assert.equal(pink.live, undefined);
});

test("th getProduct: A57 5G 8 GB variants are inStock with promos; 12 GB 256 GB Navy and Gray are ฿22,999 outOfStock; Lilac 12 GB has no price; trade-in headline ฿12,700", async () => {
  const { svc } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57" });
  assert.equal(a57.tradeInDiscountPrice, "12700");
  assert.equal(a57.eipUse, "Y");
  assert.equal(a57.eipMonth, "6");
  assert.equal(a57.products.length, 12);
  const gray128 = a57.products.find((s) => s.modelCode === "SM-A576BZAQTHL")!;
  assert.deepEqual([gray128.price, gray128.live?.price?.value, gray128.live?.promotionPrice?.value, gray128.live?.stock?.stockLevelStatus], ["17999", 17999, 16999, "inStock"]);
  const gray256_8 = a57.products.find((s) => s.modelCode === "SM-A576BZASTHL")!;
  assert.deepEqual([gray256_8.price, gray256_8.live?.price?.value, gray256_8.live?.promotionPrice?.value, gray256_8.live?.stock?.stockLevelStatus], ["19999", 19999, 18999, "inStock"]);
  const navy256_12 = a57.products.find((s) => s.modelCode === "SM-A576BDBTTHL")!;
  assert.deepEqual([navy256_12.price, navy256_12.live?.price?.value, navy256_12.live?.promotionPrice, navy256_12.live?.stock?.stockLevelStatus], ["22999", 22999, undefined, "outOfStock"]);
  const lilac256_12 = a57.products.find((s) => s.modelCode === "SM-A576BZVTTHL")!;
  assert.equal(lilac256_12.price, undefined, "A57 Lilac 12 GB 256 GB has no page price and Toko does not list it");
  assert.equal(lilac256_12.live, undefined);
  const gray512 = a57.products.find((s) => s.modelCode === "SM-A576BZAUTHL")!;
  assert.deepEqual([gray512.price, gray512.live?.price?.value, gray512.live?.stock?.stockLevelStatus], ["27999", 27999, "outOfStock"]);
  const navy512 = a57.products.find((s) => s.modelCode === "SM-A576BDBUTHL")!;
  assert.equal(navy512.price, undefined, "A57 Navy 12 GB 512 GB has no page price and Toko does not list it");
  assert.equal(navy512.live, undefined);
});

test("th per-SKU pages: A17 Black 128 GB is ฿10,999 / promo ฿8,999 inStock; A17 Black 256 GB has a page offer but no Toko entry; S26 FE Blueberry 128 GB's page offer is the promotion price", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A176BZBJTHL", "SM-A176BZBKTHL", "SM-A176BZKJTHL", "SM-A176BZKKTHL"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBQTHL", "SM-A576BDBSTHL", "SM-A576BDBTTHL", "SM-A576BDBUTHL", "SM-A576BZAQTHL", "SM-A576BZASTHL", "SM-A576BZATTHL", "SM-A576BZAUTHL", "SM-A576BZVQTHL", "SM-A576BZVSTHL", "SM-A576BZVTTHL", "SM-A576BZVUTHL"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKJTHL");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual([a17.offers?.price, a17.offers?.availability], ["8999", "inStock"], "the page offer is the promotion price, not the ฿10,999 list price");
  assert.deepEqual([a17.live?.price?.value, a17.live?.promotionPrice?.value, a17.live?.stock?.stockLevelStatus], [10999, 8999, "inStock"]);
  const a17_256 = await svc.getSkuPage("SM-A176BZKKTHL");
  assert.deepEqual([a17_256.offers?.price, a17_256.offers?.availability], ["9999", "outOfStock"]);
  assert.equal(a17_256.live, undefined, "Toko does not list the 256 GB code even though the page embeds an offer");
  assert.ok(a17_256.liveFetchedAt);
  const a57navy = await svc.getSkuPage("SM-A576BDBTTHL");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.deepEqual([a57navy.offers?.price, a57navy.offers?.availability], ["22999", "outOfStock"]);
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.stock?.stockLevelStatus], [22999, "outOfStock"]);
  const fe = await svc.getSkuPage("SM-S741BZVBTHL");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["20900", "inStock"], "the page offer is the promotion price, not the ฿24,900 list price");
  assert.deepEqual([fe.live?.price?.value, fe.live?.promotionPrice?.value, fe.live?.stock?.stockLevelStatus], [24900, 20900, "inStock"]);
});

test("th extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createThSamsungExtension({ fetch: routedFetch(thRoutes()).fetch });
  assert.equal(ext.name, "samsung_th");
  assert.match(SAMSUNG_TH_NAMESPACE.instructions, /7 % VAT/);
  assert.match(SAMSUNG_TH_NAMESPACE.instructions, /25,200/);
  const { svc } = service();
  const tools = createThSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_th_search", "samsung_th_get_product", "samsung_th_search_sku_pages", "samsung_th_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 8);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/th/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLGATHL",
    "https://shop.samsung.com/th/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/th/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/th/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/tha/trade-in/sku-devices/th/SM-F776BZKATHL",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/th/products?productCodes=SM-F776BLGATHL&fields=SIMPLE_INFO",
    "https://www.samsung.com/in/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
