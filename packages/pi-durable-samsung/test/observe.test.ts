// The observer sees every HTTP attempt, backoff and cache lookup, so a profiler can tell duplicates, 404s and retries apart.
import assert from "node:assert/strict";
import { test } from "node:test";
import { SamsungUsApi } from "../src/api/client.ts";
import type { SamsungEvent } from "../src/core/observe.ts";
import { SamsungService } from "../src/service.ts";
import { fakeFetch } from "./fake-samsung.ts";

const URL1 = "https://www.samsung.com/us/smartphones/galaxy-s26/buy/";
const recorder = () => {
  const events: SamsungEvent[] = [];
  return { events, observe: (e: SamsungEvent) => void events.push(e) };
};
/** The events without their timings, which depend on the machine. */
const shape = (events: SamsungEvent[]) => events.map((e) => (e.type === "request" ? { type: e.type, attempt: e.attempt, status: e.status } : e.type === "backoff" ? { type: e.type, ms: e.ms } : e));

test("a retried request reports each attempt and the backoff between them", async () => {
  const steps = [new Response("busy", { status: 503 }), new Response("ok", { status: 200 })];
  const r = recorder();
  const api = new SamsungUsApi({ fetch: (async () => steps.shift()!) as typeof fetch, observe: r.observe, retry: { retries: 2, baseDelayMs: 500, random: () => 1, sleep: async () => {} } });
  assert.equal(await api.text(URL1), "ok");
  assert.deepEqual(shape(r.events), [
    { type: "request", attempt: 0, status: 503 },
    { type: "backoff", ms: 500 },
    { type: "request", attempt: 1, status: 200 },
  ]);
  for (const e of r.events) if (e.type === "request") assert.ok(e.ms >= 0 && e.waitMs >= 0 && e.url === URL1);
});

test("a 404 is one attempt with its status, and a network error is reported as 'error'", async () => {
  const r = recorder();
  const api = new SamsungUsApi({ fetch: (async () => new Response("no", { status: 404 })) as typeof fetch, observe: r.observe });
  await assert.rejects(api.text(URL1), /HTTP 404/);
  const down = new SamsungUsApi({ fetch: (async () => { throw new Error("ECONNRESET"); }) as typeof fetch, observe: r.observe, retry: { retries: 0 } });
  await assert.rejects(down.text(URL1));
  assert.deepEqual(shape(r.events), [{ type: "request", attempt: 0, status: 404 }, { type: "request", attempt: 0, status: "error" }]);
});

test("the service reports page and doc cache lookups: a miss first, then a hit", async () => {
  const r = recorder();
  const service = new SamsungService({ fetch: fakeFetch, observe: r.observe, retry: { retries: 0 } });
  await service.getFaq({ family: "galaxy-z-fold8-ultra" });
  await service.getFaq({ family: "galaxy-z-fold8-ultra" });
  const lookups = r.events.filter((e) => e.type === "cache").map((e) => e.type === "cache" && `${e.layer}:${e.hit ? "hit" : "miss"}`);
  assert.deepEqual(lookups, ["doc:miss", "doc:hit"]);
  await service.getProduct({ family: "galaxy-s26-ultra" }, { live: false });
  await service.getProduct({ family: "galaxy-s26-ultra" }, { live: false });
  const pages = r.events.filter((e) => e.type === "cache" && e.layer === "page").map((e) => e.type === "cache" && e.hit);
  assert.deepEqual(pages, [false, true]);
  assert.ok(r.events.some((e) => e.type === "request" && e.status === 200), "the misses fetched");
});
