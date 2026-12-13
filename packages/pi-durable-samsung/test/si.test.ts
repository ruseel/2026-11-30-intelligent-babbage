import { test } from "node:test";
import assert from "node:assert/strict";
import { createSiSamsungExtension, createSiSamsungTools, SiSamsungService, SAMSUNG_SI_NAMESPACE } from "../src/markets/si/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { SI_ROOT, siRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = siRoutes()) {
  const f = routedFetch(routes);
  return { svc: new SiSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-13T00:00:00Z") }), asked: f.asked };
}

const TRADEIN_TEXT = "Minimalna ocenjena vrednost vaše stare naprave mora biti večja od 40 €, da lahko sodelujete v programu odkupa.";

test("si family index: the A57 family buy page is under the galaxy-a series in the im-sitemap; A17 /buy/ pages are skipped, their plain pages are SKU pages", () => {
  const idx = familyIndex(AEM_TOKO_SITES.si, [
    `${SI_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${SI_ROOT}smartphones/galaxy-a/galaxy-a57-5g/`,
    `${SI_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeue/buy/`,
    `${SI_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeue/`,
    `${SI_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/`,
    `${SI_ROOT}smartphones/galaxy-a/`,
    `${SI_ROOT}smartphones/galaxy-s24/reviews/`,
    `${SI_ROOT}smartphones/rewarded-reviews/`,
    `${SI_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKDEUE", "SM-S741BZVGEUE"]);
});

test("si search: the A57 family buy page is under the galaxy-a series, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${SI_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${SI_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /10 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "9 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${SI_ROOT}sitemap.xml`, `${SI_ROOT}b2c-sitemap.xml`, `${SI_ROOT}top_sitemap.xml`, `${SI_ROOT}im-sitemap.xml`, SI_ROOT], "business and support maps are not read");
});

test("si search: Slovenian words map to slug words", async () => {
  const { svc } = service();
  const flip = await svc.search("preklopni 8");
  assert.equal(flip.hits[0]?.family, "galaxy-z-flip8");
  assert.ok((await svc.search("preklopni")).hits.some((h) => h.family === "galaxy-z-flip8"), "preklopni finds the Flip8 family (flip7 ranks first on the bare word)");
  const tab = await svc.search("tablica");
  assert.equal(tab.hits[0]?.family, "galaxy-tab-s8");
  const buds = await svc.search("slušalke");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("si getProduct: Flip8 Pink has no online price anywhere (both sizes unpriced, no Toko entry); Graphite/Cream are priced; 22 % VAT; no trade-in amount", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${SI_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.groupName, "SI_B8");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, undefined, "the Flip8 page has no tradeInDiscountPrice");
  assert.equal(p.tradeInText, undefined, "the Flip8 page's tradeInText is an empty &nbsp;");
  assert.equal(p.eipUse, "N");
  assert.equal(p.eipMonth, undefined);
  assert.equal(p.products.length, 6);
  const pink = p.products.find((s) => s.modelCode === "SM-F776BLIGEUE")!;
  assert.deepEqual(pink.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Rožnata"]);
  assert.equal(pink.price, undefined, "Pink 256 GB has no page price and Toko answers a codeless entry for it");
  assert.equal(pink.live, undefined);
  const pink512 = p.products.find((s) => s.modelCode === "SM-F776BLIHEUE")!;
  assert.equal(pink512.price, undefined, "Pink 512 GB has no page price and Toko answers a codeless entry for it");
  assert.equal(pink512.live, undefined);
  const graphite256 = p.products.find((s) => s.modelCode === "SM-F776BZKGEUE")!;
  assert.deepEqual([graphite256.price, graphite256.live?.price?.value, graphite256.live?.promotionPrice?.value, graphite256.live?.stock?.stockLevelStatus], ["1299", 1299, undefined, "inStock"]);
  assert.deepEqual(graphite256.live?.taxInfos, [{ code: "si-vat-tax", value: 22, absolute: false }]);
  const graphite512 = p.products.find((s) => s.modelCode === "SM-F776BZKHEUE")!;
  assert.deepEqual([graphite512.price, graphite512.live?.price?.value, graphite512.live?.stock?.stockLevelStatus], ["1499", 1499, "inStock"]);
  const byColor = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "pink" } });
  assert.deepEqual(byColor.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BLIGEUE", undefined, undefined], ["SM-F776BLIHEUE", undefined, undefined]], "BC_GROUP lists the 256 GB entry first");
  assert.equal(byColor.skuCount, 6);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 3, "Pink, Graphite and Cream 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Rožnata (Pink)", "Grafitna (Graphite)", "Kremna (Cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("si getProduct: S26 256 GB is 1,099 € inStock; S26 512 GB has no page price (Toko codeless); S26+ 256 GB Black/White are 1,349 € inStock; S26 FE 256 GB is 899 € inStock", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "SI_M1/M2");
  assert.equal(s26.tradeInDiscountPrice, undefined);
  assert.equal(s26.tradeInText, TRADEIN_TEXT);
  assert.equal(s26.eipUse, "N");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BZVGEUE", "899", 899, undefined, "inStock"],
    ["SM-S741BZKGEUE", "899", 899, undefined, "inStock"],
    ["SM-S741BLGGEUE", "899", 899, undefined, "inStock"],
  ]);
  const fe128 = s26.products.find((s) => s.modelCode === "SM-S741BZKDEUE")!;
  assert.deepEqual([fe128.price, fe128.live?.price?.value, fe128.live?.promotionPrice?.value, fe128.live?.stock?.stockLevelStatus], ["799", 799, undefined, "inStock"]);
  const fe128blueberry = s26.products.find((s) => s.modelCode === "SM-S741BZVDEUE")!;
  assert.equal(fe128blueberry.price, undefined, "S26 FE 128 GB Blueberry has no page price");
  assert.equal(fe128blueberry.live, undefined, "Toko carries no entry for it");
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZKDEUE")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value, s26plus.live?.promotionPrice?.value, s26plus.live?.stock?.stockLevelStatus], ["1349", 1349, undefined, "inStock"]);
  assert.deepEqual(s26plus.live?.taxInfos, [{ code: "si-vat-tax", value: 22, absolute: false }]);
  const s26plus512black = s26.products.find((s) => s.modelCode === "SM-S947BZKGEUE")!;
  assert.equal(s26plus512black.price, undefined, "S26+ 512 GB Black has no page price");
  assert.equal(s26plus512black.live, undefined, "Toko carries no entry for it (codeless, not ARCHIVED)");
  const s26plus256white = s26.products.find((s) => s.modelCode === "SM-S947BZWDEUE")!;
  assert.deepEqual([s26plus256white.price, s26plus256white.live?.price?.value, s26plus256white.live?.stock?.stockLevelStatus], ["1349", 1349, "inStock"], "S26+ 256 GB White is priced");
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZKGEUE")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value, s26base.live?.promotionPrice?.value, s26base.live?.stock?.stockLevelStatus], ["1099", 1099, undefined, "inStock"], "Black 256 GB");
  const s26violet = s26.products.find((s) => s.modelCode === "SM-S942BZVGEUE")!;
  assert.deepEqual([s26violet.price, s26violet.live?.price?.value, s26violet.live?.stock?.stockLevelStatus], ["1099", 1099, "inStock"], "Cobalt Violet 256 GB");
  const s26_512 = s26.products.find((s) => s.modelCode === "SM-S942BZKHEUE")!;
  assert.equal(s26_512.price, undefined, "S26 512 GB Black has no page price");
  assert.equal(s26_512.live, undefined, "Toko carries no entry for it");
});

test("si getProduct: S26 Ultra 256 GB Black is 1,549 € inStock and 1 TB Black is 2,149 € outOfStock; every other Ultra SKU has no price", async () => {
  const { svc } = service();
  const u = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(u.groupName, "SI_M3");
  assert.equal(u.tradeInDiscountPrice, undefined);
  assert.equal(u.tradeInText, TRADEIN_TEXT);
  assert.equal(u.products.length, 12);
  const ultra256 = u.products.find((s) => s.modelCode === "SM-S948BZKDEUE")!;
  assert.deepEqual([ultra256.price, ultra256.live?.price?.value, ultra256.live?.promotionPrice?.value, ultra256.live?.stock?.stockLevelStatus], ["1549", 1549, undefined, "inStock"]);
  const tb = u.products.find((s) => s.modelCode === "SM-S948BZKHEUE")!;
  assert.deepEqual([tb.price, tb.live?.price?.value, tb.live?.promotionPrice?.value, tb.live?.stock?.stockLevelStatus], ["2149", 2149, undefined, "outOfStock"]);
  const ultra512 = u.products.find((s) => s.modelCode === "SM-S948BZKGEUE")!;
  assert.equal(ultra512.price, undefined, "S26 Ultra 512 GB Black has no page price");
  assert.equal(ultra512.live, undefined, "Toko carries no entry for it");
  const sky256 = u.products.find((s) => s.modelCode === "SM-S948BLBDEUE")!;
  assert.equal(sky256.price, undefined, "S26 Ultra 256 GB Sky Blue has no page price");
  assert.equal(sky256.live, undefined);
});

test("si getProduct: A57 5G 256 GB|8 GB Navy/Gray/Light Blue are 659 € inStock; Violet 256 GB and all 512 GB have no price; no trade-in headline on the page beyond the €40 condition", async () => {
  const { svc, asked } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.url, `${SI_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.ok(asked.includes(`${SI_ROOT}smartphones/galaxy-a57-5g/buy/`), "flat URL tried first");
  assert.equal(a57.groupName, "SI_A57_5G_Configurator");
  assert.equal(a57.tradeInDiscountPrice, undefined, "the A57 page has no tradeInDiscountPrice");
  assert.equal(a57.tradeInText, TRADEIN_TEXT);
  assert.equal(a57.eipUse, "N");
  assert.equal(a57.eipMonth, undefined);
  assert.equal(a57.products.length, 12);
  const navy128 = a57.products.find((s) => s.modelCode === "SM-A576BDBBEUE")!;
  assert.deepEqual([navy128.price, navy128.live?.price?.value, navy128.live?.promotionPrice?.value, navy128.live?.stock?.stockLevelStatus], ["579", 579, undefined, "inStock"]);
  const navy256 = a57.products.find((s) => s.modelCode === "SM-A576BDBDEUE")!;
  assert.deepEqual([navy256.price, navy256.live?.price?.value, navy256.live?.promotionPrice?.value, navy256.live?.stock?.stockLevelStatus], ["659", 659, undefined, "inStock"]);
  assert.deepEqual(navy256.live?.taxInfos, [{ code: "si-vat-tax", value: 22, absolute: false }]);
  const gray256 = a57.products.find((s) => s.modelCode === "SM-A576BZADEUE")!;
  assert.deepEqual([gray256.price, gray256.live?.price?.value, gray256.live?.stock?.stockLevelStatus], ["659", 659, "inStock"]);
  const violet256 = a57.products.find((s) => s.modelCode === "SM-A576BZVDEUE")!;
  assert.equal(violet256.price, undefined, "A57 Violet 256 GB|8 GB has no page price");
  assert.equal(violet256.live, undefined, "Toko carries no entry for it");
  const navy512 = a57.products.find((s) => s.modelCode === "SM-A576BDBHEUE")!;
  assert.equal(navy512.price, undefined, "A57 Navy 512 GB|12 GB has no page price");
  assert.equal(navy512.live, undefined);
});

test("si per-SKU pages: A17 5G Black 256 GB has no page offer and no Toko entry; A57 Gray/Navy 256 GB page offers are the list price; S26 FE Blueberry 256 GB page offer is 899 € inStock", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZABEUE", "SM-A175FZKBEUE", "SM-A175FZKEEUE", "SM-A175FLBBEUE", "SM-A176BZAAEUE", "SM-A176BZADEUE", "SM-A176BZBAEUE", "SM-A176BZBDEUE", "SM-A176BZKAEUE", "SM-A176BZKDEUE"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBEUE", "SM-A576BDBDEUE", "SM-A576BDBHEUE", "SM-A576BLBBEUE", "SM-A576BLBDEUE", "SM-A576BLBHEUE", "SM-A576BZABEUE", "SM-A576BZADEUE", "SM-A576BZAHEUE", "SM-A576BZVBEUE", "SM-A576BZVDEUE", "SM-A576BZVHEUE"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKDEUE");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.equal(a17.offers, undefined, "the A17 per-SKU page embeds a Product with a sku but no offer");
  assert.equal(a17.live, undefined, "Toko has no entry for Black 256 GB (codeless)");
  assert.ok(a17.liveFetchedAt);
  const a57gray = await svc.getSkuPage("SM-A576BZADEUE");
  assert.equal(a57gray.name, "Galaxy A57 5G");
  assert.deepEqual([a57gray.offers?.price, a57gray.offers?.availability], ["659", "inStock"], "the page offer is the list price");
  assert.deepEqual([a57gray.live?.price?.value, a57gray.live?.promotionPrice?.value, a57gray.live?.stock?.stockLevelStatus], [659, undefined, "inStock"]);
  const a57navy = await svc.getSkuPage("SM-A576BDBDEUE");
  assert.deepEqual([a57navy.offers?.price, a57navy.offers?.availability], ["659", "inStock"]);
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.stock?.stockLevelStatus], [659, "inStock"]);
  const fe = await svc.getSkuPage("SM-S741BZVGEUE");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["899", "inStock"], "the S26 FE per-SKU page carries a schema.org offer");
  assert.deepEqual([fe.live?.price?.value, fe.live?.stock?.stockLevelStatus], [899, "inStock"]);
});

test("si extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout, the exchange API and the CDN Toko hosts are not reachable", async () => {
  const ext = createSiSamsungExtension({ fetch: routedFetch(siRoutes()).fetch });
  assert.equal(ext.name, "samsung_si");
  assert.match(SAMSUNG_SI_NAMESPACE.instructions, /22 % VAT/);
  const { svc } = service();
  const tools = createSiSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_si_search", "samsung_si_get_product", "samsung_si_search_sku_pages", "samsung_si_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 6);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/si/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BZKGEUE",
    "https://shop.samsung.com/si/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/si/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/si/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/svn/trade-in/sku-devices/si/SM-F776BZKGEUE",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/si/products?productCodes=SM-F776BZKGEUE&fields=SIMPLE_INFO",
    "https://p1-smn3-api-cdn.shop.samsung.com/tokocommercewebservices/v2/si/products?productCodes=SM-F776BZKGEUE&fields=SIMPLE_INFO",
    "https://www.samsung.com/in/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
