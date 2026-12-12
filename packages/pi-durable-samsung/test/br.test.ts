import { test } from "node:test";
import assert from "node:assert/strict";
import { createBrSamsungExtension, createBrSamsungTools, BrSamsungService, SAMSUNG_BR_NAMESPACE } from "../src/markets/br/index.ts";
import { productIndex } from "../src/platforms/vtex/products.ts";
import { VTEX_SITES } from "../src/platforms/vtex/site.ts";
import { BR_SHOP, brRoutes, routedFetch } from "./fake-vtex.ts";

function service(routes = brRoutes()) {
  const f = routedFetch(routes);
  return { svc: new BrSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-12T02:00:00Z") }), asked: f.asked };
}

test("br product index: one product per storage variant; bundles are not products; accessories are listed", () => {
  const idx = productIndex([
    `${BR_SHOP}galaxy-z-flip8/p`,
    `${BR_SHOP}galaxy-z-flip8-512gb/p`,
    `${BR_SHOP}galaxy-a57-5g-128gb-cinza-mais-watch-ultra2-47mm-lte-titanio-preto/p`,
    `${BR_SHOP}capa-silicone-magnetica-galaxy-flip8/p`,
    `${BR_SHOP}lavadora-smart-samsung-wa17cg-black-17kg/p`,
    `${BR_SHOP}galaxy-s26-fe/p`,
  ], VTEX_SITES.br);
  assert.deepEqual(idx.products.map((p) => p.linkText), [
    "capa-silicone-magnetica-galaxy-flip8",
    "galaxy-s26-fe",
    "galaxy-z-flip8",
    "galaxy-z-flip8-512gb",
    "lavadora-smart-samsung-wa17cg-black-17kg",
  ]);
});

test("br search: flip8 lists both storages; flip9 is not sold; S26 FE is its own product; model codes resolve", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.deepEqual(flip8.hits.slice(0, 2).map((h) => h.linkText), ["galaxy-z-flip8", "galaxy-z-flip8-512gb"]);
  assert.equal(flip8.hits[0]?.url, `${BR_SHOP}galaxy-z-flip8/p`);
  const flip9 = await svc.search("galaxy z flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits.slice(0, 2).map((h) => h.linkText), ["galaxy-s26-fe", "galaxy-s26-fe-256gb"]);
  const code = await svc.search("SM-F776BZKXZTO");
  assert.deepEqual(code.hits.map((h) => h.linkText), ["galaxy-z-flip8-512gb"]);
  assert.deepEqual(code.hits[0]?.modelCodes, ["SM-F776BZKXZTO"]);
  const unknown = await svc.search("SM-F776ZZZZZZZ");
  assert.deepEqual(unknown.hits, []);
  const dobravel = await svc.search("celular dobrável");
  assert.equal(dobravel.hits[0]?.linkText, "galaxy-z-flip8");
  assert.deepEqual(asked.slice(0, 3), [`${BR_SHOP}sitemap.xml`, `${BR_SHOP}sitemap/product-0.xml`, `${BR_SHOP}sitemap/product-1.xml`], "only the product sitemaps are read");
});

test("br getProduct: Flip8 512 GB Rosa is in stock at R$ 10.799 with Pix R$ 9.719,10; Preto and Branco are out of stock", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8-512gb" });
  assert.equal(p.url, `${BR_SHOP}galaxy-z-flip8-512gb/p`);
  assert.equal(p.currency, "BRL");
  assert.equal(p.priceTaxIncluded, true);
  assert.deepEqual(p.tradeIn, { program: "Troca Smart", maxValue: 4000, currency: "BRL" });
  assert.equal(p.products.length, 4);
  const rosa = p.products.find((s) => s.modelCode === "SM-F776BLIXZTO")!;
  assert.deepEqual([rosa.color, rosa.storage, rosa.price, rosa.listPrice, rosa.pixPrice, rosa.isAvailable, rosa.availableQuantity], ["Rosa", "512 GB", 10799, 10799, 9719.1, true, 100]);
  assert.deepEqual(rosa.installments, { count: 18, value: 599.94 });
  const preto = p.products.find((s) => s.modelCode === "SM-F776BZKXZTO")!;
  assert.deepEqual([preto.isAvailable, preto.availableQuantity, preto.pixPrice], [false, 0, undefined]);
  const rosaOnly = await svc.getProduct({ family: "galaxy-z-flip8-512gb" }, { filter: { color: "rosa" } });
  assert.deepEqual(rosaOnly.products.map((s) => s.modelCode), ["SM-F776BLIXZTO"]);
  assert.equal(rosaOnly.skuCount, 4);
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8-512gb" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Preto", "Rosa", "Branco", "Verde Menta"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("br getProduct: Flip8 256 GB is out of stock in all four colours at R$ 9.199, with no Pix price", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.deepEqual(p.products.map((s) => [s.modelCode, s.price, s.isAvailable, s.pixPrice]), [
    ["SM-F776BZKWZTO", 9199, false, undefined],
    ["SM-F776BLIWZTO", 9199, false, undefined],
    ["SM-F776BZWWZTO", 9199, false, undefined],
    ["SM-F776BLGWZTO", 9199, false, undefined],
  ]);
  assert.equal(p.tradeIn, undefined, "the 256 GB PDP fixture carries no Troca Smart notice");
});

test("br getProduct: S26 512 GB is in promotion (R$ 6.998,89 against R$ 9.399,00); S26 256 GB Prata is out of stock", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-s26-512gb" });
  const violeta = p.products.find((s) => s.modelCode === "SM-S942BZVUZTO")!;
  assert.deepEqual([violeta.price, violeta.listPrice, violeta.pixPrice, violeta.isAvailable], [6998.89, 9399, 6299, true]);
  assert.deepEqual(violeta.installments, { count: 18, value: 388.82 });
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  const prata = s26.products.find((s) => s.modelCode === "SM-S942BZSKZTO")!;
  assert.deepEqual([prata.price, prata.isAvailable, prata.availableQuantity], [7799, false, 0]);
  assert.equal(s26.products.filter((s) => s.isAvailable).length, 5);
});

test("br getProduct: S26 FE and A57 prices; A17 5G has an online price, the 4G A17 Azul and Preto are out of stock", async () => {
  const { svc } = service();
  const fe = await svc.getProduct({ family: "galaxy-s26-fe-256gb" });
  assert.deepEqual(fe.products.map((s) => [s.modelCode, s.price, s.isAvailable]), [
    ["SM-S741BZKKZTO", 6299, true],
    ["SM-S741BLGKZTO", 6299, true],
    ["SM-S741BZVKZTO", 6299, true],
  ]);
  const fe128 = await svc.getProduct({ family: "galaxy-s26-fe" });
  assert.deepEqual(fe128.products.map((s) => s.price), [5499, 5499, 5499]);
  const a57 = await svc.getProduct({ family: "galaxy-a57" });
  assert.deepEqual(a57.products.map((s) => [s.modelCode, s.price, s.isAvailable]), [
    ["SM-A576BZAEZTO", 3799, true],
    ["SM-A576BDBEZTO", 3799, true],
    ["SM-A576BLBEZTO", 3799, true],
    ["SM-A576BZVEZTO", 3799, true],
  ]);
  const a57b = await svc.getProduct({ family: "galaxy-a57-256gb" });
  assert.equal(a57b.products[0]?.price, 4299);
  const a17 = await svc.getProduct({ family: "galaxy-a17-5g" });
  assert.deepEqual(a17.products.map((s) => [s.modelCode, s.price, s.isAvailable]), [
    ["SM-A176BZAOZTO", 1999, true],
    ["SM-A176BZBOZTO", 1999, true],
    ["SM-A176BZKOZTO", 1999, true],
  ]);
  const a17b = await svc.getProduct({ family: "galaxy-a17-5g-256gb" });
  assert.equal(a17b.products[0]?.price, 2749);
  const a17g = await svc.getProduct({ family: "galaxy-a17" });
  assert.deepEqual(a17g.products.map((s) => [s.color, s.isAvailable]), [["Azul", false], ["Cinza", true], ["Preto", false]]);
});

test("br extension: two replay-safe tools, no trade-in; Toko, the exchange API and other markets are not reachable", async () => {
  const ext = createBrSamsungExtension({ fetch: routedFetch(brRoutes()).fetch });
  assert.equal(ext.name, "samsung_br");
  assert.match(SAMSUNG_BR_NAMESPACE.instructions, /Brazilian taxes embedded/);
  assert.match(SAMSUNG_BR_NAMESPACE.instructions, /pixPrice/);
  const { svc } = service();
  const tools = createBrSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_br_search", "samsung_br_get_product"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-s26-512gb", color: "violeta" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.map((p) => p.modelCode), ["SM-S942BZVUZTO"]);
  assert.equal(VTEX_SITES.br.account, "samsungbr");
  // Cross-host URLs are outside the allow-list. /br/cart, /br/checkout and /br/servicesv2 sit under the shop root, so
  // the allow-list does not block them; shop.samsung.com/robots.txt disallows them and the service never fetches them.
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/br/products?productCodes=SM-F776BZKXZTO&fields=SIMPLE_INFO",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/br/carts",
    "https://p1.ecom.samsung.com/v1/exchange/api/bra/trade-in/sku-devices/br/SM-F776BZKXZTO",
    "https://www.samsung.com/de/smartphones/galaxy-s26/buy/",
    "https://shop.samsung.com/pt/smartphones/galaxy-z-flip8/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
