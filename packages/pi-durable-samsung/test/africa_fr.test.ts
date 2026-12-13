import { test } from "node:test";
import assert from "node:assert/strict";
import { AFRICA_FR_MARKET } from "../src/markets/africa_fr/index.ts";
import { AEM_TOKO_SITES, NO_ONLINE_STORE_SITES, isBrochureOnlySite, onlineStoreFor } from "../src/platforms/aem-toko/index.ts";

// The compile-time half of this lives in src/markets/africa_fr/index.ts, not here: test files are run with
// type-stripping and are not covered by `tsc`, so a type assertion in a test would never be checked.
// The runtime half is below; the type half is the _AfricaFrOnlineStoreIsNever self-check in that module
// (AfricaFrOnlineStore and AfricaFrSamsungService must be `never`; a storefront such as
// OnlineStoreFor<"tr"> must still be AemTokoSite).

test("africa_fr: Africa (French) is a checked brochure-only site, not a storefront", () => {
  assert.equal(AFRICA_FR_MARKET, NO_ONLINE_STORE_SITES.africa_fr);
  assert.deepEqual(AFRICA_FR_MARKET, {
    siteCode: "africa_fr",
    pageRoot: "https://www.samsung.com/africa_fr/",
    reason: "Brochure + dealer site: no online prices, no Toko backend, no checkout (checked 2026-12-12).",
    checked: "2026-12-12",
  });
  assert.equal("africa_fr" in AEM_TOKO_SITES, false);
  assert.equal("tr" in AEM_TOKO_SITES, true);
});

test("africa_fr: onlineStoreFor returns null for Africa (French) and the store for a storefront", () => {
  assert.equal(onlineStoreFor("africa_fr"), null);
  assert.equal(onlineStoreFor("tr"), AEM_TOKO_SITES.tr);
  assert.equal(onlineStoreFor("xx"), null);
});

test("africa_fr: isBrochureOnlySite is true only for checked brochure-only sites", () => {
  assert.equal(isBrochureOnlySite("africa_fr"), true);
  assert.equal(isBrochureOnlySite("tr"), false);
  assert.equal(isBrochureOnlySite("xx"), false);
});
