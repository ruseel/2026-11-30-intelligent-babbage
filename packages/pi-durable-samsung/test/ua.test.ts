import { test } from "node:test";
import assert from "node:assert/strict";
import { createUaSamsungExtension, createUaSamsungTools, UaSamsungService, SAMSUNG_UA_NAMESPACE } from "../src/markets/ua/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { UA_ROOT, uaRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = uaRoutes()) {
  const f = routedFetch(routes);
  return { svc: new UaSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("ua family index: the A57 family buy page is under the galaxy-a series in the im-sitemap; A17 /buy/ pages are skipped, their plain pages are SKU pages", () => {
  const idx = familyIndex(AEM_TOKO_SITES.ua, [
    `${UA_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${UA_ROOT}smartphones/galaxy-a/galaxy-a57-5g/`,
    `${UA_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeuc/buy/`,
    `${UA_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeuc/`,
    `${UA_ROOT}smartphones/galaxy-s/galaxy-s26-fe-graphite-128gb-sm-s741bzkdeuc/`,
    `${UA_ROOT}smartphones/galaxy-a/`,
    `${UA_ROOT}smartphones/galaxy-s24/reviews/`,
    `${UA_ROOT}smartphones/rewarded-reviews/`,
    `${UA_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A175FZKBEUC", "SM-S741BZKDEUC"]);
});

test("ua search: the A57 family buy page is under the galaxy-a series, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${UA_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${UA_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A175F")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /9 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "8 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${UA_ROOT}sitemap.xml`, `${UA_ROOT}b2c-sitemap.xml`, `${UA_ROOT}top_sitemap.xml`, `${UA_ROOT}im-sitemap.xml`, UA_ROOT], "business and support maps are not read");
});

test("ua search: Ukrainian words map to slug words", async () => {
  const { svc } = service();
  const flip = await svc.search("фліп 8");
  assert.equal(flip.hits[0]?.family, "galaxy-z-flip8");
  assert.ok((await svc.search("фліп")).hits.some((h) => h.family === "galaxy-z-flip8"), "фліп finds the Flip8 family (flip7 ranks first on the bare word)");
  const tab = await svc.search("планшет");
  assert.equal(tab.hits[0]?.family, "galaxy-tab-s8");
  const buds = await svc.search("навушники");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("ua getProduct: the Flip8 buy page is a 404, so it is not sold online in Ukraine", async () => {
  const { svc } = service();
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }), (e: { code?: string }) => e.code === "unknown_family", "top_sitemap.xml still lists the Flip8 /buy/ page, but the page answers 404");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("ua getProduct: S26 256 GB Sky Blue is 50,599/42,999 ₴ inStock; S26+ 512 GB Sky Blue is 70,999/60,299 ₴ inStock; S26 FE 128 GB Pistachio has no promo and is outOfStock; 20 % VAT; trade-in headline 42,099 ₴", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "UA_M1/M2");
  assert.equal(s26.priceTaxIncluded, true);
  assert.equal(s26.tradeInDiscountPrice, "42099");
  assert.equal(s26.tradeInText, "Обмінюйте свій пристрій (приймаємо навіть пошкоджені або розбиті) та отримуйте до 38 499 грн зарахування на картку за нього й до 3 600 грн додаткової вигоди в кошику. Можна обміняти до 3 пристроїв одночасно. Бажаєте скористатися пропозицією?");
  assert.equal(s26.eipUse, "Y");
  assert.equal(s26.eipMonth, "25");
  assert.equal(s26.products.length, 24);
  const sky256 = s26.products.find((s) => s.modelCode === "SM-S942BLBGEUC")!;
  assert.deepEqual(sky256.optionMappings.map((m) => m.displayName), ["Galaxy S26", "256 ГБ｜12 ГБ", "Небесно-блакитний"]);
  assert.deepEqual([sky256.price, sky256.live?.price?.value, sky256.live?.promotionPrice?.value, sky256.live?.stock?.stockLevelStatus], ["50599", 50599, 42999, "inStock"]);
  assert.deepEqual(sky256.live?.taxInfos, [{ code: "ua-vat-tax", value: 20, absolute: false }]);
  const sky512 = s26.products.find((s) => s.modelCode === "SM-S942BLBHEUC")!;
  assert.deepEqual([sky512.price, sky512.live?.price?.value, sky512.live?.promotionPrice?.value, sky512.live?.stock?.stockLevelStatus], ["61999", 61999, 52699, "inStock"]);
  const plus512 = s26.products.find((s) => s.modelCode === "SM-S947BLBGEUC")!;
  assert.deepEqual([plus512.price, plus512.live?.price?.value, plus512.live?.promotionPrice?.value, plus512.live?.stock?.stockLevelStatus], ["70999", 70999, 60299, "inStock"]);
  const plus256 = s26.products.find((s) => s.modelCode === "SM-S947BLBDEUC")!;
  assert.deepEqual([plus256.price, plus256.live?.price?.value, plus256.live?.promotionPrice?.value, plus256.live?.stock?.stockLevelStatus], ["60499", 60499, 51399, "inStock"]);
  const fe128graphite = s26.products.find((s) => s.modelCode === "SM-S741BZKDEUC")!;
  assert.deepEqual([fe128graphite.price, fe128graphite.live?.price?.value, fe128graphite.live?.promotionPrice?.value, fe128graphite.live?.stock?.stockLevelStatus], ["34999", 34999, 31499, "inStock"]);
  const fe128pistachio = s26.products.find((s) => s.modelCode === "SM-S741BLG4EUC")!;
  assert.deepEqual([fe128pistachio.price, fe128pistachio.live?.price?.value, fe128pistachio.live?.promotionPrice?.value, fe128pistachio.live?.stock?.stockLevelStatus], ["34999", 34999, undefined, "outOfStock"], "Pistachio 128 GB has no promotion price");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 ГБ")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BZVGEUC", "39499", 39499, 35499, "inStock"],
    ["SM-S741BZKGEUC", "39499", 39499, 35499, "inStock"],
    ["SM-S741BLGGEUC", "39499", 39499, 35499, "inStock"],
  ]);
  const byColor = await svc.getProduct({ family: "galaxy-s26" }, { filter: { color: "sky blue" } });
  assert.deepEqual(byColor.products.map((s) => s.modelCode), ["SM-S942BLBGEUC", "SM-S942BLBHEUC", "SM-S947BLBDEUC", "SM-S947BLBGEUC"]);
  assert.equal(byColor.skuCount, 24);
  const byStorage = await svc.getProduct({ family: "galaxy-s26" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 11, "S26, S26+ (4 colours each) and S26 FE (3 colours) at 512 GB");
  await assert.rejects(svc.getProduct({ family: "galaxy-s26" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Кобальтовий фіолетовий (Cobalt Violet)", "Чорний (Black)", "Небесно-блакитний (Sky Blue)", "Білий (White)", "Фісташковий (Pistachio)", "Чорничний (Blueberry)", "Графіт (Graphite)"]));
});

test("ua getProduct: S26 Ultra 256/512 GB and 1 TB all have promotion prices and are inStock", async () => {
  const { svc } = service();
  const u = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(u.groupName, "UA_M3");
  assert.equal(u.tradeInDiscountPrice, "43499");
  assert.equal(u.tradeInText, "Обмінюйте свій пристрій (приймаємо навіть пошкоджені або розбиті) та отримуйте до 38 499 грн зарахування на картку за нього й до 5 000 грн додаткової вигоди в кошику. Можна обміняти до 3 пристроїв одночасно. Бажаєте скористатися пропозицією?");
  assert.equal(u.products.length, 12);
  const ultra256 = u.products.find((s) => s.modelCode === "SM-S948BLBDEUC")!;
  assert.deepEqual([ultra256.price, ultra256.live?.price?.value, ultra256.live?.promotionPrice?.value, ultra256.live?.stock?.stockLevelStatus], ["71499", 71499, 60799, "inStock"]);
  const ultra512 = u.products.find((s) => s.modelCode === "SM-S948BLBGEUC")!;
  assert.deepEqual([ultra512.price, ultra512.live?.price?.value, ultra512.live?.promotionPrice?.value, ultra512.live?.stock?.stockLevelStatus], ["81999", 81999, 69699, "inStock"]);
  const tb = u.products.find((s) => s.modelCode === "SM-S948BLBHEUC")!;
  assert.deepEqual([tb.price, tb.live?.price?.value, tb.live?.promotionPrice?.value, tb.live?.stock?.stockLevelStatus], ["99999", 99999, 84999, "inStock"]);
});

test("ua getProduct: A57 5G 8 GB variants have promos; Gray 256 GB is 29,899/28,399 ₴ inStock; Lilac 256 GB is outOfStock; no trade-in headline on the A57 page", async () => {
  const { svc, asked } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.url, `${UA_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.ok(asked.includes(`${UA_ROOT}smartphones/galaxy-a57-5g/buy/`), "flat URL tried first");
  assert.equal(a57.groupName, "UA_A57");
  assert.equal(a57.tradeInDiscountPrice, undefined, "the A57 page has no tradeInDiscountPrice");
  assert.equal(a57.tradeInText, "Обмінюйте до 3-х вживаних пристроїв (приймаємо навіть пошкоджені або розбиті). Бажаєте скористатись?");
  assert.equal(a57.eipUse, "Y");
  assert.equal(a57.eipMonth, "20");
  assert.equal(a57.products.length, 12);
  const gray128 = a57.products.find((s) => s.modelCode === "SM-A576BZABEUC")!;
  assert.deepEqual([gray128.price, gray128.live?.price?.value, gray128.live?.promotionPrice?.value, gray128.live?.stock?.stockLevelStatus], ["26499", 26499, 25199, "inStock"]);
  const gray256 = a57.products.find((s) => s.modelCode === "SM-A576BZADEUC")!;
  assert.deepEqual([gray256.price, gray256.live?.price?.value, gray256.live?.promotionPrice?.value, gray256.live?.stock?.stockLevelStatus], ["29899", 29899, 28399, "inStock"]);
  assert.deepEqual(gray256.live?.taxInfos, [{ code: "ua-vat-tax", value: 20, absolute: false }]);
  const lilac256 = a57.products.find((s) => s.modelCode === "SM-A576BZVDEUC")!;
  assert.deepEqual([lilac256.price, lilac256.live?.price?.value, lilac256.live?.promotionPrice?.value, lilac256.live?.stock?.stockLevelStatus], ["29899", 29899, 28399, "outOfStock"]);
  const gray512 = a57.products.find((s) => s.modelCode === "SM-A576BZAHEUC")!;
  assert.deepEqual([gray512.price, gray512.live?.price?.value, gray512.live?.promotionPrice?.value, gray512.live?.stock?.stockLevelStatus], ["42399", 42399, 40299, "inStock"]);
});

test("ua per-SKU pages: A17 Black 128 GB has a page offer of 9,899 ₴ outOfStock and Toko lists it PURCHASABLE; A57 Gray 256 GB's page offer is the promotion price; S26 FE Graphite 128 GB's page offer is the promotion price", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZABEUC", "SM-A175FZAEEUC", "SM-A175FZKBEUC", "SM-A175FZKEEUC", "SM-A175FLBBEUC", "SM-A175FLBEEUC"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBEUC", "SM-A576BDBDEUC", "SM-A576BDBHEUC", "SM-A576BLBBEUC", "SM-A576BLBDEUC", "SM-A576BLBHEUC", "SM-A576BZABEUC", "SM-A576BZADEUC", "SM-A576BZAHEUC", "SM-A576BZVBEUC", "SM-A576BZVDEUC", "SM-A576BZVHEUC"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a17 = await svc.getSkuPage("SM-A175FZKBEUC");
  assert.equal(a17.name, "Galaxy A17");
  assert.deepEqual([a17.offers?.price, a17.offers?.availability], ["9899", "outOfStock"], "the A17 per-SKU page carries a Product with an offer, unlike KZ");
  assert.deepEqual([a17.live?.price?.value, a17.live?.promotionPrice?.value, a17.live?.stock?.stockLevelStatus, a17.live?.salesStatus], [9899, undefined, "outOfStock", "PURCHASABLE"]);
  assert.ok(a17.liveFetchedAt);
  const a17_256 = await svc.getSkuPage("SM-A175FZAEEUC");
  assert.deepEqual([a17_256.offers?.price, a17_256.offers?.availability], ["16199", "outOfStock"]);
  assert.deepEqual([a17_256.live?.price?.value, a17_256.live?.stock?.stockLevelStatus, a17_256.live?.salesStatus], [16199, "outOfStock", "PURCHASABLE"]);
  const a57gray = await svc.getSkuPage("SM-A576BZADEUC");
  assert.equal(a57gray.name, "Galaxy A57 5G");
  assert.deepEqual([a57gray.offers?.price, a57gray.offers?.availability], ["28399", "inStock"], "the page offer is the promotion price, not the 29,899 ₴ list price");
  assert.deepEqual([a57gray.live?.price?.value, a57gray.live?.promotionPrice?.value, a57gray.live?.stock?.stockLevelStatus], [29899, 28399, "inStock"]);
  const fe128 = await svc.getSkuPage("SM-S741BZKDEUC");
  assert.equal(fe128.name, "Galaxy S26 FE");
  assert.deepEqual([fe128.offers?.price, fe128.offers?.availability], ["31499", "inStock"], "the S26 FE per-SKU page offer is the promotion price");
  assert.deepEqual([fe128.live?.price?.value, fe128.live?.promotionPrice?.value, fe128.live?.stock?.stockLevelStatus], [34999, 31499, "inStock"]);
});

test("ua extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout, the exchange API and the CDN Toko host are not reachable", async () => {
  const ext = createUaSamsungExtension({ fetch: routedFetch(uaRoutes()).fetch });
  assert.equal(ext.name, "samsung_ua");
  assert.match(SAMSUNG_UA_NAMESPACE.instructions, /20 % VAT/);
  assert.match(SAMSUNG_UA_NAMESPACE.instructions, /42,099/);
  const { svc } = service();
  const tools = createUaSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_ua_search", "samsung_ua_get_product", "samsung_ua_search_sku_pages", "samsung_ua_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-s26" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 24);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ua/servicesv2/getTradeInSimpleInfo?productCode=SM-S942BLBGEUC",
    "https://shop.samsung.com/ua/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ua/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ua/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/ukr/trade-in/sku-devices/ua/SM-S942BLBGEUC",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/ua/products?productCodes=SM-S942BLBGEUC&fields=SIMPLE_INFO",
    "https://www.samsung.com/in/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
