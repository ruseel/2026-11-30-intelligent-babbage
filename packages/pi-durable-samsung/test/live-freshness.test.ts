// Price and stock never look fresher than they are: live endpoints skip the 24 h HTTP cache, and a cached page reports when it was really fetched.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { test } from "node:test";
import { createHttpCache } from "../src/core/http-cache.ts";
import { setHttpCacheOutcome } from "../src/core/http-cache-outcome.ts";
import { SamsungService } from "../src/service.ts";
import { fakeFetch } from "./fake-samsung.ts";

test("the 24 h HTTP cache stores static documents but never live price, stock, offer or review responses", async () => {
  const hits: string[] = [];
  const server = createServer((req, res) => {
    hits.push(req.url ?? "");
    res.writeHead(200, { "cache-control": "public, max-age=600", "content-type": "application/json" });
    res.end("{}");
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()));
  const base = `http://127.0.0.1:${(server.address() as { port: number }).port}/us/gapi/v1/bridge/cacheable`;
  const cache = createHttpCache({ ttlSeconds: 86_400 });
  try {
    const paths = {
      live: [
        "/ecom-data?group_id=1&component=catalog,inventory,pricing,paymentOptions",
        "/bridge-data?data_type=Offer,ExchangeDevices&group_id=1",
        "/bridge-data?data_type=PricingPromotion&group_id=1",
        "/bridge-data?data_type=AddOnData&group_id=1",
        "/bv/statistics?productId=X",
      ],
      static: ["/bridge-data?data_type=Specs&group_id=1&modelCode=X"],
    };
    for (const p of [...paths.live, ...paths.static]) for (let i = 0; i < 2; i++) await (await cache.fetch(base + p)).text();
    for (const p of paths.live) assert.equal(hits.filter((h) => h.endsWith(p)).length, 2, `${p} must reach the server each time`);
    for (const p of paths.static) assert.equal(hits.filter((h) => h.endsWith(p)).length, 1, `${p} is served from the cache`);
  } finally {
    await cache.close();
    await new Promise<void>((r) => server.close(() => r()));
  }
});

/** fakeFetch as if every response came out of the HTTP cache, stored `ageSeconds` ago. */
const agedFetch = (ageSeconds: number) =>
  (async (input: string | URL | Request, init?: RequestInit) => {
    const r = await fakeFetch(input, init);
    const res = new Response(await r.text(), { status: r.status, headers: { age: String(ageSeconds) } });
    setHttpCacheOutcome(res, "hit");
    return res;
  }) as typeof fetch;

test("a buy page served from the HTTP cache reports the time samsung.com sent it, not the time of the call", async () => {
  const s = new SamsungService({ fetch: agedFetch(3 * 3600), now: () => new Date("2026-11-25T12:00:00Z"), retry: { retries: 0 } });
  const notes = await s.getFootnotes({ family: "galaxy-s26-ultra" });
  assert.equal(notes.fetchedAt, "2026-11-25T09:00:00.000Z");
  const cachedPrices = await s.getProduct({ family: "galaxy-s26-ultra" }, { live: false });
  assert.equal(cachedPrices.fetchedAt, "2026-11-25T09:00:00.000Z");
  const specs = await s.getSpecs({ family: "galaxy-s26-ultra" });
  assert.equal(specs.fetchedAt, "2026-11-25T09:00:00.000Z");
});

test("a response fetched from the network is stamped with the time of the call", async () => {
  const s = new SamsungService({ fetch: fakeFetch, now: () => new Date("2026-11-25T12:00:00Z"), retry: { retries: 0 } });
  assert.equal((await s.getProduct({ family: "galaxy-s26-ultra" })).fetchedAt, "2026-11-25T12:00:00.000Z");
});
