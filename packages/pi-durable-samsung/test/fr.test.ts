import { test } from "node:test";
import assert from "node:assert/strict";
import { createFrSamsungExtension, createFrSamsungTools, FrSamsungService, SAMSUNG_FR_NAMESPACE } from "../src/markets/fr/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { FR_ROOT, frRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = frRoutes()) {
  const f = routedFetch(routes);
  return { svc: new FrSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("fr family index: Galaxy A families under the galaxy-a series page; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.fr, [
    `${FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`,
    `${FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/`,
    `${FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-128gb-galaxy-buds4-white-sm-a576bzabeub14/buy/`,
    `${FR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/`,
    `${FR_ROOT}smartphones/galaxy-a/`,
    `${FR_ROOT}smartphones/galaxy-s24/reviews/`,
    `${FR_ROOT}smartphones/rewarded-reviews/`,
    `${FR_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57-5g", series: "galaxy-a", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKAEUB"]);
});

test("fr search: buy URLs include the series page; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.equal(a57.hits[0]?.series, "galaxy-a");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /3 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/);
  assert.deepEqual(asked.slice(0, 5), [`${FR_ROOT}sitemap.xml`, `${FR_ROOT}b2c-sitemap.xml`, `${FR_ROOT}top_sitemap.xml`, `${FR_ROOT}im-sitemap.xml`, FR_ROOT], "business and support maps are not read");
});

test("fr search: French words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("tablette galaxy")).hits.length, 0, "no tablet family in the fixture index");
  const a57 = await svc.search("galaxy a57");
  assert.equal(a57.hits[0]?.family, "galaxy-a57-5g");
});

test("fr getProduct: flat 404 falls back to the series buy page; EUR with 20 % VAT, promotion price and footnote-free notices", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(p.url, `${FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`);
  assert.ok(asked.includes(`${FR_ROOT}smartphones/galaxy-a57-5g/buy/`), "flat URL tried first");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "98");
  assert.equal(p.tradeInText, "Bénéficiez d’une remise immédiate grâce à la reprise de vos anciens appareils !\nIl est possible de faire reprendre jusqu'à 3 appareils (Smartphones, Tablettes ou Objets connectés).");
  assert.equal(p.products.length, 8);
  const navy = p.products.find((s) => s.modelCode === "SM-A576BDBBEUB")!;
  assert.deepEqual(navy.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "128Go｜8Go", "Bleu"]);
  assert.deepEqual([navy.live?.price?.value, navy.live?.promotionPrice?.value, navy.live?.price?.currencyIso], [579, 509, "EUR"]);
  assert.deepEqual(navy.live?.taxInfos, [
    { code: "fr-weee-tax", value: 2.54, absolute: true },
    { code: "fr-private-copy-tax", value: 14, absolute: true },
    { code: "fr-vat-tax", value: 20, absolute: false },
  ]);
  const icy = await svc.getProduct({ family: "galaxy-a57-5g" }, { filter: { color: "bleu clair" } });
  assert.deepEqual(icy.products.map((s) => [s.modelCode, s.live?.stock?.stockLevelStatus]), [["SM-A576BLBBEUB", "inStock"], ["SM-A576BLBDEUB", "inStock"]], "colour axis is OPT-027 on the A57 page");
  assert.equal(icy.skuCount, 8);
});

test("fr getProduct: Flip8 Mint is in stock at 1 499 €; Blanc (Cream) 512 GB has no page price and is out of stock", async () => {
  const { svc } = service();
  const mint = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "mint" } });
  assert.deepEqual(
    mint.products.map((s) => [s.optionMappings[1]?.displayName, s.live?.price?.value, s.live?.stock?.stockLevelStatus, s.live?.shippingETA ?? ""]),
    [
      ["256Go | 12Go", 1299, "inStock", ""],
      ["512Go｜12Go", 1499, "inStock", ""],
    ],
  );
  const blanc = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "blanc" } });
  const blanc512 = blanc.products.find((s) => s.modelCode === "SM-F776BZWHEUB")!;
  assert.equal(blanc512.price, undefined, "no page price for the Blanc (Cream) 512 GB SKU");
  assert.equal(blanc512.live?.stock?.stockLevelStatus, "outOfStock");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && (e.didYouMean ?? []).some((v) => v.startsWith("Vert d'eau")));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("fr getProduct: S26 FE is a model option of the galaxy-s26 buy page", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "FR_M1/M2");
  const fe256 = s26.products.filter((s) => s.optionMappings.some((m) => m.displayName === "Galaxy S26 FE") && s.optionMappings.some((m) => m.displayName?.startsWith("256Go")));
  assert.deepEqual(fe256.map((s) => [s.modelCode, s.price, s.live?.stock?.stockLevelStatus]), [
    ["SM-S741BLGGEUB", "899", "inStock"],
    ["SM-S741BZKGEUB", "899", "inStock"],
    ["SM-S741BZVGEUB", "899", "inStock"],
  ]);
});

test("fr per-SKU pages: unlike Germany, the A17 5G does have an online price in France", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A176BZBDEUB", "SM-A176BZKAEUB"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Graphite 256GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKAEUB");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual(a17.offers, { price: "279", priceCurrency: "EUR", availability: "inStock", url: "https://www.samsung.com/fr/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/" });
  assert.deepEqual([a17.live?.price?.value, a17.live?.promotionPrice?.value, a17.live?.stock?.stockLevelStatus], [299, 279, "inStock"]);
  assert.ok(a17.liveFetchedAt);
});

test("fr extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout and the exchange API are not reachable", async () => {
  const ext = createFrSamsungExtension({ fetch: routedFetch(frRoutes()).fetch });
  assert.equal(ext.name, "samsung_fr");
  assert.match(SAMSUNG_FR_NAMESPACE.instructions, /20 % VAT/);
  assert.match(SAMSUNG_FR_NAMESPACE.instructions, /live\.promotionPrice/);
  const { svc } = service();
  const tools = createFrSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_fr_search", "samsung_fr_get_product", "samsung_fr_search_sku_pages", "samsung_fr_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-a57-5g", storage: "256" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 4);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/fr/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BZKGEUB",
    "https://shop.samsung.com/fr/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/fr/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/fr/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/fra/trade-in/sku-devices/fr/SM-F776BZKGEUB",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
