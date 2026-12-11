import { test } from "node:test";
import assert from "node:assert/strict";
import { SamsungLookupError } from "../src/core/errors.ts";
import { pageText, parseBcGroup } from "../src/platforms/aem-toko/index.ts";
import { createJpSamsungTools, JpSamsungService } from "../src/markets/jp/index.ts";
import { CaSamsungService } from "../src/markets/ca/index.ts";
import { caRoutes, fixture, JP_ROOT, jpRoutes, routedFetch } from "./fake-aem-toko.ts";

const A57_TOKO = "https://api.shop.samsung.com/tokocommercewebservices/v2/jp/products?productCodes=SM-A576QLBASJP,SM-A576QZAASJP,SM-A576QDBASJP&fields=SIMPLE_INFO";

function jp() {
  const routes = jpRoutes();
  routes[`${JP_ROOT}smartphones/galaxy-a57-5g/buy/`] = [200, fixture("jp-buy-galaxy-a57-5g.html")];
  routes[A57_TOKO] = [200, fixture("jp-products-a57.json")];
  const f = routedFetch(routes);
  return { svc: new JpSamsungService({ fetch: f.fetch, retry: { retries: 0 } }), asked: f.asked };
}

test("pageText: double-encoded HTML becomes text; names stay on one line", () => {
  assert.equal(pageText("&amp;lt;p&amp;gt;A&amp;lt;br&amp;gt;&amp;lt;br&amp;gt;\n【ご注意】B&amp;lt;/p&amp;gt;"), "A\n\n【ご注意】B");
  assert.equal(pageText("&lt;p&gt;* x&lt;br&gt;&lt;br&gt;\ny&lt;/p&gt;"), "* x\n\ny");
  assert.equal(pageText('Silver <br />Shadow<br />', true), "Silver Shadow");
  assert.equal(pageText("<span style=\"color : #F66700\" >※注意</span>&#12288;&#x41;"), "※注意\u3000A");
});

test("jp getProduct: page notices under BC_GROUP's names, as text, and the tax flag", async () => {
  const { svc } = jp();
  const p = await svc.getProduct({ family: "galaxy-a57-5g" });
  assert.equal(p.deliveryMsg, "* 取扱いカラーやモデルは、国や地域、キャリアによって異なります。\n\n【ご注意】Samsung.comでは、土日祝・年末年始は発送しておりません。");
  assert.match(p.tradeInText ?? "", /^お使いのデバイス.*下取り/);
  assert.doesNotMatch(p.tradeInText ?? "", /<|&lt;|style=/);
  assert.equal(p.eipUse, "N");
  assert.equal(p.outOfStockMsg, "在庫切れ");
  assert.equal(p.priceTaxIncluded, true);
  assert.equal("tradeInDiscountPrice" in p, false, "absent on this page");
});

test("jp getProduct: SKUs keep a whitelist of fields; per-SKU buyingOptions, optionGallery and skuOptions are gone", async () => {
  const { svc } = jp();
  const p = await svc.getProduct({ family: "galaxy-a57-5g" });
  const raw = parseBcGroup(fixture("jp-buy-galaxy-a57-5g.html"));
  assert.ok(Object.values(raw.products).some((s) => "buyingOptions" in s && "optionGallery" in s), "the page repeats them per SKU");
  const allowed = new Set(["modelCode", "modelName", "displayYn", "spModelYn", "optionMappings", "price", "priceDisplay", "promotionPrice", "promotionPriceDisplay", "priceCurrency", "stockLevelStatus", "reviewStarScore", "reviewCount", "live"]);
  for (const s of p.products) assert.deepEqual(Object.keys(s).filter((k) => !allowed.has(k)), [], s.modelCode);
  assert.ok(JSON.stringify(p).length * 3 < JSON.stringify(raw).length, `${JSON.stringify(p).length} vs ${JSON.stringify(raw).length}`);
  const icy = p.products.find((s) => s.modelCode === "SM-A576QLBASJP")!;
  assert.deepEqual(icy.optionMappings.map((m) => m.displayName), ["Galaxy A57 5G", "128 GB｜8 GB", "オーサムアイシーブルー", "Samsung.com"]);
  assert.equal(icy.live?.price?.value, 79800);
  assert.deepEqual(icy.live?.availableServices?.map((s) => [s.serviceCategory.code, s.validity]), [["tradein", false]]);
  assert.equal(icy.live?.timeSalePromotion, false);
  assert.equal(icy.live?.buyBackPrice, 0);
  assert.deepEqual(p.liveUnknown, ["SM-A576QDBASJP"]);
});

test("getProduct filters: sku, color (local or English, any colour axis) and storage narrow products and the Toko lookup", async () => {
  const { svc, asked } = jp();
  const one = await svc.getProduct({ family: "galaxy-z-flip8" }, { filter: { sku: "sm-f776qlgasjp" } });
  assert.deepEqual(one.products.map((s) => s.modelCode), ["SM-F776QLGASJP"]);
  assert.equal(one.skuCount, 22);
  assert.match(asked.find((u) => u.includes("/products?"))!, /productCodes=SM-F776QLGASJP&fields=SIMPLE_INFO$/);

  const mint = await svc.getProduct({ family: "galaxy-z-flip8" }, { live: false, filter: { color: "Mint", storage: "256gb" } });
  assert.ok(mint.products.length > 0);
  assert.ok(mint.products.every((s) => s.optionMappings.some((m) => m.displayName === "ミント") && s.optionMappings.some((m) => m.displayName === "256 GB｜12 GB")));
  assert.equal((await svc.getProduct({ family: "galaxy-z-flip8" }, { live: false, filter: { color: "ミント" } })).products.length, mint.products.length + (await svc.getProduct({ family: "galaxy-z-flip8" }, { live: false, filter: { color: "mint", storage: "512" } })).products.length);
  const icy = await svc.getProduct({ family: "galaxy-a57-5g" }, { live: false, filter: { color: "アイシーブルー" } });
  assert.deepEqual(icy.products.map((s) => s.modelCode), ["SM-A576QLBASJP"], "the A57 colour axis is OPT-027");

  const err = await svc.getProduct({ family: "galaxy-z-flip8" }, { live: false, filter: { color: "purple" } }).catch((e) => e);
  assert.ok(err instanceof SamsungLookupError && err.code === "unknown_sku");
  assert.ok(err.didYouMean.includes("ミント (mint)"), err.didYouMean.join());
});

test("get_product tool: filter parameters reach the service", async () => {
  const { svc } = jp();
  const [, getProduct] = createJpSamsungTools(svc);
  const r = await getProduct.execute({ family: "galaxy-z-flip8", color: "mint", storage: "512GB", live: false }, undefined as never, {} as never);
  const out = r.structuredOutput as { products: { modelCode: string }[]; skuCount: number };
  assert.ok(out.products.length > 0 && out.products.length < out.skuCount);
});

test("ca getProduct: prices are before sales tax", async () => {
  const svc = new CaSamsungService({ fetch: routedFetch(caRoutes()).fetch, retry: { retries: 0 } });
  const p = await svc.getProduct({ family: "galaxy-s26-ultra" }, { live: false });
  assert.equal(p.priceTaxIncluded, false);
});
