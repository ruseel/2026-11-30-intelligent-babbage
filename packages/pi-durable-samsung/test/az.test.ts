import { test } from "node:test";
import assert from "node:assert/strict";
import { AZ_MARKET } from "../src/markets/az/index.ts";
import { AEM_TOKO_SITES, NO_ONLINE_STORE_SITES, isBrochureOnlySite, onlineStoreFor } from "../src/platforms/aem-toko/index.ts";

// The compile-time half of this lives in src/markets/az/index.ts, not here: test files are run with
// type-stripping and are not covered by `tsc`, so a type assertion in a test would never be checked.
// The runtime half is below; the type half is the _AzOnlineStoreIsNever self-check in that module
// (AzOnlineStore and AzSamsungService must be `never`; a storefront such as OnlineStoreFor<"tr">
// must still be AemTokoSite).

test("az: Azerbaijan is a checked brochure-only site, not a storefront", () => {
  assert.equal(AZ_MARKET, NO_ONLINE_STORE_SITES.az);
  assert.deepEqual(AZ_MARKET, {
    siteCode: "az",
    pageRoot: "https://www.samsung.com/az/",
    reason: "Brochure + dealer site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  });
  assert.equal("az" in AEM_TOKO_SITES, false);
  assert.equal("tr" in AEM_TOKO_SITES, true);
});

test("az: onlineStoreFor returns null for Azerbaijan and the store for a storefront", () => {
  assert.equal(onlineStoreFor("az"), null);
  assert.equal(onlineStoreFor("tr"), AEM_TOKO_SITES.tr);
  assert.equal(onlineStoreFor("xx"), null);
});

test("az: isBrochureOnlySite is true only for checked brochure-only sites", () => {
  assert.equal(isBrochureOnlySite("az"), true);
  assert.equal(isBrochureOnlySite("tr"), false);
  assert.equal(isBrochureOnlySite("xx"), false);
});
