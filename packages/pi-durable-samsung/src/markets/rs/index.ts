/**
 * Samsung Serbia (samsung.com/rs): there is no online store, so there is deliberately no service, no
 * extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked 2026-12-13: samsung.com/rs answers 200 (sr-RS, siteCode rs, currency RSD) but sells nothing online.
 * The S26 (25 SKUs), S26 Ultra (12), Flip8 (6), Fold8 (9), Fold8 Ultra (9), Flip7 (6), Fold7 (8), S25 (30) and
 * S25 Ultra (18) family /buy/ pages answer 200, yet their BC_GROUP products carry no price, promotionPrice,
 * priceCurrency or stockLevelStatus key at all (0 occurrences of "price" in the Flip8/S26 Ultra/S25/Flip7/Fold8
 * pages); the only RSD amounts on the pages are gift values (Google AI Pro, 15.594 RSD) and a Google One
 * subscription (2.599 RSD/month). The A57 family /buy/ page is a 404, the A17 has no family /buy/ page, and the
 * Flip9 /buy/ page is a 404; top_sitemap.xml lists 18 /buy/ pages and no flip9/a57/a17 family entry. The A17 5G
 * (SM-A176B) and A17 4G (SM-A175F) per-SKU pages answer 200 but have no BC_GROUP and no schema.org Product/Offer
 * (only a gPriceCurrency RSD hidden field). The pages say useStore "N", hybrisApiJson is empty, tradeinUse "N",
 * eipUse "N", no tradeInDiscountPrice and no tradeInText; the "Kupi odmah" (Buy now) CTA is Where-To-Buy
 * (addToCartCtaType "WTB", wtbUseYn "Y", wtb-sitecode "rs") — partner retailers, not a Samsung checkout. The S26
 * page's FAQ JSON-LD claims an S26 Ultra starting price of 175.000 RSD (512GB/1TB "oko" 200.000/235.000 RSD), but
 * that is marketing FAQ copy, not a store price: no SKU, no stock, "oko" means approximately, and the S26 Ultra
 * page itself carries no such price — it must not be cited as a price. Toko products for rs answers 503 (DNS
 * failure, twice) on api.shop.samsung.com, the p1-smi host answers a 200 HTML page once then 403 Access Denied
 * with no products JSON, shop.samsung.com/rs is 503, and GPV sku-devices srb/rs is a 503 (DNS failure) and
 * gbr/rs a 403; rs is not in the newHybrisGpvTradein list. No VAT rate is asserted: with no prices anywhere, no
 * VAT rate was observed.
 *
 * That is why this directory has only this file. Adding a `RsSamsungService` later means first proving a store
 * exists and moving rs from NO_ONLINE_STORE_SITES to AEM_TOKO_SITES; until then the types below refuse it.
 * At merge time, NO_ONLINE_STORE_SITES must be unioned with the bd (Bangladesh), africa_en, ba, lb and mn
 * entries from the sibling skipped-market branches, which are based on the same main and each carry only their
 * own entry.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

/** Serbia, as a checked brochure-only site (no online store). */
export const RS_MARKET = NO_ONLINE_STORE_SITES.rs;

/** The site code. */
export type RsSiteCode = "rs";

/**
 * The online store of Serbia, as a type: `never`.
 *
 * `OnlineStoreFor<"rs">` resolves to `never` because "rs" is not an OnlineStoreSiteCode — it is a
 * BrochureOnlySiteCode. No value of this type can exist, so no code can hold a Serbian online store, pass
 * one to AemTokoService, or build a service for it: any attempt is a compile error, not a runtime surprise.
 * Compare `OnlineStoreFor<"tr">`, which is `AemTokoSite`.
 */
export type RsOnlineStore = OnlineStoreFor<"rs">;

/**
 * The Serbia Samsung service, as a type: `never`, for the same reason. There is no
 * `RsSamsungService` class and there must not be one while rs has no online store.
 */
export type RsSamsungService = never;

/**
 * Self-check, evaluated by `tsc` (this file is in src, which the typecheck covers; test files are not).
 * `Equal<A, B>` is true only when A and B are the same type, so each line below fails typecheck the moment
 * the type it guards stops being what it must be — e.g. if someone adds rs to AEM_TOKO_SITES without
 * removing it from NO_ONLINE_STORE_SITES, `RsOnlineStore` stops being `never` and this file stops compiling.
 * These aliases emit no code; they exist only to make "no online store" a compile error instead of a comment.
 */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _RsOnlineStoreIsNever = _Assert<_Equal<RsOnlineStore, never>>;
type _RsServiceIsNever = _Assert<_Equal<RsSamsungService, never>>;
