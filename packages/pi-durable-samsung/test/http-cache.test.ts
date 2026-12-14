// RFC 9111 HTTP cache: within the configured TTL a second GET is served with no network,
// even when the origin sent a short max-age or none; after the TTL a 304 revalidation is used.
import assert from "node:assert/strict";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { SamsungUsApi } from "../src/api/client.ts";
import { createHttpCache, type HttpCache } from "../src/core/http-cache.ts";
import { getHttpCacheOutcome } from "../src/core/http-cache-outcome.ts";
import type { SamsungEvent } from "../src/core/observe.ts";

type Hit = { path: string; inm?: string };
type Server = { port: number; hits: Hit[]; url: (p: string) => string; close: () => Promise<void> };

async function startServer(): Promise<Server> {
  const hits: Hit[] = [];
  const server = createServer((req: IncomingMessage, res: ServerResponse) => {
    const path = req.url ?? "/";
    hits.push({ path, inm: typeof req.headers["if-none-match"] === "string" ? req.headers["if-none-match"] : undefined });
    if (req.headers["if-none-match"] === '"v1"') {
      res.writeHead(304, { etag: '"v1"', "cache-control": "public, max-age=1", "set-cookie": "session=1; Path=/" });
      res.end();
      return;
    }
    if (path === "/buy" || path === "/buy/" || /\/buy\/?$/.test(path)) {
      res.writeHead(302, { location: "/buy/sku123/", "cache-control": "max-age=0", "set-cookie": "session=1; Path=/" });
      res.end();
      return;
    }
    const headers: Record<string, string> = { etag: '"v1"', "last-modified": "Wed, 01 Jan 2020 00:00:00 GMT", "content-type": "text/html", "set-cookie": "session=1; Path=/" };
    if (path.includes("/buy")) {
      headers["cache-control"] = "public, max-age=1";
      res.writeHead(200, headers);
      res.end("BUY-PAGE");
      return;
    }
    // Landing-style: etag + last-modified, no cache-control.
    res.writeHead(200, headers);
    res.end("LAND".repeat(1000));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
  const port = (server.address() as { port: number }).port;
  return {
    port,
    hits,
    url: (p: string) => `http://127.0.0.1:${port}${p}`,
    close: () => new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve()))),
  };
}

async function withCache<T>(ttlSeconds: number, run: (c: HttpCache, server: Server) => Promise<T>, extra: { path?: string } = {}): Promise<T> {
  const server = await startServer();
  const c = createHttpCache({ ttlSeconds, ...extra });
  try {
    return await run(c, server);
  } finally {
    await c.close();
    await server.close();
  }
}

function throughClient(c: HttpCache, port: number, observe?: (e: SamsungEvent) => void): SamsungUsApi {
  const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const src = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const u = new URL(src);
    u.protocol = "http:";
    u.host = `127.0.0.1:${port}`;
    return c.fetch(u.href, init);
  }) as typeof fetch;
  return new SamsungUsApi({ fetch: fetchImpl, observe, retry: { retries: 0 } });
}

test("a buy page with max-age=1 is served from cache with no network within a longer TTL", async () => {
  await withCache(86_400, async (c, server) => {
    const first = await c.fetch(server.url("/buy/sku123/"));
    const body1 = await first.text();
    assert.equal(body1, "BUY-PAGE");
    assert.equal(getHttpCacheOutcome(first), "miss");
    assert.equal(server.hits.length, 1);
    const second = await c.fetch(server.url("/buy/sku123/"));
    assert.equal(await second.text(), body1);
    assert.equal(getHttpCacheOutcome(second), "hit");
    assert.equal(server.hits.length, 1, "second fetch must not reach the server");
  });
});

test("a landing page with etag and no cache-control is also a hit with no network within the TTL", async () => {
  await withCache(86_400, async (c, server) => {
    const first = await c.fetch(server.url("/us/smartphones/galaxy-s26/"));
    const body1 = await first.text();
    assert.equal(body1, "LAND".repeat(1000));
    assert.equal(getHttpCacheOutcome(first), "miss");
    const second = await c.fetch(server.url("/us/smartphones/galaxy-s26/"));
    assert.equal(await second.text(), body1);
    assert.equal(getHttpCacheOutcome(second), "hit");
    assert.equal(server.hits.length, 1);
  });
});

test("a redirecting buy page is fully cached: the second fetch makes no network request", async () => {
  await withCache(86_400, async (c, server) => {
    const first = await c.fetch(server.url("/buy"), { redirect: "follow" });
    assert.equal(await first.text(), "BUY-PAGE");
    assert.equal(server.hits.length, 2, "first fetch follows 302 then 200");
    const second = await c.fetch(server.url("/buy"), { redirect: "follow" });
    assert.equal(await second.text(), "BUY-PAGE");
    assert.equal(getHttpCacheOutcome(second), "hit");
    assert.equal(server.hits.length, 2, "cached 302 and 200, no second trip");
  });
});

test("after the TTL a conditional request is sent and a 304 revalidation reuses the body", async () => {
  await withCache(0, async (c, server) => { // TTL 0: stored but already stale, so the next fetch revalidates without sleeping
    const first = await c.fetch(server.url("/land-expire"));
    const body1 = await first.text();
    assert.equal(getHttpCacheOutcome(first), "miss");
    const second = await c.fetch(server.url("/land-expire"));
    assert.equal(await second.text(), body1);
    assert.equal(second.status, 200);
    assert.equal(getHttpCacheOutcome(second), "revalidated");
    assert.equal(server.hits.length, 2);
    assert.equal(server.hits[1]?.inm, '"v1"');
  });
});

test("the client reports an HTTP cache hit, does not count it as a request, and keeps the simple cache option working", async () => {
  await withCache(86_400, async (c, server) => {
    const events: SamsungEvent[] = [];
    const api = throughClient(c, server.port, (e) => void events.push(e));
    const buy = "https://www.samsung.com/us/smartphones/galaxy-s26/buy/sku123/";
    assert.equal(await api.text(buy, undefined, "text/html"), "BUY-PAGE");
    assert.equal(await api.text(buy, undefined, "text/html"), "BUY-PAGE");
    const http = events.filter((e) => e.type === "cache" && e.layer === "http");
    assert.deepEqual(http.map((e) => e.type === "cache" && { hit: e.hit, revalidated: e.revalidated ?? false, key: e.key }), [
      { hit: false, revalidated: false, key: buy },
      { hit: true, revalidated: false, key: buy },
    ]);
    assert.equal(events.filter((e) => e.type === "request").length, 1, "the hit is not a request event");
    assert.deepEqual(api.stats, { requests: 1, retries: 0, failures: 0 });
    assert.equal(server.hits.length, 1);
  });

  const simple = new SamsungUsApi({
    cache: new Map(),
    fetch: (async () => new Response("from-network", { status: 200 })) as typeof fetch,
    retry: { retries: 0 },
  });
  const land = "https://www.samsung.com/us/smartphones/galaxy-s26/";
  assert.equal(await simple.text(land), "from-network");
  assert.equal(await simple.text(land), "from-network");
  assert.deepEqual(simple.stats, { requests: 1, retries: 0, failures: 0 });
});

test("the client reports a 304 revalidation as a cache event and one request with status 304", async () => {
  await withCache(0, async (c, server) => { // TTL 0: stored but already stale, so the next fetch revalidates without sleeping
    const events: SamsungEvent[] = [];
    const api = throughClient(c, server.port, (e) => void events.push(e));
    const land = "https://www.samsung.com/us/smartphones/galaxy-s26/expire/";
    const body = await api.text(land, undefined, "text/html");
    assert.equal(await api.text(land, undefined, "text/html"), body);
    const http = events.filter((e) => e.type === "cache" && e.layer === "http");
    assert.equal(http[1]?.type === "cache" && http[1].hit && http[1].revalidated, true);
    const requests = events.filter((e) => e.type === "request");
    assert.equal(requests.length, 2);
    assert.equal(requests[1]?.type === "request" && requests[1].status, 304);
    assert.equal(api.stats.requests, 2);
  });
});

test("a SQLite store serves a hit the same way as the memory store", async () => {
  const dir = mkdtempSync(join(tmpdir(), "samsung-http-cache-"));
  try {
    await withCache(86_400, async (c, server) => {
      const first = await c.fetch(server.url("/sqlite"));
      assert.equal(getHttpCacheOutcome(first), "miss");
      await first.text();
      const second = await c.fetch(server.url("/sqlite"));
      assert.equal(await second.text(), "LAND".repeat(1000));
      assert.equal(getHttpCacheOutcome(second), "hit");
      assert.equal(server.hits.length, 1);
    }, { path: join(dir, "cache.sqlite") });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
