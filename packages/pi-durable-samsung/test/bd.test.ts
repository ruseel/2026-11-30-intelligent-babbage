import { test } from "node:test";
import assert from "node:assert/strict";
import { BD_MARKET } from "../src/markets/bd/index.ts";
import { AEM_TOKO_SITES, NO_ONLINE_STORE_SITES, isBrochureOnlySite, onlineStoreFor } from "../src/platforms/aem-toko/index.ts";

// The compile-time half of this lives in src/markets/bd/index.ts, not here: test files are run with
// type-stripping and are not covered by `tsc`, so a type assertion in a test would never be checked.
// The runtime half is below; the type half is the _BdOnlineStoreIsNever self-check in that module
// (BdOnlineStore and BdSamsungService must be `never`; a storefront such as OnlineStoreFor<"tr">
// must still be AemTokoSite).

test("bd: Bangladesh is a checked brochure-only site, not a storefront", () => {
  assert.equal(BD_MARKET, NO_ONLINE_STORE_SITES.bd);
  assert.deepEqual(BD_MARKET, {
    siteCode: "bd",
    pageRoot: "https://www.samsung.com/bd/",
    reason: "Brochure + dealer site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  });
  assert.equal("bd" in AEM_TOKO_SITES, false);
  assert.equal("tr" in AEM_TOKO_SITES, true);
});

test("bd: onlineStoreFor returns null for Bangladesh and the store for a storefront", () => {
  assert.equal(onlineStoreFor("bd"), null);
  assert.equal(onlineStoreFor("tr"), AEM_TOKO_SITES.tr);
  assert.equal(onlineStoreFor("xx"), null);
});

test("bd: isBrochureOnlySite is true only for checked brochure-only sites", () => {
  assert.equal(isBrochureOnlySite("bd"), true);
  assert.equal(isBrochureOnlySite("tr"), false);
  assert.equal(isBrochureOnlySite("xx"), false);
});
