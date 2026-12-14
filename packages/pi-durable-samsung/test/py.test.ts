import { test } from "node:test";
import assert from "node:assert/strict";
import { createPySamsungExtension, createPySamsungTools, PySamsungService, SAMSUNG_PY_NAMESPACE } from "../src/markets/py/index.ts";
import { MAGENTO_SITES } from "../src/platforms/magento/site.ts";
import { PY_SHOP, pyRoutes, routedFetch } from "./fake-magento.ts";

function service(routes = pyRoutes()) {
  const f = routedFetch(routes);
  return { svc: new PySamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-15T00:00:00Z") }), asked: f.asked };
}

test("py product index: the shop home page lists 14 phones (non-phones filtered, duplicates deduped)", async () => {
  const { svc } = service();
  const idx = await svc.products();
  assert.deepEqual(idx.products.map((p) => p.linkText), [
    "galaxy-a35-5g-128gb",
    "galaxy-a36-5g-6gb-128gb-py",
    "galaxy-a36-5g-8gb-256gb",
    "galaxy-a56-5g-8gb-256gb-py",
    "galaxy-s24-5g-256-gb",
    "galaxy-s25-5g-256gb-py",
    "galaxy-s25-plus-5g-256gb-py",
    "galaxy-s25-plus-5g-512gb-py",
    "galaxy-s25-ultra-5g-256gb-py",
    "galaxy-s25-ultra-5g-512gb-py",
    "galaxy-z-flip7-5g-512gb-py",
    "galaxy-z-flip7-fe-5g-256gb-py",
    "galaxy-z-fold7-5g-512gb-py",
    "galaxy-zfold6-5g-512-gb",
  ]);
  assert.equal(MAGENTO_SITES.py.currency, "PYG");
  assert.equal(MAGENTO_SITES.py.tradeIn.kind, "none");
});

test("py search: s25 and flip7 resolve; s26 is not sold; model codes resolve from the index", async () => {
  const { svc } = service();
  const s25 = await svc.search("Galaxy S25 256GB");
  assert.ok(s25.hits.some((h) => h.linkText === "galaxy-s25-5g-256gb-py"));
  const s26 = await svc.search("galaxy s26");
  assert.deepEqual(s26.hits, []);
  const code = await svc.search("SM-S931BDBKLTY");
  assert.deepEqual(code.hits.map((h) => h.linkText), ["galaxy-s25-5g-256gb-py"]);
});

test("py getProduct: S25 256 GB is Gs. 6,625,999.6 (list 7,939,999.1), Sin Stock, AEC.SUPER colours, no trade-in", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-s25-5g-256gb-py" });
  assert.equal(p.url, `${PY_SHOP}galaxy-s25-5g-256gb-py.html`);
  assert.equal(p.currency, "PYG");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeIn, undefined);
  assert.deepEqual(p.colors, ["Icy Blue", "Silver Shadow", "Mint", "Navy"]);
  const sku = p.products[0]!;
  assert.deepEqual([sku.modelCode, sku.storage, sku.price, sku.listPrice, sku.isAvailable, sku.availableQuantity], ["SM-S931BDBKLTY", "256 GB", 6625999.6, 7939999.1, false, 0]);
  assert.equal(sku.installments, undefined);
  const flip7 = await svc.getProduct({ family: "galaxy-z-flip7-5g-512gb-py" });
  assert.deepEqual([flip7.products[0]!.price, flip7.products[0]!.listPrice], [9644999.1, 9644999.1]);
  assert.deepEqual(flip7.colors, ["Jet black", "Blue shadow"]);
  await assert.rejects(svc.getProduct({ family: "galaxy-s26-5g-256gb-py" }), (e: { code?: string }) => e.code === "unknown_family");
});

test("py getTradeIn: no program, declared none — no_data, never an invented quote", async () => {
  const { svc } = service();
  await assert.rejects(svc.getTradeIn({ family: "galaxy-s25-5g-256gb-py", device: "Galaxy S24 256 GB" }), (e: { code?: string; message?: string }) => e.code === "no_data" && /trade-in_no/.test(e.message ?? ""));
});

test("py getSkuPage: S25 Ultra by model code is Gs. 9,900,000 PYG, OutOfStock", async () => {
  const { svc } = service();
  const page = await svc.getSkuPage("SM-S938BZBJLTY");
  assert.deepEqual([page.modelCode, page.url, page.offers.price, page.offers.priceCurrency, page.offers.availability], ["SM-S938BZBJLTY", `${PY_SHOP}galaxy-s25-ultra-5g-256gb-py.html`, 9900000, "PYG", "OutOfStock"]);
});

test("py extension: three replay-safe tools (no trade-in tool); other views are not reachable", async () => {
  const ext = createPySamsungExtension({ fetch: routedFetch(pyRoutes()).fetch });
  assert.equal(ext.name, "samsung_py");
  assert.match(SAMSUNG_PY_NAMESPACE.instructions, /PYG/);
  assert.match(SAMSUNG_PY_NAMESPACE.instructions, /no trade-in program/);
  const { svc } = service();
  const tools = createPySamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_py_search", "samsung_py_get_product", "samsung_py_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/py/products?productCodes=SM-S931BDBKLTY&fields=SIMPLE_INFO",
    "https://shop.samsung.com/latin/ecu/ec/galaxy-s26-5g-512gb-ec.html",
    "https://shop.samsung.com/latin/uy/galaxy-s25-5g-256gb.html",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
