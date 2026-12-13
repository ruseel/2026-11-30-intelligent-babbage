import { test } from "node:test";
import assert from "node:assert/strict";
import { MK_MARKET } from "../src/markets/mk/index.ts";
import { AEM_TOKO_SITES, NO_ONLINE_STORE_SITES, isBrochureOnlySite, onlineStoreFor } from "../src/platforms/aem-toko/index.ts";

// The compile-time half of this lives in src/markets/mk/index.ts, not here: test files are run with
// type-stripping and are not covered by `tsc`, so a type assertion in a test would never be checked.
// The runtime half is below; the type half is the _MkOnlineStoreIsNever self-check in that module
// (MkOnlineStore and MkSamsungService must be `never`; a storefront such as OnlineStoreFor<"tr">
// must still be AemTokoSite).

test("mk: North Macedonia is a checked brochure-only site, not a storefront", () => {
  assert.equal(MK_MARKET, NO_ONLINE_STORE_SITES.mk);
  assert.deepEqual(MK_MARKET, {
    siteCode: "mk",
    pageRoot: "https://www.samsung.com/mk/",
    reason: "Brochure + Where-To-Buy site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  });
  assert.equal("mk" in AEM_TOKO_SITES, false);
  assert.equal("tr" in AEM_TOKO_SITES, true);
});

test("mk: onlineStoreFor returns null for North Macedonia and the store for a storefront", () => {
  assert.equal(onlineStoreFor("mk"), null);
  assert.equal(onlineStoreFor("tr"), AEM_TOKO_SITES.tr);
  assert.equal(onlineStoreFor("xx"), null);
});

test("mk: isBrochureOnlySite is true only for checked brochure-only sites", () => {
  assert.equal(isBrochureOnlySite("mk"), true);
  assert.equal(isBrochureOnlySite("tr"), false);
  assert.equal(isBrochureOnlySite("xx"), false);
});
