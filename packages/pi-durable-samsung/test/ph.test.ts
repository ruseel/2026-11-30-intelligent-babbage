import { test } from "node:test";
import assert from "node:assert/strict";
import { createPhSamsungExtension, createPhSamsungTools, PhSamsungService, SAMSUNG_PH_NAMESPACE } from "../src/markets/ph/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { PH_ROOT, phRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = phRoutes()) {
  const f = routedFetch(routes);
  return { svc: new PhSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("ph family index: the A57 family buy page sits at /smartphones/galaxy-a57/buy/ (not under the galaxy-a series); bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.ph, [
    `${PH_ROOT}smartphones/galaxy-a57/buy/`,
    `${PH_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzaqphl/`,
    `${PH_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkhphl/`,
    `${PH_ROOT}smartphones/galaxy-a/`,
    `${PH_ROOT}smartphones/galaxy-s24/reviews/`,
    `${PH_ROOT}smartphones/rewarded-reviews/`,
    `${PH_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZAQPHL", "SM-A176BZKHPHL"]);
});

test("ph search: A57 buy URL has no series page; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${PH_ROOT}smartphones/galaxy-a57/buy/`);
  assert.equal(a57.hits[0]?.series, undefined);
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /10 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "9 in im-sitemap.xml plus the home page's S26 FE link");
  assert.deepEqual(asked.slice(0, 5), [`${PH_ROOT}sitemap.xml`, `${PH_ROOT}b2c-sitemap.xml`, `${PH_ROOT}top_sitemap.xml`, `${PH_ROOT}im-sitemap.xml`, PH_ROOT], "business and support maps are not read");
  const tablet = await svc.search("tablet");
  assert.equal(tablet.hits[0]?.family, "galaxy-tab-s10", "tablet maps to tab");
  const buds = await svc.search("earbuds");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro", "earbuds maps to buds");
});

test("ph getProduct: PHP with 12 % VAT, trade-in headline, Flip8 256 GB Pink is ₱77,990 list / ₱67,990 promo; Mint 256 GB has no price", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${PH_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.ok(asked.includes(`${PH_ROOT}smartphones/galaxy-z-flip8/buy/`), "flat URL tried first");
  assert.equal(p.priceTaxIncluded, true);
  assert.match(p.tradeInText ?? "", /up to 50% on the new Galaxy Z Flip8/);
  assert.equal(p.tradeInDiscountPrice, "51100", "the PH pages carry a headline trade-in maximum");
  assert.equal(p.products.length, 8);
  const pink = p.products.find((s) => s.modelCode === "SM-F776BLIAPHL")!;
  assert.deepEqual(pink.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Pink"]);
  assert.deepEqual([pink.live?.price?.value, pink.live?.promotionPrice?.value, pink.live?.price?.currencyIso], [77990, 67990, "PHP"]);
  assert.deepEqual(pink.live?.taxInfos, [{ code: "ph-vat-tax", value: 12, appliedValue: null, isocode: null, absolute: false, hasInsurance: false, hasSim: false, replacement: false, additionalFee: false }], "PH Toko carries the full taxInfos object, unlike NL's trimmed one");
  assert.deepEqual(pink.live?.stock?.stockLevelStatus, "inStock");
  assert.deepEqual(
    p.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-F776BLGAPHL", "SM-F776BZKEPHL", "SM-F776BZWEPHL"],
  );
  assert.ok(p.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "unpriced SKUs are not sent to Toko, even though the page lists them");
  const mint512 = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "mint" } });
  assert.deepEqual(
    mint512.products.map((s) => [s.optionMappings[1]?.displayName, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus]),
    [
      ["256 GB｜12 GB", undefined, undefined, undefined],
      ["512 GB｜12 GB", 91990, 81990, "inStock"],
    ],
  );
  assert.equal(mint512.skuCount, 8);
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && (e.didYouMean ?? []).some((d) => d.startsWith("Mint")), "the store's colour names are Mint (mint), Pink, Graphite, Cream");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("ph getProduct: S26 page is one group; only Silver Shadow 512 GB is priced for S26/S26+; S26 FE 256 GB is Pistachio only", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(p.url, `${PH_ROOT}smartphones/galaxy-s26/buy/`);
  assert.equal(p.groupName, "Galaxy S26");
  assert.equal(p.products.length, 39);
  const s26 = p.products.find((s) => s.modelCode === "SM-S942BZSQPHL")!;
  assert.deepEqual([s26.price, s26.live?.price?.value, s26.live?.promotionPrice?.value, s26.live?.stock?.stockLevelStatus], ["82990", 82990, 74691, "inStock"]);
  const s26plus = p.products.find((s) => s.modelCode === "SM-S947BZSCPHL")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value, s26plus.live?.promotionPrice?.value, s26plus.live?.stock?.stockLevelStatus], ["98990", 98990, 89091, "inStock"]);
  const fe = p.products.find((s) => s.modelCode === "SM-S741BLGCPHL")!;
  assert.deepEqual([fe.price, fe.live?.price?.value, fe.live?.promotionPrice, fe.live?.stock?.stockLevelStatus], ["53990", 53990, undefined, "inStock"]);
  assert.deepEqual(
    p.products.filter((s) => s.modelCode.startsWith("SM-S741") && s.price !== undefined).map((s) => s.modelCode),
    ["SM-S741BLGCPHL", "SM-S741BLGHPHL", "SM-S741BZKBPHL", "SM-S741BZKHPHL", "SM-S741BZVBPHL", "SM-S741BZVHPHL"],
  );
  assert.deepEqual(
    p.products.filter((s) => s.modelCode.startsWith("SM-S741") && s.price === undefined).map((s) => s.modelCode),
    ["SM-S741BLGBPHL", "SM-S741BZKCPHL", "SM-S741BZVCPHL"],
  );
  assert.ok(p.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "unpriced SKUs are not sent to Toko");
});

test("ph getProduct: A57 at /smartphones/galaxy-a57/buy/; colour axis is OPT-027; the page marks priced SKUs outOfStock but Toko reports Navy 256 GB inStock", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-a57" });
  assert.equal(p.url, `${PH_ROOT}smartphones/galaxy-a57/buy/`);
  assert.equal(p.groupName, "Galaxy A57 5G");
  assert.equal(p.products.length, 12);
  const navy = p.products.find((s) => s.modelCode === "SM-A576BDBSPHL")!;
  assert.deepEqual(navy.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "8 GB | 256 GB", "Awesome Navy"]);
  assert.deepEqual([navy.price, navy.live?.price?.value, navy.live?.promotionPrice, navy.live?.price?.currencyIso], ["35690", 35690, undefined, "PHP"]);
  assert.equal(navy.stockLevelStatus, "outOfStock", "the page marks it outOfStock");
  assert.equal(navy.live?.stock?.stockLevelStatus, "inStock", "but Toko reports 1 left");
  assert.deepEqual(
    p.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-A576BDBQPHL", "SM-A576BDBUPHL", "SM-A576BLBSPHL", "SM-A576BLBUPHL", "SM-A576BZAQPHL", "SM-A576BZAUPHL"],
  );
  const lilac512 = p.products.find((s) => s.modelCode === "SM-A576BZVUPHL")!;
  assert.deepEqual([lilac512.price, lilac512.live?.promotionPrice?.value, lilac512.live?.stock?.stockLevelStatus], ["49190", 39352, "outOfStock"]);
  const icy = await svc.getProduct({ family: "galaxy-a57" }, { filter: { color: "icyblue" } });
  assert.deepEqual(icy.products.map((s) => [s.modelCode, s.live?.stock?.stockLevelStatus]), [["SM-A576BLBQPHL", "outOfStock"], ["SM-A576BLBSPHL", undefined], ["SM-A576BLBUPHL", undefined]], "colour axis is OPT-027 on the A57 page");
  assert.equal(icy.skuCount, 12);
});

test("ph per-SKU pages: A17 Black 128 GB has a schema.org offer at ₱16,490 and a Toko live price of ₱16,490; S26 FE pages carry no parseable Product", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A176BZAHPHL", "SM-A176BZAKPHL", "SM-A176BZBKPHL", "SM-A176BZKHPHL", "SM-A176BZKKPHL"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBQPHL", "SM-A576BDBSPHL", "SM-A576BDBUPHL", "SM-A576BLBQPHL", "SM-A576BLBSPHL", "SM-A576BLBUPHL", "SM-A576BZAQPHL", "SM-A576BZASPHL", "SM-A576BZAUPHL", "SM-A576BZVQPHL", "SM-A576BZVSPHL", "SM-A576BZVUPHL"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKHPHL");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual(a17.offers, { price: "16490", priceCurrency: "PHP", availability: "inStock", url: `${PH_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkhphl/` });
  assert.deepEqual([a17.live?.price?.value, a17.live?.promotionPrice, a17.live?.stock?.stockLevelStatus], [16490, undefined, "inStock"]);
  assert.ok(a17.liveFetchedAt);
  const navy = await svc.getSkuPage("SM-A576BDBSPHL");
  assert.equal(navy.name, "Galaxy A57 5G");
  assert.deepEqual(navy.offers, { price: "35690", priceCurrency: "PHP", availability: "outOfStock", url: `${PH_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbsphl/` });
  assert.deepEqual([navy.live?.price?.value, navy.live?.stock?.stockLevelStatus], [35690, "inStock"]);
  await assert.rejects(svc.getSkuPage("SM-S741BLGCPHL"), (e: { code?: string }) => e.code === "no_data", "the S26 FE page's Product block is concatenated with the Organization block, so the shared parser skips it");
});

test("ph extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createPhSamsungExtension({ fetch: routedFetch(phRoutes()).fetch });
  assert.equal(ext.name, "samsung_ph");
  assert.match(SAMSUNG_PH_NAMESPACE.instructions, /12 % VAT/);
  assert.match(SAMSUNG_PH_NAMESPACE.instructions, /no trade-in tool/i);
  const { svc } = service();
  const tools = createPhSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_ph_search", "samsung_ph_get_product", "samsung_ph_search_sku_pages", "samsung_ph_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4, "all four 512 GB colours, priced or not");
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ph/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLIAPHL",
    "https://shop.samsung.com/ph/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ph/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ph/checkout",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/de/products?productCodes=SM-F776BLIAPHL&fields=SIMPLE_INFO",
    "https://p1.ecom.samsung.com/v1/exchange/api/phl/trade-in/sku-devices/ph/SM-F776BLIAPHL",
    "https://p1.ecom.samsung.com/v1/exchange/api/phl/trade-in/create-exchange",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
