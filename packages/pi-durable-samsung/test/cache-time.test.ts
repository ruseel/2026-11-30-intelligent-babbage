import assert from "node:assert/strict";
import { test } from "node:test";
import { SamsungService } from "../src/service.ts";
import { fakeFetch, requested } from "./fake-samsung.ts";

/** A service whose clock we move by hand. */
function svc() {
  let t = Date.parse("2026-11-25T00:00:00Z");
  const service = new SamsungService({ fetch: fakeFetch, now: () => new Date(t), retry: { retries: 0 } });
  return { service, tick: (ms: number) => void (t += ms) };
}

test("a cached FAQ document reports the time it was fetched, not the time of the later call", async () => {
  const { service, tick } = svc();
  const first = await service.getFaq({ family: "galaxy-z-fold8-ultra" });
  tick(5 * 60_000);
  const second = await service.getFaq({ family: "galaxy-z-fold8-ultra" });
  assert.equal(first.fetchedAt, "2026-11-25T00:00:00.000Z");
  assert.equal(second.fetchedAt, first.fetchedAt, "cache hit must keep the original fetchedAt");
});

test("cached footnotes report the buy page's fetch time", async () => {
  const { service, tick } = svc();
  const first = await service.getFootnotes({ family: "galaxy-s26-ultra" });
  tick(4 * 60_000);
  const second = await service.getFootnotes({ family: "galaxy-s26-ultra" });
  assert.equal(second.fetchedAt, first.fetchedAt);
  assert.equal(second.fetchedAt, "2026-11-25T00:00:00.000Z");
});

test("device facts from the cached Compare JSON report when that document was fetched", async () => {
  const { service, tick } = svc();
  const first = await service.getDeviceFacts({ family: "galaxy-s26-ultra" });
  tick(3 * 60_000);
  const second = await service.getDeviceFacts({ family: "galaxy-z-fold8-ultra" });
  assert.equal(second.fetchedAt, first.fetchedAt, "same cached Compare document, same fetch time");
});

test("a live price is stamped with the time of the request that fetched it", async () => {
  const { service, tick } = svc();
  await service.getProduct({ family: "galaxy-s26-ultra" });
  tick(2 * 60_000);
  const again = await service.getProduct({ family: "galaxy-s26-ultra" }); // buy page cached, ecom-data fetched again
  assert.equal(again.fetchedAt, "2026-11-25T00:02:00.000Z");
  const cachedOnly = await service.getProduct({ family: "galaxy-s26-ultra" }, { live: false });
  assert.equal(cachedOnly.fetchedAt, "2026-11-25T00:00:00.000Z", "live:false is the cached page: its own fetch time");
});

test("after the page TTL the page is fetched again and fetchedAt moves", async () => {
  const { service, tick } = svc();
  await service.getFootnotes({ family: "galaxy-s26-ultra" });
  tick(11 * 60_000);
  const n = requested.length;
  const again = await service.getFootnotes({ family: "galaxy-s26-ultra" });
  assert.ok(requested.length > n, "expired page must be refetched");
  assert.equal(again.fetchedAt, "2026-11-25T00:11:00.000Z");
});

test("cached specs and offers report when they were fetched, and the guide's asOf is that time", async () => {
  const { service, tick } = svc();
  const ref = { family: "galaxy-s26" };
  const s1 = await service.getSpecs(ref);
  const o1 = await service.getOfferGuide(ref);
  assert.equal(s1.fetchedAt, "2026-11-25T00:00:00.000Z");
  assert.equal(o1.asOf, "2026-11-25T00:00:00.000Z");
  tick(4 * 60_000);
  const n = requested.length;
  const s2 = await service.getSpecs(ref);
  const o2 = await service.getOfferGuide(ref);
  const detail = await service.getOfferGuide(ref, { detail: true });
  assert.equal(requested.length, n, "within the page TTL, specs and offers come from the cache (no new requests)");
  assert.equal(s2.fetchedAt, s1.fetchedAt, "getSpecs cache hit keeps the original fetchedAt");
  assert.equal(o2.asOf, o1.asOf, "getOfferGuide cache hit keeps the original fetch time");
  assert.equal(detail.asOf, o1.asOf);
  tick(7 * 60_000); // 11 minutes in: past the 10-minute page TTL
  const s3 = await service.getSpecs(ref);
  const o3 = await service.getOfferGuide(ref);
  assert.equal(s3.fetchedAt, "2026-11-25T00:11:00.000Z");
  assert.equal(o3.asOf, "2026-11-25T00:11:00.000Z");
});
