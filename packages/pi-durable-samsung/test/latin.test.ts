import { test } from "node:test";
import assert from "node:assert/strict";
import { createLatinSamsungExtension, createLatinSamsungTools, LatinSamsungService, SAMSUNG_LATIN_NAMESPACE } from "../src/markets/latin/index.ts";
import { productIndex } from "../src/platforms/magento/products.ts";
import { MAGENTO_SITES } from "../src/platforms/magento/site.ts";
import { EC_SHOP, latinRoutes, routedFetch } from "./fake-magento.ts";

function service(routes = latinRoutes()) {
  const f = routedFetch(routes);
  return { svc: new LatinSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-13T09:00:00Z") }), asked: f.asked };
}

test("latin product index: the Ecuador smartphones category lists 10 phones; S26 and S26+ are distinct slugs", async () => {
  const { svc } = service();
  const idx = await svc.products();
  assert.deepEqual(idx.products.map((p) => p.linkText), [
    "galaxy-a27-5g-8gb-256gb",
    "galaxy-a36-5g-256gb-enterprise-edition",
    "galaxy-a37-5g-8gb-256gb",
    "galaxy-a57-5g-12gb-256gb",
    "galaxy-s26-5g-512gb",
    "galaxy-s26-5g-512gb-ec",
    "galaxy-s26-ultra-5g-512gb",
    "galaxy-z-flip8-256gb",
    "galaxy-z-fold8-256gb",
    "galaxy-z-fold8-ultra-512gb",
  ]);
  assert.equal(idx.products.find((p) => p.linkText === "galaxy-s26-5g-512gb-ec")?.modelCode, "SM-S942BZKUGTO");
  assert.equal(idx.products.find((p) => p.linkText === "galaxy-s26-5g-512gb")?.modelCode, "SM-S947BZKKGTO");
  assert.deepEqual(MAGENTO_SITES.latin.tradeIn, {
    kind: "table",
    program: "Eco Canje",
    reason: "per-device values in the PDP's Rapicart trade-in table (164 devices on the S26/S26+/S26 Ultra/A57/A37 PDPs; no table on the Flip8/Fold8/Fold8 Ultra/A27 PDPs); the Eco Canje program page carries no device-value table and GPV sku-devices ecu/ec and gbr/ec are 404s",
  });
  assert.deepEqual(productIndex([]).products, []);
});

test("latin search: bare S26 means the base S26, plus means the S26+; flip9/a17 are not sold; model codes resolve", async () => {
  const { svc, asked } = service();
  const s26 = await svc.search("Galaxy S26");
  assert.deepEqual(s26.hits.map((h) => h.linkText), ["galaxy-s26-5g-512gb-ec"]);
  const plus = await svc.search("galaxy s26 plus");
  assert.deepEqual(plus.hits.map((h) => h.linkText), ["galaxy-s26-5g-512gb"]);
  const plusSign = await svc.search("S26+ 512GB");
  assert.deepEqual(plusSign.hits.map((h) => h.linkText), ["galaxy-s26-5g-512gb"]);
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8-256gb");
  const a17 = await svc.search("galaxy a17");
  assert.deepEqual(a17.hits, []);
  // "galaxy" is a stop word, so the only scored token is "a17" and no slug shares it: no didYouMean, only the note.
  assert.match(a17.note ?? "", /galaxy a17/);
  assert.equal(a17.didYouMean, undefined);
  const code = await svc.search("SM-S947BZKKGTO");
  assert.deepEqual(code.hits.map((h) => h.linkText), ["galaxy-s26-5g-512gb"]);
  const unknown = await svc.search("SM-F776BZKMARO");
  assert.deepEqual(unknown.hits, []);
  assert.match(unknown.note ?? "", /SM-F776BZKMARO/);
  assert.deepEqual(asked.slice(0, 1), [`${EC_SHOP}shop/smartphones.html`]);
});

test("latin getProduct: S26 Ultra 512 GB 'Sky Black' is in stock at $1,555.00 (list $2,024.99), 15x $103.67, 164-device trade-in table", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-s26-ultra-5g-512gb" });
  assert.equal(p.url, `${EC_SHOP}galaxy-s26-ultra-5g-512gb.html`);
  assert.equal(p.currency, "USD");
  assert.equal(p.priceTaxIncluded, true);
  assert.deepEqual(p.tradeIn, { program: "Eco Canje", deviceCount: 6 });
  assert.deepEqual(p.colors, ["White", "Black", "Cobalt Violet", "Sky Blue"]);
  assert.equal(p.products.length, 1);
  const sku = p.products[0]!;
  assert.deepEqual([sku.modelCode, sku.color, sku.storage, sku.price, sku.listPrice, sku.isAvailable, sku.availableQuantity], ["SM-S948BZKKGTO", "Sky Black", "512 GB", 1554.9955, 2024.989, true, 1]);
  assert.deepEqual(sku.installments, { count: 15, value: 103.67 });
  const blackOnly = await svc.getProduct({ family: "galaxy-s26-ultra-5g-512gb" }, { filter: { color: "sky black" } });
  assert.equal(blackOnly.products.length, 1);
  await assert.rejects(svc.getProduct({ family: "galaxy-s26-ultra-5g-512gb" }, { filter: { color: "Rosa" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["White", "Black", "Cobalt Violet", "Sky Blue"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8-256gb");
});

test("latin getProduct: S26 512 GB Black is $1,089.99 (list $1,464.98), 15x $72.67; Flip8 256 GB is $1,399.99 with dotted colour labels and no trade-in table", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26-5g-512gb-ec" });
  const sku = s26.products[0]!;
  assert.deepEqual([sku.modelCode, sku.color, sku.price, sku.listPrice, sku.isAvailable], ["SM-S942BZKUGTO", "Black", 1089.993, 1464.985, true]);
  assert.deepEqual(sku.installments, { count: 15, value: 72.67 });
  const flip8 = await svc.getProduct({ family: "galaxy-z-flip8-256gb" });
  assert.deepEqual([flip8.products[0]!.modelCode, flip8.products[0]!.color, flip8.products[0]!.price, flip8.products[0]!.listPrice], ["SM-F776BZKJGTO", "Graphite", 1399.987, 1599.995]);
  assert.deepEqual(flip8.colors, ["Graphite.", "Cream.", "Pink.."]);
  assert.deepEqual(flip8.tradeIn, { program: "Eco Canje" });
});

test("latin getProduct: A57 5G 12 GB 256 GB is $639.99 (list $769.99), 15x $42.67, Awesome Gray", async () => {
  const { svc } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g-12gb-256gb" });
  assert.deepEqual([a57.products[0]!.modelCode, a57.products[0]!.color, a57.products[0]!.storage, a57.products[0]!.price, a57.products[0]!.listPrice], ["SM-A576BZAGGTO", "Awesome Gray", "256 GB", 639.9865, 769.994]);
  assert.deepEqual(a57.products[0]!.installments, { count: 15, value: 42.67 });
  assert.deepEqual(a57.colors, ["Awesome Navy", "Awesome IceBlue", "Awesome Lilac", "Awesome Gray"]);
});

test("latin getTradeIn: S24 Ultra 256 GB towards the S26 Ultra is $307 + $200 bonus; Flip8 has no table", async () => {
  const { svc } = service();
  const q = await svc.getTradeIn({ family: "galaxy-s26-ultra-5g-512gb", device: "Galaxy S24 Ultra 256 GB" });
  assert.deepEqual([q.device, q.brand, q.priceTradeIn, q.uniqueBonus, q.currency], ["Galaxy S24 ULTRA 256 GB", "Samsung", 307, 200, "USD"]);
  const s23 = await svc.getTradeIn({ family: "galaxy-s26-5g-512gb-ec", device: "s23 256" });
  assert.deepEqual([s23.device, s23.priceTradeIn, s23.uniqueBonus], ["Galaxy S23 256 GB", 140, 130]);
  await assert.rejects(svc.getTradeIn({ family: "galaxy-z-flip8-256gb", device: "Galaxy S24 Ultra 256 GB" }), (e: { code?: string }) => e.code === "no_data");
  await assert.rejects(svc.getTradeIn({ family: "galaxy-s26-ultra-5g-512gb", device: "Galaxy S26 Ultra 512 GB" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && (e.didYouMean?.length ?? 0) > 0);
});

test("latin getSkuPage: S26 512 GB by model code is $1,089.99 in stock; unknown code suggests near codes", async () => {
  const { svc } = service();
  const page = await svc.getSkuPage("SM-S942BZKUGTO");
  assert.deepEqual([page.modelCode, page.url, page.offers.price, page.offers.priceCurrency, page.offers.availability], ["SM-S942BZKUGTO", `${EC_SHOP}galaxy-s26-5g-512gb-ec.html`, 1089.993, "USD", "InStock"]);
  assert.deepEqual(page.installments, { count: 15, value: 72.67 });
  await assert.rejects(svc.getSkuPage("SM-S942BZKXXXX"), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && (e.didYouMean?.includes("SM-S942BZKUGTO") ?? false));
});

test("latin extension: four replay-safe tools; Toko and other markets are not reachable", async () => {
  const ext = createLatinSamsungExtension({ fetch: routedFetch(latinRoutes()).fetch });
  assert.equal(ext.name, "samsung_latin");
  assert.match(SAMSUNG_LATIN_NAMESPACE.instructions, /IVA/);
  assert.match(SAMSUNG_LATIN_NAMESPACE.instructions, /Eco Canje/);
  assert.match(SAMSUNG_LATIN_NAMESPACE.instructions, /not sold in the Ecuador store/);
  const { svc } = service();
  const tools = createLatinSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_latin_search", "samsung_latin_get_product", "samsung_latin_get_trade_in", "samsung_latin_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-s26-5g-512gb-ec", color: "black" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.map((p) => p.modelCode), ["SM-S942BZKUGTO"]);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/latin/products?productCodes=SM-S942BZKUGTO&fields=SIMPLE_INFO",
    "https://www.samsung.com/br/smartphones/galaxy-s26/buy/",
    "https://shop.samsung.com/ar/galaxy-s26-ultra/p",
    "https://shop.samsung.com/latin/pa/galaxy-s26-5g-512gb.html",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
