import { test } from "node:test";
import assert from "node:assert/strict";
import { createChFrSamsungExtension, createChFrSamsungTools, ChFrSamsungService, SAMSUNG_CH_FR_NAMESPACE } from "../src/markets/ch_fr/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { CH_FR_ROOT, chFrRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = chFrRoutes()) {
  const f = routedFetch(routes);
  return { svc: new ChFrSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("ch_fr family index: the A57 family buy page is listed in the im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.ch_fr, [
    `${CH_FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${CH_FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzabeue/buy/`,
    `${CH_FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzabeue/`,
    `${CH_FR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`,
    `${CH_FR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/`,
    `${CH_FR_ROOT}smartphones/galaxy-a/`,
    `${CH_FR_ROOT}smartphones/galaxy-s24/reviews/`,
    `${CH_FR_ROOT}smartphones/rewarded-reviews/`,
    `${CH_FR_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZABEUE", "SM-A176BZKAEUE", "SM-S741BZVGEUE"]);
});

test("ch_fr search: the A57 family buy page is listed in the im-sitemap, so search finds it; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${CH_FR_ROOT}smartphones/galaxy-z-flip8/buy/`);
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${CH_FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /7 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "6 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${CH_FR_ROOT}sitemap.xml`, `${CH_FR_ROOT}b2c-sitemap.xml`, `${CH_FR_ROOT}top_sitemap.xml`, `${CH_FR_ROOT}im-sitemap.xml`, CH_FR_ROOT], "business and support maps are not read");
});

test("ch_fr search: French words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("Tablette")).hits.length, 0, "no tablet family in the fixture index");
  const watch = await svc.search("Montre");
  assert.equal(watch.hits[0]?.family, "galaxy-watch8");
  const buds = await svc.search("Écouteurs");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("ch_fr getProduct: Flip8 Mint has no online price at either storage; 8.1 % VAT; trade-in headline CHF 542 in the service", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${CH_FR_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, undefined, "ch_fr buy pages carry no tradeInDiscountPrice field");
  assert.equal(p.tradeInText, undefined, "ch_fr buy pages carry no tradeInText either");
  assert.equal(p.eipUse, "Y");
  const tradein = p.services.find((s) => s.serviceType === "TRADE-IN")!;
  assert.match(tradein.optionItems?.[0]?.title ?? "", /Jusqu’à CHF\s542/, "the trade-in service states the headline maximum, not a device quote");
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGGEUE")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 Go｜12 Go", "Mint"]);
  assert.equal(mint.price, undefined, "Mint 256 GB has no page price and Toko answers a skeleton entry for it");
  assert.equal(mint.live, undefined);
  const pink256 = p.products.find((s) => s.modelCode === "SM-F776BLIGEUE")!;
  assert.equal(pink256.price, undefined, "Pink 256 GB has no page price either");
  assert.equal(pink256.live, undefined);
  const graphite = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "graphite" } });
  assert.deepEqual(graphite.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BZKGEUE", 1149, 1049, "outOfStock"], ["SM-F776BZKHEUE", 1299, 1199, "inStock"]]);
  assert.equal(graphite.skuCount, 8);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 4, "Mint, Pink, Graphite and Cream 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Bleu" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Mint", "Pink", "Graphite", "Cream"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("ch_fr getProduct: S26 FE is a model option of the galaxy-s26 buy page with promotion prices; S26+ and S26 FE Blueberry 128 GB have unpriced variants", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "CH_FR_M1/M2", "the live S26 buy page names its group CH_FR_M1/M2, not Galaxy S26");
  assert.equal(s26.tradeInDiscountPrice, undefined);
  assert.equal(s26.deliveryMsg, undefined, "ch_fr buy pages carry no deliveryMsg");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.includes("256 Go")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BZKGEUE", "729", 729, 629, "inStock"],
    ["SM-S741BLGGEUE", "729", 729, 629, "inStock"],
    ["SM-S741BZVGEUE", "729", 729, 629, "inStock"],
  ]);
  const fe128 = s26.products.find((s) => s.modelCode === "SM-S741BLGDEUE")!;
  assert.deepEqual([fe128.price, fe128.live?.price?.value, fe128.live?.promotionPrice?.value], ["649", 649, 549]);
  const feBlueberry128 = s26.products.find((s) => s.modelCode === "SM-S741BZVDEUE")!;
  assert.equal(feBlueberry128.price, undefined, "S26 FE Blueberry 128 GB has no page price and Toko does not list it");
  assert.equal(feBlueberry128.live, undefined);
  assert.deepEqual(s26.products.find((s) => s.modelCode === "SM-S942BZDHEUE")!.live?.taxInfos, [{ code: "ch-weee-tax", value: 0.19, absolute: true }, { code: "ch-copy-tax", value: 5.32, absolute: true }, { code: "ch-vat-tax", value: 8.1, absolute: false }]);
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZDDEUE")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value, s26plus.live?.stock?.stockLevelStatus], ["1159", 1159, "outOfStock"]);
  const s26plus512violet = s26.products.find((s) => s.modelCode === "SM-S947BZVGEUE")!;
  assert.deepEqual([s26plus512violet.price, s26plus512violet.live?.price?.value, s26plus512violet.live?.stock?.stockLevelStatus], ["1309", 1309, "inStock"]);
  const s26plus512black = s26.products.find((s) => s.modelCode === "SM-S947BZKGEUE")!;
  assert.equal(s26plus512black.price, undefined, "S26+ Black 512 GB has no page price and Toko does not list it");
  assert.equal(s26plus512black.live, undefined);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZDHEUE")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value, s26base.live?.stock?.stockLevelStatus], ["1129", 1129, "outOfStock"]);
  const s26_256 = s26.products.find((s) => s.modelCode === "SM-S942BZDGEUE")!;
  assert.deepEqual([s26_256.price, s26_256.live?.price?.value, s26_256.live?.stock?.stockLevelStatus], ["979", 979, "outOfStock"]);
});

test("ch_fr getProduct: A57 5G 128 GB has no online price at all; 256 GB is 549/349, 512 GB 749/449; trade-in headline is 0", async () => {
  const { svc } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.tradeInDiscountPrice, undefined, "the ch_fr A57 page carries no tradeInDiscountPrice field (the German page carries \"0\")");
  assert.equal(a57.eipUse, "Y");
  assert.equal(a57.products.length, 12);
  const gray128 = a57.products.find((s) => s.modelCode === "SM-A576BZABEUE")!;
  assert.equal(gray128.price, undefined, "A57 Gray 128 GB has no page price and Toko does not list it");
  assert.equal(gray128.live, undefined);
  const lilac256 = a57.products.find((s) => s.modelCode === "SM-A576BZVDEUE")!;
  assert.deepEqual([lilac256.price, lilac256.live?.price?.value, lilac256.live?.promotionPrice?.value, lilac256.live?.stock?.stockLevelStatus], ["549", 549, 349, "outOfStock"]);
  const gray256 = a57.products.find((s) => s.modelCode === "SM-A576BZADEUE")!;
  assert.equal(gray256.price, undefined, "A57 Gray 256 GB has no page price either");
  assert.equal(gray256.live, undefined);
  const navy512 = a57.products.find((s) => s.modelCode === "SM-A576BDBHEUE")!;
  assert.deepEqual([navy512.price, navy512.live?.price?.value, navy512.live?.promotionPrice?.value, navy512.live?.stock?.stockLevelStatus], ["749", 749, 449, "inStock"]);
  const lilac512 = a57.products.find((s) => s.modelCode === "SM-A576BZVHEUE")!;
  assert.equal(lilac512.price, undefined, "A57 Lilac 512 GB has no page price and Toko does not list it");
  assert.equal(lilac512.live, undefined);
});

test("ch_fr per-SKU pages: A57 Navy 128 GB carries a stray JSON-LD offer but no Toko entry; A17 Black 128 GB has a sku but no offer and no Toko entry; S26 FE Blueberry 256 GB's page offer is the promotion price", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZABEUE", "SM-A175FZKBEUE", "SM-A176BZAAEUE", "SM-A176BZBAEUE", "SM-A176BZKAEUE", "SM-A175FLBBEUE"], "LTE pages first in fixture order, then the 5G pages");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBEUE", "SM-A576BDBDEUE", "SM-A576BDBHEUE", "SM-A576BLBBEUE", "SM-A576BLBDEUE", "SM-A576BLBHEUE", "SM-A576BZABEUE", "SM-A576BZADEUE", "SM-A576BZAHEUE", "SM-A576BZVBEUE", "SM-A576BZVDEUE", "SM-A576BZVHEUE"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB"]);
  const a57navy = await svc.getSkuPage("SM-A576BDBBEUE");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.deepEqual([a57navy.offers?.price, a57navy.offers?.priceCurrency, a57navy.offers?.availability], ["320.93", "CHF", "outOfStock"], "a stray JSON-LD offer with an empty list price: BC_GROUP and Toko have no price, so this is not a shop price");
  assert.equal(a57navy.live, undefined, "Toko does not list the code");
  assert.ok(a57navy.liveFetchedAt);
  const a17black = await svc.getSkuPage("SM-A176BZKAEUE");
  assert.equal(a17black.name, "Galaxy A17 5G");
  assert.equal(a17black.offers, undefined, "the ch_fr A17 page embeds a schema.org Product with a sku but no offer");
  assert.equal(a17black.live, undefined, "Toko does not list the Black 128 GB code even though the page exists");
  assert.ok(a17black.liveFetchedAt);
  const fe = await svc.getSkuPage("SM-S741BZVGEUE");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["629", "inStock"], "the page offer is the promotion price, not the 729 CHF list price");
  assert.deepEqual([fe.live?.price?.value, fe.live?.promotionPrice?.value, fe.live?.stock?.stockLevelStatus], [729, 629, "inStock"]);
});

test("ch_fr extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createChFrSamsungExtension({ fetch: routedFetch(chFrRoutes()).fetch });
  assert.equal(ext.name, "samsung_ch_fr");
  assert.match(SAMSUNG_CH_FR_NAMESPACE.instructions, /8\.1 % VAT/);
  assert.match(SAMSUNG_CH_FR_NAMESPACE.instructions, /542/);
  const { svc } = service();
  const tools = createChFrSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_ch_fr_search", "samsung_ch_fr_get_product", "samsung_ch_fr_search_sku_pages", "samsung_ch_fr_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 8);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ch_fr/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BZKGEUE",
    "https://shop.samsung.com/ch_fr/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ch_fr/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ch_fr/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/che/trade-in/sku-devices/ch_fr/SM-F776BZKGEUE",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/ch_fr/products?productCodes=SM-F776BZKGEUE&fields=SIMPLE_INFO",
    "https://www.samsung.com/ch/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
