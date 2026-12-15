import { test } from "node:test";
import assert from "node:assert/strict";
import { createPkSamsungExtension, createPkSamsungTools, PkSamsungService, SAMSUNG_PK_NAMESPACE } from "../src/markets/pk/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES, aemTokoAllowList } from "../src/platforms/aem-toko/site.ts";
import { isExchangeSite, skuDevicesUrl } from "../src/platforms/aem-toko/exchange-api.ts";
import { PK_ROOT, pkRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = pkRoutes()) {
  const f = routedFetch(routes);
  return { svc: new PkSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("pk family index: the A57 family buy page is listed in the im-sitemap; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.pk, [
    `${PK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${PK_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzappkd/buy/`,
    `${PK_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzappkd/`,
    `${PK_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-256gb-sm-a176bzagpkd/`,
    `${PK_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgpkd/`,
    `${PK_ROOT}smartphones/galaxy-a/`,
    `${PK_ROOT}smartphones/galaxy-s24/reviews/`,
    `${PK_ROOT}smartphones/rewarded-reviews/`,
    `${PK_ROOT}smartphones/galaxy-z-flip6/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip6", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576BZAPPKD", "SM-A176BZAGPKD", "SM-S741BZVGPKD"]);
});

test("pk search: Flip8 is not sold, so search points at Flip6; A57 is found; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.deepEqual(flip8.hits, []);
  assert.equal(flip8.didYouMean?.[0], "galaxy-z-flip6");
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${PK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip6");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /7 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "6 sitemap pages + the home page's duplicate link");
  assert.deepEqual(asked.slice(0, 5), [`${PK_ROOT}sitemap.xml`, `${PK_ROOT}b2c-sitemap.xml`, `${PK_ROOT}top_sitemap.xml`, `${PK_ROOT}im-sitemap.xml`, PK_ROOT], "business and support maps are not read");
});

test("pk getProduct: S26 256 GB is 333,999 PKR (promo 284,999) out of stock; Pink Gold and Silver Shadow 256 GB have no page price and are ARCHIVED in Toko; 17 % GST where Toko carries it", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.url, `${PK_ROOT}smartphones/galaxy-s26/buy/`);
  assert.equal(s26.groupName, "Galaxy S26");
  assert.equal(s26.priceTaxIncluded, true);
  assert.equal(s26.tradeInDiscountPrice, undefined, "no headline trade-in amount on the PK page");
  assert.equal(s26.tradeInText, undefined);
  assert.equal(s26.products.length, 30);
  const violet = s26.products.find((s) => s.modelCode === "SM-S942BZVOPKD")!;
  assert.deepEqual(violet.optionMappings.map((m) => m.displayName), ["Galaxy S26", "256 GB｜12 GB", "Cobalt Violet"]);
  assert.equal(violet.price, "333999");
  assert.equal(violet.promotionPrice, "284999");
  assert.deepEqual([violet.live?.price?.value, violet.live?.promotionPrice?.value, violet.live?.price?.currencyIso], [333999, 284999, "PKR"]);
  assert.deepEqual(violet.live?.taxInfos, [], "this S26 SKU carries no taxInfos in Toko");
  assert.equal(violet.live?.stock?.stockLevelStatus, "outOfStock");
  assert.deepEqual(
    s26.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-S942BZDOPKD", "SM-S942BZSOPKD"],
  );
  assert.ok(s26.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "unpriced SKUs are not sent to Toko, even though Toko lists them as ARCHIVED");

  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BZKGPKD", "249999", "outOfStock"],
    ["SM-S741BLGGPKD", "249999", "outOfStock"],
    ["SM-S741BZVGPKD", "249999", "outOfStock"],
  ]);
  const plus256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26+") && s.optionMappings.some((m) => m.displayName?.startsWith("256 GB")));
  assert.deepEqual(plus256.map((s) => [s.modelCode, s.live?.stock?.stockLevelStatus]), [
    ["SM-S947BZVIPKD", "outOfStock"],
    ["SM-S947BZKIPKD", "outOfStock"],
    ["SM-S947BLBIPKD", "inStock"],
    ["SM-S947BZWIPKD", "outOfStock"],
    ["SM-S947BZDIPKD", "inStock"],
    ["SM-S947BZSIPKD", "inStock"],
  ], "S26+ 256 GB: Sky Blue, Pink Gold and Silver Shadow are in stock");
  const graphite = await svc.getProduct({ family: "galaxy-s26" }, { filter: { color: "graphite" } });
  assert.deepEqual(graphite.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-S741BZKGPKD", 249999, "outOfStock"], ["SM-S741BZKIPKD", 319999, "inStock"]]);
  assert.equal(graphite.skuCount, 30);
  const byStorage = await svc.getProduct({ family: "galaxy-s26" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 15, "S26, S26+ and S26 FE 512 GB SKUs");
  await assert.rejects(svc.getProduct({ family: "galaxy-s26" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Pink Gold (pink gold)", "Silver Shadow (silver  shadow)", "Cobalt Violet (cobalt violet)", "Black (black)", "Sky Blue (sky blue)", "White (white)", "Pistachio", "Graphite", "Blueberry"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip6");
});

test("pk getProduct: A57 256 GB|8 GB Light Blue is 182,999 PKR (promo 153,999) in stock; Navy 256 GB|12 GB has no page price and is ARCHIVED; Navy 256 GB|8 GB is out of stock", async () => {
  const { svc } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(a57.url, `${PK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.groupName, "Galaxy A57 5G");
  assert.equal(a57.products.length, 12);
  const icy = a57.products.find((s) => s.modelCode === "SM-A576BLBPPKD")!;
  assert.deepEqual(icy.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "256GB | 8GB", "LIGHT BLUE"]);
  assert.equal(icy.price, "182999");
  assert.equal(icy.promotionPrice, "153999");
  assert.deepEqual([icy.live?.price?.value, icy.live?.promotionPrice?.value, icy.live?.price?.currencyIso], [182999, 153999, "PKR"]);
  assert.deepEqual(icy.live?.taxInfos, [], "no A57 SKU carries taxInfos in Toko");
  assert.equal(icy.live?.stock?.stockLevelStatus, "inStock");
  assert.deepEqual(
    a57.products.filter((s) => s.price === undefined).map((s) => s.modelCode),
    ["SM-A576BDBVPKD"],
  );
  assert.ok(a57.products.filter((s) => s.price === undefined).every((s) => s.live === undefined), "the unpriced Navy 256 GB|12 GB SKU is not sent to Toko, even though Toko lists it as ARCHIVED");
  const navy8 = a57.products.find((s) => s.modelCode === "SM-A576BDBPPKD")!;
  assert.deepEqual([navy8.price, navy8.live?.stock?.stockLevelStatus], ["182999", "outOfStock"]);
});

test("pk per-SKU pages: A17 Black 256 GB has a page offer of 104,999 PKR in stock; A57 Navy 256 GB|12 GB has a page offer of the promo price but is ARCHIVED; S26 FE Blueberry 256 GB has a page offer of the promo price, out of stock", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZACPKD", "SM-A175FZAOPKD", "SM-A175FZKCPKD", "SM-A175FZKOPKD", "SM-A175FLBCPKD", "SM-A175FLBOPKD", "SM-A176BZAGPKD", "SM-A176BZBGPKD", "SM-A176BZKGPKD"], "in sitemap order: the six A17 (4G) pages come first");
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBPPKD", "SM-A576BDBVPKD", "SM-A576BDBWPKD", "SM-A576BLBPPKD", "SM-A576BLBVPKD", "SM-A576BLBWPKD", "SM-A576BZAPPKD", "SM-A576BZAVPKD", "SM-A576BZAWPKD", "SM-A576BZVPPKD", "SM-A576BZVVPKD", "SM-A576BZVWPKD"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Pistachio 512GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 256GB", "Galaxy S26 FE Blueberry 512GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKGPKD");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual(a17.offers, { price: "104999", priceCurrency: "PKR", availability: "inStock", url: `${PK_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkgpkd/` });
  assert.deepEqual([a17.live?.price?.value, a17.live?.stock?.stockLevelStatus], [104999, "inStock"]);
  assert.deepEqual(a17.live?.taxInfos, [{ code: "pk-gst-tax", value: 17, absolute: false }]);
  assert.ok(a17.liveFetchedAt);
  const a57navy = await svc.getSkuPage("SM-A576BDBVPKD");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.deepEqual(a57navy.offers, { price: "168999", priceCurrency: "PKR", availability: "outOfStock", url: `${PK_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbvpkd/` });
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.promotionPrice?.value, a57navy.live?.stock?.stockLevelStatus, a57navy.live?.salesStatus], [204999, 168999, "inStock", "ARCHIVED"]);
  assert.ok(a57navy.liveFetchedAt);
  const fe = await svc.getSkuPage("SM-S741BZVGPKD");
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.deepEqual([fe.offers?.price, fe.offers?.availability], ["237999", "outOfStock"]);
  assert.deepEqual([fe.live?.price?.value, fe.live?.promotionPrice?.value, fe.live?.stock?.stockLevelStatus], [249999, 237999, "outOfStock"]);
});

test("pk extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createPkSamsungExtension({ fetch: routedFetch(pkRoutes()).fetch });
  assert.equal(ext.name, "samsung_pk");
  assert.match(SAMSUNG_PK_NAMESPACE.instructions, /including GST/);
  assert.match(SAMSUNG_PK_NAMESPACE.instructions, /pk-gst-tax 17/);
  assert.match(SAMSUNG_PK_NAMESPACE.instructions, /no trade-in tool/);
  const { svc } = service();
  const tools = createPkSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_pk_search", "samsung_pk_get_product", "samsung_pk_search_sku_pages", "samsung_pk_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-s26", storage: "512" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 15);
  assert.match(await svc.http.text("https://api.shop.samsung.com/tokocommercewebservices/v2/pk/products?productCodes=SM-A576BDBVPKD&fields=SIMPLE_INFO"), /SM-A576BDBVPKD/);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/pk/servicesv2/getTradeInSimpleInfo?productCode=SM-S942BZVOPKD",
    "https://shop.samsung.com/pk/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/pk/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/pk/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/pak/trade-in/sku-devices/pk/SM-S942BZVOPKD",
    "https://p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/sku-devices/pk/SM-S942BZVOPKD",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});

test("pk trade-in absence is a type: the PK site declares tradeIn none, so the GPV helpers refuse it at runtime and the allow-list has no sku-devices prefix", () => {
  assert.equal(AEM_TOKO_SITES.pk.tradeIn.kind, "none");
  assert.equal(isExchangeSite(AEM_TOKO_SITES.pk), false);
  assert.equal(isExchangeSite(AEM_TOKO_SITES.uk), true);
  assert.throws(() => skuDevicesUrl(AEM_TOKO_SITES.pk, "SM-S942BZVOPKD"), (e: { code?: string; message?: string }) => e.code === "no_data" && /has no ExchangeAPI trade-in exchange/.test(e.message ?? ""));
  assert.ok(!aemTokoAllowList(AEM_TOKO_SITES.pk).some((p) => p.includes("sku-devices")));
  assert.ok(aemTokoAllowList(AEM_TOKO_SITES.uk).some((p) => p.includes("sku-devices")));
});
