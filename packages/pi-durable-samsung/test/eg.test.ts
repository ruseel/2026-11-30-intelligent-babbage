import { test } from "node:test";
import assert from "node:assert/strict";
import { createEgSamsungExtension, createEgSamsungTools, EgSamsungService, SAMSUNG_EG_NAMESPACE } from "../src/markets/eg/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES, aemTokoAllowList } from "../src/platforms/aem-toko/site.ts";
import { isExchangeSite, skuDevicesUrl } from "../src/platforms/aem-toko/exchange-api.ts";
import { EG_ROOT, egRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = egRoutes()) {
  const f = routedFetch(routes);
  return { svc: new EgSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

/** The store's Arabic displayNames carry U+200E left-to-right marks; write them as escapes, not invisible characters. */
const LRM = "\u200E";

test("eg family index: the A57 family buy page is listed in the im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.eg, [
    `${EG_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${EG_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzapmea/buy/`,
    `${EG_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzapmea/`,
    `${EG_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-256gb-sm-a176bzagmea/`,
    `${EG_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgegy/`,
    `${EG_ROOT}smartphones/galaxy-a/`,
    `${EG_ROOT}smartphones/galaxy-s24/reviews/`,
    `${EG_ROOT}smartphones/rewarded-reviews/`,
    `${EG_ROOT}smartphones/galaxy-z-flip6/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip6", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZAPMEA", "SM-A176BZAGMEA", "SM-S741BZVGEGY"]);
});

test("eg search: Flip8 is not sold, so search points at Flip6; A57 is found; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.deepEqual(flip8.hits, []);
  assert.equal(flip8.didYouMean?.[0], "galaxy-z-flip6");
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${EG_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip6");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /7 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "6 sitemap pages + the home page's duplicate link");
  assert.match((await svc.search("galaxy a17")).note ?? "", /13 per-SKU pages match it/, "12 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${EG_ROOT}sitemap.xml`, `${EG_ROOT}b2c-sitemap.xml`, `${EG_ROOT}top_sitemap.xml`, `${EG_ROOT}im-sitemap.xml`, EG_ROOT], "business and support maps are not read");
});

test("eg getProduct: S26 256 GB is 57,700 EGP in stock; Cobalt Violet 256 GB has no page price and no Toko entry; 14 % VAT on every priced SKU", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.url, `${EG_ROOT}smartphones/galaxy-s26/buy/`);
  assert.equal(s26.groupName, "Galaxy S26");
  assert.equal(s26.priceTaxIncluded, true);
  assert.equal(s26.tradeInDiscountPrice, undefined, "no headline trade-in amount on the EG page");
  assert.equal(s26.tradeInText, undefined);
  assert.equal(s26.deliveryMsg, "التوصيل خلال اسبوع\n\n* سيتم تطبيق العروض تلقائيا في سلة التسوق.");
  assert.equal(s26.products.length, 14);
  const black = s26.products.find((s) => s.modelCode === "SM-S942BZKOMEA")!;
  assert.deepEqual(black.optionMappings.map((m) => m.displayName), ["Galaxy S26", `${LRM}256 GB | 12 GB ${LRM}`, "أسود"]);
  assert.equal(black.price, "57700");
  assert.equal(black.promotionPrice, undefined, "no EG SKU carries a promotion price");
  assert.deepEqual([black.live?.price?.value, black.live?.promotionPrice?.value, black.live?.price?.currencyIso], [57700, undefined, "EGP"]);
  assert.deepEqual(black.live?.taxInfos, [{ code: "eg-vat-tax", value: 14, absolute: false }]);
  assert.equal(black.live?.stock?.stockLevelStatus, "inStock");
  assert.deepEqual(
    s26.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-S942BZVOMEA"],
  );
  assert.ok(s26.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "unpriced SKUs are not sent to Toko, and Toko carries no entry for them at all");

  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.includes("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGGEGY", "45950", "inStock"],
    ["SM-S741BZKGEGY", "45950", "inStock"],
    ["SM-S741BZVGEGY", "45950", "inStock"],
  ]);
  const plus256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === `Galaxy S26${LRM}+${LRM}`) && s.optionMappings.some((m) => m.displayName?.includes("256 GB")));
  assert.deepEqual(plus256.map((s) => [s.modelCode, s.live?.stock?.stockLevelStatus]), [
    ["SM-S947BZVIMEA", "inStock"],
    ["SM-S947BZKIMEA", "inStock"],
    ["SM-S947BLBIMEA", "inStock"],
    ["SM-S947BZWIMEA", "inStock"],
  ], "S26+ 256 GB: all four colours in stock");
  const graphite = await svc.getProduct({ family: "galaxy-s26" }, { filter: { color: "graphite" } });
  assert.deepEqual(graphite.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-S741BZKGEGY", 45950, "inStock"], ["SM-S741BZKIEGY", 57500, "inStock"]]);
  assert.equal(graphite.skuCount, 14);
  const byStorage = await svc.getProduct({ family: "galaxy-s26" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 3, "only the S26 FE has 512 GB SKUs on the galaxy-s26 page");
  await assert.rejects(svc.getProduct({ family: "galaxy-s26" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["بنفسجي غامق (cobalt violet)", "أسود (black)", "أزرق سماوي (sky blue)", "أبيض (white)", "فستقي (Pistachio)", "بلوبيري (Blueberry)", "جرافيتي (Graphite)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip6");
});

test("eg getProduct: A57 256 GB|8 GB Light Blue is 35,060 EGP in stock; Navy 256 GB|12 GB, Navy 256 GB|8 GB, Gray 256 GB|8 GB and Violet 256 GB|8 GB have no page price and no Toko entry", async () => {
  const { svc } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.url, `${EG_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.groupName, "Galaxy A57 5G");
  assert.equal(a57.products.length, 12);
  const icy = a57.products.find((s) => s.modelCode === "SM-A576BLBPMEA")!;
  assert.deepEqual(icy.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", `${LRM}256 GB｜8 GB${LRM}`, "أزرق ثلجي أوسوم"]);
  assert.equal(icy.price, "35060");
  assert.equal(icy.promotionPrice, undefined);
  assert.deepEqual([icy.live?.price?.value, icy.live?.promotionPrice?.value, icy.live?.price?.currencyIso], [35060, undefined, "EGP"]);
  assert.deepEqual(icy.live?.taxInfos, [{ code: "eg-vat-tax", value: 14, absolute: false }]);
  assert.equal(icy.live?.stock?.stockLevelStatus, "inStock");
  assert.deepEqual(
    a57.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-A576BDBPMEA", "SM-A576BDBVMEA", "SM-A576BZAPMEA", "SM-A576BZVPMEA"],
  );
  assert.ok(a57.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "the unpriced A57 SKUs are not sent to Toko, and Toko carries no entry for them");
  const navy512 = a57.products.find((s) => s.modelCode === "SM-A576BDBWMEA")!;
  assert.deepEqual([navy512.price, navy512.live?.stock?.stockLevelStatus], ["48360", "inStock"]);
});

test("eg per-SKU pages: A17 Black 256 GB has a page offer of 23,850 EGP in stock; A57 Navy 256 GB|12 GB has no offer at all; S26 FE Blueberry 256 GB has a page offer of 45,950 EGP, in stock", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZACMEA", "SM-A175FZANMEA", "SM-A175FZAOMEA", "SM-A175FZKCMEA", "SM-A175FZKNMEA", "SM-A175FZKOMEA", "SM-A175FLBCMEA", "SM-A175FLBNMEA", "SM-A175FLBOMEA", "SM-A176BZAGMEA", "SM-A176BZBGMEA", "SM-A176BZKGMEA"], "in sitemap order: the nine A17 (4G) pages come first");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBPMEA", "SM-A576BDBVMEA", "SM-A576BDBWMEA", "SM-A576BLBPMEA", "SM-A576BLBVMEA", "SM-A576BLBWMEA", "SM-A576BZAPMEA", "SM-A576BZAVMEA", "SM-A576BZAWMEA", "SM-A576BZVPMEA", "SM-A576BZVVMEA", "SM-A576BZVWMEA"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKGMEA");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual(a17.offers, { price: "23850", priceCurrency: "EGP", availability: "inStock", url: `${EG_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkgmea/` });
  assert.deepEqual([a17.live?.price?.value, a17.live?.stock?.stockLevelStatus], [23850, "inStock"]);
  assert.deepEqual(a17.live?.taxInfos, [{ code: "eg-vat-tax", value: 14, absolute: false }]);
  assert.ok(a17.liveFetchedAt);
  const a57navy = await svc.getSkuPage("SM-A576BDBVMEA");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.equal(a57navy.offers, undefined, "the Navy per-SKU page carries a Product but no offer");
  assert.equal(a57navy.live, undefined, "Toko's answer for the Navy code is a codeless entry, so there is no live price");
  assert.ok(a57navy.liveFetchedAt);
  const fe = await svc.getSkuPage("SM-S741BZVGEGY");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["45950", "inStock"]);
  assert.deepEqual([fe.live?.price?.value, fe.live?.promotionPrice?.value, fe.live?.stock?.stockLevelStatus], [45950, undefined, "inStock"]);
});

test("eg extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createEgSamsungExtension({ fetch: routedFetch(egRoutes()).fetch });
  assert.equal(ext.name, "samsung_eg");
  assert.match(SAMSUNG_EG_NAMESPACE.instructions, /including VAT/);
  assert.match(SAMSUNG_EG_NAMESPACE.instructions, /eg-vat-tax 14/);
  assert.match(SAMSUNG_EG_NAMESPACE.instructions, /no trade-in tool/);
  const { svc } = service();
  const tools = createEgSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_eg_search", "samsung_eg_get_product", "samsung_eg_search_sku_pages", "samsung_eg_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-s26", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 3);
  assert.match(await svc.http.text("https://api.shop.samsung.com/tokocommercewebservices/v2/eg/products?productCodes=SM-A176BZKGMEA&fields=SIMPLE_INFO"), /SM-A176BZKGMEA/);
  const a57raw = await svc.http.text("https://api.shop.samsung.com/tokocommercewebservices/v2/eg/products?productCodes=SM-A576BDBVMEA&fields=SIMPLE_INFO");
  assert.match(a57raw, /timeSalePromotion/);
  assert.doesNotMatch(a57raw, /SM-A576BDBVMEA/, "Toko's answer for an unknown code is a codeless entry");
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/eg/servicesv2/getTradeInSimpleInfo?productCode=SM-S942BZKOMEA",
    "https://shop.samsung.com/eg/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/eg/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/eg/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/egy/trade-in/sku-devices/eg/SM-S942BZKOMEA",
    "https://p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/sku-devices/eg/SM-S942BZKOMEA",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});

test("eg trade-in absence is a type: the EG site declares tradeIn none, so the GPV helpers refuse it at runtime and the allow-list has no sku-devices prefix", () => {
  assert.equal(AEM_TOKO_SITES.eg.tradeIn.kind, "none");
  assert.equal(isExchangeSite(AEM_TOKO_SITES.eg), false);
  assert.equal(isExchangeSite(AEM_TOKO_SITES.uk), true);
  assert.throws(() => skuDevicesUrl(AEM_TOKO_SITES.eg, "SM-S942BZKOMEA"), (e: { code?: string; message?: string }) => e.code === "no_data" && /has no ExchangeAPI trade-in exchange/.test(e.message ?? ""));
  assert.ok(!aemTokoAllowList(AEM_TOKO_SITES.eg).some((p) => p.includes("sku-devices")));
  assert.ok(aemTokoAllowList(AEM_TOKO_SITES.uk).some((p) => p.includes("sku-devices")));
});
