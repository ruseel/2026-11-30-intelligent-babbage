import { test } from "node:test";
import assert from "node:assert/strict";
import { createLtSamsungExtension, createLtSamsungTools, LtSamsungService, SAMSUNG_LT_NAMESPACE } from "../src/markets/lt/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { LT_ROOT, ltRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = ltRoutes()) {
  const f = routedFetch(routes);
  return { svc: new LtSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("lt family index: the A57 family buy page is under the galaxy-a series in the im-sitemap; A17 /buy/ pages are skipped, their plain pages are SKU pages", () => {
  const idx = familyIndex(AEM_TOKO_SITES.lt, [
    `${LT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${LT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/`,
    `${LT_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/buy/`,
    `${LT_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`,
    `${LT_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-128gb-sm-s741bzvdeue/`,
    `${LT_ROOT}smartphones/galaxy-a/`,
    `${LT_ROOT}smartphones/galaxy-s24/reviews/`,
    `${LT_ROOT}smartphones/galaxy-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKAEUE", "SM-S741BZVDEUE"]);
});

test("lt search: the A57 family buy page is under the galaxy-a series, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${LT_ROOT}smartphones/galaxy-flip8/buy/`);
  assert.equal(flip8.hits[0]?.family, "galaxy-flip8");
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${LT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /10 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "9 sitemap pages + the home page's duplicate link");
  const a17 = await svc.search("galaxy a17");
  assert.deepEqual(a17.hits, []);
  assert.match(a17.note ?? "", /7 per-SKU pages match it/, "6 A17 phone pages + the A17 card-slot case accessory");
  assert.deepEqual(asked.slice(0, 5), [`${LT_ROOT}sitemap.xml`, `${LT_ROOT}b2c-sitemap.xml`, `${LT_ROOT}top_sitemap.xml`, `${LT_ROOT}im-sitemap.xml`, LT_ROOT], "business and support maps are not read");
});

test("lt search: Lithuanian words map to slug words", async () => {
  const { svc } = service();
  const tab = await svc.search("planšetė");
  assert.equal(tab.hits[0]?.family, "galaxy-tab-s8");
  const buds = await svc.search("ausinės");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
  const flip = await svc.search("galaxy flip8");
  assert.equal(flip.hits[0]?.family, "galaxy-flip8");
});

test("lt getProduct: Flip8 256 GB Mint is 1,309 € / promo 1,199 € inStock; 21 % VAT; trade-in headline 805 €", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-flip8" });
  assert.equal(p.url, `${LT_ROOT}smartphones/galaxy-flip8/buy/`);
  assert.equal(p.groupName, "LT_B8");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "805");
  assert.equal(p.tradeInText, "Pasinaudoję pasiūlymu su senojo įrenginio grąžinimu, galite sutaupyti iki 665 €. Be to, prie jūsų senojo įrenginio vertės pridėsime 60–150 €, kurie bus atskaityti kaip nuolaida pirkinių krepšelyje.\nNenorite atiduoti savo telefono mainais? Vis tiek galite sutaupyti, vietoj to atiduodami planšetinį kompiuterį arba laikrodį.");
  assert.equal(p.eipUse, "Y");
  assert.equal(p.eipMonth, "24");
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGGEUE")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Flip8", "256GB｜12GB", "Mėtinė"]);
  assert.deepEqual([mint.price, mint.live?.price?.value, mint.live?.promotionPrice?.value, mint.live?.stock?.stockLevelStatus], ["1309", 1309, 1199, "inStock"]);
  assert.deepEqual(mint.live?.taxInfos, [{ code: "lt-vat-tax", value: 21, absolute: false }]);
  const mint512 = p.products.find((s) => s.modelCode === "SM-F776BLGHEUE")!;
  assert.deepEqual([mint512.price, mint512.live?.price?.value, mint512.live?.promotionPrice?.value, mint512.live?.stock?.stockLevelStatus], ["1509", 1509, 1399, "inStock"]);
  const byColor = await svc.getProduct({ family: "galaxy-flip8" }, { filter: { color: "mint" } });
  assert.deepEqual(byColor.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BLGHEUE", 1509, "inStock"], ["SM-F776BLGGEUE", 1309, "inStock"]], "BC_GROUP lists the 512 GB entry first");
  assert.equal(byColor.skuCount, 8);
  const byStorage = await svc.getProduct({ family: "galaxy-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 4, "Mint, Pink, Graphite and Cream 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Mėtinė (Mint)", "Rožinė (Pink)", "Grafito (Graphite)", "Kreminė (Cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-flip8");
});

test("lt getProduct: S26 256 GB Black is 1,109 € / promo 999 € inStock; Pink Gold has no page price and no Toko entry; S26+ Black 256 GB is 1,359 € / promo 1,229 €; S26 FE 256 GB Graphite is 899 € / promo 799 €; no trade-in headline on the S26 page", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "LT_M1/M2");
  assert.equal(s26.tradeInDiscountPrice, undefined, "the S26 page has no tradeInDiscountPrice");
  assert.equal(s26.tradeInText, "Pasinaudoję pasiūlymu su senojo įrenginio grąžinimu, galite sutaupyti iki 665 €. Be to, prie jūsų senojo įrenginio vertės pridėsime 60–150 €, kurie bus atskaityti kaip nuolaida pirkinių krepšelyje.\nNenorite atiduoti savo telefono mainais? Vis tiek galite sutaupyti, vietoj to atiduodami planšetinį kompiuterį arba laikrodį.");
  assert.equal(s26.products.length, 29);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZKGEUE")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value, s26base.live?.promotionPrice?.value, s26base.live?.stock?.stockLevelStatus], ["1109", 1109, 999, "inStock"], "Black 256 GB");
  const s26pink = s26.products.find((s) => s.modelCode === "SM-S942BZDGEUE")!;
  assert.equal(s26pink.price, undefined, "S26 256 GB Pink Gold has no page price");
  assert.equal(s26pink.live, undefined, "Toko answers a skeleton entry for it");
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZKDEUE")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value, s26plus.live?.promotionPrice?.value, s26plus.live?.stock?.stockLevelStatus], ["1359", 1359, 1229, "inStock"], "S26+ Black 256 GB");
  const s26plus512 = s26.products.find((s) => s.modelCode === "SM-S947BZKGEUE")!;
  assert.deepEqual([s26plus512.price, s26plus512.live?.price?.value, s26plus512.live?.promotionPrice?.value, s26plus512.live?.stock?.stockLevelStatus], ["1559", 1559, 1399, "inStock"], "S26+ Black 512 GB");
  const s26plusPink = s26.products.find((s) => s.modelCode === "SM-S947BZDDEUE")!;
  assert.equal(s26plusPink.price, undefined, "S26+ 256 GB Pink Gold has no page price");
  assert.equal(s26plusPink.live, undefined);
  const fe256 = s26.products.find((s) => s.modelCode === "SM-S741BZKGEUE")!;
  assert.deepEqual([fe256.price, fe256.live?.price?.value, fe256.live?.promotionPrice?.value, fe256.live?.stock?.stockLevelStatus], ["899", 899, 799, "inStock"], "S26 FE Graphite 256 GB");
  const fe128 = s26.products.find((s) => s.modelCode === "SM-S741BZVDEUE")!;
  assert.deepEqual([fe128.price, fe128.live?.price?.value, fe128.live?.promotionPrice?.value, fe128.live?.stock?.stockLevelStatus], ["799", 799, 699, "inStock"], "S26 FE Blueberry 128 GB");
  const fe512 = s26.products.find((s) => s.modelCode === "SM-S741BZKIEUE")!;
  assert.deepEqual([fe512.price, fe512.live?.price?.value, fe512.live?.promotionPrice?.value, fe512.live?.stock?.stockLevelStatus], ["1099", 1099, 999, "inStock"], "S26 FE Graphite 512 GB");
});

test("lt getProduct: S26 Ultra 256 GB Black is 1,559 € / promo 1,409 € inStock; 1 TB is 2,159 € / promo 1,919 €; there is no White 1 TB SKU; Pink Gold has no page price; trade-in headline 885 €", async () => {
  const { svc } = service();
  const u = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(u.groupName, "LT_M3");
  assert.equal(u.tradeInDiscountPrice, "885");
  assert.equal(u.tradeInText, "Pasinaudoję pasiūlymu su senojo įrenginio grąžinimu, galite sutaupyti iki 665 €.\nBe to, prie jūsų senojo įrenginio vertės pridėsime 60–150 €, kurie bus atskaityti kaip nuolaida pirkinių krepšelyje.\nNenorite atiduoti savo telefono mainais? Vis tiek galite sutaupyti, vietoj to atiduodami planšetinį kompiuterį arba laikrodį.");
  assert.equal(u.products.length, 17);
  const ultra256 = u.products.find((s) => s.modelCode === "SM-S948BZKDEUE")!;
  assert.deepEqual([ultra256.price, ultra256.live?.price?.value, ultra256.live?.promotionPrice?.value, ultra256.live?.stock?.stockLevelStatus], ["1559", 1559, 1409, "inStock"]);
  const ultra512 = u.products.find((s) => s.modelCode === "SM-S948BZKGEUE")!;
  assert.deepEqual([ultra512.price, ultra512.live?.price?.value, ultra512.live?.promotionPrice?.value, ultra512.live?.stock?.stockLevelStatus], ["1759", 1759, 1589, "inStock"]);
  const tb = u.products.find((s) => s.modelCode === "SM-S948BZKHEUE")!;
  assert.deepEqual([tb.price, tb.live?.price?.value, tb.live?.promotionPrice?.value, tb.live?.stock?.stockLevelStatus], ["2159", 2159, 1919, "inStock"]);
  const white1tb = u.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Balta") && s.optionMappings.some((m) => m.displayName?.startsWith("1 TB")));
  assert.equal(white1tb.length, 0, "there is no White 1 TB S26 Ultra SKU");
  const ultraPink = u.products.find((s) => s.modelCode === "SM-S948BZDDEUE")!;
  assert.equal(ultraPink.price, undefined, "S26 Ultra 256 GB Pink Gold has no page price");
  assert.equal(ultraPink.live, undefined, "Toko answers a skeleton entry for it");
});

test("lt getProduct: A57 5G Gray 256 GB is 659 € / promo 569 € inStock; Icyblue 256 GB has no promotion price in Toko; Gray 128 GB is 579 € / promo 489 €; trade-in headline 259 €", async () => {
  const { svc, asked } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.url, `${LT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.ok(asked.includes(`${LT_ROOT}smartphones/galaxy-a57-5g/buy/`), "flat URL tried first");
  assert.equal(a57.groupName, "LT_ A57_5G");
  assert.equal(a57.tradeInDiscountPrice, "259");
  assert.equal(a57.tradeInText, "Sutaupykite iki 259€ su grąžinimu.\nŠiandien nekeičiate išmaniojo telefono? Vis tiek galite sutaupyti, vietoj jo atiduodami planšetinį kompiuterį arba laikrodį.");
  assert.equal(a57.eipUse, "Y");
  assert.equal(a57.eipMonth, "24");
  assert.equal(a57.products.length, 8);
  const gray128 = a57.products.find((s) => s.modelCode === "SM-A576BZABEUE")!;
  assert.deepEqual([gray128.price, gray128.live?.price?.value, gray128.live?.promotionPrice?.value, gray128.live?.stock?.stockLevelStatus], ["579", 579, 489, "inStock"]);
  const gray256 = a57.products.find((s) => s.modelCode === "SM-A576BZADEUE")!;
  assert.deepEqual([gray256.price, gray256.live?.price?.value, gray256.live?.promotionPrice?.value, gray256.live?.stock?.stockLevelStatus], ["659", 659, 569, "inStock"]);
  assert.deepEqual(gray256.live?.taxInfos, [{ code: "lt-vat-tax", value: 21, absolute: false }]);
  const icy256 = a57.products.find((s) => s.modelCode === "SM-A576BLBDEUE")!;
  assert.deepEqual([icy256.price, icy256.live?.price?.value, icy256.live?.promotionPrice?.value, icy256.live?.stock?.stockLevelStatus], ["659", 659, undefined, "inStock"], "Icyblue 256 GB has no promotion price in Toko (its page promo equals the list price)");
  const byColor = await svc.getProduct({ family: "galaxy-a57-5g" }, { filter: { color: "Gray" } });
  assert.deepEqual(byColor.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-A576BZABEUE", 579, "inStock"], ["SM-A576BZADEUE", 659, "inStock"]]);
  assert.equal(byColor.skuCount, 8);
  await assert.rejects(svc.getProduct({ family: "galaxy-a57-5g" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Nuostabi tamsiai mėlyna (Awesome Navy)", "Nuostabi pilka (Awesome Gray)", "Nuostabi ledo mėlyna (Awesome Icyblue)", "Nuostabi alyvų (Awesome Lilac)"]));
});

test("lt per-SKU pages: A17 5G Black 128 GB offer is the 249 € promotion price, Toko lists 299 € / 249 € inStock; A17 LTE Black 128 GB offer is 209 €, Toko lists 249.01 € / 209 €; A57 Gray 256 GB's page offer is the promotion price; S26 FE Blueberry 128 GB's page offer is 699 €", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZABEUE", "SM-A175FZKBEUE", "SM-A175FLBBEUE", "SM-A176BZAAEUE", "SM-A176BZBAEUE", "SM-A176BZKAEUE"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBEUE", "SM-A576BDBDEUE", "SM-A576BLBBEUE", "SM-A576BLBDEUE", "SM-A576BZABEUE", "SM-A576BZADEUE", "SM-A576BZVBEUE", "SM-A576BZVDEUE"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKAEUE");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual([a17.offers?.price, a17.offers?.availability], ["249", "inStock"], "the page offer is the promotion price, not the 299 € list price");
  assert.deepEqual([a17.live?.price?.value, a17.live?.promotionPrice?.value, a17.live?.stock?.stockLevelStatus, a17.live?.salesStatus], [299, 249, "inStock", "PURCHASABLE"]);
  const a17_4g = await svc.getSkuPage("SM-A175FZKBEUE");
  assert.equal(a17_4g.name, "Galaxy A17");
  assert.deepEqual([a17_4g.offers?.price, a17_4g.offers?.availability], ["209", "inStock"]);
  assert.deepEqual([a17_4g.live?.price?.value, a17_4g.live?.promotionPrice?.value, a17_4g.live?.stock?.stockLevelStatus], [249.01, 209, "inStock"]);
  const a57gray = await svc.getSkuPage("SM-A576BZADEUE");
  assert.equal(a57gray.name, "Galaxy A57 5G");
  assert.deepEqual([a57gray.offers?.price, a57gray.offers?.availability], ["569", "inStock"], "the page offer is the promotion price, not the 659 € list price");
  assert.deepEqual([a57gray.live?.price?.value, a57gray.live?.promotionPrice?.value, a57gray.live?.stock?.stockLevelStatus], [659, 569, "inStock"]);
  const s26fe = await svc.getSkuPage("SM-S741BZVDEUE");
  assert.equal(s26fe.name, "Galaxy S26 FE");
  assert.deepEqual([s26fe.offers?.price, s26fe.offers?.availability], ["699", "inStock"], "the page offer is the promotion price, not the 799 € list price");
  assert.deepEqual([s26fe.live?.price?.value, s26fe.live?.promotionPrice?.value, s26fe.live?.stock?.stockLevelStatus], [799, 699, "inStock"]);
});

test("lt extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout, the exchange API and the CDN Toko hosts are not reachable", async () => {
  const ext = createLtSamsungExtension({ fetch: routedFetch(ltRoutes()).fetch });
  assert.equal(ext.name, "samsung_lt");
  assert.match(SAMSUNG_LT_NAMESPACE.instructions, /21 % VAT/);
  assert.match(SAMSUNG_LT_NAMESPACE.instructions, /805/);
  const { svc } = service();
  const tools = createLtSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_lt_search", "samsung_lt_get_product", "samsung_lt_search_sku_pages", "samsung_lt_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-flip8" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 8);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/lt/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLGGEUE",
    "https://shop.samsung.com/lt/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/lt/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/lt/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/ltu/trade-in/sku-devices/lt/SM-F776BLGGEUE",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/lt/products?productCodes=SM-F776BLGGEUE&fields=SIMPLE_INFO",
    "https://p1-smn3-api-cdn.shop.samsung.com/tokocommercewebservices/v2/lt/products?productCodes=SM-F776BLGGEUE&fields=SIMPLE_INFO",
    "https://www.samsung.com/lv/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
