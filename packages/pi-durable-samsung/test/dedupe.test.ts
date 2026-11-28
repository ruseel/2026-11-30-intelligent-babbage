// Concurrent calls for the same data share one samsung.com request (Bob's probe A-C, /workspace/bob-review-samsung/probe).
import assert from "node:assert/strict";
import { test } from "node:test";
import { SamsungService } from "../src/service.ts";
import { fakeFetch, requested } from "./fake-samsung.ts";

/** Requests made by `run`, as path+query with a count per URL. */
async function count(run: () => Promise<unknown>): Promise<Map<string, number>> {
  requested.length = 0;
  await run();
  const c = new Map<string, number>();
  for (const u of requested) c.set(u.replace("https://www.samsung.com", ""), (c.get(u.replace("https://www.samsung.com", "")) ?? 0) + 1);
  return c;
}
const dupes = (c: Map<string, number>) => [...c].filter(([, n]) => n > 1);

let t = Date.parse("2026-11-25T00:00:00Z");
const svc = () => new SamsungService({ fetch: fakeFetch, now: () => new Date(t), retry: { retries: 0 } });

test("four parallel tools on one family fetch its buy page once", async () => {
  const s = svc();
  const ref = { family: "galaxy-s26-ultra" };
  const c = await count(() => Promise.all([s.getProduct(ref), s.getSpecs(ref), s.getOfferGuide(ref), s.getReviews(ref)]));
  assert.equal(c.get("/us/smartphones/galaxy-s26-ultra/buy/"), 1);
  assert.deepEqual(dupes(c), []);
});

test("compare of two families on one page fetches ecom-data once", async () => {
  const s = svc();
  const c = await count(() => s.compare([{ family: "galaxy-s26" }, { family: "galaxy-s26-plus" }]));
  assert.equal([...c].filter(([u]) => u.includes("/ecom-data?")).reduce((n, [, k]) => n + k, 0), 1);
});

test("ecom-data is reused only for a short time: after a minute the live price is fetched again", async () => {
  const s = svc();
  const ref = { family: "galaxy-s26-ultra" };
  const ecom = (c: Map<string, number>) => [...c].filter(([u]) => u.includes("/ecom-data?")).reduce((n, [, k]) => n + k, 0);
  assert.equal(ecom(await count(() => s.getProduct(ref))), 1);
  t += 30_000;
  assert.equal(ecom(await count(() => s.getProduct(ref))), 0, "within the short TTL");
  t += 31_000;
  assert.equal(ecom(await count(() => s.getProduct(ref))), 1, "past the short TTL");
});

test("two parallel searches on a cold catalog crawl the sitemap once", async () => {
  const s = svc();
  const c = await count(() => Promise.all([s.search("s26 ultra"), s.search("z flip8")]));
  assert.equal(c.get("/us/sitemap.xml"), 1);
  assert.deepEqual(dupes(c), []);
});

test("a failed load is not shared with later calls: the next call fetches again", async () => {
  let fail = true;
  const flaky = (async (input: string | URL | Request, init?: RequestInit) => {
    if (fail && String(input).includes("/buy/")) return new Response("busy", { status: 503 });
    return fakeFetch(input, init);
  }) as typeof fetch;
  const s = new SamsungService({ fetch: flaky, now: () => new Date(t), retry: { retries: 0 } });
  await assert.rejects(s.getSpecs({ family: "galaxy-s26-ultra" }));
  fail = false;
  assert.equal((await s.getSpecs({ family: "galaxy-s26-ultra" })).sku, "SM-S948UZVEXAA");
});
