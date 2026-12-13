import { test } from "node:test";
import assert from "node:assert/strict";
import { LB_MARKET } from "../src/markets/lb/index.ts";
import { AEM_TOKO_SITES, NO_ONLINE_STORE_SITES, isBrochureOnlySite, onlineStoreFor } from "../src/platforms/aem-toko/index.ts";

// The compile-time half of this lives in src/markets/lb/index.ts, not here: test files are run with
// type-stripping and are not covered by `tsc`, so a type assertion in a test would never be checked.
// The runtime half is below; the type half is the _LbOnlineStoreIsNever self-check in that module
// (LbOnlineStore and LbSamsungService must be `never`; a storefront such as OnlineStoreFor<"tr">
// must still be AemTokoSite).

test("lb: Lebanon is a checked brochure-only site, not a storefront", () => {
  assert.equal(LB_MARKET, NO_ONLINE_STORE_SITES.lb);
  assert.deepEqual(LB_MARKET, {
    siteCode: "lb",
    pageRoot: "https://www.samsung.com/lb/",
    reason: "Brochure + Where-To-Buy site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  });
  assert.equal("lb" in AEM_TOKO_SITES, false);
  assert.equal("tr" in AEM_TOKO_SITES, true);
});

test("lb: onlineStoreFor returns null for Lebanon and the store for a storefront", () => {
  assert.equal(onlineStoreFor("lb"), null);
  assert.equal(onlineStoreFor("tr"), AEM_TOKO_SITES.tr);
  assert.equal(onlineStoreFor("xx"), null);
});

test("lb: isBrochureOnlySite is true only for checked brochure-only sites", () => {
  assert.equal(isBrochureOnlySite("lb"), true);
  assert.equal(isBrochureOnlySite("tr"), false);
  assert.equal(isBrochureOnlySite("xx"), false);
});
