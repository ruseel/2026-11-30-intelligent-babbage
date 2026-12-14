import { test } from "node:test";
import assert from "node:assert/strict";
import { createSkSamsungExtension, createSkSamsungTools, SkSamsungService, SAMSUNG_SK_NAMESPACE } from "../src/markets/sk/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { SK_ROOT, skRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = skRoutes()) {
  const f = routedFetch(routes);
  return { svc: new SkSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("sk family index: the A57 family buy page is under the galaxy-a series in the im-sitemap; A17 /buy/ pages are skipped, their plain pages are SKU pages", () => {
  const idx = familyIndex(AEM_TOKO_SITES.sk, [
    `${SK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${SK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/`,
    `${SK_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/buy/`,
    `${SK_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`,
    `${SK_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/`,
    `${SK_ROOT}smartphones/galaxy-a/`,
    `${SK_ROOT}smartphones/galaxy-s24/reviews/`,
    `${SK_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKAEUE", "SM-S741BZVGEUE"]);
});

test("sk search: the Flip8 family slug is galaxy-z-flip8, the A57 family buy page is under the galaxy-a series; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${SK_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(flip8.hits[0]?.family, "galaxy-z-flip8");
  assert.equal((await svc.search("Galaxy Flip8")).hits[0]?.family, "galaxy-z-flip8");
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${SK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /7 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "6 sitemap pages + the home page's duplicate link");
  const a17 = await svc.search("galaxy a17");
  assert.deepEqual(a17.hits, []);
  assert.match(a17.note ?? "", /7 per-SKU pages match it/, "6 A17 phone pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${SK_ROOT}sitemap.xml`, `${SK_ROOT}b2c-sitemap.xml`, `${SK_ROOT}top_sitemap.xml`, `${SK_ROOT}im-sitemap.xml`, SK_ROOT], "business and support maps are not read");
});

test("sk search: Slovak words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("tablet")).hits[0]?.family, "galaxy-tab-s8");
  assert.equal((await svc.search("slúchadlá")).hits[0]?.family, "galaxy-buds4-pro");
  assert.equal((await svc.search("galaxy flip8")).hits[0]?.family, "galaxy-z-flip8");
});

test("sk getProduct: Galaxy Z Flip8 256 GB Mint is 1,329 € / promo 1,249 € inStock; 23 % VAT; trade-in headline 705 €", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${SK_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.groupName, "SK_B8");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "705");
  assert.equal(p.tradeInText, "Odpredaj nám svoje staré zariadenie a ušetri");
  assert.equal(p.eipUse, "Y");
  assert.equal(p.eipMonth, "24");
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGGEUE")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Mint"]);
  assert.deepEqual([mint.price, mint.live?.price?.value, mint.live?.promotionPrice?.value, mint.live?.stock?.stockLevelStatus], ["1329", 1329, 1249, "inStock"]);
  assert.deepEqual(mint.live?.taxInfos, [{ code: "sk-vat-tax", value: 23, absolute: false }]);
  const mint512 = p.products.find((s) => s.modelCode === "SM-F776BLGHEUE")!;
  assert.deepEqual([mint512.price, mint512.live?.price?.value, mint512.live?.promotionPrice?.value, mint512.live?.stock?.stockLevelStatus], ["1539", 1539, 1469, "inStock"]);
  const byColor = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "mint" } });
  assert.deepEqual(byColor.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BLGGEUE", 1329, "inStock"], ["SM-F776BLGHEUE", 1539, "inStock"]]);
  assert.equal(byColor.skuCount, 8);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 4, "Mint, Pink, Graphite and Cream 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Mint", "Pink", "Graphite", "Cream"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-flip9" }), (e: { code?: string }) => e.code === "unknown_family");
});

test("sk getProduct: S26 256 GB Black is 1,129 € / promo 1,069 € inStock; Pink Gold, Silver Shadow and Cobalt Violet have no page price and no Toko entry; S26+ Black 256 GB is 1,379 € / promo 1,299 € outOfStock; S26 FE 256 GB Graphite is 899 € / promo 854 € and Blueberry 256 GB is unpriced; trade-in headline 705 €", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "SK_M1/M2");
  assert.equal(s26.tradeInDiscountPrice, "705");
  assert.equal(s26.tradeInText, "Odpredaj nám svoje staré zariadenie a ušetri");
  assert.equal(s26.products.length, 30);
  const base = s26.products.find((s) => s.modelCode === "SM-S942BZKGEUE")!;
  assert.deepEqual([base.price, base.live?.price?.value, base.live?.promotionPrice?.value, base.live?.stock?.stockLevelStatus], ["1129", 1129, 1069, "inStock"], "Black 256 GB");
  for (const code of ["SM-S942BZDGEUE", "SM-S942BZSGEUE", "SM-S942BZVGEUE"]) {
    const s = s26.products.find((x) => x.modelCode === code)!;
    assert.equal(s.price, undefined, `${code} has no page price`);
    assert.equal(s.live, undefined, "Toko answers a skeleton entry for it");
  }
  const plus = s26.products.find((s) => s.modelCode === "SM-S947BZKDEUE")!;
  assert.deepEqual([plus.price, plus.live?.price?.value, plus.live?.promotionPrice?.value, plus.live?.stock?.stockLevelStatus], ["1379", 1379, 1299, "outOfStock"], "S26+ Black 256 GB");
  const plus512 = s26.products.find((s) => s.modelCode === "SM-S947BZKGEUE")!;
  assert.deepEqual([plus512.price, plus512.live?.price?.value, plus512.live?.promotionPrice?.value, plus512.live?.stock?.stockLevelStatus], ["1589", 1589, 1509, "inStock"], "S26+ Black 512 GB");
  const plusPink = s26.products.find((s) => s.modelCode === "SM-S947BZDDEUE")!;
  assert.equal(plusPink.price, undefined, "S26+ 256 GB Pink Gold has no page price");
  assert.equal(plusPink.live, undefined);
  const fe256 = s26.products.find((s) => s.modelCode === "SM-S741BZKGEUE")!;
  assert.deepEqual([fe256.price, fe256.live?.price?.value, fe256.live?.promotionPrice?.value, fe256.live?.stock?.stockLevelStatus], ["899", 899, 854, "inStock"], "S26 FE Graphite 256 GB by model code and price; the raw BC_GROUP storage mapping for the two Graphite SKUs is swapped (see MANIFEST)");
  const fe128blue = s26.products.find((s) => s.modelCode === "SM-S741BZVDEUE")!;
  assert.deepEqual([fe128blue.price, fe128blue.live?.price?.value, fe128blue.live?.promotionPrice?.value, fe128blue.live?.stock?.stockLevelStatus], ["799", 799, 759, "inStock"], "S26 FE Blueberry 128 GB");
  const fe256blue = s26.products.find((s) => s.modelCode === "SM-S741BZVGEUE")!;
  assert.equal(fe256blue.price, undefined, "S26 FE Blueberry 256 GB has no page price");
  assert.equal(fe256blue.live, undefined);
  assert.equal(s26.products.some((s) => s.modelCode.startsWith("SM-S741") && s.modelCode.endsWith("IEUE")), false, "no 512 GB S26 FE in Slovakia");
});

test("sk getProduct: S26 Ultra 256 GB Black is 1,589 € / promo 1,499 € inStock; 1 TB is 2,199 € / promo 2,099 €; Pink Gold is priced at 256 GB but Pink Gold and Sky Blue 1 TB are unpriced; trade-in headline 705 €", async () => {
  const { svc } = service();
  const u = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(u.groupName, "SK_M3");
  assert.equal(u.tradeInDiscountPrice, "705");
  assert.equal(u.tradeInText, "Odpredaj nám svoje staré zariadenie a ušetri");
  assert.equal(u.products.length, 18);
  const ultra256 = u.products.find((s) => s.modelCode === "SM-S948BZKDEUE")!;
  assert.deepEqual([ultra256.price, ultra256.live?.price?.value, ultra256.live?.promotionPrice?.value, ultra256.live?.stock?.stockLevelStatus], ["1589", 1589, 1499, "inStock"]);
  const ultra512 = u.products.find((s) => s.modelCode === "SM-S948BZKGEUE")!;
  assert.deepEqual([ultra512.price, ultra512.live?.price?.value, ultra512.live?.promotionPrice?.value, ultra512.live?.stock?.stockLevelStatus], ["1789", 1789, 1699, "inStock"]);
  const tb = u.products.find((s) => s.modelCode === "SM-S948BZKHEUE")!;
  assert.deepEqual([tb.price, tb.live?.price?.value, tb.live?.promotionPrice?.value, tb.live?.stock?.stockLevelStatus], ["2199", 2199, 2099, "inStock"]);
  const pink256 = u.products.find((s) => s.modelCode === "SM-S948BZDDEUE")!;
  assert.deepEqual([pink256.price, pink256.live?.price?.value, pink256.live?.promotionPrice?.value, pink256.live?.stock?.stockLevelStatus], ["1589", 1589, 1499, "inStock"], "Pink Gold 256 GB is priced in Slovakia");
  for (const code of ["SM-S948BZDHEUE", "SM-S948BLBHEUE"]) {
    const s = u.products.find((x) => x.modelCode === code)!;
    assert.equal(s.price, undefined, `${code} 1 TB has no page price`);
    assert.equal(s.live, undefined);
  }
});

test("sk getProduct: A57 5G Awesome Gray 256 GB is 679 € / promo 645 € inStock; Awesome Icyblue 256 GB is outOfStock in Toko; Awesome Gray 128 GB is 589 € / promo 559 €; no trade-in headline", async () => {
  const { svc, asked } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.url, `${SK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.ok(asked.includes(`${SK_ROOT}smartphones/galaxy-a57-5g/buy/`), "flat URL tried first");
  assert.equal(a57.groupName, "SK_A57_5G");
  assert.equal(a57.tradeInDiscountPrice, undefined, "the A57 page has no tradeInDiscountPrice");
  assert.equal(a57.tradeInText, "Odpredaj nám svoje staré zariadenie a ušetri!");
  assert.equal(a57.eipUse, "Y");
  assert.equal(a57.eipMonth, "24");
  assert.equal(a57.products.length, 9);
  const gray128 = a57.products.find((s) => s.modelCode === "SM-A576BZABEUE")!;
  assert.deepEqual([gray128.price, gray128.live?.price?.value, gray128.live?.promotionPrice?.value, gray128.live?.stock?.stockLevelStatus], ["589", 589, 559, "inStock"]);
  const gray256 = a57.products.find((s) => s.modelCode === "SM-A576BZADEUE")!;
  assert.deepEqual([gray256.price, gray256.live?.price?.value, gray256.live?.promotionPrice?.value, gray256.live?.stock?.stockLevelStatus], ["679", 679, 645, "inStock"]);
  assert.deepEqual(gray256.live?.taxInfos, [{ code: "sk-weee-tax", value: 0.02, absolute: true }, { code: "sk-vat-tax", value: 23, absolute: false }]);
  const icy256 = a57.products.find((s) => s.modelCode === "SM-A576BLBDEUE")!;
  assert.deepEqual([icy256.price, icy256.live?.price?.value, icy256.live?.promotionPrice?.value, icy256.live?.stock?.stockLevelStatus], ["679", 679, 645, "outOfStock"], "Toko says outOfStock although the buy page itself says inStock");
  const navy512 = a57.products.find((s) => s.modelCode === "SM-A576BDBHEUE")!;
  assert.equal(navy512.price, undefined, "Awesome Navy 512 GB has no page price");
  assert.equal(navy512.live, undefined);
  const byColor = await svc.getProduct({ family: "galaxy-a57-5g" }, { filter: { color: "Gray" } });
  assert.deepEqual(byColor.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-A576BZABEUE", 589, "inStock"], ["SM-A576BZADEUE", 679, "inStock"]]);
  assert.equal(byColor.skuCount, 9);
  await assert.rejects(svc.getProduct({ family: "galaxy-a57-5g" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Awesome Navy", "Awesome Gray", "Awesome Icyblue", "Awesome Lilac"]));
});

test("sk per-SKU pages: A17 5G Black 128 GB offer and Toko price are 309 € with no promotion, inStock; A17 LTE Black has no offer and no Toko entry; A57 Awesome Navy 256 GB's page offer is the 645 € promotion price; S26 FE Blueberry 256 GB has no offer", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZABEUE", "SM-A175FZKBEUE", "SM-A175FLBBEUE", "SM-A176BZAAEUE", "SM-A176BZBAEUE", "SM-A176BZKAEUE"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBEUE", "SM-A576BDBDEUE", "SM-A576BDBHEUE", "SM-A576BLBBEUE", "SM-A576BLBDEUE", "SM-A576BZABEUE", "SM-A576BZADEUE", "SM-A576BZVBEUE", "SM-A576BZVDEUE"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKAEUE");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual([a17.offers?.price, a17.offers?.availability], ["309", "inStock"]);
  assert.deepEqual([a17.live?.price?.value, a17.live?.promotionPrice?.value, a17.live?.stock?.stockLevelStatus, a17.live?.salesStatus], [309, undefined, "inStock", "PURCHASABLE"], "no promotion price in Toko");
  const a17lte = await svc.getSkuPage("SM-A175FZKBEUE");
  assert.equal(a17lte.name, "Galaxy A17 LTE");
  assert.equal(a17lte.offers, undefined, "the LTE per-SKU page embeds no offer");
  assert.equal(a17lte.live, undefined, "Toko has no entry for the LTE model");
  const a57navy = await svc.getSkuPage("SM-A576BDBDEUE");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.deepEqual([a57navy.offers?.price, a57navy.offers?.availability], ["645", "inStock"], "the page offer is the promotion price, not the 679 € list price");
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.promotionPrice?.value, a57navy.live?.stock?.stockLevelStatus], [679, 645, "inStock"]);
  const s26fe = await svc.getSkuPage("SM-S741BZVGEUE");
  assert.equal(s26fe.name, "Galaxy S26 FE");
  assert.equal(s26fe.offers, undefined, "Blueberry 256 GB's per-SKU page embeds no offer");
  assert.equal(s26fe.live, undefined);
});

test("sk extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout, the exchange API and the CDN Toko hosts are not reachable", async () => {
  const ext = createSkSamsungExtension({ fetch: routedFetch(skRoutes()).fetch });
  assert.equal(ext.name, "samsung_sk");
  assert.match(SAMSUNG_SK_NAMESPACE.instructions, /23 % VAT/);
  assert.match(SAMSUNG_SK_NAMESPACE.instructions, /705/);
  const { svc } = service();
  const tools = createSkSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_sk_search", "samsung_sk_get_product", "samsung_sk_search_sku_pages", "samsung_sk_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 8);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/sk/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLGGEUE",
    "https://shop.samsung.com/sk/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/sk/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/sk/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/svk/trade-in/sku-devices/sk/SM-F776BLGGEUE",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/sk/products?productCodes=SM-F776BLGGEUE&fields=SIMPLE_INFO",
    "https://p1-smn3-api-cdn.shop.samsung.com/tokocommercewebservices/v2/sk/products?productCodes=SM-F776BLGGEUE&fields=SIMPLE_INFO",
    "https://www.samsung.com/ee/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
