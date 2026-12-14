import { test } from "node:test";
import assert from "node:assert/strict";
import { IRAN_MARKET } from "../src/markets/iran/index.ts";
import { RU_MARKET } from "../src/markets/ru/index.ts";
import { AEM_TOKO_SITES, NO_ONLINE_STORE_SITES, SUSPENDED_SITES, isBrochureOnlySite, isSuspendedSite, onlineStoreFor } from "../src/platforms/aem-toko/index.ts";
import { VISIT_LOCATION_CODES, VISIT_LOCATION_SITES } from "../src/visit-locations.ts";

// The compile-time half lives in src/visit-locations.ts and src/markets/{iran,ru}/index.ts:
// Record<VisitLocationCode, …> completeness and the _Assert type pins. Runtime half below.

test("visit locations: 91 codes, each represented exactly once", () => {
  assert.equal(VISIT_LOCATION_CODES.length, 91);
  assert.equal(new Set(VISIT_LOCATION_CODES).size, 91);
  assert.deepEqual(Object.keys(VISIT_LOCATION_SITES).sort(), [...VISIT_LOCATION_CODES].sort());
  const byStatus = { storefront: 0, "brochure-only": 0, suspended: 0 };
  for (const v of Object.values(VISIT_LOCATION_SITES)) byStatus[v.status]++;
  assert.deepEqual(byStatus, { storefront: 72, "brochure-only": 18, suspended: 1 });
});

test("iran: confirmed brochure-only, never a storefront", () => {
  assert.equal(IRAN_MARKET, NO_ONLINE_STORE_SITES.iran);
  assert.equal(IRAN_MARKET.checked, "2026-12-15");
  assert.equal("iran" in AEM_TOKO_SITES, false);
  assert.equal(onlineStoreFor("iran"), null);
  assert.equal(isBrochureOnlySite("iran"), true);
  assert.equal(VISIT_LOCATION_SITES.iran.status, "brochure-only");
});

test("ru: suspended store shell, not brochure-only and not a service", () => {
  assert.equal(RU_MARKET, SUSPENDED_SITES.ru);
  assert.equal(RU_MARKET.status, "suspended");
  assert.equal(RU_MARKET.checked, "2026-12-15");
  assert.equal("ru" in AEM_TOKO_SITES, false);
  assert.equal("ru" in NO_ONLINE_STORE_SITES, false);
  assert.equal(isBrochureOnlySite("ru"), false);
  assert.equal(isSuspendedSite("ru"), true);
  assert.equal(VISIT_LOCATION_SITES.ru.status, "suspended");
});

test("py/bg/kz mappings: py is Magento, bg is AEM+Toko, kz codes share one store", () => {
  assert.deepEqual([VISIT_LOCATION_SITES.py.status, VISIT_LOCATION_SITES.py.platform], ["storefront", "magento"]);
  assert.deepEqual([VISIT_LOCATION_SITES.bg.status, VISIT_LOCATION_SITES.bg.platform], ["storefront", "aem-toko"]);
  assert.equal(VISIT_LOCATION_SITES.kz_kz.site, AEM_TOKO_SITES.kz);
  assert.equal(VISIT_LOCATION_SITES.kz_ru.site, AEM_TOKO_SITES.kz);
  assert.deepEqual([VISIT_LOCATION_SITES.us.platform, VISIT_LOCATION_SITES.sec.platform], ["bespoke", "bespoke"]);
});
