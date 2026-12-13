import { test } from "node:test";
import assert from "node:assert/strict";
import { PS_MARKET } from "../src/markets/ps/index.ts";
import { AEM_TOKO_SITES, NO_ONLINE_STORE_SITES, isBrochureOnlySite, onlineStoreFor } from "../src/platforms/aem-toko/index.ts";

// The compile-time half of this lives in src/markets/ps/index.ts, not here: test files are run with
// type-stripping and are not covered by `tsc`, so a type assertion in a test would never be checked.
// The runtime half is below; the type half is the _PsOnlineStoreIsNever self-check in that module
// (PsOnlineStore and PsSamsungService must be `never`; a storefront such as OnlineStoreFor<"tr">
// must still be AemTokoSite).

test("ps: Palestine is a checked brochure-only site, not a storefront", () => {
  assert.equal(PS_MARKET, NO_ONLINE_STORE_SITES.ps);
  assert.deepEqual(PS_MARKET, {
    siteCode: "ps",
    pageRoot: "https://www.samsung.com/ps/",
    reason: "Brochure + Where-To-Buy site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  });
  assert.equal("ps" in AEM_TOKO_SITES, false);
  assert.equal("tr" in AEM_TOKO_SITES, true);
});

test("ps: onlineStoreFor returns null for Palestine and the store for a storefront", () => {
  assert.equal(onlineStoreFor("ps"), null);
  assert.equal(onlineStoreFor("tr"), AEM_TOKO_SITES.tr);
  assert.equal(onlineStoreFor("xx"), null);
});

test("ps: isBrochureOnlySite is true only for checked brochure-only sites", () => {
  assert.equal(isBrochureOnlySite("ps"), true);
  assert.equal(isBrochureOnlySite("tr"), false);
  assert.equal(isBrochureOnlySite("xx"), false);
});
