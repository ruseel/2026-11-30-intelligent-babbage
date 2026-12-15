import { test } from "node:test";
import assert from "node:assert/strict";
import { createLevantArSamsungExtension, createLevantArSamsungTools, LevantArSamsungService, SAMSUNG_LEVANT_AR_NAMESPACE } from "../src/markets/levant_ar/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES, aemTokoAllowList } from "../src/platforms/aem-toko/site.ts";
import { isExchangeSite, skuDevicesUrl } from "../src/platforms/aem-toko/exchange-api.ts";
import { LEVANT_AR_ROOT, levantArRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = levantArRoutes()) {
  const f = routedFetch(routes);
  return { svc: new LevantArSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

/** The store's Arabic displayNames carry U+200E left-to-right marks; write them as escapes, not invisible characters. */
const LRM = "\u200E";

test("levant_ar family index: the A57 family buy page is listed in the im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.levant_ar, [
    `${LEVANT_AR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${LEVANT_AR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzapmea/buy/`,
    `${LEVANT_AR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzapmea/`,
    `${LEVANT_AR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-256gb-sm-a176bzagmea/`,
    `${LEVANT_AR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/`,
    `${LEVANT_AR_ROOT}smartphones/galaxy-a/`,
    `${LEVANT_AR_ROOT}smartphones/galaxy-s24/reviews/`,
    `${LEVANT_AR_ROOT}smartphones/rewarded-reviews/`,
    `${LEVANT_AR_ROOT}smartphones/galaxy-z-flip7/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip7", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZAPMEA", "SM-A176BZAGMEA", "SM-S741BZVVMEA"]);
});

test("levant_ar search: Flip8/Flip9 are not sold, so search points at Flip7; A57 is found; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.deepEqual(flip8.hits, []);
  assert.equal(flip8.didYouMean?.[0], "galaxy-z-flip7");
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${LEVANT_AR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip7");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /10 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "9 sitemap pages + the home page's duplicate link");
  assert.match((await svc.search("galaxy a17")).note ?? "", /19 per-SKU pages match it/, "18 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${LEVANT_AR_ROOT}sitemap.xml`, `${LEVANT_AR_ROOT}b2c-sitemap.xml`, `${LEVANT_AR_ROOT}top_sitemap.xml`, `${LEVANT_AR_ROOT}im-sitemap.xml`, LEVANT_AR_ROOT], "business and support maps are not read");
});

test("levant_ar getProduct: S26 carries no price at all (25 SKUs, Toko has no entry for any of them); S26 Ultra 256 GB is 999 JOD, no VAT evidenced", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.url, `${LEVANT_AR_ROOT}smartphones/galaxy-s26/buy/`);
  assert.equal(s26.groupName, "Galaxy S26");
  assert.equal(s26.priceTaxIncluded, false, "Toko taxInfos is empty and vatEligible is false on every priced SKU, so no VAT rate is evidenced");
  assert.equal(s26.tradeInDiscountPrice, undefined, "no headline trade-in amount on the levant_ar page");
  assert.equal(s26.tradeInText, undefined);
  assert.equal(s26.deliveryMsg, undefined);
  assert.equal(s26.products.length, 25);
  assert.ok(s26.products.every((s) => s.price === undefined), "no S26, S26+ or S26 FE SKU has a page price");
  assert.ok(s26.products.every((s) => s.live === undefined), "unpriced SKUs are not sent to Toko, and Toko carries no entry for them at all");
  assert.equal(s26.liveFetchedAt, undefined, "with no priced SKU there is no Toko call at all");
  const black = s26.products.find((s) => s.modelCode === "SM-S942BZKOMEA")!;
  assert.deepEqual(black.optionMappings.map((m) => m.displayName), ["Galaxy S26", `${LRM}256 GB｜12 GB${LRM}`, "أسود"]);
  const plus256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === `Galaxy S26${LRM}+${LRM}`) && s.optionMappings.some((m) => m.displayName?.includes("256 GB")));
  assert.deepEqual(plus256.map((s) => [s.modelCode, s.price]), [
    ["SM-S947BZVIMEA", undefined],
    ["SM-S947BZKIMEA", undefined],
    ["SM-S947BLBIMEA", undefined],
    ["SM-S947BZWIMEA", undefined],
  ], "S26+ 256 GB: four colours, none priced");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.includes("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price]), [
    ["SM-S741BZKVMEA", undefined],
    ["SM-S741BZVVMEA", undefined],
    ["SM-S741BLGVMEA", undefined],
  ], "S26 FE 256 GB: three colours, none priced");
  const graphite = await svc.getProduct({ family: "galaxy-s26" }, { filter: { color: "graphite" } });
  assert.deepEqual(graphite.products.map((s) => [s.modelCode, s.price]), [["SM-S741BZKVMEA", undefined]]);
  assert.equal(graphite.skuCount, 25);
  const byStorage = await svc.getProduct({ family: "galaxy-s26" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 12, "S26 and S26+ each have six 512 GB SKUs on the galaxy-s26 page");
  await assert.rejects(svc.getProduct({ family: "galaxy-s26" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["ذهبي وردي (pink gold)", "فضي داكن (silver shadow)", "بنفسجي غامق (cobalt violet)", "أسود (black)", "أزرق سماوي (sky blue)", "أبيض (white)", "فستقي (Pistachio)", "أزرق بلوبيري (Blueberry)", "جرافيتي (Graphite)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip7");

  const s26u = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(s26u.url, `${LEVANT_AR_ROOT}smartphones/galaxy-s26-ultra/buy/`);
  assert.equal(s26u.groupName, "Galaxy S26 Ultra");
  assert.equal(s26u.deliveryMsg, "قد يتم تسليم طلبك قبل التواريخ المذكورة أعلاه.");
  assert.equal(s26u.products.length, 18);
  const violet = s26u.products.find((s) => s.modelCode === "SM-S948BZVIMEA")!;
  assert.deepEqual(violet.optionMappings.map((m) => m.displayName), ["Galaxy S26 Ultra", `${LRM}256 GB｜12 GB${LRM}`, "بنفسجي غامق"]);
  assert.equal(violet.price, "999");
  assert.equal(violet.promotionPrice, undefined);
  assert.deepEqual([violet.live?.price?.value, violet.live?.promotionPrice?.value, violet.live?.price?.currencyIso], [999, undefined, "JOD"]);
  assert.deepEqual(violet.live?.taxInfos, [], "no tax line at all on the priced SKUs");
  assert.equal(violet.live?.stock?.stockLevelStatus, "inStock");
  assert.equal(violet.live?.lowestInstallmentAmount, "27.75");
  const blackUltra = s26u.products.find((s) => s.modelCode === "SM-S948BZKIMEA")!;
  assert.deepEqual([blackUltra.price, blackUltra.live?.stock?.stockLevelStatus], ["999", "outOfStock"]);
  assert.deepEqual(
    s26u.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-S948BLBIMEA", "SM-S948BZWIMEA", "SM-S948BZDOMEA", "SM-S948BZSOMEA", "SM-S948BZVOMEA", "SM-S948BZKOMEA", "SM-S948BLBOMEA", "SM-S948BZWOMEA", "SM-S948BZDPMEA", "SM-S948BZSPMEA", "SM-S948BZVPMEA", "SM-S948BZKPMEA", "SM-S948BLBPMEA", "SM-S948BZWPMEA"],
  );
  assert.ok(s26u.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "the unpriced S26 Ultra SKUs are not sent to Toko, and Toko carries no entry for them");
});

test("levant_ar getProduct: A57 256 GB|8 GB Light Blue is 409 JOD in stock; Navy 256 GB|12 GB has no page price and no Toko entry", async () => {
  const { svc } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.url, `${LEVANT_AR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.groupName, "Galaxy A57 5G");
  assert.equal(a57.products.length, 16);
  const icy = a57.products.find((s) => s.modelCode === "SM-A576BLBPMEA")!;
  assert.deepEqual(icy.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "256GB｜8GB", "أزرق ثلجي أوسوم"]);
  assert.equal(icy.price, "409");
  assert.equal(icy.promotionPrice, undefined);
  assert.deepEqual([icy.live?.price?.value, icy.live?.promotionPrice?.value, icy.live?.price?.currencyIso], [409, undefined, "JOD"]);
  assert.deepEqual(icy.live?.taxInfos, []);
  assert.equal(icy.live?.stock?.stockLevelStatus, "inStock");
  assert.deepEqual(
    a57.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-A576BDBMMEA", "SM-A576BDBVMEA", "SM-A576BDBWMEA", "SM-A576BLBMMEA", "SM-A576BLBWMEA", "SM-A576BZAMMEA", "SM-A576BZAWMEA", "SM-A576BZVMMEA", "SM-A576BZVWMEA"],
  );
  assert.ok(a57.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "the unpriced A57 SKUs are not sent to Toko, and Toko carries no entry for them");
  const navy512 = a57.products.find((s) => s.modelCode === "SM-A576BDBWMEA")!;
  assert.equal(navy512.price, undefined);
});

test("levant_ar per-SKU pages: A17 5G Black 256 GB, A57 Navy 256 GB|12 GB and S26 FE Blueberry 256 GB all carry a Product with a sku but no offer", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZACMEA", "SM-A175FZANMEA", "SM-A175FZAOMEA", "SM-A175FZKCMEA", "SM-A175FZKNMEA", "SM-A175FZKOMEA", "SM-A175FLBCMEA", "SM-A175FLBNMEA", "SM-A175FLBOMEA", "SM-A176BZAEMEA", "SM-A176BZAFMEA", "SM-A176BZAGMEA", "SM-A176BZBEMEA", "SM-A176BZBFMEA", "SM-A176BZBGMEA", "SM-A176BZKEMEA", "SM-A176BZKFMEA", "SM-A176BZKGMEA"], "in sitemap order: the nine A17 (4G) pages come first");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBMMEA", "SM-A576BDBPMEA", "SM-A576BDBVMEA", "SM-A576BDBWMEA", "SM-A576BLBMMEA", "SM-A576BLBPMEA", "SM-A576BLBVMEA", "SM-A576BLBWMEA", "SM-A576BZAMMEA", "SM-A576BZAPMEA", "SM-A576BZAVMEA", "SM-A576BZAWMEA", "SM-A576BZVMMEA", "SM-A576BZVPMEA", "SM-A576BZVVMEA", "SM-A576BZVWMEA"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKGMEA");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.equal(a17.offers, undefined, "the A17 5G per-SKU page carries a Product but no offer");
  assert.equal(a17.live, undefined, "Toko's answer for the A17 code is a codeless entry, so there is no live price");
  assert.ok(a17.liveFetchedAt);
  const a57navy = await svc.getSkuPage("SM-A576BDBVMEA");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.equal(a57navy.offers, undefined, "the Navy per-SKU page carries a Product but no offer");
  assert.equal(a57navy.live, undefined, "Toko's answer for the Navy code is a codeless entry, so there is no live price");
  assert.ok(a57navy.liveFetchedAt);
  const fe = await svc.getSkuPage("SM-S741BZVVMEA");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.equal(fe.offers, undefined, "the S26 FE per-SKU page carries a Product but no offer");
  assert.equal(fe.live, undefined, "Toko carries no entry for the S26 FE code");
});

test("levant_ar extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createLevantArSamsungExtension({ fetch: routedFetch(levantArRoutes()).fetch });
  assert.equal(ext.name, "samsung_levant_ar");
  assert.match(SAMSUNG_LEVANT_AR_NAMESPACE.instructions, /do not state a VAT rate/);
  assert.match(SAMSUNG_LEVANT_AR_NAMESPACE.instructions, /no trade-in tool/);
  const { svc } = service();
  const tools = createLevantArSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_levant_ar_search", "samsung_levant_ar_get_product", "samsung_levant_ar_search_sku_pages", "samsung_levant_ar_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-s26", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 12);
  assert.match(await svc.http.text("https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-A176BZKGMEA&fields=SIMPLE_INFO"), /timeSalePromotion/);
  assert.doesNotMatch(await svc.http.text("https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-A176BZKGMEA&fields=SIMPLE_INFO"), /SM-A176BZKGMEA/, "Toko's answer for an unknown code is a codeless entry");
  const a57raw = await svc.http.text("https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-A576BDBVMEA&fields=SIMPLE_INFO");
  assert.match(a57raw, /timeSalePromotion/);
  assert.doesNotMatch(a57raw, /SM-A576BDBVMEA/, "Toko's answer for an unknown code is a codeless entry");
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/levant_ar/products?productCodes=SM-S948BZVIMEA&fields=SIMPLE_INFO",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/jo/servicesv2/getTradeInSimpleInfo?productCode=SM-S948BZVIMEA",
    "https://shop.samsung.com/jo_ar/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/jo/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/jo/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/jor/trade-in/sku-devices/jo/SM-S948BZVIMEA",
    "https://p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/sku-devices/jo/SM-S948BZVIMEA",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});

test("levant_ar trade-in absence is a type: the LEVANT_AR site declares tradeIn none, so the GPV helpers refuse it at runtime and the allow-list has no sku-devices prefix", () => {
  assert.equal(AEM_TOKO_SITES.levant_ar.tradeIn.kind, "none");
  assert.equal(AEM_TOKO_SITES.levant_ar.tokoSiteCode, "jo");
  assert.equal(isExchangeSite(AEM_TOKO_SITES.levant_ar), false);
  assert.equal(isExchangeSite(AEM_TOKO_SITES.uk), true);
  assert.throws(() => skuDevicesUrl(AEM_TOKO_SITES.levant_ar, "SM-S948BZVIMEA"), (e: { code?: string; message?: string }) => e.code === "no_data" && /has no ExchangeAPI trade-in exchange/.test(e.message ?? ""));
  assert.ok(!aemTokoAllowList(AEM_TOKO_SITES.levant_ar).some((p) => p.includes("sku-devices")));
  assert.ok(aemTokoAllowList(AEM_TOKO_SITES.uk).some((p) => p.includes("sku-devices")));
  assert.ok(aemTokoAllowList(AEM_TOKO_SITES.levant_ar).some((p) => p.includes("/v2/jo/products?")));
});
