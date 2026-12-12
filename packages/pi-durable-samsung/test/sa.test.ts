import { test } from "node:test";
import assert from "node:assert/strict";
import { createSaSamsungExtension, createSaSamsungTools, SaSamsungService, SAMSUNG_SA_NAMESPACE } from "../src/markets/sa/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { SA_ROOT, saRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = saRoutes()) {
  const f = routedFetch(routes);
  return { svc: new SaSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("sa family index: the A57 family buy page is listed in the im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.sa, [
    `${SA_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${SA_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzammea/buy/`,
    `${SA_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzammea/`,
    `${SA_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaemea/`,
    `${SA_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/`,
    `${SA_ROOT}smartphones/galaxy-a/`,
    `${SA_ROOT}smartphones/galaxy-s24/reviews/`,
    `${SA_ROOT}smartphones/rewarded-reviews/`,
    `${SA_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZAMMEA", "SM-A176BZAEMEA", "SM-S741BZVVMEA"]);
});

test("sa search: the A57 family buy page is listed in the im-sitemap, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${SA_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${SA_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /10 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "9 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${SA_ROOT}sitemap.xml`, `${SA_ROOT}b2c-sitemap.xml`, `${SA_ROOT}top_sitemap.xml`, `${SA_ROOT}im-sitemap.xml`, SA_ROOT], "business and support maps are not read");
});

test("sa search: Arabic words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("تابلت")).hits.length, 0, "no tablet family in the fixture index");
  const watch = await svc.search("ساعة");
  assert.equal(watch.hits[0]?.family, "galaxy-watch9");
  const buds = await svc.search("سماعات");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("sa getProduct: Flip8 has no online price at all; 15 % VAT; trade-in headline 3,085 SAR", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${SA_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "3085");
  assert.equal(p.tradeInText, undefined, "SA buy pages carry no tradeInText, only the headline amount");
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGOMEA")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "‎256 GB｜12 GB‎", "أخضر فاتح"]);
  assert.equal(mint.price, undefined, "Mint 256 GB has no page price and Toko answers a skeleton entry for it");
  assert.equal(mint.live, undefined);
  const pink512 = p.products.find((s) => s.modelCode === "SM-F776BLIPMEA")!;
  assert.equal(pink512.price, undefined, "Pink 512 GB has no page price either");
  assert.equal(pink512.live, undefined);
  const graphite = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "graphite" } });
  assert.deepEqual(graphite.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BZKOMEA", undefined, undefined], ["SM-F776BZKPMEA", undefined, undefined]]);
  assert.equal(graphite.skuCount, 8);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 4, "Mint, Pink, Graphite and Cream 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["أخضر فاتح (mint)", "زهري (pink)", "جرافيتي (graphite)", "كريمي (cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("sa getProduct: S26 FE is a model option of the galaxy-s26 buy page with promotion prices; S26 256 GB and S26+ 512 GB Cobalt Violet / Black / White have no online price", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "Galaxy S26");
  assert.equal(s26.tradeInDiscountPrice, "3085");
  assert.equal(s26.deliveryMsg, "سيتم تطبيق العروض تلقائياً في سلة التسوق.");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.includes("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGVMEA", "3199", 3199, 2949, "inStock"],
    ["SM-S741BZKVMEA", "3199", 3199, 2949, "inStock"],
    ["SM-S741BZVVMEA", "3199", 3199, 2949, "inStock"],
  ]);
  const fe128 = s26.products.find((s) => s.modelCode === "SM-S741BLGUMEA")!;
  assert.deepEqual([fe128.price, fe128.live?.price?.value, fe128.live?.promotionPrice?.value], ["2799", 2799, 2499]);
  assert.deepEqual(s26.products.find((s) => s.modelCode === "SM-S947BZDIMEA")!.live?.taxInfos, [{ code: "sa-vat-tax", value: 15, absolute: false }]);
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZDIMEA")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value], ["5049", 5049]);
  const s26plus512violet = s26.products.find((s) => s.modelCode === "SM-S947BZVOMEA")!;
  assert.equal(s26plus512violet.price, undefined, "S26+ Cobalt Violet 512 GB has no page price and Toko does not list it");
  assert.equal(s26plus512violet.live, undefined);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZDPMEA")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value, s26base.live?.stock?.stockLevelStatus], ["5299", 5299, "inStock"]);
  const s26_256 = s26.products.find((s) => s.modelCode === "SM-S942BZDOMEA")!;
  assert.equal(s26_256.price, undefined, "S26 256 GB has no page price and Toko does not list it");
  assert.equal(s26_256.live, undefined);
});

test("sa getProduct: A57 5G 128 GB Gray is 1,799 SAR out of stock; 256 GB costs more at 12 GB RAM than at 8 GB; trade-in headline 2,945 SAR", async () => {
  const { svc } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.tradeInDiscountPrice, "2945");
  assert.equal(a57.eipUse, "N", "no installments on the A57 page");
  assert.equal(a57.products.length, 16);
  const gray128 = a57.products.find((s) => s.modelCode === "SM-A576BZAMMEA")!;
  assert.deepEqual([gray128.price, gray128.live?.price?.value, gray128.live?.stock?.stockLevelStatus], ["1799", 1799, "outOfStock"]);
  const lilac256_12 = a57.products.find((s) => s.modelCode === "SM-A576BZVVMEA")!;
  assert.deepEqual([lilac256_12.price, lilac256_12.live?.price?.value, lilac256_12.live?.stock?.stockLevelStatus], ["2349", 2349, "inStock"]);
  const lilac256_8 = a57.products.find((s) => s.modelCode === "SM-A576BZVPMEA")!;
  assert.deepEqual([lilac256_8.price, lilac256_8.live?.price?.value, lilac256_8.live?.stock?.stockLevelStatus], ["2099", 2099, "lowStock"]);
  const navy128 = a57.products.find((s) => s.modelCode === "SM-A576BDBMMEA")!;
  assert.equal(navy128.price, undefined, "A57 Navy 128 GB has no page price and Toko does not list it");
  assert.equal(navy128.live, undefined);
  const navy512 = a57.products.find((s) => s.modelCode === "SM-A576BDBWMEA")!;
  assert.deepEqual([navy512.price, navy512.live?.price?.value, navy512.live?.stock?.stockLevelStatus], ["2949", 2949, "lowStock"]);
});

test("sa per-SKU pages: A57 Navy 128 GB has no online price; A17 Gray 128 GB has a sku but no offer and no Toko entry; S26 FE Blueberry 256 GB's page offer is the promotion price", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZACMEA", "SM-A175FZANMEA", "SM-A175FZKCMEA", "SM-A175FZKNMEA", "SM-A175FLBCMEA", "SM-A175FLBNMEA", "SM-A176BZAEMEA", "SM-A176BZAFMEA", "SM-A176BZAGMEA", "SM-A176BZBEMEA", "SM-A176BZBFMEA", "SM-A176BZBGMEA", "SM-A176BZKEMEA", "SM-A176BZKFMEA"], "in code order: the six A17 (4G) pages come first");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBMMEA", "SM-A576BDBPMEA", "SM-A576BDBVMEA", "SM-A576BDBWMEA", "SM-A576BLBMMEA", "SM-A576BLBPMEA", "SM-A576BLBVMEA", "SM-A576BLBWMEA", "SM-A576BZAMMEA", "SM-A576BZAPMEA", "SM-A576BZAVMEA", "SM-A576BZAWMEA", "SM-A576BZVMMEA", "SM-A576BZVPMEA", "SM-A576BZVVMEA", "SM-A576BZVWMEA"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a57navy = await svc.getSkuPage("SM-A576BDBMMEA");
  assert.equal(a57navy.name, "جالاكسي ايه 57 (شبكة 5جي)");
  assert.equal(a57navy.offers, undefined, "the SA SKU page embeds a schema.org Product with a sku but no offer");
  assert.equal(a57navy.live, undefined, "Toko does not list the code");
  assert.ok(a57navy.liveFetchedAt);
  const a17gray = await svc.getSkuPage("SM-A176BZAEMEA");
  assert.equal(a17gray.name, "جوال جالاكسي إيه 17 (شبكة 5 جي)");
  assert.equal(a17gray.offers, undefined, "the SA A17 page embeds a schema.org Product with a sku but no offer");
  assert.equal(a17gray.live, undefined, "Toko does not list the Gray 128 GB code even though the page exists");
  assert.ok(a17gray.liveFetchedAt);
  const fe = await svc.getSkuPage("SM-S741BZVVMEA");
  assert.equal(fe.name, "جالاكسي اس 26 اف اي");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["2949", "inStock"], "the page offer is the promotion price, not the 3,199 SAR list price");
  assert.deepEqual([fe.live?.price?.value, fe.live?.promotionPrice?.value, fe.live?.stock?.stockLevelStatus], [3199, 2949, "inStock"]);
});

test("sa extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createSaSamsungExtension({ fetch: routedFetch(saRoutes()).fetch });
  assert.equal(ext.name, "samsung_sa");
  assert.match(SAMSUNG_SA_NAMESPACE.instructions, /15 % VAT/);
  assert.match(SAMSUNG_SA_NAMESPACE.instructions, /3,085 SAR/);
  const { svc } = service();
  const tools = createSaSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_sa_search", "samsung_sa_get_product", "samsung_sa_search_sku_pages", "samsung_sa_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 8);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/sa/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLIPMEA",
    "https://shop.samsung.com/sa/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/sa/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/sa/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/sau/trade-in/sku-devices/sa/SM-F776BLIPMEA",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/sa/products?productCodes=SM-F776BLIPMEA&fields=SIMPLE_INFO",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
