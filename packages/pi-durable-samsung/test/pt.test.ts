import { test } from "node:test";
import assert from "node:assert/strict";
import { createPtSamsungExtension, createPtSamsungTools, PtSamsungService, SAMSUNG_PT_NAMESPACE } from "../src/markets/pt/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES, aemTokoAllowList } from "../src/platforms/aem-toko/site.ts";
import { isExchangeSite } from "../src/platforms/aem-toko/exchange-api.ts";
import { PT_ROOT, ptRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = ptRoutes()) {
  const f = routedFetch(routes);
  return { svc: new PtSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("pt family index: the A57 family buy page is listed in the im-sitemap under the galaxy-a series; A17 /buy/ pages are skipped, their plain pages are SKU pages", () => {
  const idx = familyIndex(AEM_TOKO_SITES.pt, [
    `${PT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${PT_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeub/buy/`,
    `${PT_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeub/`,
    `${PT_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeub/`,
    `${PT_ROOT}smartphones/galaxy-a/`,
    `${PT_ROOT}smartphones/galaxy-s24/reviews/`,
    `${PT_ROOT}smartphones/rewarded-reviews/`,
    `${PT_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A175FZKBEUB", "SM-S741BZVGEUB"]);
});

test("pt search: the A57 family buy page is listed in the im-sitemap, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${PT_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${PT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A175F")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /7 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "6 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${PT_ROOT}sitemap.xml`, `${PT_ROOT}b2c-sitemap.xml`, `${PT_ROOT}top_sitemap.xml`, `${PT_ROOT}im-sitemap.xml`, PT_ROOT], "business and support maps are not read");
});

test("pt search: Portuguese words map to slug words", async () => {
  const { svc } = service();
  const tab = await svc.search("tablet");
  assert.equal(tab.hits[0]?.family, "galaxy-tab-s10-fe");
  const watch = await svc.search("relógio");
  assert.equal(watch.hits[0]?.family, "galaxy-watch9");
  const buds = await svc.search("auriculares");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("pt getProduct: Flip8 256 GB is 1.349,90 € / promo 949,90 € inStock in all colours; 23 % VAT plus an absolute 15 € copyright tax; trade-in headline 700 €", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${PT_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.groupName, "PT_B8_New");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "700");
  assert.equal(p.tradeInText, undefined, "PT buy pages carry no tradeInText, only the headline amount");
  assert.equal(p.eipUse, "Y");
  assert.equal(p.eipMonth, "24");
  assert.equal(p.outOfStockMsg, "Sem Stock");
  assert.equal(p.products.length, 8);
  const menta = p.products.find((s) => s.modelCode === "SM-F776BLGGEUB")!;
  assert.deepEqual(menta.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Menta"]);
  assert.deepEqual([menta.price, menta.promotionPrice, menta.live?.price?.value, menta.live?.promotionPrice?.value, menta.live?.stock?.stockLevelStatus], ["1349.9", "949.9", 1349.9, 949.9, "inStock"]);
  assert.deepEqual(menta.live?.taxInfos, [{ code: "pt-copyright-tax", value: 15, absolute: true }, { code: "pt-vat-tax", value: 23, absolute: false }]);
  assert.equal(menta.live?.lowestInstallmentAmount, "48.4");
  const menta512 = p.products.find((s) => s.modelCode === "SM-F776BLGHEUB")!;
  assert.deepEqual([menta512.price, menta512.promotionPrice, menta512.live?.price?.value, menta512.live?.promotionPrice?.value, menta512.live?.stock?.stockLevelStatus], ["1549.9", "1199.9", 1549.9, 1199.9, "inStock"]);
  const byColor = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "menta" } });
  assert.deepEqual(byColor.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BLGGEUB", 1349.9, "inStock"], ["SM-F776BLGHEUB", 1549.9, "inStock"]]);
  assert.equal(byColor.skuCount, 8);
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Menta (Mint)", "Rosa (Pink)", "Cinza (Graphite)", "Creme (Cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("pt getProduct: S26 FE is a model option of the galaxy-s26 buy page with promotion prices; S26 Azul/Branco have no price; S26+ Violeta 256 GB has no page price although Toko lists it ARCHIVED", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "PT_M1/M2");
  assert.equal(s26.tradeInDiscountPrice, "700");
  assert.equal(s26.outOfStockMsg, "Brevemente");
  assert.equal(s26.deliveryMsg, "Entrega gratuita");
  assert.equal(s26.products.length, 30);
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName === "256GB | 8GB"));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGGEUB", "899.9", 899.9, 699.9, "inStock"],
    ["SM-S741BZKGEUB", "899.9", 899.9, 699.9, "inStock"],
    ["SM-S741BZVGEUB", "899.9", 899.9, 699.9, "inStock"],
  ]);
  const fe512 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName === "512GB | 8GB"));
  assert.deepEqual(fe512.map((s) => [s.modelCode, s.price, s.live?.price?.value, s.live?.promotionPrice?.value]), [
    ["SM-S741BZKIEUB", "1099.9", 1099.9, 899.9],
    ["SM-S741BZVIEUB", "1099.9", 1099.9, 899.9],
    ["SM-S741BLGIEUB", undefined, undefined, undefined],
  ]);
  const pistachio512 = s26.products.find((s) => s.modelCode === "SM-S741BLGIEUB")!;
  assert.equal(pistachio512.live, undefined, "S26 FE Pistachio 512 GB has no page price and Toko does not list it");
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZKGEUB")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value, s26base.live?.promotionPrice?.value, s26base.live?.stock?.stockLevelStatus], ["1139.9", 1139.9, 849.9, "inStock"]);
  const s26_512 = s26.products.find((s) => s.modelCode === "SM-S942BZKHEUB")!;
  assert.deepEqual([s26_512.price, s26_512.live?.price?.value, s26_512.live?.promotionPrice?.value], ["1339.9", 1339.9, 929.9]);
  const azul = s26.products.find((s) => s.modelCode === "SM-S942BLBGEUB")!;
  assert.equal(azul.price, undefined, "S26 256 GB Azul has no page price and Toko does not list it (its per-SKU JSON-LD ghost offer is not a price)");
  assert.equal(azul.live, undefined);
  const branco512 = s26.products.find((s) => s.modelCode === "SM-S942BZWHEUB")!;
  assert.equal(branco512.price, undefined, "S26 512 GB Branco has no page price and Toko does not list it");
  assert.equal(branco512.live, undefined);
  const plusViolet = s26.products.find((s) => s.modelCode === "SM-S947BZVDEUB")!;
  assert.equal(plusViolet.price, undefined, "S26+ Violeta 256 GB has no page price");
  assert.equal(plusViolet.live, undefined, "unpriced SKUs are not sent to Toko, even though Toko lists this one as ARCHIVED");
  const plusBlack = s26.products.find((s) => s.modelCode === "SM-S947BZKDEUB")!;
  assert.deepEqual([plusBlack.price, plusBlack.live?.price?.value, plusBlack.live?.promotionPrice?.value, plusBlack.live?.stock?.stockLevelStatus], ["1399.9", 1399.9, 1099.9, "inStock"]);
  assert.deepEqual(
    s26.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-S942BLBGEUB", "SM-S942BZWGEUB", "SM-S942BLBHEUB", "SM-S942BZWHEUB", "SM-S947BLBGEUB", "SM-S947BZWGEUB", "SM-S947BZVGEUB", "SM-S947BLBDEUB", "SM-S947BZWDEUB", "SM-S947BZVDEUB", "SM-S947BZSDEUB", "SM-S947BZDDEUB", "SM-S947BZSGEUB", "SM-S947BZDGEUB", "SM-S741BLGIEUB"],
  );
  assert.ok(s26.products.filter((s) => s.price === undefined).every((s) => s.live === undefined));
});

test("pt getProduct: S26 Ultra has all 18 SKUs priced with promotion prices; Azul 1 TB is outOfStock", async () => {
  const { svc } = service();
  const u = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(u.groupName, "PT_M3");
  assert.equal(u.tradeInDiscountPrice, "700");
  assert.equal(u.deliveryMsg, "Entrega gratuita. Confira a data estimada de entrega no carrinho");
  assert.equal(u.products.length, 18);
  const ultra256 = u.products.find((s) => s.modelCode === "SM-S948BZKDEUB")!;
  assert.deepEqual([ultra256.price, ultra256.live?.price?.value, ultra256.live?.promotionPrice?.value, ultra256.live?.stock?.stockLevelStatus], ["1599.9", 1599.9, 1199.9, "inStock"]);
  const ultra512 = u.products.find((s) => s.modelCode === "SM-S948BZKGEUB")!;
  assert.deepEqual([ultra512.price, ultra512.live?.price?.value, ultra512.live?.promotionPrice?.value], ["1799.9", 1799.9, 1299.9]);
  const tbAzul = u.products.find((s) => s.modelCode === "SM-S948BLBHEUB")!;
  assert.deepEqual([tbAzul.price, tbAzul.live?.price?.value, tbAzul.live?.promotionPrice?.value, tbAzul.live?.stock?.stockLevelStatus], ["2199.9", 2199.9, 1599.9, "outOfStock"]);
  const tbCinza = u.products.find((s) => s.modelCode === "SM-S948BZSHEUB")!;
  assert.deepEqual([tbCinza.price, tbCinza.live?.price?.value, tbCinza.live?.promotionPrice?.value, tbCinza.live?.stock?.stockLevelStatus], ["2199.9", 2199.9, 1549.9, "inStock"]);
});

test("pt getProduct: flat 404 falls back to the series buy page; A57 5G 256 GB is 699,89 € / promo 529,90 € inStock; 512 GB has no price; trade-in headline 500 €", async () => {
  const { svc, asked } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.url, `${PT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.ok(asked.includes(`${PT_ROOT}smartphones/galaxy-a57-5g/buy/`), "flat URL tried first");
  assert.equal(a57.tradeInDiscountPrice, "500");
  assert.equal(a57.tradeInText, undefined, "the PT buy pages carry no tradeInText, only the discount cap");
  assert.equal(a57.eipUse, "N");
  assert.equal(a57.eipMonth, "24");
  assert.equal(a57.products.length, 12);
  const navy128 = a57.products.find((s) => s.modelCode === "SM-A576BDBBEUB")!;
  assert.deepEqual(navy128.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "128 GB｜8 GB", "Azul Escuro"]);
  assert.deepEqual([navy128.price, navy128.live?.price?.value, navy128.live?.promotionPrice?.value, navy128.live?.stock?.stockLevelStatus], ["599.9", 599.9, 469.9, "outOfStock"]);
  assert.deepEqual(navy128.live?.taxInfos, [{ code: "pt-copyright-tax", value: 15, absolute: true }, { code: "pt-vat-tax", value: 23, absolute: false }]);
  const gray256 = a57.products.find((s) => s.modelCode === "SM-A576BZADEUB")!;
  assert.deepEqual(gray256.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "256 GB｜8 GB", "Cinzento"]);
  assert.deepEqual([gray256.price, gray256.live?.price?.value, gray256.live?.promotionPrice?.value, gray256.live?.stock?.stockLevelStatus], ["699.89", 699.89, 529.9, "inStock"]);
  const icy128 = a57.products.find((s) => s.modelCode === "SM-A576BLBBEUB")!;
  assert.equal(icy128.price, undefined, "A57 Azul Claro 128 GB has no page price and Toko does not list it");
  assert.equal(icy128.live, undefined);
  assert.deepEqual(
    a57.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-A576BLBBEUB", "SM-A576BDBHEUB", "SM-A576BZAHEUB", "SM-A576BLBHEUB", "SM-A576BZVHEUB"],
  );
  const violeta = await svc.getProduct({ family: "galaxy-a57-5g" }, { filter: { color: "violeta" } });
  assert.deepEqual(violeta.products.map((s) => [s.modelCode, s.live?.stock?.stockLevelStatus]), [["SM-A576BZVBEUB", "inStock"], ["SM-A576BZVDEUB", "inStock"], ["SM-A576BZVHEUB", undefined]], "colour axis is OPT-027 on the A57 page");
  assert.equal(violeta.skuCount, 12);
});

test("pt per-SKU pages: A17 (LTE) Black 128 GB is 269,90 € / promo 199,90 € outOfStock; Gray 128 GB has a page offer but no Toko entry; S26 FE Blueberry 256 GB's page offer is the promotion price", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZABEUB", "SM-A175FZAEEUB", "SM-A175FZKBEUB", "SM-A175FZKEEUB", "SM-A175FLBBEUB", "SM-A175FLBEEUB"], "Gray and Black score higher than Light Blue (its slug has an extra word)");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBEUB", "SM-A576BDBDEUB", "SM-A576BLBBEUB", "SM-A576BLBDEUB", "SM-A576BZABEUB", "SM-A576BZADEUB", "SM-A576BZVBEUB", "SM-A576BZVDEUB"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a17 = await svc.getSkuPage("SM-A175FZKBEUB");
  assert.equal(a17.name, "Galaxy A17");
  assert.deepEqual([a17.offers?.price, a17.offers?.availability], ["199.9", "outOfStock"], "the page offer is the promotion price, not the 269,90 € list price");
  assert.deepEqual([a17.live?.price?.value, a17.live?.promotionPrice?.value, a17.live?.stock?.stockLevelStatus], [269.9, 199.9, "outOfStock"]);
  const a17gray128 = await svc.getSkuPage("SM-A175FZABEUB");
  assert.deepEqual([a17gray128.offers?.price, a17gray128.offers?.availability], ["179.9", "outOfStock"]);
  assert.equal(a17gray128.live, undefined, "Toko does not list the Gray 128 GB code even though the page embeds an offer");
  assert.ok(a17gray128.liveFetchedAt);
  const a17_256 = await svc.getSkuPage("SM-A175FZKEEUB");
  assert.deepEqual([a17_256.offers?.price, a17_256.offers?.availability], ["279.9", "inStock"]);
  assert.deepEqual([a17_256.live?.price?.value, a17_256.live?.promotionPrice?.value, a17_256.live?.stock?.stockLevelStatus], [439.9, 279.9, "inStock"]);
  const a57navy = await svc.getSkuPage("SM-A576BDBBEUB");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.deepEqual([a57navy.offers?.price, a57navy.offers?.availability], ["469.9", "outOfStock"], "the page offer is the promotion price, not the 599,90 € list price");
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.promotionPrice?.value, a57navy.live?.stock?.stockLevelStatus], [599.9, 469.9, "outOfStock"]);
  const fe = await svc.getSkuPage("SM-S741BZVGEUB");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["699.9", "inStock"], "the page offer is the promotion price, not the 899,90 € list price");
  assert.deepEqual([fe.live?.price?.value, fe.live?.promotionPrice?.value, fe.live?.stock?.stockLevelStatus], [899.9, 699.9, "inStock"]);
});

test("pt extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createPtSamsungExtension({ fetch: routedFetch(ptRoutes()).fetch });
  assert.equal(ext.name, "samsung_pt");
  assert.match(SAMSUNG_PT_NAMESPACE.instructions, /23 % VAT/);
  assert.match(SAMSUNG_PT_NAMESPACE.instructions, /700 €/);
  const { svc } = service();
  const tools = createPtSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_pt_search", "samsung_pt_get_product", "samsung_pt_search_sku_pages", "samsung_pt_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 8);
  assert.equal(AEM_TOKO_SITES.pt.tradeIn.kind, "none", "the PT site declares tradeIn none, so the GPV helpers refuse it");
  assert.equal(isExchangeSite(AEM_TOKO_SITES.pt), false);
  assert.equal(isExchangeSite(AEM_TOKO_SITES.uk), true);
  assert.ok(!aemTokoAllowList(AEM_TOKO_SITES.pt).some((p) => p.includes("sku-devices")));
  assert.ok(aemTokoAllowList(AEM_TOKO_SITES.uk).some((p) => p.includes("sku-devices")));
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/pt/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLGGEUB",
    "https://shop.samsung.com/pt/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/pt/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/pt/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/prt/trade-in/sku-devices/pt/SM-F776BZKGEUB",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/pt/products?productCodes=SM-F776BLGGEUB&fields=SIMPLE_INFO",
    "https://www.samsung.com/in/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
