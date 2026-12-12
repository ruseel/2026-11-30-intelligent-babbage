import { test } from "node:test";
import assert from "node:assert/strict";
import { createBeSamsungExtension, createBeSamsungTools, BeSamsungService, SAMSUNG_BE_NAMESPACE } from "../src/markets/be/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { BE_ROOT, beRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = beRoutes()) {
  const f = routedFetch(routes);
  return { svc: new BeSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("be family index: Galaxy A families under the galaxy-a series page; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.be, [
    `${BE_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${BE_ROOT}smartphones/galaxy-a/galaxy-a57-5g/`,
    `${BE_ROOT}smartphones/galaxy-a/galaxy-a57-5g-128gb-galaxy-buds4-white-sm-a576bzabeub14/buy/`,
    `${BE_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/`,
    `${BE_ROOT}smartphones/galaxy-a/`,
    `${BE_ROOT}smartphones/galaxy-s24/reviews/`,
    `${BE_ROOT}smartphones/rewarded-reviews/`,
    `${BE_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKAEUB"]);
});

test("be search: buy URLs include the series page; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${BE_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.series, "galaxy-a");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /7 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/);
  assert.deepEqual(asked.slice(0, 5), [`${BE_ROOT}sitemap.xml`, `${BE_ROOT}b2c-sitemap.xml`, `${BE_ROOT}top_sitemap.xml`, `${BE_ROOT}im-sitemap.xml`, BE_ROOT], "business and support maps are not read");
  const watch = await svc.search("horloge");
  assert.equal(watch.hits[0]?.family, "galaxy-watch9", "Dutch horloge maps to watch");
  const buds = await svc.search("oordopjes");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro", "Dutch oordopjes maps to buds");
  assert.equal((await svc.search("tablet galaxy")).hits.length, 0, "no tablet family in the fixture index");
});

test("be getProduct: EUR with 21 % VAT, Dutch trade-in notice, all eight Flip8 SKUs priced", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${BE_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.ok(asked.includes(`${BE_ROOT}smartphones/galaxy-z-flip8/buy/`), "flat URL tried first");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInText, "Ruil je oude toestel in en ontvang direct inruilvoordeel verrekend in je winkelwagen.\nJe kunt je oude Smartphone, Tablet of Watch inruilen.");
  assert.equal(p.tradeInDiscountPrice, undefined, "the BE pages carry no headline trade-in amount");
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGGEUB")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB RAM", "Mint"]);
  assert.deepEqual([mint.live?.price?.value, mint.live?.promotionPrice, mint.live?.price?.currencyIso], [1299, undefined, "EUR"]);
  assert.deepEqual(mint.live?.taxInfos, [
    { code: "be-copy-tax", value: 4.3, absolute: true },
    { code: "be-environmental-tax", value: 0.12, absolute: true },
    { code: "be-battery-tax", value: 0.08, absolute: true },
    { code: "be-vat-tax", value: 21, absolute: false },
  ]);
  const mintFiltered = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "mint" } });
  assert.deepEqual(
    mintFiltered.products.map((s) => [s.optionMappings[1]?.displayName, s.live?.price?.value, s.live?.stock?.stockLevelStatus]),
    [
      ["256 GB｜12 GB RAM", 1299, "inStock"],
      ["512 GB｜12 GB RAM", 1499, "inStock"],
    ],
  );
  assert.equal(mintFiltered.skuCount, 8);
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && (e.didYouMean ?? []).includes("Mint"));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("be getProduct: S26 page is one group (BE_M1/M2); S26+ 256 GB and 512 GB Pink Gold have no page price", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(p.url, `${BE_ROOT}smartphones/galaxy-s26/buy/`);
  assert.equal(p.groupName, "BE_M1/M2", "BE BC_GROUP groupName is a store code, not the model name");
  assert.equal(p.products.length, 30);
  const s26 = p.products.find((s) => s.modelCode === "SM-S942BZKGEUB")!;
  assert.deepEqual([s26.price, s26.live?.price?.value, s26.live?.stock?.stockLevelStatus], ["1099", 1099, "inStock"]);
  const s26plus = p.products.find((s) => s.modelCode === "SM-S947BZKGEUB")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value, s26plus.live?.stock?.stockLevelStatus], ["1549", 1549, "inStock"]);
  const fe = p.products.find((s) => s.modelCode === "SM-S741BZVGEUB")!;
  assert.deepEqual([fe.price, fe.live?.price?.value, fe.live?.stock?.stockLevelStatus, fe.live?.shippingETA], ["899", 899, "inStock", ""]);
  assert.deepEqual(
    p.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-S947BLBDEUB", "SM-S947BZDDEUB", "SM-S947BZKDEUB", "SM-S947BZSDEUB", "SM-S947BZVDEUB", "SM-S947BZWDEUB", "SM-S947BZDGEUB"],
  );
  assert.ok(p.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "unpriced SKUs are not sent to Toko, even though Toko lists them as ARCHIVED");
});

test("be getProduct: A57 on the series page; colour axis is OPT-027; 512 GB Lilac has no price", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(p.url, `${BE_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(p.groupName, "BE_A57", "BE BC_GROUP groupName is a store code, not the model name");
  assert.equal(p.products.length, 9);
  const navy = p.products.find((s) => s.modelCode === "SM-A576BDBBEUB")!;
  assert.deepEqual(navy.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "128 GB｜8 GB", "Awesome Navy"]);
  assert.deepEqual([navy.live?.price?.value, navy.live?.promotionPrice, navy.live?.price?.currencyIso], [579, undefined, "EUR"]);
  assert.deepEqual(navy.live?.taxInfos, [
    { code: "be-copy-tax", value: 4.3, absolute: true },
    { code: "be-environmental-tax", value: 0.12, absolute: true },
    { code: "be-battery-tax", value: 0.18, absolute: true },
    { code: "be-vat-tax", value: 21, absolute: false },
  ]);
  assert.deepEqual(
    p.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-A576BZVHEUB"],
  );
  assert.ok(p.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "the unpriced 512 GB Lilac SKU is not sent to Toko, even though Toko lists it as ARCHIVED");
  const icy = await svc.getProduct({ family: "galaxy-a57-5g" }, { filter: { color: "icyblue" } });
  assert.deepEqual(icy.products.map((s) => [s.modelCode, s.live?.stock?.stockLevelStatus]), [["SM-A576BLBBEUB", "inStock"], ["SM-A576BLBDEUB", "inStock"]], "colour axis is OPT-027 on the A57 page");
  assert.equal(icy.skuCount, 9);
});

test("be per-SKU pages: A17 Gray has a schema.org offer at 299 € and a Toko live price of 299 €", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZABEUB", "SM-A175FZKBEUB", "SM-A175FLBBEUB", "SM-A176BZAAEUB", "SM-A176BZBAEUB", "SM-A176BZKAEUB"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBEUB", "SM-A576BDBDEUB", "SM-A576BLBBEUB", "SM-A576BLBDEUB", "SM-A576BZABEUB", "SM-A576BZADEUB"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZAAEUB");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual(a17.offers, { price: "299", priceCurrency: "EUR", availability: "inStock", url: `${BE_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaaeub/` });
  assert.deepEqual([a17.live?.price?.value, a17.live?.promotionPrice, a17.live?.stock?.stockLevelStatus], [299, undefined, "inStock"]);
  assert.ok(a17.liveFetchedAt);
  const navy = await svc.getSkuPage("SM-A576BDBBEUB");
  assert.equal(navy.name, "Galaxy A57 5G");
  assert.deepEqual(navy.offers, { price: "579", priceCurrency: "EUR", availability: "inStock", url: `${BE_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbbeub/` });
  assert.deepEqual([navy.live?.price?.value, navy.live?.stock?.stockLevelStatus], [579, "inStock"]);
  const fe = await svc.getSkuPage("SM-S741BZVGEUB");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual(fe.offers, { price: "899", priceCurrency: "EUR", availability: "inStock", url: `${BE_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeub/` });
  assert.deepEqual([fe.live?.price?.value, fe.live?.stock?.stockLevelStatus], [899, "inStock"]);
});

test("be trade-in: GPV min/max range with a single-amount exchange_discount; query narrows the price map, best match first; no query lists highest credit first", async () => {
  const { svc } = service();
  const iphone = await svc.getTradeInDevices("SM-F776BZKGEUB", { query: "iphone 15 pro" });
  assert.equal(iphone.total, 5);
  assert.equal(iphone.matched, 2);
  assert.equal(iphone.devices[0]?.name, "iPhone 15 Pro 128GB");
  assert.equal(iphone.devices[0]?.estimated_discount.total.amount, 309);
  assert.deepEqual(iphone.devices[0]?.estimated_discount.exchange_discount, { amount: 0, currency: "EUR" }, "BE exchange_discount is a single amount, not the UK's {min, max}");
  assert.deepEqual(Object.keys(iphone.devices[0]?.discount_range ?? {}).sort(), ["max", "min"], "BE serves min/max, not JP's condition tiers");
  assert.equal(iphone.devices[0]?.discount_range.max?.amount, 309);
  assert.equal(iphone.devices[0]?.discount_range.min?.amount, 77);
  assert.deepEqual(iphone.brands, ["Samsung", "Apple"]);
  assert.equal((await svc.getTradeInDevices("SM-F776BZKGEUB", { query: "galaxy watch 8" })).matched, 0);
  const top = await svc.getTradeInDevices("SM-F776BZKGEUB", { limit: 2 });
  assert.deepEqual(top.devices.map((d) => d.estimated_discount.total.amount), [701, 645]);
  await assert.rejects(svc.getTradeInDevices("SM-NOPE"), (e: { code?: string }) => e.code === "no_data");
});

test("be extension: five replay-safe tools including trade-in; servicesv2, cart, checkout and the exchange POST API are not reachable", async () => {
  const ext = createBeSamsungExtension({ fetch: routedFetch(beRoutes()).fetch });
  assert.equal(ext.name, "samsung_be");
  assert.match(SAMSUNG_BE_NAMESPACE.instructions, /21 % VAT/);
  assert.match(SAMSUNG_BE_NAMESPACE.instructions, /discount_range\.max/);
  const { svc } = service();
  const tools = createBeSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_be_search", "samsung_be_get_product", "samsung_be_search_sku_pages", "samsung_be_get_sku_page", "samsung_be_get_trade_in"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-a57-5g", storage: "256" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4);
  const trade = await tools[4].execute({ sku: "SM-F776BZKGEUB", query: "iphone 15 pro" }, undefined as never, {} as never);
  assert.equal((trade.structuredOutput as { devices: { name: string }[] }).devices[0]?.name, "iPhone 15 Pro 128GB");
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/be/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BZKGEUB",
    "https://shop.samsung.com/be/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/be/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/be/checkout",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/de/products?productCodes=SM-F776BZKGEUB&fields=SIMPLE_INFO",
    "https://p1.ecom.samsung.com/v1/exchange/api/bel/trade-in/create-exchange",
    "https://p1.ecom.samsung.com/v1/exchange/api/bel/trade-in/sku-devices/de/SM-F776BZKGEUB",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
