import { test } from "node:test";
import assert from "node:assert/strict";
import { createHrSamsungExtension, createHrSamsungTools, HrSamsungService, SAMSUNG_HR_NAMESPACE } from "../src/markets/hr/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES, aemTokoAllowList } from "../src/platforms/aem-toko/site.ts";
import { isExchangeSite } from "../src/platforms/aem-toko/exchange-api.ts";
import { HR_ROOT, hrRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = hrRoutes()) {
  const f = routedFetch(routes);
  return { svc: new HrSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

const TRADE_IN_NOTICE = "Minimalna procijenjena vrijednost Vašeg starog uređaja mora biti veća od 40 € kako biste mogli sudjelovati u programu otkupa.";

test("hr family index: the A57 family buy page is listed in the im-sitemap under the galaxy-a series; A17 /buy/ pages are skipped, their plain pages are SKU pages", () => {
  const idx = familyIndex(AEM_TOKO_SITES.hr, [
    `${HR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${HR_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeue/buy/`,
    `${HR_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeue/`,
    `${HR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/`,
    `${HR_ROOT}smartphones/galaxy-a/`,
    `${HR_ROOT}smartphones/galaxy-s24/reviews/`,
    `${HR_ROOT}smartphones/rewarded-reviews/`,
    `${HR_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A175FZKBEUE", "SM-S741BZVGEUE"]);
});

test("hr search: the A57 family buy page is listed in the im-sitemap, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${HR_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${HR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A175F")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /10 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "9 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${HR_ROOT}sitemap.xml`, `${HR_ROOT}b2c-sitemap.xml`, `${HR_ROOT}top_sitemap.xml`, `${HR_ROOT}im-sitemap.xml`, HR_ROOT], "business and support maps are not read");
});

test("hr search: Croatian words map to slug words", async () => {
  const { svc } = service();
  const tab = await svc.search("tablet");
  assert.equal(tab.hits[0]?.family, "galaxy-tab-s10-fe");
  const watch = await svc.search("sat");
  assert.equal(watch.hits[0]?.family, "galaxy-watch9");
  const buds = await svc.search("slušalice");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("hr getProduct: Flip8 256 GB is 1.299 € in Grafitna and Krem, inStock; 25 % VAT; no trade-in discount price; Ružičasta has no price", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${HR_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.groupName, "HR_B8");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, undefined, "no HR buy page carries a tradeInDiscountPrice");
  assert.equal(p.tradeInText, undefined, "the Flip8 page's tradeInText is the literal '<blank>'");
  assert.equal(p.eipUse, "N");
  assert.equal(p.eipMonth, undefined, "no HR buy page carries an eipMonth");
  assert.equal(p.outOfStockMsg, "Nema na zalihi");
  assert.equal(p.products.length, 6);
  const grafitna = p.products.find((s) => s.modelCode === "SM-F776BZKGEUE")!;
  assert.deepEqual(grafitna.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Grafitna"]);
  assert.deepEqual([grafitna.price, grafitna.promotionPrice, grafitna.live?.price?.value, grafitna.live?.promotionPrice?.value, grafitna.live?.stock?.stockLevelStatus], ["1299", "1299", 1299, undefined, "inStock"]);
  assert.deepEqual(grafitna.live?.taxInfos, [{ code: "hr-vat-tax", value: 25, absolute: false }]);
  assert.equal(grafitna.live?.lowestInstallmentAmount, undefined, "no checked HR SKU carries an instalment amount");
  const grafitna512 = p.products.find((s) => s.modelCode === "SM-F776BZKHEUE")!;
  assert.deepEqual([grafitna512.price, grafitna512.promotionPrice, grafitna512.live?.price?.value, grafitna512.live?.promotionPrice?.value, grafitna512.live?.stock?.stockLevelStatus], ["1499", "1499", 1499, undefined, "inStock"]);
  const pink = p.products.find((s) => s.modelCode === "SM-F776BLIGEUE")!;
  assert.equal(pink.price, undefined, "Flip8 Ružičasta 256 GB has no page price and Toko does not list it");
  assert.equal(pink.live, undefined);
  const byColor = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "grafitna" } });
  assert.deepEqual(byColor.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BZKGEUE", 1299, "inStock"], ["SM-F776BZKHEUE", 1499, "inStock"]]);
  assert.equal(byColor.skuCount, 6);
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Ružičasta (Pink)", "Grafitna (Graphite)", "Krem (Cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("hr getProduct: S26 FE is a model option of the galaxy-s26 buy page with no promotion prices; S26 512 GB has no price; S26+ is priced only in Black and White", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "HR_M1/M2");
  assert.equal(s26.tradeInDiscountPrice, undefined);
  assert.equal(s26.tradeInText, TRADE_IN_NOTICE);
  assert.equal(s26.outOfStockMsg, undefined);
  assert.equal(s26.deliveryMsg, undefined);
  assert.equal(s26.products.length, 25);
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName === "256 GB｜8 GB"));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BZVGEUE", "899", 899, undefined, "inStock"],
    ["SM-S741BZKGEUE", "899", 899, undefined, "inStock"],
    ["SM-S741BLGGEUE", "899", 899, undefined, "inStock"],
  ]);
  const fe512 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName === "512 GB｜8 GB"));
  assert.deepEqual(fe512.map((s) => [s.modelCode, s.price, s.live?.price?.value, s.live?.promotionPrice?.value]), [
    ["SM-S741BZVIEUE", undefined, undefined, undefined],
    ["SM-S741BZKIEUE", "1119", 1119, undefined],
    ["SM-S741BLGIEUE", undefined, undefined, undefined],
  ]);
  const pistachio512 = s26.products.find((s) => s.modelCode === "SM-S741BLGIEUE")!;
  assert.equal(pistachio512.live, undefined, "S26 FE Pistachio 512 GB has no page price and Toko does not list it");
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZKGEUE")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value, s26base.live?.promotionPrice?.value, s26base.live?.stock?.stockLevelStatus], ["1099", 1099, undefined, "inStock"]);
  const s26white = s26.products.find((s) => s.modelCode === "SM-S942BZWGEUE")!;
  assert.deepEqual([s26white.price, s26white.live?.price?.value, s26white.live?.promotionPrice?.value, s26white.live?.stock?.stockLevelStatus], ["1099", 1099, undefined, "outOfStock"]);
  const s26_512 = s26.products.find((s) => s.modelCode === "SM-S942BZKHEUE")!;
  assert.equal(s26_512.price, undefined, "S26 512 GB Black has no page price and Toko does not list it");
  assert.equal(s26_512.live, undefined);
  const plusBlack = s26.products.find((s) => s.modelCode === "SM-S947BZKDEUE")!;
  assert.deepEqual([plusBlack.price, plusBlack.live?.price?.value, plusBlack.live?.promotionPrice?.value, plusBlack.live?.stock?.stockLevelStatus], ["1349", 1349, undefined, "inStock"]);
  const plusViolet = s26.products.find((s) => s.modelCode === "SM-S947BZVDEUE")!;
  assert.equal(plusViolet.price, undefined, "S26+ Cobalt Violet 256 GB has no page price and Toko does not list it");
  assert.equal(plusViolet.live, undefined);
  assert.deepEqual(
    s26.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-S942BZVHEUE", "SM-S942BZKHEUE", "SM-S942BLBHEUE", "SM-S942BZWHEUE", "SM-S947BZVDEUE", "SM-S947BZVGEUE", "SM-S947BZKGEUE", "SM-S947BLBDEUE", "SM-S947BLBGEUE", "SM-S947BZWGEUE", "SM-S741BZVDEUE", "SM-S741BZVIEUE", "SM-S741BLGDEUE", "SM-S741BLGIEUE"],
  );
  assert.ok(s26.products.filter((s) => s.price === undefined).every((s) => s.live === undefined));
});

test("hr getProduct: S26 Ultra sells only Black; 256 GB is 1.549 € inStock and 1 TB is 2.149 € outOfStock", async () => {
  const { svc } = service();
  const u = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(u.groupName, "GR_M3", "the S26 Ultra group code is shared with Greece");
  assert.equal(u.tradeInDiscountPrice, undefined);
  assert.equal(u.tradeInText, TRADE_IN_NOTICE);
  assert.equal(u.deliveryMsg, undefined);
  assert.equal(u.products.length, 12);
  const ultra256 = u.products.find((s) => s.modelCode === "SM-S948BZKDEUE")!;
  assert.deepEqual([ultra256.price, ultra256.live?.price?.value, ultra256.live?.promotionPrice?.value, ultra256.live?.stock?.stockLevelStatus], ["1549", 1549, undefined, "inStock"]);
  const ultra512 = u.products.find((s) => s.modelCode === "SM-S948BZKGEUE")!;
  assert.equal(ultra512.price, undefined, "S26 Ultra Black 512 GB has no page price and Toko does not list it");
  assert.equal(ultra512.live, undefined);
  const tbBlack = u.products.find((s) => s.modelCode === "SM-S948BZKHEUE")!;
  assert.deepEqual([tbBlack.price, tbBlack.live?.price?.value, tbBlack.live?.promotionPrice?.value, tbBlack.live?.stock?.stockLevelStatus], ["2149", 2149, undefined, "outOfStock"]);
  assert.deepEqual(
    u.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-S948BZVDEUE", "SM-S948BZVGEUE", "SM-S948BZVHEUE", "SM-S948BZKGEUE", "SM-S948BLBDEUE", "SM-S948BLBGEUE", "SM-S948BLBHEUE", "SM-S948BZWDEUE", "SM-S948BZWGEUE", "SM-S948BZWHEUE"],
  );
});

test("hr getProduct: flat 404 falls back to the series buy page; A57 5G 256 GB is 659 € inStock; 512 GB has no price; no trade-in discount price", async () => {
  const { svc, asked } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.url, `${HR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.ok(asked.includes(`${HR_ROOT}smartphones/galaxy-a57-5g/buy/`), "flat URL tried first");
  assert.equal(a57.tradeInDiscountPrice, undefined);
  assert.equal(a57.tradeInText, TRADE_IN_NOTICE);
  assert.equal(a57.eipUse, "N");
  assert.equal(a57.eipMonth, undefined);
  assert.equal(a57.products.length, 12);
  const navy128 = a57.products.find((s) => s.modelCode === "SM-A576BDBBEUE")!;
  assert.deepEqual(navy128.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "128 GB | 8 GB", "Fenomenalna tamnoplava"]);
  assert.deepEqual([navy128.price, navy128.live?.price?.value, navy128.live?.promotionPrice?.value, navy128.live?.stock?.stockLevelStatus], ["579", 579, undefined, "inStock"]);
  assert.deepEqual(navy128.live?.taxInfos, [{ code: "hr-vat-tax", value: 25, absolute: false }]);
  assert.equal(navy128.live?.lowestInstallmentAmount, undefined);
  const gray256 = a57.products.find((s) => s.modelCode === "SM-A576BZADEUE")!;
  assert.deepEqual(gray256.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "256 GB | 8 GB", "Fenomenalna siva"]);
  assert.deepEqual([gray256.price, gray256.live?.price?.value, gray256.live?.promotionPrice?.value, gray256.live?.stock?.stockLevelStatus], ["659", 659, undefined, "inStock"]);
  const lilac256 = a57.products.find((s) => s.modelCode === "SM-A576BZVDEUE")!;
  assert.equal(lilac256.price, undefined, "A57 Lilac 256 GB has no page price and Toko does not list it");
  assert.equal(lilac256.live, undefined);
  assert.deepEqual(
    a57.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-A576BZABEUE", "SM-A576BLBBEUE", "SM-A576BZVBEUE", "SM-A576BZVDEUE", "SM-A576BDBHEUE", "SM-A576BZAHEUE", "SM-A576BLBHEUE", "SM-A576BZVHEUE"],
  );
  const lilac = await svc.getProduct({ family: "galaxy-a57-5g" }, { filter: { color: "lila" } });
  assert.deepEqual(lilac.products.map((s) => [s.modelCode, s.live?.stock?.stockLevelStatus]), [["SM-A576BZVBEUE", undefined], ["SM-A576BZVDEUE", undefined], ["SM-A576BZVHEUE", undefined]], "colour axis is OPT-027 on the A57 page");
  assert.equal(lilac.skuCount, 12);
});

test("hr per-SKU pages: A17 Black 128 GB has no offer and no Toko entry; A57 Navy 128 GB is 579 € inStock; S26 FE Blueberry 256 GB's page offer is the list price", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZABEUE", "SM-A175FZKBEUE", "SM-A175FZKEEUE", "SM-A175FLBBEUE", "SM-A176BZKAEUE", "SM-A176BZKDEUE"], "Gray and Black score higher than Light Blue (its slug has an extra word); the LTE pages score above the 5G ones");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBEUE", "SM-A576BDBDEUE", "SM-A576BLBBEUE", "SM-A576BLBDEUE", "SM-A576BZABEUE", "SM-A576BZADEUE", "SM-A576BZVBEUE", "SM-A576BZVDEUE"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a17 = await svc.getSkuPage("SM-A175FZKBEUE");
  assert.equal(a17.name, "Galaxy A17");
  assert.equal(a17.offers, undefined, "no A17 per-SKU page embeds a schema.org offer");
  assert.equal(a17.live, undefined, "Toko has no entry for any A17 code");
  assert.ok(a17.liveFetchedAt);
  const a17_256 = await svc.getSkuPage("SM-A175FZKEEUE");
  assert.equal(a17_256.offers, undefined);
  assert.equal(a17_256.live, undefined);
  const a57navy = await svc.getSkuPage("SM-A576BDBBEUE");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.deepEqual([a57navy.offers?.price, a57navy.offers?.availability], ["579", "inStock"]);
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.promotionPrice?.value, a57navy.live?.stock?.stockLevelStatus], [579, undefined, "inStock"]);
  const a57gray = await svc.getSkuPage("SM-A576BZADEUE");
  assert.deepEqual([a57gray.offers?.price, a57gray.offers?.availability], ["659", "inStock"]);
  assert.deepEqual([a57gray.live?.price?.value, a57gray.live?.promotionPrice?.value, a57gray.live?.stock?.stockLevelStatus], [659, undefined, "inStock"]);
  const fe = await svc.getSkuPage("SM-S741BZVGEUE");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["899", "inStock"], "the page offer is the list price: HR has no promotion price");
  assert.deepEqual([fe.live?.price?.value, fe.live?.promotionPrice?.value, fe.live?.stock?.stockLevelStatus], [899, undefined, "inStock"]);
  const fe128 = await svc.getSkuPage("SM-S741BZVDEUE");
  assert.equal(fe128.offers, undefined, "S26 FE Blueberry 128 GB has no schema.org offer");
  assert.equal(fe128.live, undefined);
});

test("hr extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createHrSamsungExtension({ fetch: routedFetch(hrRoutes()).fetch });
  assert.equal(ext.name, "samsung_hr");
  assert.match(SAMSUNG_HR_NAMESPACE.instructions, /25 % VAT/);
  assert.match(SAMSUNG_HR_NAMESPACE.instructions, /40 €/);
  const { svc } = service();
  const tools = createHrSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_hr_search", "samsung_hr_get_product", "samsung_hr_search_sku_pages", "samsung_hr_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 6);
  assert.equal(AEM_TOKO_SITES.hr.tradeIn.kind, "none", "the HR site declares tradeIn none, so the GPV helpers refuse it");
  assert.equal(isExchangeSite(AEM_TOKO_SITES.hr), false);
  assert.equal(isExchangeSite(AEM_TOKO_SITES.uk), true);
  assert.ok(!aemTokoAllowList(AEM_TOKO_SITES.hr).some((p) => p.includes("sku-devices")));
  assert.ok(aemTokoAllowList(AEM_TOKO_SITES.uk).some((p) => p.includes("sku-devices")));
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/hr/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BZKGEUE",
    "https://shop.samsung.com/hr/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/hr/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/hr/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/hrv/trade-in/sku-devices/hr/SM-F776BZKGEUE",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/hr/products?productCodes=SM-F776BZKGEUE&fields=SIMPLE_INFO",
    "https://www.samsung.com/in/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
