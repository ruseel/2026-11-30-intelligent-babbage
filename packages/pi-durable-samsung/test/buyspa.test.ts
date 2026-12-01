import assert from "node:assert/strict";
import { test } from "node:test";
import { BuySpaCatalog, SamsungService, SamsungUsApi, type SamsungEvent } from "../src/index.ts";
import { fakeFetch } from "./fake-samsung.ts";

test("lookupSku and getGroupSkus model B2C groupId / family / SKU hierarchy and cache in memory", async () => {
  let calls = 0;
  const countingFetch = (async (input: string | URL | Request, init?: RequestInit) => {
    calls++;
    return fakeFetch(input, init);
  }) as typeof fetch;

  let now = Date.parse("2026-11-25T10:00:00Z");
  const events: SamsungEvent[] = [];
  const svc = new SamsungService({ fetch: countingFetch, now: () => new Date(now), observe: (e) => events.push(e) });

  // Single-model group (S26 Ultra, groupId 579584): case-insensitive SKU lookup
  const info = await svc.lookupSku("sm-s948uzvexaa");
  assert.equal(info.sku, "SM-S948UZVEXAA");
  assert.equal(info.groupId, "579584");
  assert.equal(info.category, "smartphones");
  assert.equal(info.family, "galaxy-s26-ultra");
  assert.deepEqual(info.groupFamilies, ["galaxy-s26-ultra"]);
  assert.equal(info.sharedBuyPage, false);
  assert.equal(info.productSlug, "galaxy-s26-ultra-512gb-unlocked");
  assert.equal(info.buyUrl, "https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/");
  assert.equal(info.eol, false);
  assert.equal(info.skuCount, 3);
  assert.deepEqual(info.familySkus, ["SM-S948ULBAATT", "SM-S948UZVEXAA", "SM-S948UZVFXAA"]);
  assert.equal(info.fetchedAt, "2026-11-25T10:00:00.000Z");
  assert.equal(calls, 1);

  // Advance clock within TTL: subsequent lookups hit cache (still 1 HTTP call) and preserve fetchedAt
  now += 60_000;

  // Shared buy-page group (S26 + S26+ + S26 FE share groupId 580878)
  const s26Plus = await svc.lookupSku("SM-S946UZKEXAA");
  assert.equal(s26Plus.groupId, "580878");
  assert.equal(s26Plus.family, "galaxy-s26-plus");
  assert.equal(s26Plus.sharedBuyPage, true);
  assert.deepEqual(s26Plus.groupFamilies, ["galaxy-s26", "galaxy-s26-fe", "galaxy-s26-plus"]);

  const sharedGroup = await svc.getGroupSkus("580878");
  assert.equal(sharedGroup.groupId, "580878");
  assert.equal(sharedGroup.baseFamily, "galaxy-s26-fe");
  assert.equal(sharedGroup.sharedBuyPage, true);
  assert.deepEqual(sharedGroup.families, ["galaxy-s26", "galaxy-s26-fe", "galaxy-s26-plus"]);
  assert.equal(sharedGroup.skuCount, 3);
  assert.equal(sharedGroup.fetchedAt, "2026-11-25T10:00:00.000Z");

  // SKU appearing only inside familySkus is still resolvable
  const siblingOnly = await svc.lookupSku("SM-S948UZVFXAA");
  assert.equal(siblingOnly.groupId, "579584");
  assert.equal(siblingOnly.family, "galaxy-s26-ultra");
  assert.equal(calls, 1);

  const cacheEvents = events.filter((e) => e.type === "cache" && e.layer === "buyspa");
  assert.deepEqual(cacheEvents.map((e) => e.hit), [false, true, true, true]);
});

test("BuySpaCatalog ignores B2B entries, handles null buySpaBaseUrl, and shares one singleflight fetch", async () => {
  let calls = 0;
  const countingFetch = (async (input: string | URL | Request, init?: RequestInit) => {
    calls++;
    return fakeFetch(input, init);
  }) as typeof fetch;

  const api = new SamsungUsApi({ fetch: countingFetch, now: () => new Date("2026-11-25T12:00:00Z") });
  const buySpa = new BuySpaCatalog(api, { now: () => Date.parse("2026-11-25T12:00:00Z") });

  const s1 = new SamsungService({ api, buySpa });
  const s2 = new SamsungService({ api, buySpa });
  const [phone, tv] = await Promise.all([
    s1.lookupSku("SM-S948ULBAATT"),
    s2.lookupSku("QN55QN80FAFXZA"),
  ]);

  assert.equal(calls, 1);
  // B2B group 579588 is ignored; only B2C group 579584 is returned
  assert.equal(phone.groupId, "579584");
  await assert.rejects(() => s1.getGroupSkus("579588"), /Unknown B2C groupId '579588'/);
  await assert.rejects(() => s1.lookupSku("DOES-NOT-EXIST"), /Unknown B2C SKU 'DOES-NOT-EXIST'/);

  assert.equal(tv.groupId, "566041");
  assert.equal(tv.category, "tvs");
  assert.equal(tv.family, "neo-qled");
  assert.equal(tv.productSlug, "55-class-neo-qled-4k-tv-qn80f");
  assert.equal(tv.buyUrl, undefined);
});

test("getDeliveryOptions reads live inventory/pickup/delivery from ecom-data by sku or groupId without fetching buy-page HTML", async () => {
  const seenUrls: string[] = [];
  const trackingFetch = (async (input: string | URL | Request, init?: RequestInit) => {
    seenUrls.push(String(input instanceof Request ? input.url : input));
    return fakeFetch(input, init);
  }) as typeof fetch;

  const svc = new SamsungService({ fetch: trackingFetch, now: () => new Date("2026-11-25T12:00:00Z") });
  const res = await svc.getDeliveryOptions({ sku: "SM-S948UZVEXAA" });
  assert.equal(res.groupId, "579584");
  assert.equal(res.items.length, 1);
  assert.equal(res.items[0]!.sku, "SM-S948UZVEXAA");
  assert.equal(res.items[0]!.stockStatus, "Y");
  assert.equal(res.items[0]!.inStock, true);
  assert.ok(res.items[0]!.deliveryMessage, "expected deliveryMessage from ecom-data");
  assert.equal(res.items[0]!.inStorePickup, true);
  // Confirmed: only BuySpaIds + ecom-data were fetched; no /buy/ HTML page was requested
  assert.equal(seenUrls.some((u) => u.includes("/buy/")), false);

  // Calling with groupId directly returns all SKUs in ecom-data and hits the ecom live cache
  const all = await svc.getDeliveryOptions({ groupId: "579584" });
  assert.ok(all.items.length > 1);
  assert.equal(seenUrls.length, 2); // BuySpaIds + 1 ecom-data call
});

test("getDeliveryOptions with zipCode queries Toko EDD API for ZIP-specific modes, costs, store pickup, and installation/haul-away fees", async () => {
  const svc = new SamsungService({ fetch: fakeFetch, now: () => new Date("2026-12-01T08:47:00Z") });
  const res = await svc.getDeliveryOptions({ zipCode: "90001", skus: ["SM-S948UZVEXAA", "RF18A5101S9/AA"] });
  assert.equal(res.source, "toko-edd");
  assert.equal(res.zipCode, "90001");
  assert.equal(res.items.length, 2);

  const phone = res.items.find((x) => x.sku === "SM-S948UZVEXAA")!;
  assert.equal(phone.deliveryMessage, "Get it by Dec. 3");
  assert.equal(phone.pickupStore, "Samsung Experience Store - Americana");
  assert.equal(phone.pickupMessage, "Get it today");
  assert.equal(phone.modes?.find((m) => m.name === "Next Day Air")?.cost, 6.99);

  const fridge = res.items.find((x) => x.sku === "RF18A5101S9/AA")!;
  assert.equal(fridge.services?.find((s) => s.serviceType === "INSTALLATION")?.price, 29.99);
  assert.equal(fridge.services?.find((s) => s.serviceType === "HAULAWAY")?.price, 50);
});
