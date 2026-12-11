import { test } from "node:test";
import assert from "node:assert/strict";
import { SamsungLookupError } from "../src/core/errors.ts";
import { createJpSamsungExtension, createJpSamsungTools, JpSamsungService } from "../src/markets/jp/index.ts";
import { JP_ROOT, jpRoutes, routedFetch } from "./fake-aem-toko.ts";

const NOW = () => new Date("2026-12-11T00:00:00Z");
function service(routes = jpRoutes()) {
  const f = routedFetch(routes);
  return { svc: new JpSamsungService({ fetch: f.fetch, retry: { retries: 0 }, now: NOW }), asked: f.asked };
}

test("jp search walks sitemap.xml -> b2c -> im-sitemap plus the home page, and finds flagships the sitemap lacks", async () => {
  const { svc, asked } = service();
  const flip = (await svc.search("galaxy z flip8")).hits;
  assert.equal(flip[0]?.family, "galaxy-z-flip8");
  assert.equal(flip[0]?.buyUrl, `${JP_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(flip[0]?.listedBuyPage, false);
  assert.deepEqual(asked, [`${JP_ROOT}sitemap.xml`, `${JP_ROOT}b2c-sitemap.xml`, `${JP_ROOT}im-sitemap.xml`, JP_ROOT]);

  assert.equal((await svc.search("ギャラクシー フリップ8")).hits[0]?.family, "galaxy-z-flip8");
  assert.equal((await svc.search("Ｚ Ｆｏｌｄ ８")).hits[0]?.family, "galaxy-z-fold8");
  assert.equal((await svc.search("s26 ウルトラ")).hits[0]?.family, "galaxy-s26-ultra");
  assert.equal((await svc.search("タブ s11")).hits[0]?.family, "galaxy-tab-s11");
  const a57 = (await svc.search("galaxy a57")).hits;
  assert.deepEqual(a57.map((h) => [h.family, h.listedBuyPage]), [["galaxy-a57-5g", true]]);
  assert.deepEqual((await svc.search("SM-A576Q")).hits[0], { ...a57[0], score: 100, modelCodes: ["SM-A576QZAASJP"] });
  assert.equal(asked.length, 4, "the family list is crawled once");

  const all = (await svc.families()).families.map((f) => `${f.category}/${f.family}`).sort();
  assert.deepEqual(all, [
    "smartphones/galaxy-a57-5g",
    "smartphones/galaxy-s25-ultra",
    "smartphones/galaxy-s26-ultra",
    "smartphones/galaxy-z-flip7",
    "smartphones/galaxy-z-flip8",
    "smartphones/galaxy-z-fold8",
    "tablets/galaxy-tab-s11",
  ]);
});

test("jp getProduct keeps all 22 BC_GROUP SKUs and adds live Toko fields to the Samsung.com ones", async () => {
  const { svc, asked } = service();
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.groupId, "15484");
  assert.equal(p.url, `${JP_ROOT}smartphones/galaxy-z-flip8/buy/`);
  assert.equal(p.products.length, 22);
  const tokoUrl = asked.find((u) => u.includes("/products?"))!;
  assert.match(tokoUrl, /productCodes=SM-F776QLGASJP,SM-F776QLIASJP,SM-F776QZKASJP,SM-F776QZWASJP,SM-F776QLGESJP,SM-F776QLIESJP,SM-F776QZKESJP&fields=SIMPLE_INFO$/);
  const mint = p.products.find((s) => s.modelCode === "SM-F776QLGASJP")!;
  assert.equal(mint.price, "192680");
  assert.equal(mint.live?.price?.value, 192680);
  assert.equal(mint.live?.salesStatus, "PURCHASABLE");
  assert.equal(mint.live?.stock?.stockLevelStatus, "inStock");
  assert.deepEqual(mint.optionMappings.map((m) => m.displayName), ["Galaxy Z Flip8", "256 GB｜12 GB", "ミント", "Samsung.com"]);
  const carrier = p.products.filter((s) => s.price === undefined);
  assert.equal(carrier.length, 15);
  assert.ok(carrier.every((s) => s.live === undefined && /(DCM|KDI|SBM|RKT)$/.test(s.modelCode)));
  // The fixture answers for two codes, so the other five priced SKUs are reported, not dropped.
  assert.deepEqual(p.liveUnknown, ["SM-F776QLIASJP", "SM-F776QZKASJP", "SM-F776QZWASJP", "SM-F776QLIESJP", "SM-F776QZKESJP"]);
  assert.equal(p.fetchedAt, "2026-12-11T00:00:00.000Z");

  const pageOnly = await service().svc.getProduct({ family: "galaxy-z-flip8" }, { live: false });
  assert.ok(pageOnly.products.every((s) => s.live === undefined) && pageOnly.liveFetchedAt === undefined);
});

test("jp getProduct: a Toko outage keeps the page and says why; a missing buy page is unknown_family with suggestions", async () => {
  const routes = jpRoutes();
  routes["https://api.shop.samsung.com/tokocommercewebservices/v2/jp/products?*"] = [503, "down"];
  const p = await service(routes).svc.getProduct({ family: "galaxy-z-flip8" });
  assert.equal(p.products.length, 22);
  assert.match(p.liveError ?? "", /503/);

  await assert.rejects(service().svc.getProduct({ family: "galaxy-z-flip9" }), (e: unknown) => {
    assert.ok(e instanceof SamsungLookupError);
    assert.equal(e.code, "unknown_family");
    assert.ok(e.didYouMean.includes("galaxy-z-flip8"), e.didYouMean.join());
    return true;
  });
});

test("jp trade-in: query narrows the price map, best match first; no query lists highest credit first", async () => {
  const { svc } = service();
  const iphone = await svc.getTradeInDevices("SM-F776QLGASJP", { query: "アイフォン 17 Pro Max" });
  assert.equal(iphone.total, 3);
  assert.equal(iphone.matched, 1);
  assert.equal(iphone.devices[0]?.name, "iPhone 17 Pro Max 2TB");
  assert.equal(iphone.devices[0]?.estimated_discount.total.amount, 157800);
  assert.deepEqual(iphone.brands, ["Samsung", "Apple"]);
  assert.equal((await svc.getTradeInDevices("sm-f776qlgasjp", { query: "galaxy watch 8" })).devices[0]?.name, "Galaxy Watch 8 Classic (LTE)");
  assert.equal((await svc.getTradeInDevices("SM-F776QLGASJP", { query: "pixel 9" })).matched, 0);
  const top = await svc.getTradeInDevices("SM-F776QLGASJP", { limit: 2 });
  assert.deepEqual(top.devices.map((d) => d.estimated_discount.total.amount), [161600, 157800]);
  await assert.rejects(svc.getTradeInDevices("SM-NOPE"), (e: unknown) => e instanceof SamsungLookupError && e.code === "no_data");
});

test("jp extension registers samsung_jp_* tools that return values or { error }", async () => {
  const ext = createJpSamsungExtension({ fetch: routedFetch(jpRoutes()).fetch, retry: { retries: 0 } });
  assert.equal(ext.name, "samsung_jp");
  const { svc } = service();
  const tools = createJpSamsungTools(svc);
  assert.deepEqual(tools.map((t) => t.name), ["samsung_jp_search", "samsung_jp_get_product", "samsung_jp_get_trade_in"]);
  const ctx = {} as never;
  const search = await tools[0].execute({ query: "flip8" }, undefined as never, ctx);
  assert.equal((search.structuredOutput as { hits: { family: string }[] }).hits[0]?.family, "galaxy-z-flip8");
  const trade = await tools[2].execute({ sku: "SM-F776QLGASJP", query: "Fold7" }, undefined as never, ctx);
  assert.equal((trade.structuredOutput as { devices: { name: string }[] }).devices[0]?.name, "Galaxy Z Fold7 1TB");
  const missing = await tools[1].execute({ family: "galaxy-x1" }, undefined as never, ctx);
  assert.equal("isError" in missing && missing.isError, true);
  assert.equal((missing.structuredOutput as { error: { code: string } }).error.code, "unknown_family");
});

test("jp allow-list: pages, Toko products and sku-devices only; servicesv2, carts and other hosts throw before fetching", async () => {
  const { svc, asked } = service();
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/jp/servicesv2/getTradeInSimpleInfo",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/jp/users/anonymous/carts",
    "https://p1.ecom.samsung.com/v1/exchange/api/jpn/trade-in/create-exchange",
    "https://www.samsung.com/us/smartphones/",
  ])
    await assert.rejects(svc.http.text(url), /allowed/);
  assert.deepEqual(asked, []);
});
