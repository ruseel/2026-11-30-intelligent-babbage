import { test } from "node:test";
import assert from "node:assert/strict";
import { createHuSamsungExtension, createHuSamsungTools, HuSamsungService, SAMSUNG_HU_NAMESPACE } from "../src/markets/hu/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { HU_ROOT, huRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = huRoutes()) {
  const f = routedFetch(routes);
  return { svc: new HuSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-13T00:00:00Z") }), asked: f.asked };
}

test("hu family index: the A57 family buy page is under the galaxy-a series in the im-sitemap; A17 /buy/ pages are skipped, their plain pages are SKU pages", () => {
  const idx = familyIndex(AEM_TOKO_SITES.hu, [
    `${HU_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${HU_ROOT}smartphones/galaxy-a/galaxy-a57-5g/`,
    `${HU_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/buy/`,
    `${HU_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`,
    `${HU_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-128gb-sm-s741bzvdeue/`,
    `${HU_ROOT}smartphones/galaxy-a/`,
    `${HU_ROOT}smartphones/galaxy-s24/reviews/`,
    `${HU_ROOT}smartphones/rewarded-reviews/`,
    `${HU_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKAEUE", "SM-S741BZVDEUE"]);
});

test("hu search: the A57 family buy page is under the galaxy-a series, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${HU_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${HU_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /10 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "9 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${HU_ROOT}sitemap.xml`, `${HU_ROOT}b2c-sitemap.xml`, `${HU_ROOT}top_sitemap.xml`, `${HU_ROOT}im-sitemap.xml`, HU_ROOT], "business and support maps are not read");
});

test("hu search: Hungarian words map to slug words", async () => {
  const { svc } = service();
  const flip = await svc.search("flip 8");
  assert.equal(flip.hits[0]?.family, "galaxy-z-flip8");
  assert.ok((await svc.search("flip")).hits.some((h) => h.family === "galaxy-z-flip8"), "flip finds the Flip8 family (flip7 ranks first on the bare word)");
  const tab = await svc.search("táblagép");
  assert.ok(tab.hits.some((h) => h.family === "galaxy-tab-s10"), "táblagép finds the Tab S10 family");
  const buds = await svc.search("fülhallgató");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("hu getProduct: Flip8 256 GB Pink is 499,990 Ft inStock and 512 GB is 569,990 Ft inStock; no promotion price; 27 % VAT; no trade-in headline", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${HU_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.groupName, "HU_B8");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, undefined, "the HU pages carry no tradeInDiscountPrice");
  assert.equal(p.tradeInText, undefined, "the HU pages carry no tradeInText");
  assert.equal(p.eipUse, "Y");
  assert.equal(p.eipMonth, "36");
  assert.equal(p.products.length, 5);
  const pink = p.products.find((s) => s.modelCode === "SM-F776BLIGEUE")!;
  assert.deepEqual(pink.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Rózsaszín"]);
  assert.deepEqual([pink.price, pink.live?.price?.value, pink.live?.promotionPrice?.value, pink.live?.stock?.stockLevelStatus], ["499990", 499990, undefined, "inStock"]);
  assert.deepEqual(pink.live?.taxInfos, [{ code: "hu-vat-tax", value: 27, absolute: false }]);
  const pink512 = p.products.find((s) => s.modelCode === "SM-F776BLIHEUE")!;
  assert.deepEqual([pink512.price, pink512.live?.price?.value, pink512.live?.promotionPrice?.value, pink512.live?.stock?.stockLevelStatus], ["569990", 569990, undefined, "inStock"]);
  const graphite512 = p.products.find((s) => s.modelCode === "SM-F776BZKHEUE")!;
  assert.deepEqual([graphite512.price, graphite512.live?.price?.value, graphite512.live?.stock?.stockLevelStatus], ["569990", 569990, "inStock"]);
  const byColor = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "pink" } });
  assert.deepEqual(byColor.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BLIGEUE", 499990, "inStock"], ["SM-F776BLIHEUE", 569990, "inStock"]]);
  assert.equal(byColor.skuCount, 5);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 2, "Pink and Graphite 512 GB are listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Rózsaszín (Pink)", "Grafit (Graphite)", "Krém (Cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("hu getProduct: S26 256 GB Black has no page price and no Toko entry; S26 256 GB Sky Blue is outOfStock on the page but inStock in Toko; S26+ 256 GB Pink Gold has no page price; S26 FE 256 GB Graphite is 349,990 Ft inStock, 512 GB Blueberry is 429,990 Ft outOfStock", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "HU_M1/M2");
  assert.equal(s26.tradeInDiscountPrice, undefined);
  assert.equal(s26.tradeInText, undefined);
  assert.equal(s26.eipUse, "Y");
  assert.equal(s26.eipMonth, "36");
  assert.equal(s26.products.length, 30);
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGGEUE", "349990", 349990, undefined, "inStock"],
    ["SM-S741BZKGEUE", "349990", 349990, undefined, "inStock"],
    ["SM-S741BZVGEUE", "349990", 349990, undefined, "inStock"],
  ]);
  const fe128 = s26.products.find((s) => s.modelCode === "SM-S741BZKDEUE")!;
  assert.deepEqual([fe128.price, fe128.live?.price?.value, fe128.live?.promotionPrice?.value, fe128.live?.stock?.stockLevelStatus], ["309990", 309990, undefined, "inStock"]);
  const fe512blue = s26.products.find((s) => s.modelCode === "SM-S741BZVIEUE")!;
  assert.deepEqual([fe512blue.price, fe512blue.live?.price?.value, fe512blue.live?.promotionPrice?.value, fe512blue.live?.stock?.stockLevelStatus], ["429990", 429990, undefined, "outOfStock"]);
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZKDEUE")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value, s26plus.live?.promotionPrice?.value, s26plus.live?.stock?.stockLevelStatus], ["519990", 519990, undefined, "inStock"]);
  assert.deepEqual(s26plus.live?.taxInfos, [{ code: "hu-vat-tax", value: 27, absolute: false }]);
  const s26plusPink256 = s26.products.find((s) => s.modelCode === "SM-S947BZDDEUE")!;
  assert.equal(s26plusPink256.price, undefined, "S26+ 256 GB Pink Gold has no page price");
  assert.equal(s26plusPink256.live, undefined, "and no Toko entry");
  const s26black256 = s26.products.find((s) => s.modelCode === "SM-S942BZKGEUE")!;
  assert.equal(s26black256.price, undefined, "S26 256 GB Black has no page price");
  assert.equal(s26black256.live, undefined, "and no Toko entry");
  const s26sky256 = s26.products.find((s) => s.modelCode === "SM-S942BLBGEUE")!;
  assert.deepEqual([s26sky256.price, s26sky256.stockLevelStatus, s26sky256.live?.price?.value, s26sky256.live?.stock?.stockLevelStatus], ["419990", "outOfStock", 419990, "inStock"], "the page says outOfStock, Toko says inStock");
  const s26_512 = s26.products.find((s) => s.modelCode === "SM-S942BZKHEUE")!;
  assert.deepEqual([s26_512.price, s26_512.live?.price?.value, s26_512.live?.promotionPrice?.value, s26_512.live?.stock?.stockLevelStatus], ["499990", 499990, undefined, "inStock"], "Black 512 GB");
});

test("hu getProduct: S26 Ultra 256 GB is 599,990 Ft (Cobalt Violet outOfStock, White inStock); 512 GB is 679,990 Ft inStock; 1 TB Black is 799,990 Ft inStock; Silver Shadow 256 GB has no page price", async () => {
  const { svc } = service();
  const u = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(u.groupName, "HU_M3");
  assert.equal(u.tradeInDiscountPrice, undefined);
  assert.equal(u.tradeInText, undefined);
  assert.equal(u.products.length, 10);
  const ultra256white = u.products.find((s) => s.modelCode === "SM-S948BZWDEUE")!;
  assert.deepEqual([ultra256white.price, ultra256white.live?.price?.value, ultra256white.live?.promotionPrice?.value, ultra256white.live?.stock?.stockLevelStatus], ["599990", 599990, undefined, "inStock"]);
  const ultra256cobalt = u.products.find((s) => s.modelCode === "SM-S948BZVDEUE")!;
  assert.deepEqual([ultra256cobalt.price, ultra256cobalt.live?.price?.value, ultra256cobalt.live?.stock?.stockLevelStatus], ["599990", 599990, "outOfStock"]);
  const ultra512 = u.products.find((s) => s.modelCode === "SM-S948BZKGEUE")!;
  assert.deepEqual([ultra512.price, ultra512.live?.price?.value, ultra512.live?.promotionPrice?.value, ultra512.live?.stock?.stockLevelStatus], ["679990", 679990, undefined, "inStock"]);
  const tb = u.products.find((s) => s.modelCode === "SM-S948BZKHEUE")!;
  assert.deepEqual([tb.price, tb.live?.price?.value, tb.live?.promotionPrice?.value, tb.live?.stock?.stockLevelStatus], ["799990", 799990, undefined, "inStock"]);
  const silver256 = u.products.find((s) => s.modelCode === "SM-S948BZSGEUE")!;
  assert.equal(silver256.price, undefined, "S26 Ultra 256 GB Silver Shadow has no page price");
  assert.equal(silver256.live, undefined, "and no Toko entry");
});

test("hu getProduct: A57 5G Gray 256 GB is 254,991 Ft inStock with no promotion price; Navy 512 GB is 349,990 Ft inStock; no trade-in headline on the A57 page", async () => {
  const { svc, asked } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.url, `${HU_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.ok(asked.includes(`${HU_ROOT}smartphones/galaxy-a57-5g/buy/`), "flat URL tried first");
  assert.equal(a57.groupName, "HU_A57_5G");
  assert.equal(a57.tradeInDiscountPrice, undefined, "the A57 page has no tradeInDiscountPrice");
  assert.equal(a57.tradeInText, undefined, "the A57 page has no tradeInText");
  assert.equal(a57.eipUse, "Y");
  assert.equal(a57.eipMonth, "36");
  assert.equal(a57.products.length, 10);
  const gray128 = a57.products.find((s) => s.modelCode === "SM-A576BZABEUE")!;
  assert.deepEqual([gray128.price, gray128.live?.price?.value, gray128.live?.promotionPrice?.value, gray128.live?.stock?.stockLevelStatus], ["224989", 224989, undefined, "inStock"]);
  const gray256 = a57.products.find((s) => s.modelCode === "SM-A576BZADEUE")!;
  assert.deepEqual(gray256.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "256GB｜8GB", "Király szürke"]);
  assert.deepEqual([gray256.price, gray256.live?.price?.value, gray256.live?.promotionPrice?.value, gray256.live?.stock?.stockLevelStatus], ["254991", 254991, undefined, "inStock"]);
  assert.deepEqual(gray256.live?.taxInfos, [{ code: "hu-vat-tax", value: 27, absolute: false }]);
  const navy256 = a57.products.find((s) => s.modelCode === "SM-A576BDBDEUE")!;
  assert.deepEqual([navy256.price, navy256.live?.price?.value, navy256.live?.promotionPrice?.value, navy256.live?.stock?.stockLevelStatus], ["254991", 254991, undefined, "inStock"]);
  const navy512 = a57.products.find((s) => s.modelCode === "SM-A576BDBHEUE")!;
  assert.deepEqual([navy512.price, navy512.live?.price?.value, navy512.live?.stock?.stockLevelStatus], ["349990", 349990, "inStock"]);
  const icy128 = a57.products.find((s) => s.modelCode === "SM-A576BLBBEUE")!;
  assert.deepEqual([icy128.price, icy128.live?.price?.value, icy128.live?.stock?.stockLevelStatus], ["224989", 224989, "inStock"]);
});

test("hu per-SKU pages: A17 5G Black 256 GB has a page offer of 179,989 Ft inStock and Toko lists it at the same price; Gray 256 GB has no offer and no Toko entry; A57 Gray 256 GB's page offer is the list price; S26 FE Blueberry 128 GB has a page offer of 309,990 Ft inStock", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A176BZAAEUE", "SM-A176BZADEUE", "SM-A176BZBAEUE", "SM-A176BZBDEUE", "SM-A176BZKAEUE", "SM-A176BZKDEUE"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBEUE", "SM-A576BDBDEUE", "SM-A576BDBHEUE", "SM-A576BLBBEUE", "SM-A576BLBDEUE", "SM-A576BZABEUE", "SM-A576BZADEUE", "SM-A576BZAHEUE", "SM-A576BZVBEUE", "SM-A576BZVDEUE"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKAEUE");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual([a17.offers?.price, a17.offers?.availability], ["119990", "inStock"]);
  assert.deepEqual([a17.live?.price?.value, a17.live?.promotionPrice?.value, a17.live?.stock?.stockLevelStatus], [119990, undefined, "inStock"]);
  assert.ok(a17.liveFetchedAt);
  const a17_256 = await svc.getSkuPage("SM-A176BZKDEUE");
  assert.deepEqual([a17_256.offers?.price, a17_256.offers?.availability], ["179989", "inStock"]);
  assert.deepEqual([a17_256.live?.price?.value, a17_256.live?.promotionPrice?.value, a17_256.live?.stock?.stockLevelStatus], [179989, undefined, "inStock"]);
  const a17_gray256 = await svc.getSkuPage("SM-A176BZADEUE");
  assert.equal(a17_gray256.offers, undefined, "the Gray 256 GB per-SKU page embeds a Product with a sku but no offer");
  assert.equal(a17_gray256.live, undefined, "Toko has no entry for Gray 256 GB");
  const a57gray = await svc.getSkuPage("SM-A576BZADEUE");
  assert.equal(a57gray.name, "Galaxy A57 5G");
  assert.deepEqual([a57gray.offers?.price, a57gray.offers?.availability], ["254991", "inStock"], "the page offer is the list price: HU has no promotion price");
  assert.deepEqual([a57gray.live?.price?.value, a57gray.live?.promotionPrice?.value, a57gray.live?.stock?.stockLevelStatus], [254991, undefined, "inStock"]);
  const fe = await svc.getSkuPage("SM-S741BZVDEUE");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["309990", "inStock"], "unlike KZ, the HU S26 FE per-SKU page carries a schema.org Product with an offer");
  assert.deepEqual([fe.live?.price?.value, fe.live?.stock?.stockLevelStatus], [309990, "inStock"]);
});

test("hu extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout, the exchange API and the CDN Toko hosts are not reachable", async () => {
  const ext = createHuSamsungExtension({ fetch: routedFetch(huRoutes()).fetch });
  assert.equal(ext.name, "samsung_hu");
  assert.match(SAMSUNG_HU_NAMESPACE.instructions, /27 % VAT/);
  assert.match(SAMSUNG_HU_NAMESPACE.instructions, /499,990/);
  const { svc } = service();
  const tools = createHuSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_hu_search", "samsung_hu_get_product", "samsung_hu_search_sku_pages", "samsung_hu_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 5);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/hu/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLIGEUE",
    "https://shop.samsung.com/hu/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/hu/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/hu/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/hun/trade-in/sku-devices/hu/SM-F776BLIGEUE",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/hu/products?productCodes=SM-F776BLIGEUE&fields=SIMPLE_INFO",
    "https://p1-smn3-api-cdn.shop.samsung.com/tokocommercewebservices/v2/hu/products?productCodes=SM-F776BLIGEUE&fields=SIMPLE_INFO",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
