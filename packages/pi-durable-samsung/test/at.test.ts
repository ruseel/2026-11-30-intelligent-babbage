/**
 * Austria (AT) service tests: AEM sitemap + Toko fixtures captured from samsung.com/at on 2026-12-12.
 * EUR prices include 20 % VAT (at-gst-tax 20). A promotion is running: every checked SKU has a
 * promotionPrice below its list price. The A17 5G has no online price (no family buy page, no
 * schema.org offer on its per-SKU pages, Toko skeleton entries). The S26 FE is a model option of
 * the galaxy-s26 buy page. There is no trade-in price map for AT: the checked buy pages carry no
 * tradeInText at all, and GPV sku-devices aut/at answers 404.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { AtSamsungService, createAtSamsungExtension, createAtSamsungTools, SAMSUNG_AT_NAMESPACE } from "../src/markets/at/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { AT_ROOT, atRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = atRoutes()) {
  const f = routedFetch(routes);
  return { svc: new AtSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("at family index: Galaxy A families under the galaxy-a series page; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.at, [
    `${AT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${AT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/`,
    `${AT_ROOT}smartphones/galaxy-a/galaxy-a57-5g-mit-buds4-pro-45-w-ladeadapter-f-sm-a576g-bun/buy/`,
    `${AT_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaaeue/`,
    `${AT_ROOT}smartphones/galaxy-a/`,
    `${AT_ROOT}smartphones/galaxy-s24/reviews/`,
    `${AT_ROOT}smartphones/rewarded-reviews/`,
    `${AT_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZAAEUE"]);
});

test("at search: buy URLs include the series page; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const a57 = await svc.search("a57");
  assert.equal(a57.hits[0]?.buyUrl, `${AT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.series, "galaxy-a");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /9 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/);
  assert.deepEqual(asked.slice(0, 5), [`${AT_ROOT}sitemap.xml`, `${AT_ROOT}b2c-sitemap.xml`, `${AT_ROOT}top_sitemap.xml`, `${AT_ROOT}im-sitemap.xml`, AT_ROOT], "business and support maps are not read");
});

test("at getProduct: Flip8, 8 SKUs, 256 GB 1.299 € / 1.099 € promo, Mint in stock, no trade-in notice", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${AT_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.ok(asked.includes(`${AT_ROOT}smartphones/galaxy-z-flip8/buy/`), "flat URL tried first");
  assert.equal(p.groupName, "AT_B8", "AT BC_GROUP groupName is a store code, not the model name");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInText, undefined, "the AT buy pages carry no trade-in notice at all");
  assert.equal(p.tradeInDiscountPrice, undefined);
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGGEUE")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Mint"]);
  assert.deepEqual([mint.price, mint.promotionPrice, mint.live?.price?.value, mint.live?.promotionPrice?.value, mint.live?.price?.currencyIso], ["1299", "1099", 1299, 1099, "EUR"]);
  assert.deepEqual(mint.live?.taxInfos, [{ code: "at-gst-tax", value: 20, absolute: false }]);
  assert.equal(mint.live?.stock.stockLevelStatus, "inStock");
  assert.deepEqual(
    p.products.map((s) => [s.price, s.promotionPrice]).sort(),
    [["1299", "1099"], ["1299", "1099"], ["1299", "1099"], ["1299", "1099"], ["1499", "1199"], ["1499", "1199"], ["1499", "1199"], ["1499", "1199"]],
  );
  const mintOnly = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "mint" } });
  assert.deepEqual(
    mintOnly.products.map((s) => [s.modelCode, s.price, s.promotionPrice, s.live?.stock.stockLevelStatus]),
    [
      ["SM-F776BLGGEUE", "1299", "1099", "inStock"],
      ["SM-F776BLGHEUE", "1499", "1199", "inStock"],
    ],
  );
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && (e.didYouMean ?? []).includes("Mint"));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("at getProduct: S26 page is one group (AT_M1/M2); S26+ 256 GB mostly unpriced; S26 FE 256 GB out of stock", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(p.url, `${AT_ROOT}smartphones/galaxy-s26/buy/`);
  assert.equal(p.groupName, "AT_M1/M2", "AT BC_GROUP groupName is a store code, not the model name");
  assert.equal(p.products.length, 33);
  const byCode = (code: string) => p.products.find((s) => s.modelCode === code)!;
  assert.deepEqual([byCode("SM-S942BZKGEUE").price, byCode("SM-S942BZKGEUE").promotionPrice, byCode("SM-S942BZKGEUE").live?.stock.stockLevelStatus], ["1099", "799", "inStock"]);
  assert.deepEqual([byCode("SM-S942BLBGEUE").price, byCode("SM-S942BLBGEUE").live?.stock.stockLevelStatus], ["1099", "outOfStock"], "S26 256 GB Sky Blue is out of stock");
  assert.deepEqual([byCode("SM-S947BZDDEUE").price, byCode("SM-S947BZDDEUE").promotionPrice, byCode("SM-S947BZDDEUE").live?.stock.stockLevelStatus], ["1349", "999", "inStock"], "S26+ 256 GB Pink Gold is priced");
  assert.deepEqual([byCode("SM-S741BZKGEUE").price, byCode("SM-S741BZKGEUE").promotionPrice, byCode("SM-S741BZKGEUE").live?.stock.stockLevelStatus], ["899", "819", "outOfStock"], "S26 FE 256 GB Graphite is out of stock");
  assert.deepEqual([byCode("SM-S741BZVGEUE").price, byCode("SM-S741BZVGEUE").promotionPrice, byCode("SM-S741BZVGEUE").live?.stock.stockLevelStatus], ["899", "819", "outOfStock"], "S26 FE 256 GB Blueberry is out of stock");
  assert.deepEqual(
    p.products.filter((s) => s.price === undefined).map((s) => s.modelCode).sort(),
    ["SM-S942BZDGEUE", "SM-S942BZSGEUE", "SM-S947BLBDEUE", "SM-S947BZKDEUE", "SM-S947BZVDEUE", "SM-S947BZWDEUE", "SM-S947BLBGEUE", "SM-S947BZDGEUE", "SM-S947BZKGEUE", "SM-S947BZVGEUE", "SM-S947BZWGEUE", "SM-S741BLGGEUE", "SM-S741BLGIEUE", "SM-S741BZKIEUE", "SM-S741BZVIEUE"].sort(),
  );
  assert.ok(p.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "unpriced SKUs are not sent to Toko, even though Toko answers skeleton entries for them");
});

test("at getProduct: A57 on the series page; colour axis is OPT-027; Icyblue has no price", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(p.url, `${AT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.ok(asked.includes(`${AT_ROOT}smartphones/galaxy-a57-5g/buy/`), "flat URL tried first");
  assert.equal(p.groupName, "AT_A57", "AT BC_GROUP groupName is a store code, not the model name");
  assert.equal(p.products.length, 12);
  const navy = p.products.find((s) => s.modelCode === "SM-A576BDBBEUE")!;
  assert.deepEqual(navy.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "128 GB｜8 GB", "Awesome Navy"]);
  assert.deepEqual([navy.price, navy.promotionPrice, navy.live?.price?.value, navy.live?.promotionPrice?.value, navy.live?.price?.currencyIso], ["579", "479", 579, 479, "EUR"]);
  assert.deepEqual(navy.live?.taxInfos, [{ code: "at-gst-tax", value: 20, absolute: false }]);
  assert.equal(navy.live?.stock.stockLevelStatus, "inStock");
  assert.deepEqual(
    p.products.filter((s) => s.price === undefined).map((s) => s.modelCode).sort(),
    ["SM-A576BLBBEUE", "SM-A576BDBDEUE", "SM-A576BLBDEUE", "SM-A576BDBHEUE", "SM-A576BZAHEUE", "SM-A576BLBHEUE", "SM-A576BZVHEUE"].sort(),
  );
  assert.ok(p.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "unpriced SKUs are not sent to Toko");
  const icy = await svc.getProduct({ family: "galaxy-a57-5g" }, { filter: { color: "icyblue" } });
  assert.deepEqual(icy.products.map((s) => [s.modelCode, s.live]), [["SM-A576BLBBEUE", undefined], ["SM-A576BLBDEUE", undefined], ["SM-A576BLBHEUE", undefined]], "colour axis is OPT-027 on the A57 page");
  assert.equal(icy.skuCount, 12);
});

test("at per-SKU pages: A17 Gray 128 GB has no offer and no live price; S26 FE has nine per-SKU pages", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A176BZAAEUE", "SM-A176BZADEUE", "SM-A176BZBAEUE", "SM-A176BZBDEUE", "SM-A176BZKAEUE", "SM-A176BZKDEUE"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBBEUE", "SM-A576BDBDEUE", "SM-A576BDBHEUE", "SM-A576BLBBEUE", "SM-A576BLBDEUE", "SM-A576BLBHEUE", "SM-A576BZABEUE", "SM-A576BZADEUE", "SM-A576BZAHEUE", "SM-A576BZVBEUE", "SM-A576BZVDEUE", "SM-A576BZVHEUE"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), [
    "Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB",
    "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB",
    "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB",
  ]);
  const a17 = await svc.getSkuPage("SM-A176BZAAEUE");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.equal(a17.offers, undefined, "the A17 per-SKU page carries no schema.org offer");
  assert.equal(a17.live, undefined, "Toko answers a skeleton entry for the A17 code");
  assert.ok(a17.liveFetchedAt);
});

test("at extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and GPV are not reachable", async () => {
  const ext = createAtSamsungExtension({ fetch: routedFetch(atRoutes()).fetch });
  assert.equal(ext.name, "samsung_at");
  assert.match(SAMSUNG_AT_NAMESPACE.instructions, /20 % VAT/);
  assert.match(SAMSUNG_AT_NAMESPACE.instructions, /live\.promotionPrice/);
  const { svc } = service();
  const tools = createAtSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_at_search", "samsung_at_get_product", "samsung_at_search_sku_pages", "samsung_at_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-a57-5g", storage: "256" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/at/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BZKGEUE",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/at/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/at/checkout",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/de/products?productCodes=SM-F776BZKGEUE&fields=SIMPLE_INFO",
    "https://p1.ecom.samsung.com/v1/exchange/api/aut/trade-in/sku-devices/at/SM-F776BZKGEUE",
    "https://p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/sku-devices/at/SM-F776BZKGEUE",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
