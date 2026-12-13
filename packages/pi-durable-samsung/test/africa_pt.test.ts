import { test } from "node:test";
import assert from "node:assert/strict";
import { AFRICA_PT_MARKET } from "../src/markets/africa_pt/index.ts";
import { AEM_TOKO_SITES, NO_ONLINE_STORE_SITES, isBrochureOnlySite, onlineStoreFor } from "../src/platforms/aem-toko/index.ts";

// The compile-time half of this lives in src/markets/africa_pt/index.ts, not here: test files are run with
// type-stripping and are not covered by `tsc`, so a type assertion in a test would never be checked.
// The runtime half is below; the type half is the _AfricaPtOnlineStoreIsNever self-check in that module
// (AfricaPtOnlineStore and AfricaPtSamsungService must be `never`; a storefront such as OnlineStoreFor<"tr">
// must still be AemTokoSite).

test("africa_pt: Portuguese-speaking Africa is a checked brochure-only site, not a storefront", () => {
  assert.equal(AFRICA_PT_MARKET, NO_ONLINE_STORE_SITES.africa_pt);
  assert.deepEqual(AFRICA_PT_MARKET, {
    siteCode: "africa_pt",
    pageRoot: "https://www.samsung.com/africa_pt/",
    reason: "Brochure site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  });
  assert.equal("africa_pt" in AEM_TOKO_SITES, false);
  assert.equal("tr" in AEM_TOKO_SITES, true);
});

test("africa_pt: onlineStoreFor returns null for Portuguese-speaking Africa and the store for a storefront", () => {
  assert.equal(onlineStoreFor("africa_pt"), null);
  assert.equal(onlineStoreFor("tr"), AEM_TOKO_SITES.tr);
  assert.equal(onlineStoreFor("xx"), null);
});

test("africa_pt: isBrochureOnlySite is true only for checked brochure-only sites", () => {
  assert.equal(isBrochureOnlySite("africa_pt"), true);
  assert.equal(isBrochureOnlySite("tr"), false);
  assert.equal(isBrochureOnlySite("xx"), false);
});
