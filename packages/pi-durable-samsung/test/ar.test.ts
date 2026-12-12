import { test } from "node:test";
import assert from "node:assert/strict";
import { createArSamsungExtension, createArSamsungTools, ArSamsungService, SAMSUNG_AR_NAMESPACE } from "../src/markets/ar/index.ts";
import { productIndex } from "../src/platforms/vtex/products.ts";
import { VTEX_SITES } from "../src/platforms/vtex/site.ts";
import { AR_SHOP, arRoutes, routedFetch } from "./fake-vtex.ts";

function service(routes = arRoutes()) {
  const f = routedFetch(routes);
  return { svc: new ArSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T09:28:00Z") }), asked: f.asked };
}

test("ar product index: sitemap URLs carry no /ar/ segment and are rewritten to the shopRoot form; bundles are not products", () => {
  const idx = productIndex([
    "https://shop.samsung.com/galaxy-s26-ultra/p",
    "https://shop.samsung.com/galaxy-s26-/p",
    "https://shop.samsung.com/galaxy-a57-5g-256gb-mais-watch-ultra2-47mm-lte-titanio-negro/p",
    "https://shop.samsung.com/capa-silicone-galaxy-s26/p",
    "https://shop.samsung.com/galaxy-z-flip7/p",
  ], VTEX_SITES.ar);
  assert.deepEqual(idx.products.map((p) => p.linkText), ["capa-silicone-galaxy-s26", "galaxy-s26-", "galaxy-s26-ultra", "galaxy-z-flip7"]);
  assert.equal(idx.products.find((p) => p.linkText === "galaxy-s26-ultra")?.url, `${AR_SHOP}galaxy-s26-ultra/p`);
  assert.equal(VTEX_SITES.ar.account, "samsungar");
  assert.deepEqual(VTEX_SITES.ar.tradeIn, { kind: "notice", program: "Plan Canje", reason: "per-device values only appear in the interactive Plan Canje flow (/plan-canje); the catalog carries only a general text_shelf maximum saving percentage, and there is no public per-device quote endpoint" });
});

test("ar search: s26 lists both storages and the S26+; flip8/flip9 are not sold; model codes resolve (S26+ only by code)", async () => {
  const { svc, asked } = service();
  const s26 = await svc.search("Galaxy S26");
  assert.deepEqual(s26.hits.slice(0, 3).map((h) => h.linkText), ["galaxy-s26", "galaxy-s26-", "galaxy-s26-fe"]);
  assert.equal(s26.hits[0]?.url, `${AR_SHOP}galaxy-s26/p`);
  const flip8 = await svc.search("galaxy z flip8");
  assert.deepEqual(flip8.hits, []);
  assert.equal(flip8.didYouMean?.[0], "galaxy-z-flip7");
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  const plus = await svc.search("galaxy s26 plus");
  assert.ok(plus.hits.length > 0 && plus.hits.every((h) => h.linkText.startsWith("care-plus-")), "the S26+ slug has no 'plus' word, so a name search returns only Care+ accessories, not the phone");
  assert.equal(plus.hits.some((h) => h.linkText === "galaxy-s26-"), false);
  const code = await svc.search("SM-S947BZKLARO");
  assert.deepEqual(code.hits.map((h) => h.linkText), ["galaxy-s26-"]);
  const unknown = await svc.search("SM-F776BZKMARO");
  assert.deepEqual(unknown.hits, []);
  const plegable = await svc.search("celular plegable");
  assert.equal(plegable.hits[0]?.linkText, "galaxy-z-flip7");
  assert.deepEqual(asked.slice(0, 2), [`${AR_SHOP}sitemap.xml`, `${AR_SHOP}sitemap/product-0.xml`], "the bare-host product sitemap loc is rewritten to the shopRoot form before fetching");
});

test("ar getProduct: S26 Ultra 512 GB Black is out of stock at $3.099.999 (list $3.799.999); 256 GB is in stock with 24x installments; Plan Canje up to 44%", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(p.url, `${AR_SHOP}galaxy-s26-ultra/p`);
  assert.equal(p.currency, "ARS");
  assert.equal(p.priceTaxIncluded, true);
  assert.deepEqual(p.tradeIn, { program: "Plan Canje", maxSavingPercent: 44, currency: "ARS" });
  assert.equal(p.products.length, 4);
  const black512 = p.products.find((s) => s.modelCode === "SM-S948BZKMARO")!;
  assert.deepEqual([black512.color, black512.storage, black512.price, black512.listPrice, black512.isAvailable, black512.availableQuantity, black512.pixPrice], ["Black", "512 GB", 3099999, 3799999, false, 0, undefined]);
  const black256 = p.products.find((s) => s.modelCode === "SM-S948BZKLARO")!;
  assert.deepEqual([black256.price, black256.listPrice, black256.isAvailable, black256.availableQuantity], [2899999, 3499999, true, 99999]);
  assert.deepEqual(black256.installments, { count: 24, value: 120833.29 });
  const blackOnly = await svc.getProduct({ family: "galaxy-s26-ultra" }, { filter: { color: "black" } });
  assert.deepEqual(blackOnly.products.map((s) => s.modelCode), ["SM-S948BZKLARO", "SM-S948BZKMARO", "SM-S948BZKVARO"]);
  assert.equal(blackOnly.skuCount, 4);
  await assert.rejects(svc.getProduct({ family: "galaxy-s26-ultra" }, { filter: { color: "Rosa" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Black", "Sky Blue"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip7");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string }) => e.code === "unknown_family");
});

test("ar getProduct: S26 256 GB Black is in stock at $2.329.999; S26+ (galaxy-s26-) 256 GB is $2.999.999, all colours in stock", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  const black256 = s26.products.find((s) => s.modelCode === "SM-S942BZKMARO")!;
  assert.deepEqual([black256.price, black256.listPrice, black256.isAvailable, black256.availableQuantity], [2329999, 2329999, true, 99999]);
  assert.deepEqual(s26.products.filter((s) => s.isAvailable).map((s) => s.modelCode), ["SM-S942BZKVARO", "SM-S942BZKMARO"]);
  assert.deepEqual(s26.tradeIn, { program: "Plan Canje", maxSavingPercent: 47, currency: "ARS" });
  const plus = await svc.getProduct({ family: "galaxy-s26-" });
  assert.equal(plus.name, "Galaxy S26+");
  assert.deepEqual(plus.products.map((s) => [s.modelCode, s.price, s.isAvailable]), [
    ["SM-S947BZVMARO", 3549999, true],
    ["SM-S947BZWMARO", 3549999, true],
    ["SM-S947BZKMARO", 3549999, true],
    ["SM-S947BZKLARO", 2999999, true],
    ["SM-S947BZVLARO", 2999999, true],
    ["SM-S947BLBLARO", 2999999, true],
  ]);
});

test("ar getProduct: S26 FE 256 GB is $1.999.999 in all three colours; Flip7 512 GB is $2.399.999, all colours out of stock", async () => {
  const { svc } = service();
  const fe = await svc.getProduct({ family: "galaxy-s26-fe" });
  assert.deepEqual(fe.products.map((s) => [s.modelCode, s.price, s.isAvailable]), [
    ["SM-S741BZKMARO", 1999999, true],
    ["SM-S741BZVMARO", 1999999, true],
    ["SM-S741BLGMARO", 1999999, true],
  ]);
  assert.deepEqual(fe.tradeIn, { program: "Plan Canje", maxSavingPercent: 40, currency: "ARS" });
  const flip7 = await svc.getProduct({ family: "galaxy-z-flip7" });
  assert.deepEqual(flip7.products.map((s) => [s.modelCode, s.price, s.isAvailable]), [
    ["SM-F766BZKKARO", 2399999, false],
    ["SM-F766BZRKARO", 2399999, false],
    ["SM-F766BDBKARO", 2399999, false],
    ["SM-F766BLGKARO", 2399999, false],
  ]);
});

test("ar getProduct: A57 5G 256 GB is $1.499.999, Lilac out of stock; A17 5G 256 GB is $1.049.999; the 4G A17 128 GB is $499.999 (list $579.999) with no Plan Canje notice", async () => {
  const { svc } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.deepEqual(a57.products.map((s) => [s.modelCode, s.price, s.isAvailable]), [
    ["SM-A576BDBNARO", 1499999, true],
    ["SM-A576BZANARO", 1499999, true],
    ["SM-A576BZVNARO", 1499999, false],
    ["SM-A576BLBNARO", 1499999, true],
  ]);
  const a17g = await svc.getProduct({ family: "galaxy-a17-5g" });
  assert.deepEqual(a17g.products.map((s) => [s.modelCode, s.price, s.isAvailable]), [
    ["SM-A176BZKTARO", 1049999, true],
    ["SM-A176BZATARO", 1049999, true],
    ["SM-A176BZBZARO", 1049999, true],
  ]);
  const a17 = await svc.getProduct({ family: "galaxy-a17" });
  assert.deepEqual(a17.products.map((s) => [s.modelCode, s.price, s.listPrice, s.isAvailable]), [
    ["SM-A175FLBRARO", 499999, 579999, true],
    ["SM-A175FZARARO", 499999, 579999, true],
    ["SM-A175FZKRARO", 499999, 579999, true],
  ]);
  assert.equal(a17.tradeIn, undefined, "the 4G A17 catalog carries no text_shelf Plan Canje line");
});

test("ar extension: two replay-safe tools, no trade-in; Toko and other markets are not reachable", async () => {
  const ext = createArSamsungExtension({ fetch: routedFetch(arRoutes()).fetch });
  assert.equal(ext.name, "samsung_ar");
  assert.match(SAMSUNG_AR_NAMESPACE.instructions, /IVA \(21 %\) embedded/);
  assert.match(SAMSUNG_AR_NAMESPACE.instructions, /Plan Canje/);
  assert.match(SAMSUNG_AR_NAMESPACE.instructions, /not sold in Argentina/);
  const { svc } = service();
  const tools = createArSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_ar_search", "samsung_ar_get_product"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-s26-ultra", color: "sky blue" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.map((p) => p.modelCode), ["SM-S948BLBLARO"]);
  assert.equal(VTEX_SITES.ar.account, "samsungar");
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ar/products?productCodes=SM-S948BZKMARO&fields=SIMPLE_INFO",
    "https://www.samsung.com/br/smartphones/galaxy-s26/buy/",
    "https://shop.samsung.com/br/galaxy-s26-ultra/p",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
