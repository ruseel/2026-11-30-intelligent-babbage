import { test } from "node:test";
import assert from "node:assert/strict";
import { createKzSamsungExtension, createKzSamsungTools, KzSamsungService, SAMSUNG_KZ_NAMESPACE } from "../src/markets/kz/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { KZ_ROOT, kzRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = kzRoutes()) {
  const f = routedFetch(routes);
  return { svc: new KzSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("kz family index: the A57 family buy page is under the galaxy-a series in the im-sitemap; A17 /buy/ pages are skipped, their plain pages are SKU pages", () => {
  const idx = familyIndex(AEM_TOKO_SITES.kz, [
    `${KZ_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${KZ_ROOT}smartphones/galaxy-a/galaxy-a57-5g/`,
    `${KZ_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkcskz/buy/`,
    `${KZ_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkcskz/`,
    `${KZ_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-128gb-sm-s741bzvbskz/`,
    `${KZ_ROOT}smartphones/galaxy-a/`,
    `${KZ_ROOT}smartphones/galaxy-s24/reviews/`,
    `${KZ_ROOT}smartphones/rewarded-reviews/`,
    `${KZ_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A175FZKCSKZ", "SM-S741BZVBSKZ"]);
});

test("kz search: the A57 family buy page is under the galaxy-a series, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${KZ_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${KZ_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A175F")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /7 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "6 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${KZ_ROOT}sitemap.xml`, `${KZ_ROOT}b2c-sitemap.xml`, `${KZ_ROOT}top_sitemap.xml`, `${KZ_ROOT}im-sitemap.xml`, KZ_ROOT], "business and support maps are not read");
});

test("kz search: Russian words map to slug words", async () => {
  const { svc } = service();
  const flip = await svc.search("флип 8");
  assert.equal(flip.hits[0]?.family, "galaxy-z-flip8");
  assert.ok((await svc.search("флип")).hits.some((h) => h.family === "galaxy-z-flip8"), "флип finds the Flip8 family (flip7 ranks first on the bare word)");
  const tab = await svc.search("планшет");
  assert.equal(tab.hits[0]?.family, "galaxy-tab-s8");
  const buds = await svc.search("наушники");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("kz getProduct: Flip8 has no online price anywhere (all 8 SKUs unpriced, no Toko entry); 16 % VAT; trade-in headline 500,000 ₸", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${KZ_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.groupName, "B8");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "500000");
  assert.equal(p.tradeInText, "От 40 000 ₸ за любое устройство, включая разбитые");
  assert.equal(p.eipUse, "Y");
  assert.equal(p.eipMonth, "24");
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGGSKZ")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 ГБ｜12 ГБ", "Мятный"]);
  assert.equal(mint.price, undefined, "Mint 256 GB has no page price and Toko answers a skeleton entry for it");
  assert.equal(mint.live, undefined);
  const mint512 = p.products.find((s) => s.modelCode === "SM-F776BLGHSKZ")!;
  assert.equal(mint512.price, undefined, "Mint 512 GB has no page price and Toko answers a skeleton entry for it");
  assert.equal(mint512.live, undefined);
  const graphite512 = p.products.find((s) => s.modelCode === "SM-F776BZKHSKZ")!;
  assert.equal(graphite512.price, undefined, "Graphite 512 GB has no page price either: no Flip8 SKU is priced in Kazakhstan");
  assert.equal(graphite512.live, undefined);
  const byColor = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "mint" } });
  assert.deepEqual(byColor.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BLGHSKZ", undefined, undefined], ["SM-F776BLGGSKZ", undefined, undefined]], "BC_GROUP lists the 512 GB entry first");
  assert.equal(byColor.skuCount, 8);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 4, "Mint, Pink, Graphite and Cream 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Мятный (Mint)", "Розовый (Pink)", "Серый (Graphite)", "Бежевый (Cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("kz getProduct: S26 256 GB is 617,990 ₸ inStock; S26 512 GB Pink Gold has no page price (Toko lists it ARCHIVED); S26+ is priced on the page in only 4 SKUs, all outOfStock; S26 FE 256 GB Graphite is 489,990/459,990 ₸ inStock, Blueberry has no price", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "M12");
  assert.equal(s26.tradeInDiscountPrice, "500000");
  assert.equal(s26.tradeInText, "От 40 000 ₸ за любое устройство, включая разбитые");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 ГБ")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BZVCSKZ", undefined, undefined, undefined, undefined],
    ["SM-S741BZKCSKZ", "489990", 489990, 459990, "inStock"],
    ["SM-S741BLGCSKZ", undefined, undefined, undefined, undefined],
  ]);
  const fe128 = s26.products.find((s) => s.modelCode === "SM-S741BZKBSKZ")!;
  assert.deepEqual([fe128.price, fe128.live?.price?.value, fe128.live?.promotionPrice?.value, fe128.live?.stock?.stockLevelStatus], ["429990", 429990, 399990, "inStock"]);
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZDBSKZ")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value, s26plus.live?.promotionPrice?.value, s26plus.live?.stock?.stockLevelStatus], ["724990", 724990, undefined, "outOfStock"]);
  assert.deepEqual(s26plus.live?.taxInfos, [{ code: "kz-vat-tax", value: 16, absolute: false }]);
  const s26plus512black = s26.products.find((s) => s.modelCode === "SM-S947BZKCSKZ")!;
  assert.deepEqual([s26plus512black.price, s26plus512black.live?.price?.value, s26plus512black.live?.stock?.stockLevelStatus], ["844990", 844990, "outOfStock"]);
  const s26plus512pink = s26.products.find((s) => s.modelCode === "SM-S947BZDCSKZ")!;
  assert.deepEqual([s26plus512pink.price, s26plus512pink.live?.price?.value, s26plus512pink.live?.stock?.stockLevelStatus], ["844990", 844990, "outOfStock"]);
  const s26plus256white = s26.products.find((s) => s.modelCode === "SM-S947BZWBSKZ")!;
  assert.equal(s26plus256white.price, undefined, "S26+ 256 GB White has no page price");
  assert.deepEqual([s26plus256white.live?.price?.value, s26plus256white.live?.salesStatus], [724990, "ARCHIVED"]);
  const s26plus512sky = s26.products.find((s) => s.modelCode === "SM-S947BLBCSKZ")!;
  assert.equal(s26plus512sky.price, undefined, "S26+ 512 GB Sky Blue has no page price");
  assert.deepEqual([s26plus512sky.live?.price?.value, s26plus512sky.live?.salesStatus, s26plus512sky.live?.stock?.stockLevelStatus], [844990, "ARCHIVED", "outOfStock"], "the bulk Toko response still lists it, ARCHIVED");
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZKCSKZ")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value, s26base.live?.promotionPrice?.value, s26base.live?.stock?.stockLevelStatus], ["617990", 617990, undefined, "inStock"], "Black 256 GB");
  const s26pink = s26.products.find((s) => s.modelCode === "SM-S942BZDCSKZ")!;
  assert.deepEqual([s26pink.price, s26pink.live?.price?.value, s26pink.live?.stock?.stockLevelStatus], ["617990", 617990, "inStock"], "Pink Gold 256 GB");
  const s26_512 = s26.products.find((s) => s.modelCode === "SM-S942BZSQSKZ")!;
  assert.deepEqual([s26_512.price, s26_512.live?.price?.value, s26_512.live?.stock?.stockLevelStatus], ["737990", 737990, "inStock"]);
  const s26_512_pink = s26.products.find((s) => s.modelCode === "SM-S942BZDQSKZ")!;
  assert.equal(s26_512_pink.price, undefined, "S26 512 GB Pink Gold has no page price");
  assert.deepEqual([s26_512_pink.live?.price?.value, s26_512_pink.live?.salesStatus, s26_512_pink.live?.stock?.stockLevelStatus], [737990, "ARCHIVED", "outOfStock"], "the bulk Toko response still lists it, ARCHIVED");
  const s26_512_white = s26.products.find((s) => s.modelCode === "SM-S942BZWQSKZ")!;
  assert.deepEqual([s26_512_white.price, s26_512_white.live?.price?.value, s26_512_white.live?.stock?.stockLevelStatus], ["737990", 737990, "outOfStock"], "White 512 GB is priced");
  const silver = s26.products.find((s) => s.modelCode === "SM-S942BZSCSKZ")!;
  assert.deepEqual([silver.price, silver.live?.price?.value, silver.live?.stock?.stockLevelStatus], ["617990", 617990, "outOfStock"]);
});

test("kz getProduct: S26 Ultra 256/512 GB and 1 TB have no promotion price; 1 TB Silver Shadow is preOrder", async () => {
  const { svc } = service();
  const u = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(u.groupName, "M3");
  assert.equal(u.tradeInDiscountPrice, "500000");
  assert.equal(u.tradeInText, "Обменяйте старый смартфон");
  assert.equal(u.products.length, 18);
  const ultra256 = u.products.find((s) => s.modelCode === "SM-S948BZSBSKZ")!;
  assert.deepEqual([ultra256.price, ultra256.live?.price?.value, ultra256.live?.promotionPrice?.value, ultra256.live?.stock?.stockLevelStatus], ["879990", 879990, undefined, "preOrder"]);
  const ultra512 = u.products.find((s) => s.modelCode === "SM-S948BZSCSKZ")!;
  assert.deepEqual([ultra512.price, ultra512.live?.price?.value, ultra512.live?.promotionPrice?.value, ultra512.live?.stock?.stockLevelStatus], ["999990", 999990, undefined, "preOrder"]);
  const tb = u.products.find((s) => s.modelCode === "SM-S948BZSQSKZ")!;
  assert.deepEqual([tb.price, tb.live?.price?.value, tb.live?.promotionPrice?.value, tb.live?.stock?.stockLevelStatus], ["1179990", 1179990, undefined, "preOrder"]);
  const sky256 = u.products.find((s) => s.modelCode === "SM-S948BLBBSKZ")!;
  assert.deepEqual([sky256.price, sky256.live?.price?.value, sky256.live?.stock?.stockLevelStatus], ["879990", 879990, "inStock"]);
  const black256 = u.products.find((s) => s.modelCode === "SM-S948BZKBSKZ")!;
  assert.deepEqual([black256.price, black256.live?.price?.value, black256.live?.stock?.stockLevelStatus], ["879990", 879990, "outOfStock"]);
});

test("kz getProduct: A57 5G 8 GB variants have promos; Gray 256 GB is 339,990/279,990 ₸ inStock; Navy 256 GB is outOfStock; no trade-in headline on the A57 page", async () => {
  const { svc, asked } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.url, `${KZ_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.ok(asked.includes(`${KZ_ROOT}smartphones/galaxy-a57-5g/buy/`), "flat URL tried first");
  assert.equal(a57.groupName, "A57");
  assert.equal(a57.tradeInDiscountPrice, undefined, "the A57 page has no tradeInDiscountPrice");
  assert.equal(a57.tradeInText, "Обменяйте старый смартфон");
  assert.equal(a57.eipUse, "Y");
  assert.equal(a57.eipMonth, "6");
  assert.equal(a57.products.length, 8);
  const gray128 = a57.products.find((s) => s.modelCode === "SM-A576BZAESKZ")!;
  assert.deepEqual([gray128.price, gray128.live?.price?.value, gray128.live?.promotionPrice?.value, gray128.live?.stock?.stockLevelStatus], ["309990", 309990, 259990, "inStock"]);
  const gray256 = a57.products.find((s) => s.modelCode === "SM-A576BZAFSKZ")!;
  assert.deepEqual([gray256.price, gray256.live?.price?.value, gray256.live?.promotionPrice?.value, gray256.live?.stock?.stockLevelStatus], ["339990", 339990, 279990, "inStock"]);
  assert.deepEqual(gray256.live?.taxInfos, [{ code: "kz-vat-tax", value: 16, absolute: false }]);
  const navy256 = a57.products.find((s) => s.modelCode === "SM-A576BDBFSKZ")!;
  assert.deepEqual([navy256.price, navy256.live?.price?.value, navy256.live?.promotionPrice?.value, navy256.live?.stock?.stockLevelStatus], ["339990", 339990, 279990, "outOfStock"]);
  const icy128 = a57.products.find((s) => s.modelCode === "SM-A576BLBESKZ")!;
  assert.deepEqual([icy128.price, icy128.live?.price?.value, icy128.live?.stock?.stockLevelStatus], ["309990", 309990, "outOfStock"]);
});

test("kz per-SKU pages: A17 Black 256 GB has no page offer but Toko lists it ARCHIVED 169,990 ₸ outOfStock; Black 128 GB has no Toko entry; A57 Gray 256 GB's page offer is the promotion price; S26 FE Blueberry 128 GB has no schema.org Product at all", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZACSKZ", "SM-A175FZAOSKZ", "SM-A175FZKCSKZ", "SM-A175FZKOSKZ", "SM-A175FLBCSKZ", "SM-A175FLBOSKZ"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBESKZ", "SM-A576BDBFSKZ", "SM-A576BLBESKZ", "SM-A576BLBFSKZ", "SM-A576BZAESKZ", "SM-A576BZAFSKZ", "SM-A576BZVESKZ", "SM-A576BZVFSKZ"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB"]);
  const a17 = await svc.getSkuPage("SM-A175FZKCSKZ");
  assert.equal(a17.name, "Galaxy A17");
  assert.equal(a17.offers, undefined, "the A17 per-SKU page embeds a Product with a sku but no offer");
  assert.equal(a17.live, undefined, "Toko has no entry for Black 128 GB");
  assert.ok(a17.liveFetchedAt);
  const a17_256 = await svc.getSkuPage("SM-A175FZKOSKZ");
  assert.equal(a17_256.offers, undefined);
  assert.deepEqual([a17_256.live?.price?.value, a17_256.live?.promotionPrice?.value, a17_256.live?.stock?.stockLevelStatus, a17_256.live?.salesStatus], [169990, undefined, "outOfStock", "ARCHIVED"]);
  const a57gray = await svc.getSkuPage("SM-A576BZAFSKZ");
  assert.equal(a57gray.name, "Galaxy A57 5G");
  assert.deepEqual([a57gray.offers?.price, a57gray.offers?.availability], ["279990", "inStock"], "the page offer is the promotion price, not the 339,990 ₸ list price");
  assert.deepEqual([a57gray.live?.price?.value, a57gray.live?.promotionPrice?.value, a57gray.live?.stock?.stockLevelStatus], [339990, 279990, "inStock"]);
  const a57navy = await svc.getSkuPage("SM-A576BDBFSKZ");
  assert.deepEqual([a57navy.offers?.price, a57navy.offers?.availability], ["279990", "outOfStock"]);
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.stock?.stockLevelStatus], [339990, "outOfStock"]);
  await assert.rejects(svc.getSkuPage("SM-S741BZVBSKZ"), (e: { code?: string }) => e.code === "no_data", "the S26 FE per-SKU page carries no schema.org Product");
});

test("kz extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout, the exchange API and the CDN Toko hosts are not reachable", async () => {
  const ext = createKzSamsungExtension({ fetch: routedFetch(kzRoutes()).fetch });
  assert.equal(ext.name, "samsung_kz");
  assert.match(SAMSUNG_KZ_NAMESPACE.instructions, /16 % VAT/);
  assert.match(SAMSUNG_KZ_NAMESPACE.instructions, /500,000/);
  const { svc } = service();
  const tools = createKzSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_kz_search", "samsung_kz_get_product", "samsung_kz_search_sku_pages", "samsung_kz_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 8);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/kz/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLGGSKZ",
    "https://shop.samsung.com/kz/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/kz/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/kz/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/kaz/trade-in/sku-devices/kz/SM-F776BLGGSKZ",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/kz/products?productCodes=SM-F776BLGGSKZ&fields=SIMPLE_INFO",
    "https://p1-smn3-api-cdn.shop.samsung.com/tokocommercewebservices/v2/kz/products?productCodes=SM-F776BLGGSKZ&fields=SIMPLE_INFO",
    "https://www.samsung.com/in/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
