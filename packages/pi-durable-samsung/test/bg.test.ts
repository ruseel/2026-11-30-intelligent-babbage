import { test } from "node:test";
import assert from "node:assert/strict";
import { createBgSamsungExtension, createBgSamsungTools, BgSamsungService, SAMSUNG_BG_NAMESPACE } from "../src/markets/bg/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { BG_ROOT, bgRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = bgRoutes()) {
  const f = routedFetch(routes);
  return { svc: new BgSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-13T00:00:00Z") }), asked: f.asked };
}

test("bg family index: the A57 family buy page is under the galaxy-a series in the im-sitemap; A17 /buy/ pages are skipped, their plain pages are SKU pages", () => {
  const idx = familyIndex(AEM_TOKO_SITES.bg, [
    `${BG_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${BG_ROOT}smartphones/galaxy-a/galaxy-a57-5g/`,
    `${BG_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeue/buy/`,
    `${BG_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeue/`,
    `${BG_ROOT}smartphones/galaxy-s/galaxy-s26-fe-graphite-256gb-sm-s741bzkgeue/`,
    `${BG_ROOT}smartphones/galaxy-a/`,
    `${BG_ROOT}smartphones/galaxy-s24/reviews/`,
    `${BG_ROOT}smartphones/rewarded-reviews/`,
    `${BG_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKDEUE", "SM-S741BZKGEUE"]);
});

test("bg search: the A57 family buy page is under the galaxy-a series, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${BG_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${BG_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /10 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "9 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${BG_ROOT}sitemap.xml`, `${BG_ROOT}b2c-sitemap.xml`, `${BG_ROOT}top_sitemap.xml`, `${BG_ROOT}im-sitemap.xml`, BG_ROOT], "business and support maps are not read");
});

test("bg search: Bulgarian words map to slug words", async () => {
  const { svc } = service();
  const flip = await svc.search("флип 8");
  assert.equal(flip.hits[0]?.family, "galaxy-z-flip8");
  assert.ok((await svc.search("флип")).hits.some((h) => h.family === "galaxy-z-flip8"), "флип finds the Flip8 family (flip7 ranks first on the bare word)");
  const tab = await svc.search("таблет");
  assert.equal(tab.hits[0]?.family, "galaxy-tab-s8");
  const buds = await svc.search("слушалки");
  assert.equal(buds.hits[0]?.family, "galaxy-buds", "the bare category page outranks buds4-pro on the exact word match");
  assert.ok(buds.hits.some((h) => h.family === "galaxy-buds4-pro"), "слушалки finds the Buds 4 Pro family too");
});

test("bg getProduct: Flip8 Mint 256 GB has no online price (unpriced, no Toko entry); other 256 GB colours are 1,299 EUR; 20 % VAT; trade-in headline 386 EUR", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${BG_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.groupName, "BG_B8");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "386");
  assert.equal(p.tradeInText, "Вземи незабавна отстъпка, когато върнеш стария си смартфон, таблет или часовник.\nМожеш да замениш телефон, таблет или часовник.");
  assert.equal(p.eipUse, "N");
  assert.equal(p.eipMonth, undefined);
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGGEUE")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Мента"]);
  assert.equal(mint.price, undefined, "Mint 256 GB has no page price and Toko answers a skeleton entry for it");
  assert.equal(mint.live, undefined);
  const mint512 = p.products.find((s) => s.modelCode === "SM-F776BLGHEUE")!;
  assert.deepEqual([mint512.price, mint512.promotionPrice, mint512.live?.price?.value, mint512.live?.stock?.stockLevelStatus], ["1499", "1499", 1499, "inStock"], "Mint 512 GB is priced; page promotionPrice equals list, Toko carries no promotionPrice field");
  const graphite512 = p.products.find((s) => s.modelCode === "SM-F776BZKHEUE")!;
  assert.deepEqual([graphite512.price, graphite512.promotionPrice, graphite512.live?.price?.value, graphite512.live?.stock?.stockLevelStatus], ["1499", "1499", 1499, "inStock"]);
  const pink256 = p.products.find((s) => s.modelCode === "SM-F776BLIGEUE")!;
  assert.deepEqual([pink256.price, pink256.promotionPrice, pink256.live?.price?.value, pink256.live?.stock?.stockLevelStatus], ["1299", "1299", 1299, "inStock"]);
  const byColor = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "mint" } });
  assert.deepEqual(byColor.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BLGHEUE", 1499, "inStock"], ["SM-F776BLGGEUE", undefined, undefined]], "BC_GROUP lists the 512 GB entry first");
  assert.equal(byColor.skuCount, 8);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 4, "Mint, Pink, Graphite and Cream 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Мента (Mint)", "Розово (Pink)", "Графит (Graphite)", "Кремаво (Cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("bg getProduct: S26 256 GB is 1,099 EUR inStock; S26+ 256 GB Cobalt Violet is 1,349 EUR; S26 FE 256 GB Graphite is 899 EUR inStock; promotion equals list everywhere", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "BG_M1/M2");
  assert.equal(s26.tradeInDiscountPrice, "565");
  assert.equal(s26.tradeInText, "Вземи незабавна отстъпка с Trade-In.\nМожеш да замениш телефон, таблет или часовник.");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.promotionPrice, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGGEUE", "899", "899", 899, "inStock"],
    ["SM-S741BZKGEUE", "899", "899", 899, "inStock"],
    ["SM-S741BZVGEUE", "899", "899", 899, "inStock"],
  ]);
  const fe128 = s26.products.find((s) => s.modelCode === "SM-S741BZKDEUE")!;
  assert.deepEqual([fe128.price, fe128.promotionPrice, fe128.live?.price?.value, fe128.live?.stock?.stockLevelStatus], ["799", "799", 799, "inStock"]);
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZVDEUE")!;
  assert.deepEqual([s26plus.price, s26plus.promotionPrice, s26plus.live?.price?.value, s26plus.live?.stock?.stockLevelStatus], ["1349", "1349", 1349, "inStock"]);
  assert.deepEqual(s26plus.live?.taxInfos, [{ code: "bg-vat-tax", value: 20, absolute: false }]);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZKGEUE")!;
  assert.deepEqual([s26base.price, s26base.promotionPrice, s26base.live?.price?.value, s26base.live?.stock?.stockLevelStatus], ["1099", "1099", 1099, "inStock"], "Black 256 GB");
  const s26pink = s26.products.find((s) => s.modelCode === "SM-S942BZDGEUE")!;
  assert.deepEqual([s26pink.price, s26pink.promotionPrice, s26pink.live?.price?.value, s26pink.live?.stock?.stockLevelStatus], ["1099", "1099", 1099, "inStock"], "Pink Gold 256 GB");
  const s26_512 = s26.products.find((s) => s.modelCode === "SM-S942BZSHEUE")!;
  assert.deepEqual([s26_512.price, s26_512.promotionPrice, s26_512.live?.price?.value, s26_512.live?.stock?.stockLevelStatus], ["1299", "1299", 1299, "inStock"], "Silver Shadow 512 GB");
});

test("bg getProduct: S26 Ultra 256/512 GB and 1 TB: page promotion price equals list; all 18 SKUs inStock", async () => {
  const { svc } = service();
  const u = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(u.groupName, "BG_M3");
  assert.equal(u.tradeInDiscountPrice, "565");
  assert.equal(u.tradeInText, "Вземи незабавна отстъпка с Trade-In.\nМожеш да замениш телефон, таблет или часовник.");
  assert.equal(u.products.length, 18);
  const ultra256 = u.products.find((s) => s.modelCode === "SM-S948BZKDEUE")!;
  assert.deepEqual([ultra256.price, ultra256.promotionPrice, ultra256.live?.price?.value, ultra256.live?.stock?.stockLevelStatus], ["1549", "1549", 1549, "inStock"]);
  const ultra512 = u.products.find((s) => s.modelCode === "SM-S948BZKGEUE")!;
  assert.deepEqual([ultra512.price, ultra512.promotionPrice, ultra512.live?.price?.value, ultra512.live?.stock?.stockLevelStatus], ["1749", "1749", 1749, "inStock"]);
  const tb = u.products.find((s) => s.modelCode === "SM-S948BZKHEUE")!;
  assert.deepEqual([tb.price, tb.promotionPrice, tb.live?.price?.value, tb.live?.stock?.stockLevelStatus], ["2149", "2149", 2149, "inStock"]);
  const sky256 = u.products.find((s) => s.modelCode === "SM-S948BLBDEUE")!;
  assert.deepEqual([sky256.price, sky256.promotionPrice, sky256.live?.price?.value, sky256.live?.stock?.stockLevelStatus], ["1549", "1549", 1549, "inStock"]);
  const pink256 = u.products.find((s) => s.modelCode === "SM-S948BZDDEUE")!;
  assert.deepEqual([pink256.price, pink256.promotionPrice, pink256.live?.price?.value, pink256.live?.stock?.stockLevelStatus], ["1549", "1549", 1549, "inStock"]);
});

test("bg getProduct: A57 5G page promotion price equals list; Gray 256 GB is 659 EUR inStock; colour axis is OPT-027; trade-in headline 162 EUR", async () => {
  const { svc, asked } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.url, `${BG_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.ok(asked.includes(`${BG_ROOT}smartphones/galaxy-a57-5g/buy/`), "flat URL tried first");
  assert.equal(a57.groupName, "BG_A57");
  assert.equal(a57.tradeInDiscountPrice, "162");
  assert.equal(a57.tradeInText, "Получи моментална отстъпка с Trade‑In.");
  assert.equal(a57.eipUse, "N");
  assert.equal(a57.products.length, 12);
  const gray128 = a57.products.find((s) => s.modelCode === "SM-A576BZABEUE")!;
  assert.deepEqual([gray128.price, gray128.promotionPrice, gray128.live?.price?.value, gray128.live?.stock?.stockLevelStatus], ["579", "579", 579, "inStock"]);
  const gray256 = a57.products.find((s) => s.modelCode === "SM-A576BZADEUE")!;
  assert.deepEqual([gray256.price, gray256.promotionPrice, gray256.live?.price?.value, gray256.live?.stock?.stockLevelStatus], ["659", "659", 659, "inStock"]);
  assert.deepEqual(gray256.live?.taxInfos, [{ code: "bg-vat-tax", value: 20, absolute: false }]);
  const navy256 = a57.products.find((s) => s.modelCode === "SM-A576BDBDEUE")!;
  assert.deepEqual([navy256.price, navy256.promotionPrice, navy256.live?.price?.value, navy256.live?.stock?.stockLevelStatus], ["659", "659", 659, "inStock"]);
  const gray512 = a57.products.find((s) => s.modelCode === "SM-A576BZAHEUE")!;
  assert.deepEqual([gray512.price, gray512.promotionPrice, gray512.live?.price?.value, gray512.live?.stock?.stockLevelStatus], ["899", "899", 899, "inStock"]);
});

test("bg per-SKU pages: A17 Black 256 GB has no page offer and no Toko entry; Black 128 GB's page offer is 299 EUR inStock; A57 Gray 256 GB's page offer is 659 EUR; S26 FE Graphite 256 GB's page offer is 899 EUR", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZABEUE", "SM-A175FZAEEUE", "SM-A175FZKBEUE", "SM-A175FZKEEUE", "SM-A175FLBBEUE", "SM-A175FLBEEUE", "SM-A176BZAAEUE", "SM-A176BZADEUE", "SM-A176BZBAEUE", "SM-A176BZBDEUE", "SM-A176BZKAEUE", "SM-A176BZKDEUE"], "shorter slugs score higher, then modelCode localeCompare");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBEUE", "SM-A576BDBDEUE", "SM-A576BDBHEUE", "SM-A576BLBBEUE", "SM-A576BLBDEUE", "SM-A576BLBHEUE", "SM-A576BZABEUE", "SM-A576BZADEUE", "SM-A576BZAHEUE", "SM-A576BZVBEUE", "SM-A576BZVDEUE", "SM-A576BZVHEUE"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKAEUE");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual([a17.offers?.price, a17.offers?.availability], ["299", "inStock"], "the A17 5G 128 GB page offer is the list price");
  assert.deepEqual([a17.live?.price?.value, a17.live?.promotionPrice?.value, a17.live?.stock?.stockLevelStatus], [299, undefined, "inStock"], "Toko carries no promotionPrice field");
  assert.ok(a17.liveFetchedAt);
  const a17_256 = await svc.getSkuPage("SM-A176BZKDEUE");
  assert.equal(a17_256.name, "Galaxy A17 5G");
  assert.equal(a17_256.offers, undefined, "the A17 per-SKU page embeds a Product with a sku but no offer");
  assert.equal(a17_256.live, undefined, "Toko has no entry for Black 256 GB");
  assert.ok(a17_256.liveFetchedAt);
  const a57gray = await svc.getSkuPage("SM-A576BZADEUE");
  assert.equal(a57gray.name, "Galaxy A57 5G");
  assert.deepEqual([a57gray.offers?.price, a57gray.offers?.availability], ["659", "inStock"], "the page offer is the list price, there is no promotion");
  assert.deepEqual([a57gray.live?.price?.value, a57gray.live?.promotionPrice?.value, a57gray.live?.stock?.stockLevelStatus], [659, undefined, "inStock"], "Toko carries no promotionPrice field");
  const fe = await svc.getSkuPage("SM-S741BZKGEUE");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["899", "inStock"], "the S26 FE per-SKU page carries an Offer");
  assert.deepEqual([fe.live?.price?.value, fe.live?.promotionPrice?.value, fe.live?.stock?.stockLevelStatus], [899, undefined, "inStock"], "Toko carries no promotionPrice field");
});

test("bg extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout, the exchange API and the CDN Toko hosts are not reachable", async () => {
  const ext = createBgSamsungExtension({ fetch: routedFetch(bgRoutes()).fetch });
  assert.equal(ext.name, "samsung_bg");
  assert.match(SAMSUNG_BG_NAMESPACE.instructions, /20 % VAT/);
  assert.match(SAMSUNG_BG_NAMESPACE.instructions, /386 EUR/);
  const { svc } = service();
  const tools = createBgSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_bg_search", "samsung_bg_get_product", "samsung_bg_search_sku_pages", "samsung_bg_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 8);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/bg/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLGGEUE",
    "https://shop.samsung.com/bg/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/bg/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/bg/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/bgr/trade-in/sku-devices/bg/SM-F776BLGGEUE",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/bg/products?productCodes=SM-F776BLGGEUE&fields=SIMPLE_INFO",
    "https://p1-smn3-api-cdn.shop.samsung.com/tokocommercewebservices/v2/bg/products?productCodes=SM-F776BLGGEUE&fields=SIMPLE_INFO",
    "https://www.samsung.com/in/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
