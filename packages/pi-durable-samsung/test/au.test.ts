import { test } from "node:test";
import assert from "node:assert/strict";
import { createAuSamsungExtension, createAuSamsungTools, AuSamsungService, SAMSUNG_AU_NAMESPACE } from "../src/markets/au/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { AU_ROOT, auRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = auRoutes()) {
  const f = routedFetch(routes);
  return { svc: new AuSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("au family index: the A57 buy page sits at /smartphones/galaxy-a57/buy/ (no series); bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.au, [
    `${AU_ROOT}smartphones/galaxy-a57/buy/`,
    `${AU_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkcats/buy/`,
    `${AU_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkcats/`,
    `${AU_ROOT}smartphones/galaxy-a/`,
    `${AU_ROOT}smartphones/galaxy-s24/reviews/`,
    `${AU_ROOT}smartphones/rewarded-reviews/`,
    `${AU_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKCATS"]);
});

test("au search: the A57 buy URL has no series; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${AU_ROOT}smartphones/galaxy-a57/buy/`);
  assert.equal(a57.hits[0]?.series, undefined);
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /1 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/);
  assert.deepEqual(asked.slice(0, 5), [`${AU_ROOT}sitemap.xml`, `${AU_ROOT}b2c-sitemap.xml`, `${AU_ROOT}top_sitemap.xml`, `${AU_ROOT}im-sitemap.xml`, AU_ROOT], "business and support maps are not read");
});

test("au search: English words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("tablet galaxy")).hits.length, 0, "no tablet family in the fixture index");
  const a57 = await svc.search("galaxy a57");
  assert.equal(a57.hits[0]?.family, "galaxy-a57");
});

test("au getProduct: A57 at the flat buy URL; AUD with 10 % GST, promotion price, no trade-in", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-a57" });
  assert.equal(p.url, `${AU_ROOT}smartphones/galaxy-a57/buy/`);
  assert.ok(asked.includes(`${AU_ROOT}smartphones/galaxy-a57/buy/`));
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, undefined, "the A57 page carries no trade-in notice (tradeinUse N)");
  assert.equal(p.tradeInText, undefined);
  assert.equal(p.products.length, 4);
  const navy = p.products.find((s) => s.modelCode === "SM-A576BDBOATS")!;
  assert.deepEqual(navy.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "8 GB | 128 GB", "Awesome Navy"]);
  assert.deepEqual([navy.live?.price?.value, navy.live?.promotionPrice?.value, navy.live?.price?.currencyIso], [849, 699, "AUD"]);
  assert.deepEqual(navy.live?.taxInfos, [{ code: "au-gst-tax", value: 10, appliedValue: null, isocode: null, absolute: false, hasInsurance: false, hasSim: false, replacement: false, additionalFee: false }]);
  const lilac = await svc.getProduct({ family: "galaxy-a57" }, { filter: { color: "lilac" } });
  assert.deepEqual(lilac.products.map((s) => [s.modelCode, s.live?.stock?.stockLevelStatus]), [["SM-A576BZVIATS", "inStock"], ["SM-A576BZVOATS", "inStock"]], "colour axis is OPT-027 on the A57 page");
  assert.equal(lilac.skuCount, 4);
});

test("au getProduct: only the Flip8 Mint 256 GB is priced ($1,949, low stock); Mint 512 GB has no online price", async () => {
  const { svc } = service();
  const mint = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "mint" } });
  assert.equal(mint.tradeInDiscountPrice, "870");
  assert.deepEqual(
    mint.products.map((s) => [s.optionMappings[1]?.displayName, s.price, s.live?.price?.value, s.live?.promotionPrice?.value, s.live?.stock?.stockLevelStatus, s.live?.shippingETA ?? ""]),
    [
      ["256 GB｜12 GB", "1949", 1949, undefined, "lowStock", ""],
      ["512 GB｜12 GB", undefined, undefined, undefined, undefined, ""],
    ],
  );
  assert.equal(mint.products.find((s) => s.modelCode === "SM-F776BLGAATS")?.live?.stock?.stockLevel, 6);
  const cream = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "cream" } });
  assert.ok(cream.products.every((s) => s.price === undefined), "no Cream Flip8 SKU has a page price in Australia");
  assert.ok(cream.products.every((s) => s.live === undefined), "Toko returns skeletons for the unpriced Flip8 SKUs");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Mint (mint)", "Pink (pink)", "Graphite (graphite)", "Cream (cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("au getProduct: S26 FE is a model option of the galaxy-s26 buy page; only Blueberry 256 GB is priced", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "Galaxy S26");
  assert.equal(s26.tradeInDiscountPrice, "870");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGEATS", undefined, undefined],
    ["SM-S741BZKEATS", undefined, undefined],
    ["SM-S741BZVEATS", "1299", "inStock"],
  ]);
  const fe128pistachio = s26.products.find((s) => s.modelCode === "SM-S741BLGAATS")!;
  assert.equal(fe128pistachio.price, "1149");
  assert.equal(fe128pistachio.live?.stock?.stockLevelStatus, "inStock");
  const s26promo = s26.products.find((s) => s.modelCode === "SM-S942BZDEATS")!;
  assert.deepEqual([s26promo.live?.price?.value, s26promo.live?.promotionPrice?.value], [1649, 1249]);
});

test("au per-SKU pages: like Italy, the A17 5G has no online price in Australia", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A176BZKCATS"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKCATS");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.equal(a17.offers, undefined, "the AU SKU page embeds a schema.org Product with a sku but no offer");
  assert.equal(a17.live, undefined, "Toko does not list the code");
  assert.ok(a17.liveFetchedAt);
});

test("au extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createAuSamsungExtension({ fetch: routedFetch(auRoutes()).fetch });
  assert.equal(ext.name, "samsung_au");
  assert.match(SAMSUNG_AU_NAMESPACE.instructions, /10 % GST/);
  assert.match(SAMSUNG_AU_NAMESPACE.instructions, /live\.promotionPrice/);
  const { svc } = service();
  const tools = createAuSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_au_search", "samsung_au_get_product", "samsung_au_search_sku_pages", "samsung_au_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.map((p) => p.modelCode), ["SM-F776BLGEATS", "SM-F776BLIEATS", "SM-F776BZKEATS", "SM-F776BZWEATS"]);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/au/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLGAATS",
    "https://shop.samsung.com/au/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/au/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/au/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/aus/trade-in/sku-devices/au/SM-F776BLGAATS",
    "https://www.samsung.com/uk/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
