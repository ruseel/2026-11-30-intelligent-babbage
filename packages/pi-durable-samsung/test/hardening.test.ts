import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { compile } from "@earendil-works/pi-schema";
import { SamsungApiError, SamsungHttpClient } from "../src/core/http.ts";
import { createHttpCache } from "../src/core/http-cache.ts";
import { TtlCache } from "../src/core/ttl-cache.ts";
import { SamsungLookupError } from "../src/core/errors.ts";
import { parseBcGroup, parseSkuDevices, conditionExchangeDeviceSchema, parseTokoLookup, searchFamilies, familyIndex, AEM_TOKO_SITES } from "../src/platforms/aem-toko/index.ts";
import { JpSamsungService } from "../src/markets/jp/index.ts";
import { fixture, JP_ROOT, jpRoutes, routedFetch } from "./fake-aem-toko.ts";

const ROOT = "https://www.samsung.com/jp/";
const BLOCK = "<html><head><title>Access Denied</title></head><body>Reference #18.abc https://errors.edgesuite.net/18.abc</body></html>";
const noSleep = { sleep: async () => {}, random: () => 0 };

function client(answer: (url: string, n: number) => Response | Promise<Response>, extra: { maxBodyBytes?: number; retries?: number; timeoutMs?: number } = {}) {
  const asked: string[] = [];
  const http = new SamsungHttpClient({
    allow: [ROOT],
    retry: { retries: extra.retries ?? 0, ...noSleep },
    ...(extra.maxBodyBytes ? { maxBodyBytes: extra.maxBodyBytes } : {}),
    ...(extra.timeoutMs ? { timeoutMs: extra.timeoutMs } : {}),
    fetch: async (input, init) => {
      assert.equal(init?.redirect, "manual", "redirects are followed by the client, hop by hop");
      asked.push(String(input));
      return answer(String(input), asked.length);
    },
  });
  return { http, asked };
}
const redirect = (location: string) => new Response(null, { status: 302, headers: { location } });

test("http: each redirect hop is checked against the allow-list before it is requested; the answering URL is returned", async () => {
  const ok = client((url) => (url.endsWith("/flip7/buy/") ? redirect("/jp/smartphones/galaxy-z/?available-to-order") : new Response("series page")));
  const got = await ok.http.fetched(`${ROOT}smartphones/flip7/buy/`);
  assert.equal(got.url, `${ROOT}smartphones/galaxy-z/?available-to-order`);
  assert.equal(got.value, "series page");

  const off = client(() => redirect("https://api.shop.samsung.com/tokocommercewebservices/v2/jp/servicesv2/x"), { retries: 2 });
  await assert.rejects(off.http.text(`${ROOT}x/`), (e) => e instanceof SamsungApiError && /outside the allowed URLs/.test(e.message));
  assert.deepEqual(off.asked, [`${ROOT}x/`], "the off-list hop is never requested, and the refusal is not retried");
});

test("http: a body over maxBodyBytes is refused (by Content-Length or while streaming) and not retried", async () => {
  const declared = client(() => new Response("x".repeat(64), { headers: { "content-length": "64" } }), { maxBodyBytes: 32, retries: 2 });
  await assert.rejects(declared.http.text(`${ROOT}a/`), /larger than 32 bytes/);
  assert.equal(declared.asked.length, 1);
  const streamed = client(() => new Response(new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode("y".repeat(40))); c.close(); } })), { maxBodyBytes: 32 });
  await assert.rejects(streamed.http.text(`${ROOT}b/`), /larger than 32 bytes/);
  const fine = client(() => new Response("日本語"), { maxBodyBytes: 32 });
  assert.equal(await fine.http.text(`${ROOT}c/`), "日本語");
});

test("http: a 200 Access Denied page is a retried outage, never a body", async () => {
  const c = client((_u, n) => new Response(n === 1 ? BLOCK : "real page", { status: 200, headers: { "content-type": "text/html" } }), { retries: 1 });
  assert.equal(await c.http.text(`${ROOT}d/`), "real page");
  assert.equal(c.asked.length, 2);
  const always = client(() => new Response(BLOCK, { status: 200 }));
  await assert.rejects(always.http.text(`${ROOT}d/`), (e) => e instanceof SamsungApiError && e.status === 200 && /Access Denied/.test(e.message));
});

test("http-cache: a 200 block page is dropped from the RFC 9111 cache, a real page is kept", async () => {
  let n = 0;
  const server = createServer((_req, res) => {
    n++;
    res.writeHead(200, { "content-type": "text/html" });
    res.end(n === 1 ? BLOCK : "<html>buy page</html>");
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()));
  const base = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;
  const cache = createHttpCache({ ttlSeconds: 3600 });
  try {
    const http = new SamsungHttpClient({ allow: [base], fetch: cache.fetch, retry: { retries: 0 } });
    await assert.rejects(http.text(`${base}buy/`), /Access Denied/);
    assert.equal(await http.text(`${base}buy/`), "<html>buy page</html>", "the block page was not served from the cache");
    assert.equal(await http.text(`${base}buy/`), "<html>buy page</html>");
    assert.equal(n, 2, "the real page is cached");
  } finally {
    await cache.close();
    await new Promise<void>((r) => server.close(() => r()));
  }
});

test("http: network failures say what happened, without blaming Akamai", async () => {
  const dns = client(() => Promise.reject(new TypeError("fetch failed", { cause: new Error("getaddrinfo ENOTFOUND www.samsung.com") })));
  await assert.rejects(dns.http.text(`${ROOT}e/`), (e) => e instanceof SamsungApiError && /ENOTFOUND/.test(e.message) && !/Akamai/.test(e.message));
  const never = new SamsungHttpClient({
    allow: [ROOT],
    timeoutMs: 20,
    retry: { retries: 0 },
    fetch: (_i, init) => new Promise((_r, reject) => init?.signal?.addEventListener("abort", () => reject(init.signal!.reason))),
  });
  await assert.rejects(never.text(`${ROOT}f/`), (e) => e instanceof SamsungApiError && /No answer within 20 ms/.test(e.message));
});

test("TtlCache: one waiter aborting does not abort the shared load for the others", async () => {
  const cache = new TtlCache(() => 0);
  let loads = 0;
  let finish!: (v: string) => void;
  const load = () => (loads++, new Promise<string>((r) => (finish = r)));
  const a = new AbortController();
  const first = cache.get("k", 1000, load, undefined, a.signal).value;
  const second = cache.get("k", 1000, load).value;
  a.abort(new DOMException("gone", "AbortError"));
  await assert.rejects(first, { name: "AbortError" });
  finish("page");
  assert.equal(await second, "page");
  assert.equal(loads, 1);
  assert.equal(await cache.get("k", 1000, load).value, "page", "the finished load is cached for later callers");
});

test("JP ExchangeAPI shares the live cache: cancellation, normalized SKU, TTL and cached no_data", async () => {
  let now = 1000;
  let requests = 0;
  const pending = Promise.withResolvers<Response>();
  const body = fixture("jp-sku-devices-SM-F776QLGASJP.json");
  const service = new JpSamsungService({
    now: () => new Date(now), liveTtlMs: 10, retry: { retries: 0 },
    fetch: async (input) => {
      requests++;
      if (requests === 1) return pending.promise;
      return new Response(body, { status: String(input).endsWith("/NOPE") ? 404 : 200 });
    },
  });
  const controller = new AbortController();
  const first = service.getTradeInDevices(" sm-f776qlgasjp ", { signal: controller.signal });
  const second = service.getTradeInDevices("SM-F776QLGASJP", { limit: 1 });
  controller.abort(new DOMException("gone", "AbortError"));
  await assert.rejects(first, { name: "AbortError" });
  pending.resolve(new Response(body));
  const result = await second;
  assert.equal(result.sku, "SM-F776QLGASJP");
  assert.equal(result.devices.length, 1);
  assert.equal(result.total, 3);
  now = 1009;
  assert.equal((await service.getTradeInDevices("SM-F776QLGASJP")).fetchedAt, result.fetchedAt);
  assert.equal(requests, 1);
  now = 1010;
  assert.notEqual((await service.getTradeInDevices("SM-F776QLGASJP")).fetchedAt, result.fetchedAt);
  assert.equal(requests, 2);
  await assert.rejects(service.getTradeInDevices("NOPE"), { code: "no_data" });
  await assert.rejects(service.getTradeInDevices("nope"), { code: "no_data" });
  assert.equal(requests, 3);
  now = 1020;
  await assert.rejects(service.getTradeInDevices("NOPE"), { code: "no_data" });
  assert.equal(requests, 4);
});

test("TtlCache: past maxEntries the least recently used settled entries are evicted", async () => {
  let t = 0;
  const cache = new TtlCache(() => t, { maxEntries: 2 });
  const loads: string[] = [];
  const get = (k: string) => cache.get(k, 1000, async () => (loads.push(k), k)).value;
  await get("a");
  await get("b");
  await get("a"); // a is now the most recent
  await get("c"); // evicts b
  assert.equal(cache.size, 2);
  await get("a");
  await get("b");
  assert.deepEqual(loads, ["a", "b", "c", "b"]);
  t = 5000; // all expired: swept first
  await get("d");
  assert.equal(cache.size, 1);
});

test("parsers: unexpected bodies are upstream faults (SamsungApiError), malformed entries are dropped", () => {
  assert.throws(() => parseTokoLookup({ error: "x" }, ["SM-1"], "u"), (e) => e instanceof SamsungApiError && /not a product list/.test(e.message));
  const isDevice = compile(conditionExchangeDeviceSchema).check;
  assert.throws(() => parseSkuDevices(null, isDevice, "u"), SamsungApiError);
  const devices = JSON.parse(fixture("jp-sku-devices-SM-F776QLGASJP.json"));
  assert.equal(parseSkuDevices([...devices, { id: "x" }, { name: "y", estimated_discount: {} }], isDevice).length, devices.length);
  const g = parseBcGroup('var BC_GROUP = {"groupId":"1","groupName":"G","buyingOptions":[{"typeCode":"OPT-031","optionItems":[{"itemId":"1"},{"itemId":"2","displayName":"Black"}]}],"products":{"A":{"modelCode":"A","modelName":"A"},"B":{"price":"1"}}};');
  assert.deepEqual(Object.keys(g.products), ["A"]);
  assert.deepEqual(g.products.A?.optionMappings, []);
  assert.deepEqual(g.buyingOptions[0]?.optionItems.map((i) => i.itemId), ["2"]);
  assert.deepEqual(g.services, []);
});

test("getProduct: a Toko 200 with an unexpected body degrades to liveError, the page fields stay", async () => {
  const routes = jpRoutes();
  routes["https://api.shop.samsung.com/tokocommercewebservices/v2/jp/products?*"] = [200, '{"errors":[{"type":"UnknownError"}]}'];
  const svc = new JpSamsungService({ fetch: routedFetch(routes).fetch, retry: { retries: 0 } });
  const p = await svc.getProduct({ family: "galaxy-z-flip8" });
  assert.match(p.liveError ?? "", /not a product list/);
  assert.equal(p.products.length, 22);
  assert.ok(p.products.every((s) => s.live === undefined));
});

test("jp search: variant words, stems, model-code spellings, codes of pages already read, and a reason for no hits", async () => {
  const svc = new JpSamsungService({ fetch: routedFetch(jpRoutes()).fetch, retry: { retries: 0 } });
  const fe = await svc.search("Galaxy S25 FE");
  assert.deepEqual(fe.hits, [], "FE is a model of its own: S25 and S25 Ultra are not it");
  assert.deepEqual(fe.didYouMean, ["galaxy-s25-ultra"]);
  assert.deepEqual((await svc.search("flip")).hits.map((h) => h.family).sort(), ["galaxy-z-flip7", "galaxy-z-flip8"]);
  assert.deepEqual((await svc.search("フリップ")).hits.map((h) => h.family).sort(), ["galaxy-z-flip7", "galaxy-z-flip8"]);
  for (const q of ["SM A576", "SMA576", "ｓｍ－ａ５７６"]) assert.equal((await svc.search(q)).hits[0]?.family, "galaxy-a57-5g", q);
  assert.match((await svc.search("スマホ")).note ?? "", /no model words/);
  assert.match((await svc.search("iPhone")).note ?? "", /No .* family matches/);

  const carrier = await svc.search("SM-F776DZKADCM");
  assert.deepEqual(carrier.hits, []);
  assert.match(carrier.note ?? "", /no buy page read so far/);
  await svc.getProduct({ family: "galaxy-z-flip8" }, { live: false });
  assert.deepEqual((await svc.search("SM-F776DZKADCM")).hits.map((h) => [h.family, h.modelCodes]), [["galaxy-z-flip8", ["SM-F776DZKADCM"]]]);
  const prefix = await svc.search("SM-F776XXXXXX");
  assert.equal(prefix.hits[0]?.family, "galaxy-z-flip8");
  assert.match(prefix.note ?? "", /starting with SM-F776/);
});

test("searchFamilies: an unmatched non-variant word costs score but does not drop the family", () => {
  const site = AEM_TOKO_SITES.jp;
  const index = familyIndex(site, [`${ROOT}smartphones/galaxy-z-flip8/buy/`, `${ROOT}smartphones/galaxy-z-flip7/`]);
  const r = searchFamilies(site, index, "galaxy z flip8 docomo");
  assert.deepEqual(r.hits.map((h) => h.family), ["galaxy-z-flip8"]);
  assert.ok(r.hits[0]!.score < searchFamilies(site, index, "galaxy z flip8").hits[0]!.score);
});

test("getProduct: a buy page that redirects away (end of sale) is discontinued, cached like a 404", async () => {
  const routes = jpRoutes();
  routes[`${JP_ROOT}smartphones/galaxy-z/?available-to-order`] = [200, "<html>Galaxy Z series</html>"];
  const f = routedFetch(routes);
  const fetch = (async (input: RequestInfo | URL, init?: RequestInit) =>
    String(input) === `${JP_ROOT}smartphones/galaxy-z-flip7/buy/` ? (f.asked.push(String(input)), redirect("/jp/smartphones/galaxy-z/?available-to-order")) : f.fetch(input, init)) as typeof globalThis.fetch;
  const svc = new JpSamsungService({ fetch, retry: { retries: 0 } });
  const err = await svc.getProduct({ family: "galaxy-z-flip7" }).catch((e) => e);
  assert.ok(err instanceof SamsungLookupError && err.code === "discontinued", String(err));
  assert.match(err.message, /galaxy-z\/\?available-to-order/);
  assert.ok(err.didYouMean.includes("galaxy-z-flip8"));
  const n = f.asked.length;
  await assert.rejects(svc.getProduct({ family: "galaxy-z-flip7" }), { code: "discontinued" });
  assert.equal(f.asked.length, n, "the answer is cached");
});
