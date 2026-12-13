import { test } from "node:test";
import assert from "node:assert/strict";
import { MN_MARKET } from "../src/markets/mn/index.ts";
import { AEM_TOKO_SITES, NO_ONLINE_STORE_SITES, isBrochureOnlySite, onlineStoreFor } from "../src/platforms/aem-toko/index.ts";

// The compile-time half of this lives in src/markets/mn/index.ts, not here: test files are run with
// type-stripping and are not covered by `tsc`, so a type assertion in a test would never be checked.
// The runtime half is below; the type half is the _MnOnlineStoreIsNever self-check in that module
// (MnOnlineStore and MnSamsungService must be `never`; a storefront such as OnlineStoreFor<"tr">
// must still be AemTokoSite).

test("mn: Mongolia is a checked brochure-only site, not a storefront", () => {
  assert.equal(MN_MARKET, NO_ONLINE_STORE_SITES.mn);
  assert.deepEqual(MN_MARKET, {
    siteCode: "mn",
    pageRoot: "https://www.samsung.com/mn/",
    reason: "Brochure + Where-To-Buy site: no online prices, no Toko backend, no checkout (checked 2026-12-13).",
    checked: "2026-12-13",
  });
  assert.equal("mn" in AEM_TOKO_SITES, false);
  assert.equal("tr" in AEM_TOKO_SITES, true);
});

test("mn: onlineStoreFor returns null for Mongolia and the store for a storefront", () => {
  assert.equal(onlineStoreFor("mn"), null);
  assert.equal(onlineStoreFor("tr"), AEM_TOKO_SITES.tr);
  assert.equal(onlineStoreFor("xx"), null);
});

test("mn: isBrochureOnlySite is true only for checked brochure-only sites", () => {
  assert.equal(isBrochureOnlySite("mn"), true);
  assert.equal(isBrochureOnlySite("tr"), false);
  assert.equal(isBrochureOnlySite("xx"), false);
});
