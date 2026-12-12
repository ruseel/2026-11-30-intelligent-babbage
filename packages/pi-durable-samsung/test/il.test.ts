import { test } from "node:test";
import assert from "node:assert/strict";
import { createIlSamsungExtension, createIlSamsungTools, IlSamsungService, SAMSUNG_IL_NAMESPACE } from "../src/markets/il/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { IL_ROOT, ilRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = ilRoutes()) {
  const f = routedFetch(routes);
  return { svc: new IlSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("il family index: the A57 family buy page is listed in the im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.il, [
    `${IL_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${IL_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzammec/buy/`,
    `${IL_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzammec/`,
    `${IL_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzknmec/`,
    `${IL_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgtur/`,
    `${IL_ROOT}smartphones/galaxy-a/`,
    `${IL_ROOT}smartphones/galaxy-s24/reviews/`,
    `${IL_ROOT}smartphones/rewarded-reviews/`,
    `${IL_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZAMMEC", "SM-A175FZKNMEC", "SM-S741BZVGTUR"]);
});

test("il search: the A57 family buy page is listed in the im-sitemap, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${IL_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${IL_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A175F")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /10 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "9 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${IL_ROOT}sitemap.xml`, `${IL_ROOT}b2c-sitemap.xml`, `${IL_ROOT}top_sitemap.xml`, `${IL_ROOT}im-sitemap.xml`, IL_ROOT], "business and support maps are not read");
});

test("il search: Hebrew words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("tablet galaxy")).hits.length, 0, "no tablet family in the fixture index");
  const watch = await svc.search("שעון");
  assert.equal(watch.hits[0]?.family, "galaxy-watch9");
  const buds = await svc.search("אוזניות");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("il getProduct: Flip8 256 GB Mint is 3,999 ₪ in stock; Pink has no price; 18 % VAT; up to 4,440 ₪ trade-in", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${IL_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "4440", "IL serves the headline trade-in amount as a JSON number; notices() surfaces it as text");
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGGMEC")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "‎256 GB｜12 GB‎", "ירוק"], "the IL store wraps the storage name in left-to-right marks");
  assert.equal(mint.price, "3999");
  assert.deepEqual([mint.live?.price?.value, mint.live?.promotionPrice, mint.live?.price?.currencyIso], [3999, undefined, "ILS"]);
  assert.deepEqual(mint.live?.taxInfos?.map((t) => ({ code: t.code, value: t.value, absolute: t.absolute })), [{ code: "il-vat-tax", value: 18, absolute: false }]);
  assert.equal(mint.live?.stock?.stockLevelStatus, "inStock");
  const pink = p.products.find((s) => s.modelCode === "SM-F776BLIGMEC")!;
  assert.equal(pink.price, undefined, "Pink 256 GB has no page price and Toko does not list it");
  assert.equal(pink.live, undefined);
  const pink512 = p.products.find((s) => s.modelCode === "SM-F776BLIHMEC")!;
  assert.equal(pink512.price, undefined, "Pink 512 GB has no page price and Toko does not list it");
  assert.equal(pink512.live, undefined);
  const graphite = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "graphite" } });
  assert.deepEqual(graphite.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BZKGMEC", 3999, "inStock"], ["SM-F776BZKHMEC", 4749, "inStock"]]);
  assert.equal(graphite.skuCount, 8);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 4, "Mint, Pink, Graphite and Cream 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["ירוק (mint)", "ורוד (pink)", "שחור (graphite)", "קרם (cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("il getProduct: S26 FE is a model option of the galaxy-s26 buy page; S26/S26+ 512 GB do have prices", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "Galaxy S26");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.includes("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus, s.live?.shippingETA]), [
    ["SM-S741BLGGMEC", "2649", "inStock", undefined],
    ["SM-S741BZKGMEC", "2649", "inStock", undefined],
    ["SM-S741BZVGMEC", "2649", "inStock", undefined],
  ]);
  const fe512pistachio = s26.products.find((s) => s.modelCode === "SM-S741BLGIMEC")!;
  assert.equal(fe512pistachio.price, undefined, "S26 FE Pistachio 512 GB has no page price and Toko does not list it");
  assert.equal(fe512pistachio.live, undefined);
  const fe128pistachio = s26.products.find((s) => s.modelCode === "SM-S741BLGDMEC")!;
  assert.equal(fe128pistachio.price, undefined, "S26 FE Pistachio 128 GB has no page price and Toko does not list it");
  assert.equal(fe128pistachio.live, undefined);
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZKIMEC")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value], ["3699", 3699]);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZKOMEC")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value], ["3249", 3249]);
  const s26_512 = s26.products.find((s) => s.modelCode === "SM-S942BZKPMEC")!;
  assert.deepEqual([s26_512.price, s26_512.live?.price?.value], ["3749", 3749], "unlike TR, the S26 512 GB is priced in Israel");
});

test("il getProduct: A57 5G 256 GB Gray is 1,999 ₪ in stock", async () => {
  const { svc } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.url, `${IL_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.products.length, 8);
  const gray256 = a57.products.find((s) => s.modelCode === "SM-A576BZAPMEC")!;
  assert.deepEqual(gray256.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "256GB | 8GB", "אפור"]);
  assert.deepEqual([gray256.price, gray256.live?.price?.value, gray256.live?.stock?.stockLevelStatus], ["1999", 1999, "inStock"]);
  const navy128 = a57.products.find((s) => s.modelCode === "SM-A576BDBMMEC")!;
  assert.deepEqual([navy128.price, navy128.live?.price?.value], ["1749", 1749]);
});

test("il per-SKU pages: A17 Black 128 GB has no online price; A57 Gray 128 GB has a page offer and Toko live; the S26 FE Blueberry 256 GB page has a page offer too", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZANMEC", "SM-A175FZAOMEC", "SM-A175FZKNMEC", "SM-A175FZKOMEC", "SM-A175FLBNMEC", "SM-A175FLBOMEC"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBMMEC", "SM-A576BDBPMEC", "SM-A576BLBMMEC", "SM-A576BLBPMEC", "SM-A576BZAMMEC", "SM-A576BZAPMEC", "SM-A576BZVMMEC", "SM-A576BZVPMEC"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a57gray = await svc.getSkuPage("SM-A576BZAMMEC");
  assert.equal(a57gray.name, "Galaxy A57 5G");
  assert.deepEqual(a57gray.offers, { price: "1749", priceCurrency: "ILS", availability: "inStock", url: `${IL_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzammec/` });
  assert.deepEqual([a57gray.live?.price?.value, a57gray.live?.stock?.stockLevelStatus], [1749, "inStock"]);
  const a17black = await svc.getSkuPage("SM-A175FZKNMEC");
  assert.equal(a17black.name, "Galaxy A17");
  assert.equal(a17black.offers, undefined, "the IL SKU page embeds a schema.org Product with a sku but no offer");
  assert.equal(a17black.live, undefined, "Toko does not list the code");
  assert.ok(a17black.liveFetchedAt);
  const feBlueberry = await svc.getSkuPage("SM-S741BZVGMEC");
  assert.equal(feBlueberry.name, "Galaxy S26 FE");
  assert.deepEqual(feBlueberry.offers, { price: "2649", priceCurrency: "ILS", availability: "inStock", url: `${IL_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgmec/` });
  assert.deepEqual([feBlueberry.live?.price?.value, feBlueberry.live?.stock?.stockLevelStatus], [2649, "inStock"]);
  await assert.rejects(svc.getSkuPage("SM-S741BZVGTUR"), /No product page for SM-S741BZVGTUR/, "the sitemap briefly listed a wrong Blueberry 256 GB code (SM-S741BZVGTUR, 404); it now lists SM-S741BZVGMEC");
});

test("il extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createIlSamsungExtension({ fetch: routedFetch(ilRoutes()).fetch });
  assert.equal(ext.name, "samsung_il");
  assert.match(SAMSUNG_IL_NAMESPACE.instructions, /18 % VAT/);
  assert.match(SAMSUNG_IL_NAMESPACE.instructions, /4,440/);
  const { svc } = service();
  const tools = createIlSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_il_search", "samsung_il_get_product", "samsung_il_search_sku_pages", "samsung_il_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/il/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BZKGMEC",
    "https://shop.samsung.com/il/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/il/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/il/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/isr/trade-in/sku-devices/il/SM-F776BZKGMEC",
    "https://p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/sku-devices/il/SM-F776BZKGMEC",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/il/products?productCodes=SM-F776BZKGMEC&fields=SIMPLE_INFO",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
