import { test } from "node:test";
import assert from "node:assert/strict";
import { createAeArSamsungExtension, createAeArSamsungTools, AeArSamsungService, SAMSUNG_AE_AR_NAMESPACE } from "../src/markets/ae_ar/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { AE_AR_ROOT, aeArRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = aeArRoutes()) {
  const f = routedFetch(routes);
  return { svc: new AeArSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-13T00:00:00Z") }), asked: f.asked };
}

test("ae_ar family index: the A57 family buy page is listed in the im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.ae_ar, [
    `${AE_AR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${AE_AR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzammea/buy/`,
    `${AE_AR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzammea/`,
    `${AE_AR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaemea/`,
    `${AE_AR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/`,
    `${AE_AR_ROOT}smartphones/galaxy-a/`,
    `${AE_AR_ROOT}smartphones/galaxy-s24/reviews/`,
    `${AE_AR_ROOT}smartphones/rewarded-reviews/`,
    `${AE_AR_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZAMMEA", "SM-A176BZAEMEA", "SM-S741BZVVMEA"]);
});

test("ae_ar search: the A57 family buy page is listed in the im-sitemap; flip9 is not sold; S26 FE search hits the Buds4 combo bundle page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${AE_AR_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${AE_AR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.equal(fe.hits[0]?.family, "galaxy-s26-fe-buds4-combo-f-fa00combo31", "the live sitemap lists a Buds4 combo bundle under that name; the phone itself is the galaxy-s26 page's OPT-015 option");
  assert.deepEqual(asked.slice(0, 5), [`${AE_AR_ROOT}sitemap.xml`, `${AE_AR_ROOT}b2c-sitemap.xml`, `${AE_AR_ROOT}top_sitemap.xml`, `${AE_AR_ROOT}im-sitemap.xml`, AE_AR_ROOT], "business and support maps are not read");
});

test("ae_ar search: Arabic words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("تابلت")).hits.length, 0, "no tablet family in the fixture index");
  const watch = await svc.search("ساعة");
  assert.equal(watch.hits[0]?.family, "galaxy-watch9");
  const buds = await svc.search("سماعات");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("ae_ar getProduct: Flip8 is priced only at 512 GB (Mint, Graphite, Cream 5,499 AED in stock); 5 % VAT; trade-in headline 1,630 AED", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${AE_AR_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "1630");
  assert.equal(p.tradeInText, undefined, "AE_AR buy pages carry no tradeInText, only the headline amount");
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGOMEA")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "‎256 GB｜12 GB‎", "أخضر فاتح"]);
  assert.equal(mint.price, undefined, "Mint 256 GB has no page price and Toko answers a skeleton entry for it");
  assert.equal(mint.live, undefined);
  const mint512 = p.products.find((s) => s.modelCode === "SM-F776BLGPMEA")!;
  assert.deepEqual([mint512.price, mint512.live?.price?.value, mint512.live?.stock?.stockLevelStatus], ["5499", 5499, "inStock"]);
  const pink512 = p.products.find((s) => s.modelCode === "SM-F776BLIPMEA")!;
  assert.equal(pink512.price, undefined, "Pink 512 GB has no page price and Toko answers a skeleton entry for it");
  assert.equal(pink512.live, undefined);
  const graphite = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "graphite" } });
  assert.deepEqual(graphite.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BZKOMEA", undefined, undefined], ["SM-F776BZKPMEA", 5499, "inStock"]]);
  assert.equal(graphite.skuCount, 8);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 4, "Mint, Pink, Graphite and Cream 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["أخضر فاتح (mint)", "زهري (pink)", "جرافيتي (graphite)", "كريمي (cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("ae_ar getProduct: S26 FE is a model option of the galaxy-s26 buy page at 3,059 AED; S26 256 GB Black and every S26+ 256 GB have no online price", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "Galaxy S26");
  assert.equal(s26.tradeInDiscountPrice, undefined, "the S26 page carries no trade-in headline amount");
  assert.equal(s26.deliveryMsg, "سيتم تطبيق العروض تلقائياً في عربة التسوق.");
  const fe256 = s26.products.filter((s) => s.modelCode.startsWith("SM-S741"));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGVMEA", "3059", 3059, undefined, "inStock"],
    ["SM-S741BZKVMEA", "3059", 3059, undefined, "inStock"],
    ["SM-S741BZVVMEA", "3059", 3059, undefined, "inStock"],
  ]);
  assert.deepEqual(fe256[0]?.optionMappings.map((m) => m.displayName), ["Galaxy S26 FE", "‎256 GB｜8 GB ‎", "فستقي"]);
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZSOMEA")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value, s26plus.live?.stock?.stockLevelStatus], ["5499", 5499, "inStock"]);
  assert.deepEqual(s26plus.live?.taxInfos?.map((t) => [t.code, t.value]), [["ae-vat-tax", 5]]);
  assert.deepEqual(s26plus.optionMappings.map((m) => m.displayName), ["+Galaxy S26", "‎512 GB｜12 GB ‎", "فضي داكن"]);
  const s26plus256 = s26.products.find((s) => s.modelCode === "SM-S947BZDIMEA")!;
  assert.equal(s26plus256.price, undefined, "S26+ 256 GB (IMEA codes) has no page price and Toko does not list it");
  assert.equal(s26plus256.live, undefined);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZSPMEA")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value, s26base.live?.stock?.stockLevelStatus], ["4799", 4799, "outOfStock"]);
  const s26_256 = s26.products.find((s) => s.modelCode === "SM-S942BZKOMEA")!;
  assert.equal(s26_256.price, undefined, "S26 256 GB Black has no page price and Toko does not list it");
  assert.equal(s26_256.live, undefined);
});

test("ae_ar getProduct: A57 5G 128 GB Navy is 1,919 AED in stock; 256 GB / 12 GB costs 2,619 AED for Navy only; Gray 128 GB has no online price", async () => {
  const { svc } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.tradeInDiscountPrice, undefined, "the A57 page carries no trade-in headline amount");
  assert.equal(a57.eipUse, "Y", "installments are offered on the A57 page");
  assert.equal(a57.products.length, 16);
  const navy128 = a57.products.find((s) => s.modelCode === "SM-A576BDBMMEA")!;
  assert.deepEqual([navy128.price, navy128.live?.price?.value, navy128.live?.stock?.stockLevelStatus], ["1919", 1919, "inStock"]);
  assert.deepEqual(navy128.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "128GB | 8GB", "كحلي أوسوم"]);
  const navy256_12 = a57.products.find((s) => s.modelCode === "SM-A576BDBVMEA")!;
  assert.deepEqual([navy256_12.price, navy256_12.live?.price?.value, navy256_12.live?.stock?.stockLevelStatus], ["2619", 2619, "inStock"]);
  const navy256_8 = a57.products.find((s) => s.modelCode === "SM-A576BDBPMEA")!;
  assert.equal(navy256_8.price, undefined, "A57 Navy 256 GB / 8 GB has no page price and Toko does not list it");
  assert.equal(navy256_8.live, undefined);
  const gray128 = a57.products.find((s) => s.modelCode === "SM-A576BZAMMEA")!;
  assert.equal(gray128.price, undefined, "A57 Gray 128 GB has no page price and Toko does not list it");
  assert.equal(gray128.live, undefined);
  const gray512 = a57.products.find((s) => s.modelCode === "SM-A576BZAWMEA")!;
  assert.deepEqual([gray512.price, gray512.live?.price?.value, gray512.live?.stock?.stockLevelStatus], ["3199", 3199, "inStock"]);
});

test("ae_ar per-SKU pages: A57 Navy 128 GB has no sku in its JSON-LD; A17 Gray 128 GB has a sku but no offer and no Toko entry; S26 FE Blueberry 256 GB's page carries no offer at all", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZACMEA", "SM-A175FZANMEA", "SM-A175FZAOMEA", "SM-A175FZKCMEA", "SM-A175FZKNMEA", "SM-A175FZKOMEA", "SM-A175FLBCMEA", "SM-A175FLBNMEA", "SM-A175FLBOMEA", "SM-A176BZAEMEA", "SM-A176BZAGMEA", "SM-A176BZBEMEA", "SM-A176BZBGMEA", "SM-A176BZKEMEA", "SM-A176BZKGMEA"], "in score then code order: the nine A17 (4G) pages come first");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBMMEA", "SM-A576BDBPMEA", "SM-A576BDBVMEA", "SM-A576BDBWMEA", "SM-A576BLBMMEA", "SM-A576BLBPMEA", "SM-A576BLBVMEA", "SM-A576BLBWMEA", "SM-A576BZAMMEA", "SM-A576BZAPMEA", "SM-A576BZAVMEA", "SM-A576BZAWMEA", "SM-A576BZVMMEA", "SM-A576BZVPMEA", "SM-A576BZVVMEA", "SM-A576BZVWMEA"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Blueberry 256GB"]);
  await assert.rejects(svc.getSkuPage("SM-A576BDBMMEA"), (e: { code?: string }) => e.code === "no_data", "the AE_AR A57 Navy 128 GB page embeds a JSON-LD Product with no sku");
  const a17gray = await svc.getSkuPage("SM-A176BZAEMEA");
  assert.equal(a17gray.name, "Galaxy A17 5G");
  assert.equal(a17gray.offers, undefined, "the AE_AR A17 page embeds a schema.org Product with a sku but no offer");
  assert.equal(a17gray.live, undefined, "Toko does not list the Gray 128 GB code even though the page exists");
  assert.ok(a17gray.liveFetchedAt);
  const fe = await svc.getSkuPage("SM-S741BZVVMEA");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.equal(fe.offers, undefined, "unlike the English site, the Arabic S26 FE page carries a JSON-LD Product with a sku but no offer at all");
  assert.deepEqual([fe.live?.price?.value, fe.live?.promotionPrice?.value, fe.live?.stock?.stockLevelStatus], [3059, undefined, "inStock"]);
});

test("ae_ar extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createAeArSamsungExtension({ fetch: routedFetch(aeArRoutes()).fetch });
  assert.equal(ext.name, "samsung_ae_ar");
  assert.match(SAMSUNG_AE_AR_NAMESPACE.instructions, /5 % VAT/);
  assert.match(SAMSUNG_AE_AR_NAMESPACE.instructions, /1,630 AED/);
  const { svc } = service();
  const tools = createAeArSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_ae_ar_search", "samsung_ae_ar_get_product", "samsung_ae_ar_search_sku_pages", "samsung_ae_ar_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 8);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ae_ar/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLIPMEA",
    "https://shop.samsung.com/ae_ar/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ae_ar/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ae_ar/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/are/trade-in/sku-devices/ae_ar/SM-F776BLIPMEA",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/ae_ar/products?productCodes=SM-F776BLIPMEA&fields=SIMPLE_INFO",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
