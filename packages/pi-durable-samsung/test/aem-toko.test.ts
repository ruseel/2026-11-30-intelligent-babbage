import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SamsungApiError, SamsungHttpClient } from "../src/core/http.ts";
import { SamsungLookupError } from "../src/core/errors.ts";
import { isLiveData } from "../src/core/http-cache.ts";
import { AEM_TOKO_SITES, aemTokoAllowList, ExchangeAPI, conditionExchangeDeviceSchema, skuDevicesUrl, getTokoProducts, getTokoStockInfo, parseBcGroup, type AemTokoSite } from "../src/platforms/aem-toko/index.ts";
import { JpSamsungService } from "../src/markets/jp/service.ts";
import { UkSamsungService } from "../src/markets/uk/service.ts";
import { BeSamsungService } from "../src/markets/be/service.ts";
import { NlSamsungService } from "../src/markets/nl/service.ts";

const fixture = (name: string) => readFileSync(new URL(`./fixtures/aem-toko/${name}`, import.meta.url), "utf8");
const JP = AEM_TOKO_SITES.jp;
const CN = AEM_TOKO_SITES.cn;

/** A client for `site` whose fetch serves `routes` (URL -> [status, body]) and records every URL it was asked for. */
function client(site: AemTokoSite, routes: Record<string, [number, string]>) {
  const asked: string[] = [];
  const http = new SamsungHttpClient({
    allow: aemTokoAllowList(site),
    retry: { retries: 0 },
    fetch: async (input) => {
      const url = String(input);
      asked.push(url);
      const [status, body] = routes[url] ?? [599, "unrouted"];
      return new Response(body, { status });
    },
  });
  return { http, asked };
}

test("parseBcGroup: JP Flip8 has 7 Samsung.com SKUs with prices and 15 carrier SKUs without", () => {
  const g = parseBcGroup(fixture("jp-buy-galaxy-z-flip8.html"));
  assert.equal(g.groupId, "15484");
  assert.equal(g.groupName, "Galaxy Z Flip8");
  const skus = Object.values(g.products);
  assert.equal(skus.length, 22);
  const priced = skus.filter((p) => p.price !== undefined);
  assert.equal(priced.length, 7);
  assert.ok(priced.every((p) => p.modelCode.endsWith("SJP") && p.priceCurrency === "JPY"));
  assert.deepEqual([...new Set(priced.map((p) => p.price))].sort(), ["192680", "222680"]);
  const carrier = skus.filter((p) => p.price === undefined);
  assert.equal(carrier.length, 15);
  assert.ok(carrier.every((p) => !p.modelCode.endsWith("SJP") && p.priceCurrency === undefined));
  // the sales-site option tells them apart: item 1 is Samsung.com
  const site = g.buyingOptions.find((o) => o.typeCode === "OPT-002");
  assert.deepEqual(site?.optionItems.map((i) => i.displayName), ["Samsung.com", "au", "docomo", "Rakuten Mobile", "SoftBank"]);
  const salesSite = (code: string) => g.products[code]?.optionMappings.find((m) => m.typeCode === "OPT-002")?.itemId;
  assert.ok(priced.every((p) => salesSite(p.modelCode) === "1"));
  assert.ok(carrier.every((p) => salesSite(p.modelCode) !== "1"));
  const mint = g.products["SM-F776QLGASJP"];
  assert.equal(mint?.stockLevelStatus, "inStock");
  assert.equal(mint?.displayYn, "Y");
  assert.equal(mint?.skuOptions?.[0]?.optionType, "SUM-WIB");
});

test("parseBcGroup: CN Flip8 has 8 Samsung.com SKUs in CNY and no sales-site option", () => {
  const g = parseBcGroup(fixture("cn-buy-galaxy-z-flip8.html"));
  const skus = Object.values(g.products);
  assert.equal(skus.length, 8);
  assert.ok(skus.every((p) => p.modelCode.endsWith("CHC") && p.priceCurrency === "CNY"));
  assert.deepEqual([...new Set(skus.map((p) => p.price))].sort(), ["10599", "8999"]);
  assert.deepEqual(g.buyingOptions.map((o) => o.typeCode), ["OPT-015", "OPT-007", "OPT-031"]);
});

test("parseBcGroup: a page without BC_GROUP is no_data, a cut-off one is an outage", () => {
  assert.throws(() => parseBcGroup("<html><script>var BC_MODEL = {};</script></html>", "https://www.samsung.com/jp/x/"), (e) => e instanceof SamsungLookupError && e.code === "no_data");
  assert.throws(() => parseBcGroup('var BC_GROUP = {"displayYn":"Y"};'), (e) => e instanceof SamsungLookupError && e.code === "no_data");
  const html = fixture("jp-buy-galaxy-z-flip8.html");
  assert.throws(() => parseBcGroup(html.slice(0, html.length / 2)), SamsungApiError);
});

test("toko SIMPLE_INFO: JP and CN price, stock, sales status and native extras", async () => {
  const jpUrl = "https://api.shop.samsung.com/tokocommercewebservices/v2/jp/products?productCodes=SM-F776QLGASJP,SM-F776QLGESJP&fields=SIMPLE_INFO";
  const jp = client(JP, { [jpUrl]: [200, fixture("jp-products-simple-info.json")] });
  const { value } = await getTokoProducts(jp.http, JP, ["SM-F776QLGASJP", "SM-F776QLGESJP"]);
  assert.deepEqual(jp.asked, [jpUrl]);
  assert.deepEqual(value.unknown, []);
  const mint = value.found[0]!;
  assert.deepEqual(mint.price, { currencyIso: "JPY", value: 192680, priceType: "BUY", formattedValue: "192,680円", additionalPriceCurrencies: [], conversion: 1 });
  assert.equal(mint.stock?.stockLevelStatus, "inStock");
  assert.equal(mint.salesStatus, "PURCHASABLE");
  assert.equal(mint.taxInfos?.[0]?.value, 10);
  assert.equal(mint.lowestInstallmentAmountTenure, 12);
  assert.equal(mint.aemAdditionalInfoTypes?.[0]?.type, "DELIVERY_MESSAGE");
  assert.ok(mint.supportedAvailableServices?.includes("TRADE_IN"));

  const cnUrl = "https://p1-smz-api-cdn.shop.samsung.com.cn/tokocommercewebservices/v2/cn/products?productCodes=SM-F7760LIACHC,SM-F7760LIECHC&fields=SIMPLE_INFO";
  const cn = client(CN, { [cnUrl]: [200, fixture("cn-products-simple-info.json")] });
  const got = (await getTokoProducts(cn.http, CN, ["SM-F7760LIACHC", "SM-F7760LIECHC"])).value;
  assert.deepEqual(got.found.map((p) => [p.code, p.price?.currencyIso, p.price?.value]), [["SM-F7760LIACHC", "CNY", 8999], ["SM-F7760LIECHC", "CNY", 10599]]);
  assert.equal(got.found[0]?.shippingETA, "");
  assert.ok((got.found[0]?.availableCoupons?.length ?? 0) > 0);
  assert.equal(got.found[0]?.taxInfos?.[0]?.code, "cn-vat-tax");
});

test("toko stockinfo: JP and CN", async () => {
  const jpUrl = "https://api.shop.samsung.com/tokocommercewebservices/v2/jp/products/stockinfo?productCodes=SM-F776QLGASJP,SM-F776QLGESJP";
  const jp = client(JP, { [jpUrl]: [200, fixture("jp-products-stockinfo.json")] });
  const j = (await getTokoStockInfo(jp.http, JP, ["SM-F776QLGASJP", "SM-F776QLGESJP"])).value;
  assert.deepEqual(j.found.map((s) => [s.code, s.stock?.stockLevelStatus]), [["SM-F776QLGASJP", "inStock"], ["SM-F776QLGESJP", "inStock"]]);
  const cnUrl = "https://p1-smz-api-cdn.shop.samsung.com.cn/tokocommercewebservices/v2/cn/products/stockinfo?productCodes=SM-F7760LIACHC";
  const cn = client(CN, { [cnUrl]: [200, fixture("cn-products-stockinfo.json")] });
  const c = (await getTokoStockInfo(cn.http, CN, ["SM-F7760LIACHC"])).value;
  assert.equal(c.found[0]?.stock?.stockLevelStatus, "inStock");
  assert.equal(typeof c.found[0]?.stock?.stockLevel, "number");
});

test("toko: an unknown code comes back as an entry without code and is reported as unknown", async () => {
  const url = "https://api.shop.samsung.com/tokocommercewebservices/v2/jp/products?productCodes=NOPE123,SM-F776QLGASJP&fields=SIMPLE_INFO";
  const jp = client(JP, { [url]: [200, fixture("jp-products-unknown-and-known.json")] });
  const { value } = await getTokoProducts(jp.http, JP, ["NOPE123", "SM-F776QLGASJP"]);
  assert.deepEqual(value.found.map((p) => p.code), ["SM-F776QLGASJP"]);
  assert.deepEqual(value.unknown, ["NOPE123"]);
});

test("aem-toko client: only the AEM pages, Toko products and sku-devices are reachable (no servicesv2, no cart)", async () => {
  const jp = client(JP, {});
  for (const url of [
    "https://api.shop.samsung.com/tokocommercewebservices/v2/jp/servicesv2/getTradeInSimpleInfo?productCode=SM-F776QLGASJP",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/jp/users/current/carts",
    "https://api.shop.samsung.com/tokocommercewebservices/v2/uk/products?productCodes=X",
    "https://p1.ecom.samsung.com/v1/exchange/api/jpn/trade-in/create-exchange",
  ])
    await assert.rejects(jp.http.text(url), /allowed/, url);
  assert.deepEqual(jp.asked, []);
  assert.deepEqual(aemTokoAllowList(CN), ["https://www.samsung.com.cn/", "https://p1-smz-api-cdn.shop.samsung.com.cn/tokocommercewebservices/v2/cn/products?", "https://p1-smz-api-cdn.shop.samsung.com.cn/tokocommercewebservices/v2/cn/products/"]);
});

test("gpv sku-devices: JP trade-in price map with condition ranges", async () => {
  const url = "https://p1.ecom.samsung.com/v1/exchange/api/jpn/trade-in/sku-devices/jp/SM-F776QLGASJP";
  const jp = client(JP, { [url]: [200, fixture("jp-sku-devices-SM-F776QLGASJP.json")] });
  const exchange = new ExchangeAPI({ http: jp.http, site: JP, deviceSchema: conditionExchangeDeviceSchema, aliases: {}, cached: (_key, load) => load() });
  const { value } = await exchange.getSkuDevices("SM-F776QLGASJP");
  assert.deepEqual(jp.asked, [url]);
  assert.deepEqual(value.map((d) => [d.brand, d.category]), [["Samsung", "Smartphone"], ["Apple", "Smartphone"], ["Samsung", "Watch"]]);
  for (const d of value) {
    assert.equal(d.tenant_id, "JPN");
    assert.equal(d.estimated_discount.total.currency, "JPY");
    assert.deepEqual(Object.keys(d.discount_range).sort(), ["fair", "good", "recycle", "upto"]);
    assert.equal(d.discount_range.upto.amount, d.estimated_discount.total.amount);
  }
  assert.equal(isLiveData(url), true);
});

test("gpv sku-devices: 404 TradeInDeviceNotFound is no_data; CN has no exchange and makes no request", async () => {
  const url = "https://p1.ecom.samsung.com/v1/exchange/api/jpn/trade-in/sku-devices/jp/NOPE";
  const body = '{"statusCode":404,"error":"TradeInDeviceNotFound","message":"Trade in devices not found for SKU: NOPE, Store_id: jp"}';
  const jp = client(JP, { [url]: [404, body] });
  const exchange = new ExchangeAPI({ http: jp.http, site: JP, deviceSchema: conditionExchangeDeviceSchema, aliases: {}, cached: (_key, load) => load() });
  await assert.rejects(exchange.getSkuDevices("NOPE"), (e) => e instanceof SamsungLookupError && e.code === "no_data");
  assert.equal(jp.asked.length, 1, "a 404 is an answer, not retried");
  const cn = client(CN, {});
  assert.throws(() => skuDevicesUrl(CN, "SM-F7760LIACHC"), (e) => e instanceof SamsungLookupError && e.code === "no_data");
  assert.deepEqual(cn.asked, []);
});

test("ExchangeAPI: each country keeps its response shape and drops incompatible or malformed devices", async () => {
  const jp = JSON.parse(fixture("jp-sku-devices-SM-F776QLGASJP.json"))[0];
  const uk = JSON.parse(fixture("uk-sku-devices-SM-F776BZKGEUB.json"))[0];
  const be = JSON.parse(fixture("be-sku-devices-SM-F776BZKGEUB.json"))[0];
  const nl = JSON.parse(fixture("nl-sku-devices-SM-F776BZKGEUB.json"))[0];
  for (const [Service, site, sku, valid, wrong] of [
    [JpSamsungService, JP, "SM-F776QLGASJP", jp, [uk, be]],
    [UkSamsungService, AEM_TOKO_SITES.uk, "SM-F776BZKGEUB", uk, [jp, be]],
    [BeSamsungService, AEM_TOKO_SITES.be, "SM-F776BZKGEUB", be, [jp, uk]],
    [NlSamsungService, AEM_TOKO_SITES.nl, "SM-F776BZKGEUB", nl, [jp, uk]],
  ] as const) {
    const url = `https://p1.ecom.samsung.com/v1/exchange/api/${site.tradeIn.country}/trade-in/sku-devices/${site.siteCode}/${sku}`;
    const missingCurrency = { ...valid, estimated_discount: { ...valid.estimated_discount, total: { amount: 100 } } };
    const missingMemory = { ...valid, memory: null };
    const kept = { ...valid, upstream_extra: "preserved" };
    const c = client(site, { [url]: [200, JSON.stringify([kept, ...wrong, missingCurrency, missingMemory, null])] });
    const result = await new Service({ http: c.http }).getTradeInDevices(sku);
    assert.equal(result.siteCode, site.siteCode);
    assert.equal(result.total, 1, site.siteCode);
    assert.deepEqual(result.devices, [kept], site.siteCode);
    assert.deepEqual(c.asked, [url]);
  }
});
