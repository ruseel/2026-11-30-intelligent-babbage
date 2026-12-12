import { test } from "node:test";
import assert from "node:assert/strict";
import { createInSamsungExtension, createInSamsungTools, InSamsungService, SAMSUNG_IN_NAMESPACE } from "../src/markets/in/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { IN_ROOT, inRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = inRoutes()) {
  const f = routedFetch(routes);
  return { svc: new InSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("in family index: Galaxy A17 has a flat buy page; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.in, [
    `${IN_ROOT}smartphones/galaxy-a17/buy/`,
    `${IN_ROOT}smartphones/galaxy-a/galaxy-a57-5g-256gb-galaxy-buds4-white-sm-a576blbfins14/buy/`,
    `${IN_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzklins/`,
    `${IN_ROOT}smartphones/galaxy-a/`,
    `${IN_ROOT}smartphones/galaxy-s24/reviews/`,
    `${IN_ROOT}smartphones/rewarded-reviews/`,
    `${IN_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a17", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKLINS"]);
});

test("in search: buy URLs are flat; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const s26 = await svc.search("Galaxy S26");
  assert.equal(s26.hits[0]?.buyUrl, `${IN_ROOT}smartphones/galaxy-s26/buy/`);
  assert.equal(s26.hits[0]?.family, "galaxy-s26");
  assert.equal((await svc.search("SM-A576B")).hits[0]?.family, "galaxy-a57", "A57 SKU pages belong to the galaxy-a57 family");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /3 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/);
  assert.deepEqual(asked.slice(0, 5), [`${IN_ROOT}sitemap.xml`, `${IN_ROOT}b2c-sitemap.xml`, `${IN_ROOT}top_sitemap.xml`, `${IN_ROOT}im-sitemap.xml`, IN_ROOT], "business and support maps are not read");
});

test("in search: English words map to slug words; the A57 family page is galaxy-a57, not galaxy-a57-5g", async () => {
  const { svc } = service();
  assert.equal((await svc.search("tablet galaxy")).hits.length, 0, "no tablet family in the fixture index");
  const a17 = await svc.search("galaxy a17");
  assert.equal(a17.hits[0]?.family, "galaxy-a17");
  const a57 = await svc.search("galaxy a57");
  assert.equal(a57.hits[0]?.family, "galaxy-a57");
  assert.equal(a57.hits[0]?.buyUrl, `${IN_ROOT}smartphones/galaxy-a57/buy/`);
});

test("in getProduct: INR with 18 % GST, promotion price and the trade-in notice on the A17 page", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-a17" });
  assert.equal(p.url, `${IN_ROOT}smartphones/galaxy-a17/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "25000");
  assert.equal(p.tradeInText, "Highest exchange value: Up-to ₹ 25000 for your old device");
  assert.equal(p.products.length, 9);
  const gray = p.products.find((s) => s.modelCode === "SM-A176BZALS")!;
  assert.deepEqual(gray.optionMappings.map((m) => m.displayName), ["Galaxy A17 5G", "128 GB｜6 GB", "Gray"]);
  assert.deepEqual([gray.live?.price?.value, gray.live?.promotionPrice?.value, gray.live?.price?.currencyIso], [46999, 29999, "INR"]);
  assert.deepEqual(gray.live?.taxInfos, [{ code: "in-gst-tax", value: 18, absolute: false }]);
  const blue = await svc.getProduct({ family: "galaxy-a17" }, { filter: { color: "blue" } });
  assert.deepEqual(blue.products.map((s) => [s.modelCode, s.live?.stock?.stockLevelStatus]), [["SM-A176BZBLS", "inStock"], ["SM-A176BZBMS", "outOfStock"], ["SM-A176BZBNS", "outOfStock"]], "colour axis is OPT-027 on the A17 page");
  assert.equal(blue.skuCount, 9);
});

test("in getProduct: Flip8 has no per-SKU price on its buy page, only the trade-in notice", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.tradeInDiscountPrice, "69800");
  assert.equal(p.tradeInText, "Highest online exchange value* for your old phone (Any condition accepted)");
  assert.equal(p.products.length, 8);
  assert.ok(p.products.every((s) => s.price === undefined), "no page price for any Flip8 SKU");
  assert.equal(p.liveFetchedAt, undefined, "no priced SKUs, so Toko is never called");
  const mint = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "mint" } });
  assert.deepEqual(
    mint.products.map((s) => [s.optionMappings[1]?.displayName, s.price, s.live]),
    [
      ["256 GB｜12 GB", undefined, undefined],
      ["512 GB｜12 GB", undefined, undefined],
    ],
  );
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && (e.didYouMean ?? []).some((v) => v.startsWith("Mint")));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("in getProduct: S26 FE is a model option of the galaxy-s26 buy page; the 512 GB Sky Blue S26 is out of stock", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "Galaxy S26 | S26+ | S26 FE");
  assert.equal(s26.tradeInDiscountPrice, "43000");
  assert.equal(s26.products.length, 23);
  const violet = s26.products.find((s) => s.modelCode === "SM-S942BZVC")!;
  assert.deepEqual([violet.price, violet.promotionPrice, violet.stockLevelStatus, violet.live?.price?.value, violet.live?.taxInfos?.[0]?.value], ["117999", "97999", "inStock", 117999, 18]);
  const sky512 = s26.products.find((s) => s.modelCode === "SM-S942BLBQ")!;
  assert.deepEqual([sky512.price, sky512.promotionPrice, sky512.stockLevelStatus, sky512.live?.stock?.stockLevelStatus], ["137999", "117999", "outOfStock", "outOfStock"]);
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BZVC", "109999", "inStock"],
    ["SM-S741BZKC", "109999", "inStock"],
    ["SM-S741BLGC", "109999", "inStock"],
  ]);
});

test("in getProduct: the A57 5G 8 GB variants are in stock at a promotion price; the 12 GB variants have no page price", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-a57" });
  assert.equal(p.url, `${IN_ROOT}smartphones/galaxy-a57/buy/`);
  assert.equal(p.groupName, "Galaxy A57");
  assert.equal(p.tradeInDiscountPrice, "40000");
  assert.equal(p.products.length, 6);
  const icy = p.products.find((s) => s.modelCode === "SM-A576BLBF")!;
  assert.deepEqual(icy.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "8 GB | 256 GB", "Awesome Icyblue"]);
  assert.deepEqual([icy.price, icy.promotionPrice, icy.stockLevelStatus, icy.live?.price?.value, icy.live?.promotionPrice?.value], ["87999", "63999", "inStock", 87999, 63999]);
  const icy12 = p.products.find((s) => s.modelCode === "SM-A576BLBG")!;
  assert.equal(icy12.price, undefined, "no page price for the 12 GB Icyblue SKU");
  assert.equal(icy12.live, undefined);
});

test("in per-SKU pages: the A57 5G also has per-SKU pages with a schema.org offer — and no live fields", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BLBFINS"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A176BZBLINS", "SM-A176BZKLINS"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 256GB"]);
  const a57 = await svc.getSkuPage("SM-A576BLBFINS");
  assert.equal(a57.name, "Galaxy A57 5G (8 GB Memory)");
  assert.deepEqual(a57.offers, { price: "63999", priceCurrency: "INR", availability: "inStock", url: "https://www.samsung.com/in/smartphones/galaxy-a/galaxy-a57-5g-awesome-icyblue-256gb-sm-a576blbfins/" });
  assert.equal(a57.live, undefined, "Toko does not know the INS-suffixed sitemap codes");
  assert.ok(a57.liveFetchedAt);
  await assert.rejects(svc.getSkuPage("SM-A576BLBF"), (e: { code?: string }) => e.code === "unknown_sku");
});

test("in extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createInSamsungExtension({ fetch: routedFetch(inRoutes()).fetch });
  assert.equal(ext.name, "samsung_in");
  assert.match(SAMSUNG_IN_NAMESPACE.instructions, /18% GST/);
  assert.match(SAMSUNG_IN_NAMESPACE.instructions, /live\.promotionPrice/);
  const { svc } = service();
  const tools = createInSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_in_search", "samsung_in_get_product", "samsung_in_search_sku_pages", "samsung_in_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-a17", storage: "256" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 3);
  for (const url of [
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/in/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLGA",
    "https://shop.samsung.com/in/servicesv2/addToCart",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/in/carts",
    "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/in/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/ind/trade-in/sku-devices/in/SM-F776BLGA",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
