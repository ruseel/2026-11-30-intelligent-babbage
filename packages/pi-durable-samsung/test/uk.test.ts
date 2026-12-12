import { test } from "node:test";
import assert from "node:assert/strict";
import { createUkSamsungExtension, createUkSamsungTools, UkSamsungService, SAMSUNG_UK_NAMESPACE } from "../src/markets/uk/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { UK_ROOT, ukRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = ukRoutes()) {
  const f = routedFetch(routes);
  return { svc: new UkSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("uk family index: Galaxy A families under the galaxy-a series page; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.uk, [
    `${UK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${UK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/`,
    `${UK_ROOT}smartphones/galaxy-a/galaxy-a57-5g-128gb-galaxy-buds4-white-sm-a576bzabeub14/buy/`,
    `${UK_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/`,
    `${UK_ROOT}smartphones/galaxy-a/`,
    `${UK_ROOT}smartphones/galaxy-s24/reviews/`,
    `${UK_ROOT}smartphones/rewarded-reviews/`,
    `${UK_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKAEUB"]);
});

test("uk search: buy URLs include the series page; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${UK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.series, "galaxy-a");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /2 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/);
  assert.deepEqual(asked.slice(0, 5), [`${UK_ROOT}sitemap.xml`, `${UK_ROOT}b2c-sitemap.xml`, `${UK_ROOT}top_sitemap.xml`, `${UK_ROOT}im-sitemap.xml`, UK_ROOT], "business and support maps are not read");
});

test("uk getProduct: GBP with 20 % VAT, trade-in notice up to £594, 36-month installments", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${UK_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.ok(asked.includes(`${UK_ROOT}smartphones/galaxy-z-flip8/buy/`), "flat URL tried first");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "594");
  assert.equal(p.tradeInText, "Get £30 - £594 off Galaxy Z Flip8 when you trade in a selected smartphone\nWe even accept broken or cracked devices.");
  assert.equal(p.eipMonth, "36");
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGHEUB")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "512GB｜12GB", "Mint"]);
  assert.deepEqual([mint.live?.price?.value, mint.live?.promotionPrice?.value, mint.live?.price?.currencyIso], [1319, undefined, "GBP"]);
  assert.deepEqual(mint.live?.taxInfos, [
    { code: "uk-weee-tax", value: 0, absolute: true },
    { code: "uk-vat-tax", value: 20, absolute: false },
  ]);
  const mintFiltered = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "mint" } });
  assert.deepEqual(
    mintFiltered.products.map((s) => [s.optionMappings[1]?.displayName, s.live?.price?.value, s.live?.stock?.stockLevelStatus]),
    [
      ["512GB｜12GB", 1319, "inStock"],
      ["256GB｜12GB", 1149, "inStock"],
    ],
  );
  assert.equal(mintFiltered.skuCount, 8);
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blue" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && (e.didYouMean ?? []).includes("Mint"));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("uk getProduct: A57 on the series page; colour axis is OPT-027; 512 GB Navy and Gray have no price", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(p.url, `${UK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(p.products.length, 12);
  const navy = p.products.find((s) => s.modelCode === "SM-A576BDBBEUB")!;
  assert.deepEqual(navy.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "128GB | 6GB", "Awesome Navy"]);
  assert.deepEqual([navy.live?.price?.value, navy.live?.promotionPrice?.value, navy.live?.price?.currencyIso], [519, undefined, "GBP"]);
  assert.deepEqual(navy.live?.taxInfos, [
    { code: "uk-weee-tax", value: 0, absolute: true },
    { code: "uk-vat-tax", value: 20, absolute: false },
  ]);
  assert.deepEqual(
    p.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-A576BDBHEUB", "SM-A576BZAHEUB"],
  );
  assert.ok(p.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "Toko does not list the unpriced 512 GB SKUs");
  const icy = await svc.getProduct({ family: "galaxy-a57-5g" }, { filter: { color: "icyblue" } });
  assert.deepEqual(icy.products.map((s) => [s.modelCode, s.live?.stock?.stockLevelStatus]), [["SM-A576BLBDEUB", "inStock"], ["SM-A576BLBHEUB", "inStock"], ["SM-A576BLBBEUB", "inStock"]], "colour axis is OPT-027 on the A57 page");
  assert.equal(icy.skuCount, 12);
});

test("uk per-SKU pages: A17 has a schema.org offer at £219 and a Toko list price of £259 with promotionPrice £219", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A176BZBAEUB", "SM-A176BZKAEUB"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Graphite 256GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKAEUB");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual({ price: a17.offers?.price, currency: a17.offers?.priceCurrency, availability: a17.offers?.availability }, { price: "219", currency: "GBP", availability: "inStock" });
  assert.deepEqual([a17.live?.price?.value, a17.live?.promotionPrice?.value, a17.live?.stock?.stockLevelStatus], [259, 219, "inStock"]);
  assert.ok(a17.liveFetchedAt);
});

test("uk trade-in: GPV min/max range; query narrows the price map, best match first; no query lists highest credit first", async () => {
  const { svc } = service();
  const iphone = await svc.getTradeInDevices("SM-F776BZKGEUB", { query: "iphone 15 pro" });
  assert.equal(iphone.total, 5);
  assert.equal(iphone.matched, 2);
  assert.equal(iphone.devices[0]?.name, "iPhone 15 Pro - 1TB");
  assert.equal(iphone.devices[0]?.estimated_discount.total.amount, 376);
  assert.deepEqual(Object.keys(iphone.devices[0]?.discount_range ?? {}).sort(), ["max", "min"], "UK serves min/max, not JP's condition tiers");
  assert.equal(iphone.devices[0]?.discount_range.max?.amount, 376);
  assert.equal(iphone.devices[0]?.discount_range.min?.amount, 90);
  assert.deepEqual(iphone.brands, ["Samsung", "Apple"]);
  assert.equal((await svc.getTradeInDevices("SM-F776BZKGEUB", { query: "galaxy watch 8" })).matched, 0);
  const top = await svc.getTradeInDevices("SM-F776BZKGEUB", { limit: 2 });
  assert.deepEqual(top.devices.map((d) => d.estimated_discount.total.amount), [594, 570]);
  await assert.rejects(svc.getTradeInDevices("SM-NOPE"), (e: { code?: string }) => e.code === "no_data");
});

test("uk extension: five replay-safe tools including trade-in; servicesv2, cart, checkout and the exchange POST API are not reachable", async () => {
  const ext = createUkSamsungExtension({ fetch: routedFetch(ukRoutes()).fetch });
  assert.equal(ext.name, "samsung_uk");
  assert.match(SAMSUNG_UK_NAMESPACE.instructions, /20 % VAT/);
  assert.match(SAMSUNG_UK_NAMESPACE.instructions, /discount_range\.max/);
  const { svc } = service();
  const tools = createUkSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_uk_search", "samsung_uk_get_product", "samsung_uk_search_sku_pages", "samsung_uk_get_sku_page", "samsung_uk_get_trade_in"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-a57-5g", storage: "256" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4);
  const trade = await tools[4].execute({ sku: "SM-F776BZKGEUB", query: "iphone 15 pro" }, undefined as never, {} as never);
  assert.equal((trade.structuredOutput as { devices: { name: string }[] }).devices[0]?.name, "iPhone 15 Pro - 1TB");
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/uk/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BZKGEUB",
    "https://shop.samsung.com/uk/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/uk/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/uk/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/create-exchange",
    "https://p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/sku-devices/de/SM-F776BZKGEUB",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
