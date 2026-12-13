/**
 * Samsung Bangladesh (samsung.com/bd): there is no online store, so there is deliberately no service, no
 * extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked 2026-12-12: samsung.com/bd answers 200 (en-BD, siteCode bd, currency ৳) but sells nothing online.
 * top_sitemap.xml lists 7 /buy/ pages, all old models; Flip8, Flip9, A57, S26 FE, Fold7 and Flip7 are absent,
 * Flip8 and A17 5G /buy/ pages are 404, and the S26 page is brochure-only (price ""). The A17 5G and S26 FE
 * per-SKU /buy/ pages answer 200 but carry no priced amount at all. Toko products for bd answers 503
 * (DNS failure), the p1-smi host 400, GPV sku-devices 404, VAT is never mentioned, shop.samsung.com/bd is 503,
 * and the home page only links a store locator: dealer sales, not an online store. The per-SKU pages are still
 * updated (latest lastmod 2026-12-02), so re-check before ever treating bd as a storefront.
 *
 * That is why this directory has only this file. Adding a `BdSamsungService` later means first proving a store
 * exists and moving bd from NO_ONLINE_STORE_SITES to AEM_TOKO_SITES; until then the types below refuse it.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

/** Bangladesh, as a checked brochure-only site (no online store). */
export const BD_MARKET = NO_ONLINE_STORE_SITES.bd;

/** The site code. */
export type BdSiteCode = "bd";

/**
 * The online store of Bangladesh, as a type: `never`.
 *
 * `OnlineStoreFor<"bd">` resolves to `never` because "bd" is not an OnlineStoreSiteCode — it is a
 * BrochureOnlySiteCode. No value of this type can exist, so no code can hold a Bangladeshi online store, pass
 * one to AemTokoService, or build a service for it: any attempt is a compile error, not a runtime surprise.
 * Compare `OnlineStoreFor<"tr">`, which is `AemTokoSite`.
 */
export type BdOnlineStore = OnlineStoreFor<"bd">;

/**
 * The Bangladesh Samsung service, as a type: `never`, for the same reason. There is no `BdSamsungService`
 * class and there must not be one while bd has no online store.
 */
export type BdSamsungService = never;

/**
 * Self-check, evaluated by `tsc` (this file is in src, which the typecheck covers; test files are not).
 * `Equal<A, B>` is true only when A and B are the same type, so each line below fails typecheck the moment
 * the type it guards stops being what it must be — e.g. if someone adds bd to AEM_TOKO_SITES without
 * removing it from NO_ONLINE_STORE_SITES, `BdOnlineStore` stops being `never` and this file stops compiling.
 * These aliases emit no code; they exist only to make "no online store" a compile error instead of a comment.
 */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _BdOnlineStoreIsNever = _Assert<_Equal<BdOnlineStore, never>>;
type _BdServiceIsNever = _Assert<_Equal<BdSamsungService, never>>;
