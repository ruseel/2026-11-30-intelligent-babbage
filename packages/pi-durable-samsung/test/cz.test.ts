import { test } from "node:test";
import assert from "node:assert/strict";
import { createCzSamsungExtension, createCzSamsungTools, CzSamsungService, SAMSUNG_CZ_NAMESPACE } from "../src/markets/cz/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES, aemTokoAllowList } from "../src/platforms/aem-toko/site.ts";
import { isExchangeSite, skuDevicesUrl } from "../src/platforms/aem-toko/exchange-api.ts";
import { CZ_ROOT, czRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = czRoutes()) {
  const f = routedFetch(routes);
  return { svc: new CzSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("cz family index: the A57 family buy page is listed in the im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.cz, [
    `${CZ_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${CZ_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbdeue/buy/`,
    `${CZ_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbdeue/`,
    `${CZ_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`,
    `${CZ_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/`,
    `${CZ_ROOT}smartphones/galaxy-a/`,
    `${CZ_ROOT}smartphones/galaxy-s24/reviews/`,
    `${CZ_ROOT}smartphones/rewarded-reviews/`,
    `${CZ_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BDBDEUE", "SM-A176BZKAEUE", "SM-S741BZVGEUE"]);
});

test("cz search: Flip8 and A57 are found; A17 has SKU pages but no family page; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${CZ_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(flip8.hits[0]?.family, "galaxy-z-flip8");
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${CZ_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /7 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "6 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${CZ_ROOT}sitemap.xml`, `${CZ_ROOT}b2c-sitemap.xml`, `${CZ_ROOT}top_sitemap.xml`, `${CZ_ROOT}im-sitemap.xml`, CZ_ROOT], "business and support maps are not read");
});

test("cz getProduct: S26 256 GB is 26,790 Kč with no promotion price, Cobalt Violet out of stock; S26+ Silver Shadow 256 GB is inStock live despite the page saying outOfStock; 21 % VAT", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.url, `${CZ_ROOT}smartphones/galaxy-s26/buy/`);
  assert.equal(s26.groupName, "CZ_M1/M2");
  assert.equal(s26.priceTaxIncluded, true);
  assert.equal(s26.tradeInDiscountPrice, "17132", "headline maximum, not a per-device quote");
  assert.match(s26.tradeInText ?? "", /Odprodej nám své staré zařízení a ušetři!/);
  assert.equal(s26.products.length, 30);
  assert.deepEqual(s26.products.filter((s) => s.price === undefined).map((s) => s.modelCode), [], "every S26/S26+/S26 FE SKU has a page price");
  const violet = s26.products.find((s) => s.modelCode === "SM-S942BZVGEUE")!;
  assert.deepEqual(violet.optionMappings.map((m) => m.displayName), ["Galaxy S26", "256 GB｜12 GB", "Cobalt Violet"]);
  assert.equal(violet.price, "26790");
  assert.equal(violet.promotionPrice, "26790", "page promotionPrice equals the list price");
  assert.deepEqual([violet.live?.price?.value, violet.live?.promotionPrice?.value, violet.live?.price?.currencyIso], [26790, undefined, "CZK"]);
  assert.deepEqual(violet.live?.taxInfos, [{ code: "cz-vat-tax", value: 21, absolute: false }]);
  assert.equal(violet.live?.stock?.stockLevelStatus, "outOfStock");
  const silverPlus = s26.products.find((s) => s.modelCode === "SM-S947BZSDEUE")!;
  assert.deepEqual([silverPlus.price, silverPlus.live?.stock?.stockLevelStatus], ["32890", "inStock"], "live wins over the page's outOfStock");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGGEUE", "22190", "outOfStock"],
    ["SM-S741BZKGEUE", "22190", "inStock"],
    ["SM-S741BZVGEUE", "22190", "outOfStock"],
  ]);
  const plus256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26+") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(plus256.map((s) => [s.modelCode, s.live?.stock?.stockLevelStatus]), [
    ["SM-S947BZDDEUE", "inStock"],
    ["SM-S947BZSDEUE", "inStock"],
    ["SM-S947BZVDEUE", "inStock"],
    ["SM-S947BZKDEUE", "inStock"],
    ["SM-S947BLBDEUE", "inStock"],
    ["SM-S947BZWDEUE", "inStock"],
  ], "S26+ 256 GB: every colour is inStock live");
  const graphite = await svc.getProduct({ family: "galaxy-s26" }, { filter: { color: "graphite" } });
  assert.deepEqual(graphite.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-S741BZKDEUE", 19690, "inStock"], ["SM-S741BZKGEUE", 22190, "inStock"]]);
  assert.equal(graphite.skuCount, 30);
  const byStorage = await svc.getProduct({ family: "galaxy-s26" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 12, "S26 and S26+ 512 GB SKUs; the S26 FE has no 512 GB version");
  await assert.rejects(svc.getProduct({ family: "galaxy-s26" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Pink Gold", "Silver Shadow", "Cobalt Violet", "Black", "Sky Blue", "White", "Pistachio", "Blueberry", "Graphite"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("cz getProduct: Flip8 256 GB Graphite is 31,990 Kč (promo 30,590 Kč) in stock; Pink 256 GB is out of stock", async () => {
  const { svc } = service();
  const flip8 = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(flip8.url, `${CZ_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(flip8.groupName, "CZ_B8");
  assert.equal(flip8.tradeinUse, "N");
  assert.equal(flip8.tradeInDiscountPrice, "17132");
  assert.equal(flip8.products.length, 8);
  const graphite = flip8.products.find((s) => s.modelCode === "SM-F776BZKGEUE")!;
  assert.deepEqual(graphite.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Graphite"]);
  assert.equal(graphite.price, "31990");
  assert.equal(graphite.promotionPrice, "30590");
  assert.deepEqual([graphite.live?.price?.value, graphite.live?.promotionPrice?.value, graphite.live?.price?.currencyIso], [31990, 30590, "CZK"]);
  assert.deepEqual(graphite.live?.taxInfos, [{ code: "cz-vat-tax", value: 21, absolute: false }]);
  assert.equal(graphite.live?.stock?.stockLevelStatus, "inStock");
  const pink = flip8.products.find((s) => s.modelCode === "SM-F776BLIGEUE")!;
  assert.deepEqual([pink.price, pink.live?.stock?.stockLevelStatus], ["31990", "outOfStock"]);
  const pink512 = flip8.products.find((s) => s.modelCode === "SM-F776BLIHEUE")!;
  assert.deepEqual([pink512.price, pink512.live?.stock?.stockLevelStatus], ["36890", "inStock"]);
});

test("cz getProduct: A57 256 GB|8 GB Awesome Navy is 16,090 Kč (promo 15,390 Kč) in stock; Navy 512 GB|12 GB has no price anywhere", async () => {
  const { svc } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.url, `${CZ_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.groupName, "CZ_A57_5G");
  assert.equal(a57.tradeinUse, "Y", "the A57 page enables the trade-in flow but carries no headline amount");
  assert.equal(a57.tradeInDiscountPrice, undefined);
  assert.equal(a57.products.length, 9);
  const navy = a57.products.find((s) => s.modelCode === "SM-A576BDBDEUE")!;
  assert.deepEqual(navy.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "256 GB｜8 GB", "Awesome Navy"]);
  assert.equal(navy.price, "16090");
  assert.equal(navy.promotionPrice, "15390");
  assert.deepEqual([navy.live?.price?.value, navy.live?.promotionPrice?.value, navy.live?.price?.currencyIso], [16090, 15390, "CZK"]);
  assert.deepEqual(navy.live?.taxInfos, [{ code: "cz-weee-tax", value: 2.38, absolute: true }, { code: "cz-vat-tax", value: 21, absolute: false }]);
  assert.equal(navy.live?.stock?.stockLevelStatus, "inStock");
  assert.deepEqual(
    a57.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-A576BDBHEUE"],
  );
  assert.ok(a57.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "the unpriced Navy 512 GB|12 GB SKU is not sent to Toko, which does not know its code either");
});

test("cz per-SKU pages: A17 Black 128 GB has a page offer of 7,290 Kč in stock; Gray has no offer at all; A57 Navy 256 GB has a page offer of the promo price; S26 FE Blueberry 256 GB has a page offer of the promo price, out of stock", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A176BZAAEUE", "SM-A176BZBAEUE", "SM-A176BZKAEUE"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBEUE", "SM-A576BDBDEUE", "SM-A576BDBHEUE", "SM-A576BLBBEUE", "SM-A576BLBDEUE", "SM-A576BZABEUE", "SM-A576BZADEUE", "SM-A576BZVBEUE", "SM-A576BZVDEUE"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKAEUE");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual(a17.offers, { price: "7290", priceCurrency: "CZK", availability: "inStock", url: `${CZ_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/` });
  assert.deepEqual([a17.live?.price?.value, a17.live?.stock?.stockLevelStatus], [7290, "inStock"]);
  assert.deepEqual(a17.live?.taxInfos, [{ code: "cz-weee-tax", value: 2.38, absolute: true }, { code: "cz-vat-tax", value: 21, absolute: false }]);
  assert.ok(a17.liveFetchedAt);
  const gray = await svc.getSkuPage("SM-A176BZAAEUE");
  assert.equal(gray.name, "Galaxy A17 5G");
  assert.equal(gray.offers, undefined, "the Gray page carries a Product block with no offer");
  assert.deepEqual([gray.live?.price?.value, gray.live?.stock?.stockLevelStatus], [undefined, undefined], "Toko does not know the Gray code either");
  const a57navy = await svc.getSkuPage("SM-A576BDBDEUE");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.deepEqual(a57navy.offers, { price: "15390", priceCurrency: "CZK", availability: "inStock", url: `${CZ_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbdeue/` });
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.promotionPrice?.value, a57navy.live?.stock?.stockLevelStatus, a57navy.live?.salesStatus], [16090, 15390, "inStock", "PURCHASABLE"]);
  assert.ok(a57navy.liveFetchedAt);
  const fe = await svc.getSkuPage("SM-S741BZVGEUE");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["19990", "outOfStock"]);
  assert.deepEqual([fe.live?.price?.value, fe.live?.promotionPrice?.value, fe.live?.stock?.stockLevelStatus], [22190, 19990, "outOfStock"]);
});

test("cz extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createCzSamsungExtension({ fetch: routedFetch(czRoutes()).fetch });
  assert.equal(ext.name, "samsung_cz");
  assert.match(SAMSUNG_CZ_NAMESPACE.instructions, /including 21 % VAT/);
  assert.match(SAMSUNG_CZ_NAMESPACE.instructions, /cz-vat-tax 21/);
  assert.match(SAMSUNG_CZ_NAMESPACE.instructions, /no trade-in tool/);
  const { svc } = service();
  const tools = createCzSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_cz_search", "samsung_cz_get_product", "samsung_cz_search_sku_pages", "samsung_cz_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-s26", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 12);
  assert.match(await svc.http.text("https://api.shop.samsung.com/tokocommercewebservices/v2/cz/products?productCodes=SM-A576BDBDEUE&fields=SIMPLE_INFO"), /SM-A576BDBDEUE/);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/cz/servicesv2/getTradeInSimpleInfo?productCode=SM-S942BZVGEUE",
    "https://shop.samsung.com/cz/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/cz/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/cz/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/cze/trade-in/sku-devices/cz/SM-S942BZVGEUE",
    "https://p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/sku-devices/cz/SM-S942BZVGEUE",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});

test("cz trade-in absence is a type: the CZ site declares tradeIn none, so the GPV helpers refuse it at runtime and the allow-list has no sku-devices prefix", () => {
  assert.equal(AEM_TOKO_SITES.cz.tradeIn.kind, "none");
  assert.equal(isExchangeSite(AEM_TOKO_SITES.cz), false);
  assert.equal(isExchangeSite(AEM_TOKO_SITES.uk), true);
  assert.throws(() => skuDevicesUrl(AEM_TOKO_SITES.cz, "SM-S942BZVGEUE"), (e: { code?: string; message?: string }) => e.code === "no_data" && /has no ExchangeAPI trade-in exchange/.test(e.message ?? ""));
  assert.ok(!aemTokoAllowList(AEM_TOKO_SITES.cz).some((p) => p.includes("sku-devices")));
  assert.ok(aemTokoAllowList(AEM_TOKO_SITES.uk).some((p) => p.includes("sku-devices")));
});
