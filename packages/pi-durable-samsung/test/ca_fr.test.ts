import { test } from "node:test";
import assert from "node:assert/strict";
import { createCaFrSamsungExtension, createCaFrSamsungTools, CaFrSamsungService, SAMSUNG_CA_FR_NAMESPACE } from "../src/markets/ca_fr/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { parseSkuPage } from "../src/platforms/aem-toko/sku-page.ts";
import { CA_FR_ROOT, caFrRoutes, fixture, routedFetch } from "./fake-aem-toko.ts";

function service(routes = caFrRoutes()) {
  const f = routedFetch(routes);
  return { svc: new CaFrSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-13T00:00:00Z") }), asked: f.asked };
}

test("ca_fr family index: per-SKU buy pages are not families; bundles, reviews and listing pages are not families", () => {
  const idx = familyIndex(AEM_TOKO_SITES.ca_fr, [
    `${CA_FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-8gb-sm-a576wdbaxac/buy/`,
    `${CA_FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-8gb-sm-a576wdbaxac/`,
    `${CA_FR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176wzkaxac/`,
    `${CA_FR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741wzvexac/`,
    `${CA_FR_ROOT}smartphones/galaxy-a/`,
    `${CA_FR_ROOT}smartphones/galaxy-s24/reviews/`,
    `${CA_FR_ROOT}smartphones/rewarded-reviews/`,
    `${CA_FR_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A576WDBAXAC", "SM-A176WZKAXAC", "SM-S741WZVEXAC"]);
});

test("ca_fr search: family buy pages come from top_sitemap.xml; business and support maps are not read", async () => {
  const { svc, asked } = service();
  assert.deepEqual((await svc.search("galaxy s26")).hits.map((h) => h.family), ["galaxy-s26", "galaxy-s26-ultra"]);
  assert.equal((await svc.search("S26 Ultra")).hits[0]?.buyUrl, `${CA_FR_ROOT}smartphones/galaxy-s26-ultra/buy/`);
  assert.equal((await svc.search("galaxy z fold8")).hits[0]?.family, "galaxy-z-fold8", "home page link");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.match(flip9.note ?? "", /No https:\/\/www\.samsung\.com\/ca_fr\/ family matches/);
  assert.ok(flip9.didYouMean?.includes("galaxy-z-flip8"));
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/);
  assert.deepEqual(asked.slice(0, 5), [`${CA_FR_ROOT}sitemap.xml`, `${CA_FR_ROOT}b2c-sitemap.xml`, `${CA_FR_ROOT}top_sitemap.xml`, `${CA_FR_ROOT}im-sitemap.xml`, CA_FR_ROOT], "business and support maps are not read");
});

test("ca_fr search: French words map to slug words", async () => {
  const { svc } = service();
  assert.equal((await svc.search("Tablette")).hits.length, 0, "no tablet family in the fixture index");
  const watch = await svc.search("Montre");
  assert.equal(watch.hits[0]?.family, "galaxy-watch8");
  const buds = await svc.search("Écouteurs");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
});

test("ca_fr getProduct: Flip8 Menthe is priced at both storages; CAD before tax; trade-in headline 738 $", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${CA_FR_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.priceTaxIncluded, false);
  assert.equal(p.tradeInDiscountPrice, "738");
  assert.equal(p.eipUse, "Y");
  assert.equal(p.eipMonth, "36");
  const tradein = p.services.find((s) => s.serviceType === "TRADE-IN")!;
  assert.match(tradein.optionItems?.[0]?.title ?? "", /Éco\. jusqu’à 738 \$ sur le Galaxy Z Flip8/, "the trade-in service states the headline maximum, not a device quote");
  assert.equal(p.products.length, 8);
  const mint256 = p.products.find((s) => s.modelCode === "SM-F776WLGAXAC")!;
  assert.deepEqual(mint256.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Menthe"]);
  assert.equal(mint256.live?.price?.value, 1549.99);
  assert.equal(mint256.live?.price?.currencyIso, "CAD");
  assert.deepEqual(mint256.live?.taxInfos, [], "CA prices are before sales tax");
  assert.equal(mint256.live?.stock?.stockLevelStatus, "inStock");
  const mint512 = p.products.find((s) => s.modelCode === "SM-F776WLGEXAC")!;
  assert.equal(mint512.live?.price?.value, 1829.99);
  assert.equal(SAMSUNG_CA_FR_NAMESPACE.name, "samsung_ca_fr");
});

test("ca_fr getProduct: S26 Ultra 1TB is priced only for Noir; unpriced colours kept", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(p.products.length, 15);
  assert.ok(p.products.every((s) => /^SM-S948W[A-Z0-9]+XAC$/.test(s.modelCode)), "unlocked XAC SKUs only");
  const black1tb = p.products.find((s) => s.modelCode === "SM-S948WZKFXAC")!;
  assert.deepEqual(black1tb.optionMappings.map((m) => m.displayName), ["Galaxy S26 Ultra", "1 TB｜16 GB", "Noir"]);
  assert.equal(black1tb.live?.price?.value, 2849.99);
  assert.deepEqual(black1tb.live?.taxInfos, [], "CA prices are before sales tax");
  const unpriced = p.products.filter((s) => s.price === undefined).map((s) => s.modelCode).sort();
  assert.deepEqual(unpriced, ["SM-S948WLBFXAC", "SM-S948WZDFXAC", "SM-S948WZSFXAC", "SM-S948WZVFXAC"]);
  const silver = p.products.find((s) => s.modelCode === "SM-S948WZSAXAC")!;
  assert.equal(silver.optionMappings[2]?.displayName, "Ombre argent", "<br /> tags removed");
});

test("ca_fr getProduct: S26 page also sells S26+ and S26 FE as model options", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(p.products.length, 26);
  const s26 = p.products.find((s) => s.modelCode === "SM-S942WZSEXAC")!;
  assert.deepEqual(s26.optionMappings.map((m) => m.displayName), ["Galaxy S26", "256 GB｜12 GB", "Ombre argent"]);
  assert.equal(s26.live?.price?.value, 1399.99);
  const plus = p.products.find((s) => s.modelCode === "SM-S947WZSAXAC")!;
  assert.deepEqual(plus.optionMappings.map((m) => m.displayName), ["Galaxy S26+", "256 GB｜12 GB", "Ombre argent"]);
  assert.equal(plus.live?.price?.value, 1679.99);
  const fe = p.products.find((s) => s.modelCode === "SM-S741WZVEXAC")!;
  assert.deepEqual(fe.optionMappings.map((m) => m.displayName), ["Galaxy S26 FE", "256 GB ｜ 8GB", "Bleuet"]);
  assert.equal(fe.live?.price?.value, 1189.99);
});

test("ca_fr getProduct: a family with no buy page is unknown_family with near slugs", async () => {
  const { svc } = service();
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && (e.didYouMean ?? []).includes("galaxy-z-flip8"));
});

test("ca_fr per-SKU pages: search by name or model code, read schema.org offer and Toko live", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576WDBAXAC", "SM-A576WDBFXAC"]);
  assert.deepEqual((await svc.searchSkuPages("SM-S741W")).map((h) => h.modelCode).sort(), ["SM-S741WLGAXAC", "SM-S741WLGEXAC", "SM-S741WZKAXAC", "SM-S741WZKEXAC", "SM-S741WZVAXAC", "SM-S741WZVEXAC"], "S26 FE listed twice (sitemap, home) comes back once");
  assert.equal((await svc.searchSkuPages("galaxy a17")).length, 1);
  assert.deepEqual(await svc.searchSkuPages("galaxy a58"), []);
  const a57 = await svc.getSkuPage("sm-a576wdbaxac");
  assert.equal(a57.name, "Galaxy A57 5G");
  assert.equal(a57.url, `${CA_FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-8gb-sm-a576wdbaxac/`);
  assert.deepEqual({ price: a57.offers?.price, currency: a57.offers?.priceCurrency }, { price: "779.99", currency: "CAD" });
  assert.equal(a57.live?.price?.value, 779.99);
  assert.equal(a57.live?.stock?.stockLevelStatus, "inStock");
  const a17 = await svc.getSkuPage("SM-A176WZKAXAC");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual({ price: a17.offers?.price, currency: a17.offers?.priceCurrency }, { price: "379.99", currency: "CAD" });
  assert.equal(a17.live?.price?.value, 379.99);
  assert.equal(a17.live?.stock?.stockLevelStatus, "inStock");
  await assert.rejects(svc.getSkuPage("SM-A576WZZZXAC"), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && (e.didYouMean ?? []).includes("SM-A576WDBAXAC"));
  assert.throws(() => parseSkuPage("<html></html>", "x"), /no schema.org Product/);
  assert.equal(parseSkuPage(fixture("ca_fr-sku-sm-a576wdbaxac.html")).sku, "SM-A576WDBAXAC");
});

test("ca_fr extension: four replay-safe tools, no trade-in; servicesv2, cart and the exchange API are not reachable", async () => {
  const ext = createCaFrSamsungExtension({ fetch: routedFetch(caFrRoutes()).fetch });
  assert.equal(ext.name, "samsung_ca_fr");
  const { svc } = service();
  const tools = createCaFrSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_ca_fr_search", "samsung_ca_fr_get_product", "samsung_ca_fr_search_sku_pages", "samsung_ca_fr_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[3].execute({ modelCode: "SM-A576WDBAXAC" }, undefined as never, {} as never);
  assert.equal((out.structuredOutput as { offers: { price: string } }).offers.price, "779.99");
  const miss = await tools[1].execute({ family: "galaxy-z-flip9" }, undefined as never, {} as never);
  assert.equal((miss.structuredOutput as { error: { code: string } }).error.code, "unknown_family");
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ca_fr/servicesv2/getSimpleProductsInfo?productCodes=SM-A576WDBAXAC",
    "https://shop.samsung.com/ca_fr/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ca_fr/carts",
    "https://p1.ecom.samsung.com/v1/exchange/api/can/trade-in/sku-devices/ca_fr/SM-F776WLGAXAC",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
