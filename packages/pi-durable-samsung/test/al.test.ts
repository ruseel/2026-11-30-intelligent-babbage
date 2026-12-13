import { test } from "node:test";
import assert from "node:assert/strict";
import { AL_MARKET } from "../src/markets/al/index.ts";
import { AEM_TOKO_SITES, NO_ONLINE_STORE_SITES, isBrochureOnlySite, onlineStoreFor } from "../src/platforms/aem-toko/index.ts";

// The compile-time half of this lives in src/markets/al/index.ts, not here: test files are run with
// type-stripping and are not covered by `tsc`, so a type assertion in a test would never be checked.
// The runtime half is below; the type half is the _AlOnlineStoreIsNever self-check in that module
// (AlOnlineStore and AlSamsungService must be `never`; a storefront such as OnlineStoreFor<"tr">
// must still be AemTokoSite).

test("al: Albania is a checked brochure-only site, not a storefront", () => {
  assert.equal(AL_MARKET, NO_ONLINE_STORE_SITES.al);
  assert.deepEqual(AL_MARKET, {
    siteCode: "al",
    pageRoot: "https://www.samsung.com/al/",
    reason: "Brochure + Where-To-Buy site: no online prices, no Toko backend, no checkout (checked 2026-12-13).",
    checked: "2026-12-13",
  });
  assert.equal("al" in AEM_TOKO_SITES, false);
  assert.equal("tr" in AEM_TOKO_SITES, true);
});

test("al: onlineStoreFor returns null for Albania and the store for a storefront", () => {
  assert.equal(onlineStoreFor("al"), null);
  assert.equal(onlineStoreFor("tr"), AEM_TOKO_SITES.tr);
  assert.equal(onlineStoreFor("xx"), null);
});

test("al: isBrochureOnlySite is true only for checked brochure-only sites", () => {
  assert.equal(isBrochureOnlySite("al"), true);
  assert.equal(isBrochureOnlySite("tr"), false);
  assert.equal(isBrochureOnlySite("xx"), false);
});
