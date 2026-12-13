import { test } from "node:test";
import assert from "node:assert/strict";
import { LATIN_EN_MARKET } from "../src/markets/latin_en/index.ts";
import { AEM_TOKO_SITES, NO_ONLINE_STORE_SITES, isBrochureOnlySite, onlineStoreFor } from "../src/platforms/aem-toko/index.ts";

// The compile-time half of this lives in src/markets/latin_en/index.ts, not here: test files are run with
// type-stripping and are not covered by `tsc`, so a type assertion in a test would never be checked.
// The runtime half is below; the type half is the _LatinEnOnlineStoreIsNever self-check in that module
// (LatinEnOnlineStore and LatinEnSamsungService must be `never`; a storefront such as
// OnlineStoreFor<"tr"> must still be AemTokoSite).

test("latin_en: the Caribbean English site is a checked brochure-only site, not a storefront", () => {
  assert.equal(LATIN_EN_MARKET, NO_ONLINE_STORE_SITES.latin_en);
  assert.deepEqual(LATIN_EN_MARKET, {
    siteCode: "latin_en",
    pageRoot: "https://www.samsung.com/latin_en/",
    reason: "Brochure site: no online prices, no Toko backend, no checkout; Buy now links out to the /latin/ shop (checked 2026-12-12).",
    checked: "2026-12-12",
  });
  assert.equal("latin_en" in AEM_TOKO_SITES, false);
  assert.equal("tr" in AEM_TOKO_SITES, true);
});

test("latin_en: onlineStoreFor returns null for the Caribbean English site and the store for a storefront", () => {
  assert.equal(onlineStoreFor("latin_en"), null);
  assert.equal(onlineStoreFor("tr"), AEM_TOKO_SITES.tr);
  assert.equal(onlineStoreFor("xx"), null);
});

test("latin_en: isBrochureOnlySite is true only for checked brochure-only sites", () => {
  assert.equal(isBrochureOnlySite("latin_en"), true);
  assert.equal(isBrochureOnlySite("tr"), false);
  assert.equal(isBrochureOnlySite("xx"), false);
});
