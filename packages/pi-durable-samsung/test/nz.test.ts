import { test } from "node:test";
import assert from "node:assert/strict";
import { createNzSamsungExtension, createNzSamsungTools, NzSamsungService, SAMSUNG_NZ_NAMESPACE } from "../src/markets/nz/index.ts";
import { familyIndex } from "../src/platforms/aem-toko/families.ts";
import { AEM_TOKO_SITES } from "../src/platforms/aem-toko/site.ts";
import { NZ_ROOT, nzRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = nzRoutes()) {
  const f = routedFetch(routes);
  return { svc: new NzSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-13T00:00:00Z") }), asked: f.asked };
}

test("nz family index: the A57 family buy page is flat (no galaxy-a series); A17 /buy/ pages are skipped, their plain pages are SKU pages", () => {
  const idx = familyIndex(AEM_TOKO_SITES.nz, [
    `${NZ_ROOT}smartphones/galaxy-a57/buy/`,
    `${NZ_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkhxnz/buy/`,
    `${NZ_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkhxnz/`,
    `${NZ_ROOT}smartphones/galaxy-s/galaxy-s26-fe-graphite-128gb-sm-s741bzkbxnz/`,
    `${NZ_ROOT}smartphones/galaxy-a/`,
    `${NZ_ROOT}smartphones/galaxy-s24/reviews/`,
    `${NZ_ROOT}smartphones/galaxy-z-flip8/buy/`,
  ]);
  assert.deepEqual(idx.families, [
    { category: "smartphones", family: "galaxy-a57", listedBuyPage: true },
    { category: "smartphones", family: "galaxy-s24", listedBuyPage: false },
    { category: "smartphones", family: "galaxy-z-flip8", listedBuyPage: true },
  ]);
  assert.deepEqual(idx.skuPages.map((p) => p.modelCode), ["SM-A176BZKHXNZ", "SM-S741BZKBXNZ"]);
});

test("nz search: the A57 family buy page is flat; flip9 is not sold; S26 FE points at the galaxy-s26 page", async () => {
  const { svc, asked } = service();
  const flip8 = await svc.search("Galaxy Z Flip8");
  assert.equal(flip8.hits[0]?.buyUrl, `${NZ_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(flip8.hits[0]?.family, "galaxy-z-flip8");
  const a57 = await svc.search("Galaxy A57");
  assert.equal(a57.hits[0]?.buyUrl, `${NZ_ROOT}smartphones/galaxy-a57/buy/`);
  assert.equal(a57.hits[0]?.family, "galaxy-a57");
  assert.equal((await svc.search("SM-A176B")).hits.length, 0, "A17 has SKU pages but no family page");
  const flip9 = await svc.search("galaxy flip9");
  assert.deepEqual(flip9.hits, []);
  assert.equal(flip9.didYouMean?.[0], "galaxy-z-flip8");
  const fe = await svc.search("galaxy s26 fe");
  assert.deepEqual(fe.hits, []);
  assert.equal(fe.didYouMean?.[0], "galaxy-s26");
  assert.match(fe.note ?? "", /8 per-SKU pages match it .*galaxy-s26, whose buy page may sell it as a model option/, "7 sitemap pages + the home page's duplicate link");
  const a17 = await svc.search("galaxy a17");
  assert.deepEqual(a17.hits, []);
  assert.match(a17.note ?? "", /5 per-SKU pages match it/, "4 A17 phone pages + the A17 card-slot case accessory");
  assert.deepEqual(asked.slice(0, 5), [`${NZ_ROOT}sitemap.xml`, `${NZ_ROOT}b2c-sitemap.xml`, `${NZ_ROOT}top_sitemap.xml`, `${NZ_ROOT}im-sitemap.xml`, NZ_ROOT], "business and support maps are not read");
});

test("nz search: English words map to slug words", async () => {
  const { svc } = service();
  const tab = await svc.search("tablet");
  assert.equal(tab.hits[0]?.family, "galaxy-tab-s8");
  const buds = await svc.search("earbuds");
  assert.equal(buds.hits[0]?.family, "galaxy-buds4-pro");
  const flip = await svc.search("galaxy z flip8");
  assert.equal(flip.hits[0]?.family, "galaxy-z-flip8");
});

test("nz getProduct: Flip8 256 GB Mint is 2,299 NZD with a page-only promo of 1,959 NZD inStock; 15 % GST; trade-in headline 1,130", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.url, `${NZ_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.groupName, "Galaxy Z Flip8");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal(p.tradeInDiscountPrice, "1130");
  assert.equal(p.tradeInText, undefined);
  assert.equal(p.eipUse, "Y");
  assert.equal(p.eipMonth, "36");
  assert.equal(p.products.length, 8);
  const mint = p.products.find((s) => s.modelCode === "SM-F776BLGAXNZ")!;
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "Mint"]);
  assert.deepEqual([mint.price, mint.promotionPrice, mint.live?.price?.value, mint.live?.promotionPrice?.value, mint.live?.stock?.stockLevelStatus], ["2299", "1959", 2299, undefined, "inStock"], "the promo is on the buy page only; Toko carries no promotionPrice");
  assert.deepEqual(mint.live?.taxInfos, [{ code: "nz-gst-tax", value: 15, absolute: false }]);
  const mint512 = p.products.find((s) => s.modelCode === "SM-F776BLGEXNZ")!;
  assert.deepEqual([mint512.price, mint512.promotionPrice, mint512.live?.price?.value, mint512.live?.promotionPrice?.value, mint512.live?.stock?.stockLevelStatus], ["2699", "2299", 2699, undefined, "inStock"]);
  const pink512 = p.products.find((s) => s.modelCode === "SM-F776BLIEXNZ")!;
  assert.equal(pink512.price, undefined, "Flip8 512 GB Pink has no page price");
  assert.equal(pink512.live, undefined, "Toko answers a skeleton entry for it");
  const byColor = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Mint" } });
  assert.deepEqual(byColor.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-F776BLGAXNZ", 2299, "inStock"], ["SM-F776BLGEXNZ", 2699, "inStock"]]);
  assert.equal(byColor.skuCount, 8);
  const byStorage = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { storage: "512" } });
  assert.equal(byStorage.products.length, 4, "Mint, Pink, Graphite and Cream 512 GB are all listed");
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { color: "Blau" } }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_sku" && JSON.stringify(e.didYouMean) === JSON.stringify(["Mint (mint)", "Pink (pink)", "Graphite (graphite)", "Cream (cream)"]));
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip9" }), (e: { code?: string; didYouMean?: string[] }) => e.code === "unknown_family" && e.didYouMean?.[0] === "galaxy-z-flip8");
});

test("nz getProduct: S26 256 GB Black is 1,999 NZD inStock; Pink Gold has no page price and no Toko entry; S26+ Black 256 GB is 2,399 NZD; S26 FE Graphite 512 GB is 1,949 NZD; trade-in headline 1,130", async () => {
  const { svc } = service();
  const s26 = await svc.getProduct({ family: "galaxy-s26" });
  assert.equal(s26.groupName, "Galaxy S26");
  assert.equal(s26.tradeInDiscountPrice, "1130");
  assert.equal(s26.eipMonth, "60");
  assert.equal(s26.products.length, 31);
  const s26base = s26.products.find((s) => s.modelCode === "SM-S942BZKCXNZ")!;
  assert.deepEqual([s26base.price, s26base.live?.price?.value, s26base.live?.promotionPrice?.value, s26base.live?.stock?.stockLevelStatus], ["1999", 1999, undefined, "inStock"], "Black 256 GB");
  const s26pink = s26.products.find((s) => s.modelCode === "SM-S942BZDQXNZ")!;
  assert.equal(s26pink.price, undefined, "S26 256 GB Pink Gold has no page price");
  assert.equal(s26pink.live, undefined, "Toko answers a skeleton entry for it");
  const s26plus = s26.products.find((s) => s.modelCode === "SM-S947BZKBXNZ")!;
  assert.deepEqual([s26plus.price, s26plus.live?.price?.value, s26plus.live?.stock?.stockLevelStatus], ["2399", 2399, "inStock"], "S26+ Black 256 GB");
  const fe512 = s26.products.find((s) => s.modelCode === "SM-S741BZKHXNZ")!;
  assert.deepEqual([fe512.price, fe512.live?.price?.value, fe512.live?.stock?.stockLevelStatus, fe512.live?.stock?.stockLevel], ["1949", 1949, "inStock", 3], "S26 FE Graphite 512 GB");
  const fe128 = s26.products.find((s) => s.modelCode === "SM-S741BZKBXNZ")!;
  assert.deepEqual([fe128.price, fe128.live?.price?.value, fe128.live?.stock?.stockLevelStatus], ["1349", 1349, "inStock"], "S26 FE Graphite 128 GB");
});

test("nz getProduct: S26 Ultra 256 GB Black is 2,749 NZD inStock; 1 TB Black is 3,949 NZD; Pink Gold has no page price; trade-in headline 1,130", async () => {
  const { svc } = service();
  const u = await svc.getProduct({ family: "galaxy-s26-ultra" });
  assert.equal(u.groupName, "Galaxy S26 Ultra");
  assert.equal(u.tradeInDiscountPrice, "1130");
  assert.equal(u.products.length, 18);
  const ultra256 = u.products.find((s) => s.modelCode === "SM-S948BZKBXNZ")!;
  assert.deepEqual([ultra256.price, ultra256.live?.price?.value, ultra256.live?.stock?.stockLevelStatus], ["2749", 2749, "inStock"]);
  const ultra512 = u.products.find((s) => s.modelCode === "SM-S948BZKCXNZ")!;
  assert.deepEqual([ultra512.price, ultra512.live?.price?.value, ultra512.live?.stock?.stockLevelStatus], ["3149", 3149, "inStock"]);
  const tb = u.products.find((s) => s.modelCode === "SM-S948BZKQXNZ")!;
  assert.deepEqual([tb.price, tb.live?.price?.value, tb.live?.stock?.stockLevelStatus, tb.live?.stock?.stockLevel], ["3949", 3949, "inStock", 1]);
  const ultraPink = u.products.find((s) => s.modelCode === "SM-S948BZDQXNZ")!;
  assert.equal(ultraPink.price, undefined, "S26 Ultra 512 GB Pink Gold has no page price");
  assert.equal(ultraPink.live, undefined, "Toko answers a skeleton entry for it");
});

test("nz getProduct: A57 5G Awesome Navy 256 GB is 1,199 NZD inStock; Lilac/Grey/Icyblue 256 GB have no page price; no trade-in headline, no instalments", async () => {
  const { svc } = service();
  const a57 = await svc.getProduct({ family: "galaxy-a57" });
  assert.equal(a57.url, `${NZ_ROOT}smartphones/galaxy-a57/buy/`);
  assert.equal(a57.groupName, "Galaxy A57 5G");
  assert.equal(a57.tradeInDiscountPrice, undefined);
  assert.equal(a57.eipUse, "N");
  assert.equal(a57.products.length, 6);
  const navy128 = a57.products.find((s) => s.modelCode === "SM-A576BDBQXNZ")!;
  assert.deepEqual(navy128.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "8 GB | 128 GB", "Awesome Navy"]);
  assert.deepEqual([navy128.price, navy128.live?.price?.value, navy128.live?.stock?.stockLevelStatus], ["899", 899, "inStock"]);
  const navy256 = a57.products.find((s) => s.modelCode === "SM-A576BDBSXNZ")!;
  assert.deepEqual([navy256.price, navy256.live?.price?.value, navy256.live?.stock?.stockLevelStatus], ["1199", 1199, "inStock"]);
  assert.deepEqual(navy256.live?.taxInfos, [{ code: "nz-gst-tax", value: 15, absolute: false }]);
  for (const code of ["SM-A576BLBSXNZ", "SM-A576BZASXNZ", "SM-A576BZVSXNZ"]) {
    const s = a57.products.find((x) => x.modelCode === code)!;
    assert.equal(s.price, undefined, `${code} has no page price`);
    assert.equal(s.live, undefined, `Toko answers a skeleton entry for ${code}`);
  }
  const byColor = await svc.getProduct({ family: "galaxy-a57" }, { filter: { color: "Awesome Navy" } });
  assert.deepEqual(byColor.products.map((s) => [s.modelCode, s.live?.price?.value, s.live?.stock?.stockLevelStatus]), [["SM-A576BDBQXNZ", 899, "inStock"], ["SM-A576BDBSXNZ", 1199, "inStock"]]);
  assert.equal(byColor.skuCount, 6);
});

test("nz per-SKU pages: A17 5G Black 128 GB offer is 529 NZD and Toko lists it inStock; A17 LTE Black is 449 NZD; A17 LTE Light Blue's page offer is 279 NZD outOfStock with no Toko entry; A57 Navy 256 GB's offer is 1,199 NZD; S26 FE Graphite 128 GB's offer is 1,349 NZD", async () => {
  const { svc } = service();
  assert.deepEqual((await svc.searchSkuPages("galaxy a17")).map((h) => h.modelCode), ["SM-A175FZKNXNZ", "SM-A175FLBNXNZ", "SM-A176BZBHXNZ", "SM-A176BZKHXNZ"]);
  assert.deepEqual((await svc.searchSkuPages("galaxy a57")).map((h) => h.modelCode), ["SM-A576BDBQXNZ", "SM-A576BDBSXNZ", "SM-A576BLBSXNZ", "SM-A576BZASXNZ", "SM-A576BZVQXNZ", "SM-A576BZVSXNZ"]);
  assert.deepEqual((await svc.searchSkuPages("s26 fe")).map((h) => h.name), ["Galaxy S26 FE Pistachio 128GB", "Galaxy S26 FE Pistachio 256GB", "Galaxy S26 FE Graphite 128GB", "Galaxy S26 FE Graphite 256GB", "Galaxy S26 FE Graphite 512GB", "Galaxy S26 FE Blueberry 128GB", "Galaxy S26 FE Blueberry 256GB"]);
  const a17 = await svc.getSkuPage("SM-A176BZKHXNZ");
  assert.equal(a17.name, "Galaxy A17 5G");
  assert.deepEqual([a17.offers?.price, a17.offers?.priceCurrency, a17.offers?.availability], ["529", "NZD", "inStock"]);
  assert.deepEqual([a17.live?.price?.value, a17.live?.stock?.stockLevelStatus, a17.live?.salesStatus], [529, "inStock", "PURCHASABLE"]);
  const a17lte = await svc.getSkuPage("SM-A175FZKNXNZ");
  assert.equal(a17lte.name, "Galaxy A17 LTE");
  assert.deepEqual([a17lte.offers?.price, a17lte.offers?.availability], ["449", "inStock"]);
  assert.deepEqual([a17lte.live?.price?.value, a17lte.live?.stock?.stockLevelStatus], [449, "inStock"]);
  const a17lb = await svc.getSkuPage("SM-A175FLBNXNZ");
  assert.deepEqual([a17lb.offers?.price, a17lb.offers?.availability], ["279", "outOfStock"], "the page embeds an offer");
  assert.equal(a17lb.live, undefined, "but Toko does not list the code");
  const a57navy = await svc.getSkuPage("SM-A576BDBSXNZ");
  assert.equal(a57navy.name, "Galaxy A57 5G");
  assert.deepEqual([a57navy.offers?.price, a57navy.offers?.availability], ["1199", "inStock"]);
  assert.deepEqual([a57navy.live?.price?.value, a57navy.live?.stock?.stockLevelStatus], [1199, "inStock"]);
  const s26fe = await svc.getSkuPage("SM-S741BZKBXNZ");
  assert.equal(s26fe.name, "Samsung Galaxy S26 FE");
  assert.deepEqual([s26fe.offers?.price, s26fe.offers?.availability], ["1349", "inStock"]);
  assert.deepEqual([s26fe.live?.price?.value, s26fe.live?.stock?.stockLevelStatus], [1349, "inStock"]);
});

test("nz extension: four replay-safe tools, no trade-in; servicesv2, cart, checkout, the exchange API and other storefronts are not reachable", async () => {
  const ext = createNzSamsungExtension({ fetch: routedFetch(nzRoutes()).fetch });
  assert.equal(ext.name, "samsung_nz");
  assert.match(SAMSUNG_NZ_NAMESPACE.instructions, /15 % GST/);
  assert.match(SAMSUNG_NZ_NAMESPACE.instructions, /1,130/);
  const { svc } = service();
  const tools = createNzSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_nz_search", "samsung_nz_get_product", "samsung_nz_search_sku_pages", "samsung_nz_get_sku_page"]);
  assert.ok(tools.every((t) => t.replay === "safe"));
  const out = await tools[1].execute({ family: "galaxy-z-flip8" }, undefined as never, {} as never);
  assert.deepEqual((out.structuredOutput as { products: { modelCode: string }[] }).products.length, 8);
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/nz/servicesv2/getTradeInSimpleInfo?productCode=SM-F776BLGAXNZ",
    "https://shop.samsung.com/nz/servicesv2/addToCart",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/nz/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/nz/checkout",
    "https://p1.ecom.samsung.com/v1/exchange/api/nzl/trade-in/sku-devices/nz/SM-F776BLGAXNZ",
    "https://www.samsung.com/au/smartphones/galaxy-s26/buy/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/, url);
});
