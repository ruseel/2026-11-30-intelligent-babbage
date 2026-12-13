import { test } from "node:test";
import assert from "node:assert/strict";
import { BA_MARKET } from "../src/markets/ba/index.ts";
import { AEM_TOKO_SITES, NO_ONLINE_STORE_SITES, isBrochureOnlySite, onlineStoreFor } from "../src/platforms/aem-toko/index.ts";

// The compile-time half of this lives in src/markets/ba/index.ts, not here: test files are run with
// type-stripping and are not covered by `tsc`, so a type assertion in a test would never be checked.
// The runtime half is below; the type half is the _BaOnlineStoreIsNever self-check in that module
// (BaOnlineStore and BaSamsungService must be `never`; a storefront such as OnlineStoreFor<"tr">
// must still be AemTokoSite).

test("ba: Bosnia and Herzegovina is a checked brochure-only site, not a storefront", () => {
  assert.equal(BA_MARKET, NO_ONLINE_STORE_SITES.ba);
  assert.deepEqual(BA_MARKET, {
    siteCode: "ba",
    pageRoot: "https://www.samsung.com/ba/",
    reason: "Brochure + Where-To-Buy site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  });
  assert.equal("ba" in AEM_TOKO_SITES, false);
  assert.equal("tr" in AEM_TOKO_SITES, true);
});

test("ba: onlineStoreFor returns null for Bosnia and Herzegovina and the store for a storefront", () => {
  assert.equal(onlineStoreFor("ba"), null);
  assert.equal(onlineStoreFor("tr"), AEM_TOKO_SITES.tr);
  assert.equal(onlineStoreFor("xx"), null);
});

test("ba: isBrochureOnlySite is true only for checked brochure-only sites", () => {
  assert.equal(isBrochureOnlySite("ba"), true);
  assert.equal(isBrochureOnlySite("tr"), false);
  assert.equal(isBrochureOnlySite("xx"), false);
});
