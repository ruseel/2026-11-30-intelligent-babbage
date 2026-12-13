import { test } from "node:test";
import assert from "node:assert/strict";
import { UZ_UZ_MARKET } from "../src/markets/uz_uz/index.ts";
import { AEM_TOKO_SITES, NO_ONLINE_STORE_SITES, isBrochureOnlySite, onlineStoreFor } from "../src/platforms/aem-toko/index.ts";

// The compile-time half of this lives in src/markets/uz_uz/index.ts, not here: test files are run with
// type-stripping and are not covered by `tsc`, so a type assertion in a test would never be checked.
// The runtime half is below; the type half is the _UzUzOnlineStoreIsNever self-check in that module
// (UzUzOnlineStore and UzUzSamsungService must be `never`; a storefront such as OnlineStoreFor<"tr">
// must still be AemTokoSite).

test("uz_uz: Uzbekistan (Uzbek edition) is a checked brochure-only site, not a storefront", () => {
  assert.equal(UZ_UZ_MARKET, NO_ONLINE_STORE_SITES.uz_uz);
  assert.deepEqual(UZ_UZ_MARKET, {
    siteCode: "uz_uz",
    pageRoot: "https://www.samsung.com/uz_uz/",
    reason: "Brochure + dealer site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  });
  assert.equal("uz_uz" in AEM_TOKO_SITES, false);
  assert.equal("tr" in AEM_TOKO_SITES, true);
});

test("uz_uz: onlineStoreFor returns null for Uzbekistan and the store for a storefront", () => {
  assert.equal(onlineStoreFor("uz_uz"), null);
  assert.equal(onlineStoreFor("tr"), AEM_TOKO_SITES.tr);
  assert.equal(onlineStoreFor("xx"), null);
});

test("uz_uz: isBrochureOnlySite is true only for checked brochure-only sites", () => {
  assert.equal(isBrochureOnlySite("uz_uz"), true);
  assert.equal(isBrochureOnlySite("tr"), false);
  assert.equal(isBrochureOnlySite("xx"), false);
});
