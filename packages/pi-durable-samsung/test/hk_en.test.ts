import { test } from "node:test";
import assert from "node:assert/strict";
import { createHkEnSamsungExtension, createHkEnSamsungTools, HkEnSamsungService, SAMSUNG_HK_EN_NAMESPACE } from "../src/markets/hk_en/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { HK_EN_ROOT, hkEnRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = hkEnRoutes()) {
  const f = routedFetch(routes);
  return { svc: new HkEnSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("hk_en family index: Galaxy A families under the galaxy-a series page; the A57 buy page is listed in im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.hk_en, [
    `${HK_EN_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${HK_EN_ROOT}smartphones/galaxy-a/galaxy-a57-5g/`,
    `${HK_EN_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a1760zkbtgy/buy/`,
    `${HK_EN_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a1760zkbtgy/`,
    `${HK_EN_ROOT}smartphones/galaxy-a/`,
    `${HK_EN_ROOT}smartphones/galaxy-s26/reviews/`,
    `${HK_EN_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s26", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A1760ZKBTGY"]);
});

test("hk_en search: buy URLs include the series page; flip9 is not sold; S26 FE has no per-SKU pages in Hong Kong", async () => {
  const { svc, asked } = service();
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${HK_EN_ROOT}smartphones/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.series, undefined);
  assert.equal((await svc.search("SM-A1760")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /No https:\/\/www\.samsung\.com\/hk_en\/ family matches every model word of "galaxy s26 fe"/);
  assert.deepEqual(asked.slice(0, 5), [`${HK_EN_ROOT}sitemap.xml`, `${HK_EN_ROOT}b2c-sitemap.xml`, `${HK_EN_ROOT}top_sitemap.xml`, `${HK_EN_ROOT}im-sitemap.xml`, HK_EN_ROOT], "business and support maps are not read");
});

test("hk_en search: English words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("tablet galaxy")).hits.length, 0, "no tablet family in the fixture index");
  const a57 = await svc.search("galaxy a57");
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
});

test("hk_en getProduct: A57 5G buy page is flat (not under galaxy-a); HKD with 0% tax, no promotion price, trade-in discount 0", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(p.url, `${HK_EN_ROOT}smartphones/galaxy-a57-5g/buy/`);
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "0");
  assert.equal(p.tradeInText, undefined, "the HK_EN buy pages carry no tradeInText, only the discount cap in tradeInNoTitle");
  assert.equal(p.products.length, 8);
  const navy = p.products.find((s) => s.modelCode === "SM-A5760DBCTGY")!;
  assert.deepEqual(navy.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "256 GB", "Awesome Navy"]);
  assert.deepEqual([navy.live?.price?.value, navy.live?.promotionPrice?.value, navy.live?.price?.currencyIso], [5398, undefined, "HKD"]);
  assert.deepEqual(navy.live?.taxInfos?.map((t) => ({ code: t.code, value: t.value, absolute: t.absolute })), [{ code: "hk-gst-tax", value: 0, absolute: false }]);
  const navy512 = p.products.find((s) => s.modelCode === "SM-A5760DBDTGY")!;
  assert.equal(navy512.live?.price.value, 6598);
  assert.equal(navy512.live?.stock?.stockLevelStatus, "inStock");
  const gray512 = p.products.find((s) => s.modelCode === "SM-A5760ZADTGY")!;
  assert.equal(gray512.price, undefined, "Gray 512 GB has no page price and Toko answers a skeleton entry");
  assert.equal(gray512.live, undefined);
  const lilac = await svc.getProduct({ family: "galaxy-a57-5g" }, { filter: { color: "Awesome Lilac" } });
  assert.deepEqual(lilac.products.map((s) => [s.modelCode, s.live?.stock?.stockLevelStatus]), [["SM-A5760ZVCTGY", "inStock"], ["SM-A5760ZVDTGY", undefined]], "colour axis is OPT-031 on the A57 page");
  assert.equal(lilac.skuCount, 8);
  assert.ok(asked.includes(`${HK_EN_ROOT}smartphones/galaxy-a57-5g/buy/`), "flat URL is the listed buy page");
});

test("hk_en getProduct: Flip8 Graphite and Cream have no online price in Hong Kong; Mint is out of stock at both sizes; Pink 512 GB is in stock", async () => {
  const { svc } = service();
  const mint = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Mint" } });
  assert.deepEqual(
    mint.products.map((s) => [s.optionMappings[1]?.displayName, s.price, s.live?.price?.value, s.live?.stock?.stockLevelStatus]),
    [
      ["512 GB | 12 GB", "11098", 11098, "outOfStock"],
      ["256 GB | 12 GB", "9498", 9498, "outOfStock"],
    ],
  );
  const graphite = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Graphite" } });
  assert.deepEqual(
    graphite.products.map((s) => [s.optionMappings[1]?.displayName, s.price, s.live?.price?.value, s.live?.stock?.stockLevelStatus]),
    [
      ["512 GB | 12 GB", undefined, undefined, undefined],
      ["256 GB | 12 GB", undefined, undefined, undefined],
    ],
  );
  const pink = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Pink" } });
  const pink512 = pink.products.find((s) => s.modelCode === "SM-F7760LIPTGY")!;
  assert.equal(pink512.price, "11098");
  assert.equal(pink512.live?.stock?.stockLevelStatus, "inStock");
  assert.equal(pink512.live?.promotionPrice, undefined);
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Mint", "Pink", "Graphite", "Cream"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("hk_en getProduct: S26+ is a model option of the galaxy-s26 buy page; S26 512 GB Sky blue has no price; S26+ 256 GB Cobalt Violet is out of stock", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "Galaxy S26 | S26+");
  assert.equal(s26.products.length, 18);
  const s26Sky512 = s26.products.find((s) => s.modelCode === "SM-S9420LBPTGY")!;
  assert.equal(s26Sky512.price, undefined, "Sky blue 512 GB has no page price and Toko answers a skeleton entry");
  assert.equal(s26Sky512.live, undefined);
  const s26PlusCobalt256 = s26.products.find((s) => s.modelCode === "SM-S9470ZVITGY")!;
  assert.equal(s26PlusCobalt256.price, "9698");
  assert.equal(s26PlusCobalt256.live?.price.value, 9698);
  assert.equal(s26PlusCobalt256.live?.stock?.stockLevelStatus, "outOfStock");
  const ultra = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(ultra.products.length, 14);
  assert.equal(ultra.products.find((s) => s.modelCode === "SM-S9480ZSOTGY")?.live?.price.value, 13098);
});

test("hk_en per-SKU pages: unlike Germany, Italy and Australia, the A17 5G has a page price in Hong Kong and is in stock", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A1760ZABTGY", "SM-A1760ZADTGY", "SM-A1760ZBBTGY", "SM-A1760ZBDTGY", "SM-A1760ZKBTGY", "SM-A1760ZKDTGY"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), []);
  const a17 = await svc.getSkuPage("SM-A1760ZKBTGY");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual(a17.offers, { price: "2498", priceCurrency: "HKD", availability: "inStock", url: `${HK_EN_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a1760zkbtgy/` });
  assert.equal(a17.live?.price.value, 2498, "Toko lists the code");
  assert.equal(a17.live?.stock?.stockLevelStatus, "inStock");
  assert.deepEqual(a17.live?.taxInfos?.map((t) => ({ code: t.code, value: t.value, absolute: t.absolute })), [{ code: "hk-gst-tax", value: 0, absolute: false }]);
  assert.equal(a17.live?.promotionPrice, undefined);
  assert.ok(a17.liveFetchedAt);
});

test("hk_en extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createHkEnSamsungExtension({ fetch: routedFetch(hkEnRoutes()).fetch });
  assert.equal(ext.name, "samsung_hk_en");
  assert.match(SAMSUNG_HK_EN_NAMESPACE.instructions, /no sales tax/);
  assert.match(SAMSUNG_HK_EN_NAMESPACE.instructions, /live\.promotionPrice/);
  const { svc, asked } = service();
  const tools = createHkEnSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_hk_en_search", "samsung_hk_en_get_product", "samsung_hk_en_search_sku_pages", "samsung_hk_en_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1]!.execute({ family: "galaxy-a57-5g", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4);
  const a17 = await tools[3]!.execute({ modelCode: "SM-A1760ZKBTGY" }, undefined as never, {} as never);
  assert.equal((a17.structuredOutput as { offers: { price: unknown } }).offers.price, "2498");
  assert.equal((a17.structuredOutput as { live: { price: { value: unknown } } }).live.price.value, 2498);
  assert.ok(asked.includes("https://www.samsung.com/hk_en/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a1760zkbtgy/"));
  assert.ok(asked.includes("https://api.shop.samsung.com/tokocommercewebservices/v2/hk_en/products?productCodes=SM-A1760ZKBTGY&fields=SIMPLE_INFO"));
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/hk_en/servicesv2/getTradeInSimpleInfo?productCode=SM-F7760LGOTGY",
    "https://shop.samsung.com/hk_en/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/hk_en/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/hk_en/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/hkg/trade-in/sku-devices/hk_en/SM-F7760LGOTGY",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
