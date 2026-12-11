import { test } from "node:test";
import assert from "node:assert/strict";
import { createCnSamsungExtension, createCnSamsungTools, CnSamsungService } from "../src/markets/cn/index.ts";
import { CN_ROOT, cnRoutes, routedFetch } from "./fake-aem-toko.ts";

function service(routes = cnRoutes()) {
  const f = routedFetch(routes);
  return { svc: new CnSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: () => new Date("2026-12-11T00:00:00Z") }), asked: f.asked };
}

test("cn search: pages have no site prefix; sitemap, home page, Chinese words and model codes", async () => {
  const { svc, asked } = service();
  const flip = (await svc.search("小折叠8")).hits;
  assert.equal(flip[0]?.family, "galaxy-z-flip8");
  assert.equal(flip[0]?.buyUrl, "https://www.samsung.com.cn/smartphones/galaxy-z-flip8/buy/");
  assert.deepEqual(asked, [`${CN_ROOT}sitemap.xml`, `${CN_ROOT}b2c-sitemap.xml`, `${CN_ROOT}im-sitemap.xml`, CN_ROOT], "vd-sitemap is not read");
  assert.equal((await svc.search("心系天下 W26")).hits[0]?.family, "samsung-w26");
  assert.equal((await svc.search("盖乐世 S26 Ultra")).hits[0]?.family, "galaxy-s26-ultra");
  assert.equal((await svc.search("三折叠")).hits[0]?.family, "galaxy-z-trifold");
  assert.equal((await svc.search("手表6")).hits[0]?.family, "galaxy-watch6");
  assert.deepEqual((await svc.search("SM-A5760")).hits[0]?.modelCodes, ["SM-A5760ZABCHC"]);
  const all = (await svc.families()).families.map((f) => f.family).sort();
  assert.deepEqual(all, ["galaxy-a57-5g", "galaxy-s24", "galaxy-s26-ultra", "galaxy-watch6", "galaxy-z-flip8", "galaxy-z-fold8", "galaxy-z-trifold", "samsung-w26"]);
});

test("cn getProduct merges SIMPLE_INFO into the 8 CNY SKUs and keeps shippingETA, coupons and services text", async () => {
  const { svc } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.siteCode, "cn");
  assert.equal(p.groupId, "15481");
  assert.equal(p.products.length, 8);
  const pink = p.products.find((s) => s.modelCode === "SM-F7760LIACHC")!;
  assert.equal(pink.priceCurrency, "CNY");
  assert.equal(pink.live?.price?.value, 8999);
  assert.equal(pink.live?.shippingETA, "");
  assert.ok((pink.live?.availableCoupons?.length ?? 0) > 0);
  assert.deepEqual(pink.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256GB | 12GB", "甜莓粉"]);
  assert.equal(p.liveUnknown?.length, 6);
  assert.ok(Array.isArray(p.services));
});

test("cn getProduct: SKUs the page does not price are kept and not sent to Toko", async () => {
  const routes = cnRoutes();
  const html = routes[`${CN_ROOT}smartphones/galaxy-z-flip8/buy/`]![1];
  // Drop the price fields of one SKU, as the CN S26 Ultra page does for 4 of its 18 SKUs.
  const at = html.indexOf('"modelCode":"SM-F7760LGECHC"');
  const unpriced = html.slice(0, at) + html.slice(at).replace('"price":"10599",', "");
  assert.notEqual(unpriced, html);
  routes[`${CN_ROOT}smartphones/galaxy-z-flip8/buy/`] = [200, unpriced];
  const { svc, asked } = service(routes);
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  const sku = p.products.find((s) => s.modelCode === "SM-F7760LGECHC")!;
  assert.equal(sku.price, undefined);
  assert.equal(sku.live, undefined);
  assert.ok(!asked.find((u) => u.includes("/products?"))!.includes("SM-F7760LGECHC"));
});

test("cn extension has search and get_product only: no trade-in tool", async () => {
  const ext = createCnSamsungExtension({ fetch: routedFetch(cnRoutes()).fetch });
  assert.equal(ext.name, "samsung_cn");
  const tools = createCnSamsungTools(service().svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_cn_search", "samsung_cn_get_product"]);
  const out = await tools[1].execute({ family: "galaxy-z-flip8" }, undefined as never, {} as never);
  assert.equal((out.structuredOutput as { products: unknown[] }).products.length, 8);
  await assert.rejects(service().svc.http.text("https://p1.ecom.samsung.com/v1/exchange/api/jpn/trade-in/sku-devices/jp/SM-F776QLGASJP"), /allowed/);
});
