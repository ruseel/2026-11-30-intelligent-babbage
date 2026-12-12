import { test } from "node:test";
import assert from "node:assert/strict";
import { createIeSamsungExtension, createIeSamsungTools, IeSamsungService, SAMSUNG_IE_NAMESPACE } from "../src/markets/ie/index.ts";
import { productIndex } from "../src/platforms/shop/products.ts";
import { SHOP_SITES } from "../src/platforms/shop/site.ts";
import { IE_SHOP, ieRoutes, routedFetch } from "./fake-shop.ts";

function service(routes = ieRoutes()) {
  const f = routedFetch(routes);
  return { svc: new IeSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T02:00:00Z") }), asked: f.asked };
}

test("ie product index: one product per colour × storage variant; accessories are listed", () => {
  const idx = productIndex(SHOP_SITES.ie, [
    `${IE_SHOP}galaxy-z-flip8-mint-256gb`,
    `${IE_SHOP}galaxy-z-flip8-mint-512gb`,
    `${IE_SHOP}galaxy-z-flip8-clear-case-transparent`,
    `${IE_SHOP}galaxy-s26-fe-pistachio-128-gb`,
    `${IE_SHOP}galaxy-watch-ultra2`,
  ]);
  assert.deepEqual(idx.products.map((p) => p.slug), [
    "galaxy-s26-fe-pistachio-128-gb",
    "galaxy-watch-ultra2",
    "galaxy-z-flip8-clear-case-transparent",
    "galaxy-z-flip8-mint-256gb",
    "galaxy-z-flip8-mint-512gb",
  ]);
});

test("ie search: flip8 lists all eight variants; flip9 is not sold; S26 FE is its own product; model codes do not resolve", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.deepEqual(flip8.hits.slice(0, 2).map((h) => h.slug), ["galaxy-z-flip8-mint-256gb", "galaxy-z-flip8-mint-512gb"]);
  assert.deepEqual(flip8.hits.map((h) => h.slug), [
    "galaxy-z-flip8-mint-256gb",
    "galaxy-z-flip8-mint-512gb",
    "galaxy-z-flip8-pink-256gb",
    "galaxy-z-flip8-pink-512gb",
    "galaxy-z-flip8-cream-256gb",
    "galaxy-z-flip8-cream-512gb",
    "galaxy-z-flip8-graphite-256gb",
    "galaxy-z-flip8-graphite-512gb",
  ]);
  assert.equal(flip8.hits[0]?.url, `${IE_SHOP}galaxy-z-flip8-mint-256gb`);
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.deepEqual(flip9.didYouMean?.slice(0, 2), ["galaxy-z-flip8-pink-512gb", "galaxy-z-flip8-pink-256gb"], "nearProducts ties break by slug length, then descending slug");
  assert.ok(flip9.didYouMean?.every((s) => s.startsWith("galaxy-z-flip8")));
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits.map((h) => h.slug), ["galaxy-s26-fe-blueberry-256-gb", "galaxy-s26-fe-pistachio-128-gb"]);
  const code = await svc.search("SM-F776BLGGEUB");
  assert.deepEqual(code.hits, []);
  assert.match(code.note ?? "", /model code/);
  const tablet = await svc.search("tablet");
  assert.deepEqual(tablet.hits.map((h) => h.slug), ["galaxy-tab-s12-ultra-wifi"]);
  assert.deepEqual(asked.slice(0, 3), [`${IE_SHOP}sitemap.xml`, `${IE_SHOP}xmlsitemap/products1`, `${IE_SHOP}xmlsitemap/products2`], "only the product sitemaps are read");
});

test("ie getProduct: Flip8 Mint 256 GB is in stock at €1,339 with €230 cashback and up to €462 trade-in", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8-mint-256gb" });
  assert.equal(p.url, `${IE_SHOP}galaxy-z-flip8-mint-256gb`);
  assert.equal(p.currency, "EUR");
  assert.equal(p.priceTaxIncluded, true);
  assert.deepEqual(p.tradeIn, { program: "Trade-in", maxValue: 462, currency: "EUR" });
  assert.equal(p.products.length, 1);
  const sku = p.products[0]!;
  assert.deepEqual([sku.modelCode, sku.color, sku.storage, sku.price, sku.listPrice, sku.cashback, sku.cashbackPrice, sku.isAvailable], ["SM-F776BLGGEUB", "Mint", "256GB", 1339, 1339, 230, 1109, true]);
  assert.deepEqual(sku.installments, { count: 24, value: 55.79 });
  assert.deepEqual(p.colors?.map((c) => c.name), ["Mint", "Cream", "Graphite", "Pink"]);
  assert.deepEqual(p.storages, [
    { name: "256GB", url: `${IE_SHOP}galaxy-z-flip8-mint-256gb`, price: 1339, inStock: true },
    { name: "512GB", url: `${IE_SHOP}galaxy-z-flip8-mint-512gb`, price: 1539, inStock: true },
  ]);
  const graphite = await svc.getProduct({ family: "galaxy-z-flip8-graphite-512gb" });
  const g = graphite.products[0]!;
  assert.deepEqual([g.modelCode, g.price, g.cashback, g.cashbackPrice, g.isAvailable], ["SM-F776BZKHEUB", 1539, 230, 1309, true]);
  assert.deepEqual(graphite.tradeIn, { program: "Trade-in", maxValue: 516, currency: "EUR" });
  assert.deepEqual(g.installments, { count: 24, value: 64.12 });
});

test("ie getProduct: S26 256 GB at €1,129; S26+ 256 GB out of stock in the memory selector; S26 FE 128 GB at €829", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26-black-256gb" });
  const s = s26.products[0]!;
  assert.deepEqual([s.modelCode, s.price, s.cashback, s.cashbackPrice, s.isAvailable], ["SM-S942BZKGEUB", 1129, 180, 949, true]);
  assert.deepEqual(s.installments, { count: 24, value: 47.04 });
  assert.deepEqual(s26.colors?.map((c) => c.name), ["Black", "Pink Gold", "Silver Shadow", "Cobalt Violet", "Sky Blue", "White"]);
  assert.deepEqual(s26.storages?.map((v) => [v.name, v.price, v.inStock]), [["256GB", 1129, true], ["512GB", 1339, true]]);
  const plus = await svc.getProduct({ family: "galaxy-s26-plus-black-512gb" });
  const pl = plus.products[0]!;
  assert.deepEqual([pl.modelCode, pl.price, pl.cashback, pl.cashbackPrice, pl.isAvailable], ["SM-S947BZKGEUB", 1489, 230, 1259, true]);
  assert.deepEqual(plus.tradeIn, { program: "Trade-in", maxValue: 554, currency: "EUR" });
  const plus256 = plus.storages?.find((v) => v.name === "256GB")!;
  assert.deepEqual([plus256.price, plus256.inStock], [1399, false]);
  const fe = await svc.getProduct({ family: "galaxy-s26-fe-pistachio-128-gb" });
  const f = fe.products[0]!;
  assert.deepEqual([f.modelCode, f.color, f.storage, f.price, f.cashback, f.cashbackPrice, f.isAvailable], ["SM-S741BLGDEUB", "Pistachio", "128 GB", 829, 180, 649, true]);
  assert.deepEqual(f.installments, { count: 12, value: 69.08 });
  assert.deepEqual(fe.colors?.map((c) => c.name), ["Pistachio", "Blueberry", "Graphite"]);
  assert.deepEqual(fe.storages?.map((v) => [v.name, v.price]), [["128 GB", 829], ["256 GB", 949], ["512 GB", 1129]]);
});

test("ie getProduct: A57 256 GB has a trade-in maximum, the 128 GB page has none; A17 5G is €209 (was €309) with Black out of stock", async () => {
  const { svc } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57-5g-awesome-navy-256-gb" });
  const a = a57.products[0]!;
  assert.deepEqual([a.modelCode, a.color, a.storage, a.price, a.cashback, a.cashbackPrice, a.isAvailable], ["SM-A576BDBDEUB", "Awesome Navy", "256 GB", 699, 120, 579, true]);
  assert.deepEqual(a.installments, { count: 12, value: 58.25 });
  assert.deepEqual(a57.tradeIn, { program: "Trade-in", maxValue: 235, currency: "EUR" });
  assert.deepEqual(a57.colors?.map((c) => c.name), ["Awesome Navy", "Awesome Grey", "Awesome Icyblue", "Awesome Lilac"]);
  const navy128 = a57.storages?.find((v) => v.name === "128 GB")!;
  assert.equal(navy128.price, 609);
  assert.equal(navy128.inStock, undefined, "the 128 GB option is marked pre-order on this page, not in/out of stock");
  const a57128 = await svc.getProduct({ family: "galaxy-a57-5g-awesome-grey-128-gb" });
  const g = a57128.products[0]!;
  assert.deepEqual([g.modelCode, g.price, g.cashback, g.cashbackPrice, g.isAvailable], ["SM-A576BZABEUB", 609, 120, 489, true]);
  assert.deepEqual(g.installments, { count: 12, value: 50.75 });
  assert.equal(a57128.tradeIn, undefined, "the 128 GB PDP fixture carries no trade-in notice");
  const a17 = await svc.getProduct({ family: "galaxy-a17-5g-black-128gb" });
  const b = a17.products[0]!;
  assert.deepEqual([b.modelCode, b.color, b.storage, b.price, b.listPrice, b.save, b.cashback, b.isAvailable], ["SM-A176BZKAEUB", "Black", "128GB", 209, 309, 100, undefined, false]);
  assert.equal(a17.tradeIn, undefined);
  assert.deepEqual(a17.colors?.map((c) => [c.name, c.price, c.inStock]), [["Black", 209, false], ["Grey", 209, false], ["Blue", 209, true]]);
  const blue = await svc.getProduct({ family: "galaxy-a17-5g-blue-128gb" });
  assert.equal(blue.products[0]?.isAvailable, true);
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && (e.didYouMean?.[0]?.startsWith("galaxy-z-flip8") ?? false));
});

test("ie extension: two replay-safe tools, no trade-in; Toko, the exchange API and other markets are not reachable", async () => {
  const ext = createIeSamsungExtension({ fetch: routedFetch(ieRoutes()).fetch });
  assert.equal(ext.name, "samsung_ie");
  assert.match(SAMSUNG_IE_NAMESPACE.instructions, /23 % VAT/);
  assert.match(SAMSUNG_IE_NAMESPACE.instructions, /cashback/);
  const { svc } = service();
  const tools = createIeSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_ie_search", "samsung_ie_get_product"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8-mint-256gb" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.map((p) => p.modelCode), ["SM-F776BLGGEUB"]);
  assert.equal(SHOP_SITES.ie.shopRoot, "https://shop.samsung.com/ie/");
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/ie/products?productCodes=SM-F776BLGGEUB&fields=SIMPLE_INFO",
    "https://p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/sku-devices/ie/SM-F776BLGGEUB",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
    "https://shop.samsung.com/br/galaxy-z-flip8-512gb/p",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
