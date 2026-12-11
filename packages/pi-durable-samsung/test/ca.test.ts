import { test } from "node:test";
import assert from "node:assert/strict";
import { createCaSamsungExtension, createCaSamsungTools, CaSamsungService } from "../src/markets/ca/index.ts";
import { parseSkuPage } from "../src/platforms/aem-toko/sku-page.ts";
import { CA_ROOT, caRoutes, fixture, routedFetch } from "./fake-aem-toko.ts";

function service(routes = caRoutes()) {
  const f = routedFetch(routes);
  return { svc: new CaSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T00:00:00Z") }), asked: f.asked };
}

test("ca search: family buy pages come from top_sitemap.xml; business and support maps are not read", async () => {
  const { svc, asked } = service();
  assert.deepEqual((await svc.search("galaxy s26")).hits.map((h) => h.family), ["galaxy-s26", "galaxy-s26-ultra"]);
  assert.equal((await svc.search("S26 Ultra")).hits[0]?.buyUrl, `${CA_ROOT}smartphones/galaxy-s26-ultra/buy/`);
  assert.equal((await svc.search("galaxy z fold8")).hits[0]?.family, "galaxy-z-fold8", "home page link");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.match(flip9.note ?? "", /No https:\/\/www\.samsung\.com\/ca\/ family matches/);
  assert.ok(flip9.didYouMean?.includes("galaxy-z-flip8"));
  assert.deepEqual(asked, [`${CA_ROOT}sitemap.xml`, `${CA_ROOT}b2c-sitemap.xml`, `${CA_ROOT}top_sitemap.xml`, `${CA_ROOT}im-sitemap.xml`, CA_ROOT]);
});

test("ca getProduct: CAD SKUs from BC_GROUP, Toko live price for priced SKUs only, unpriced 1TB colours kept", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(p.siteCode, "ca");
  assert.equal(p.products.length, 15);
  assert.ok(p.products.every((s) => /^SM-S948W[A-Z0-9]+XAC$/.test(s.modelCode)), "unlocked XAC SKUs only");
  const black1tb = p.products.find((s) => s.modelCode === "SM-S948WZKFXAC")!;
  assert.deepEqual(black1tb.optionMappings.map((m) => m.displayName), ["Galaxy S26 Ultra", "1 TB｜16 GB", "Black"]);
  assert.equal(black1tb.live?.price?.currencyIso, "CAD");
  assert.equal(black1tb.live?.price?.value, 2849.99);
  assert.deepEqual(black1tb.live?.taxInfos, [], "CA prices are before sales tax");
  const unpriced = p.products.filter((s) => s.price === undefined).map((s) => s.modelCode).sort();
  assert.deepEqual(unpriced, ["SM-S948WLBFXAC", "SM-S948WZDFXAC", "SM-S948WZSFXAC", "SM-S948WZVFXAC"]);
  assert.ok(unpriced.every((c) => !asked.find((u) => u.includes("/products?"))!.includes(c)), "unpriced SKUs are not sent to Toko");
  const silver = p.products.find((s) => s.modelCode === "SM-S948WZSAXAC")!;
  assert.equal(silver.optionMappings[2]?.displayName, "Silver Shadow", "<br /> tags removed");
});

test("ca getProduct: a family with no buy page is unknown_family with near slugs", async () => {
  const { svc } = service();
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && (e.didYouMean ?? []).includes("galaxy-z-flip8"));
});

test("ca per-SKU pages: search by name or model code, read schema.org offer and Toko live", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576WDBAXAC", "SM-A576WDBFXAC"]);
  assert.deepEqual((await svc.searchSkuPages("SM-S741W")).map((h) => h.modelCode), ["SM-S741WLGAXAC", "SM-S741WZKEXAC"], "S26 FE listed twice (sitemap, home) comes back once");
  assert.equal((await svc.searchSkuPages("s26 fe"))[0]?.name, "Galaxy S26 FE Pistachio 128GB");
  assert.deepEqual(await svc.searchSkuPages("galaxy a58"), []);
  const a57 = await svc.getSkuPage("sm-a576wdbaxac");
  assert.equal(a57.name, "Galaxy A57 5G");
  assert.equal(a57.url, `${CA_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-8gb-sm-a576wdbaxac/`);
  assert.deepEqual({ price: a57.offers?.price, currency: a57.offers?.priceCurrency }, { price: "779.99", currency: "CAD" });
  assert.equal(a57.live?.price?.value, 779.99);
  assert.equal(a57.live?.stock?.stockLevelStatus, "inStock");
  await assert.rejects(svc.getSkuPage("SM-A576WZZZXAC"), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && (e.didYouMean ?? []).includes("SM-A576WDBAXAC"));
  assert.throws(() => parseSkuPage("<html></html>", "x"), /no schema.org Product/);
  assert.equal(parseSkuPage(fixture("ca-sku-sm-a576wdbaxac.html")).sku, "SM-A576WDBAXAC");
});

test("ca extension: four replay-safe tools, no trade-in; servicesv2, cart and the exchange API are not reachable", async () => {
  const ext = createCaSamsungExtension({ fetch: routedFetch(caRoutes()).fetch });
  assert.equal(ext.name, "samsung_ca");
  const { svc } = service();
  const tools = createCaSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_ca_search", "samsung_ca_get_product", "samsung_ca_search_sku_pages", "samsung_ca_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[3].execute({ modelCode: "SM-A576WDBAXAC" }, undefined as never, {} as never);
  assert.equal((out.structuredOutput as { offers: { price: string } }).offers.price, "779.99");
  const miss = await tools[1].execute({ family: "galaxy-z-flip9" }, undefined as never, {} as never);
  assert.equal((miss.structuredOutput as { error: { code: string } }).error.code, "unknown_family");
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ca/servicesv2/getSimpleProductsInfo?productCodes=SM-A576WDBAXAC",
    "https://shop.samsung.com/ca/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ca/carts",
    "https://p1.ecom.samsung.com/v1/exchange/api/can/trade-in/sku-devices/ca/SM-F776WLGAXAC",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
