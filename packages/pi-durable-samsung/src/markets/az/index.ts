/**
 * Samsung Azerbaijan (samsung.com/az): there is no online store, so there is deliberately no service, no
 * extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked 2026-12-12: samsung.com/az answers 200 (az_AZ, siteCode az, currency AZN) but sells nothing online.
 * The sitemaps list 430 /buy/ URLs (im-sitemap.xml + top_sitemap.xml), including current flagships (Galaxy S26,
 * S26 Ultra, Fold8, Flip8, A57, A17, S25 FE) — yet across 9 fetched pages (8 buy pages + 1 per-SKU product
 * page) there is not one AZN amount, no ₼, no schema.org Product/offer, hybrisApiJson is empty and useStore is
 * "N" everywhere. The S26 (18 SKUs), S26 Ultra (10), Fold8 (9) and Flip8 (6) family buy pages answer 200 with
 * a BC_GROUP, but their products carry no price field at all (only priceBar*UseYn flags), tradeinUse is "N",
 * eipUse is "N" and the call to action is "Where to buy" (WTB, "Haradan almaq olar"), not Add to cart. The S24
 * Ultra /buy/ page is a 404; the S26 Ultra and Fold8 /buy/ pages 403'd once (Akamai) then answered 200 on
 * retry. Toko products for az answers 503 (DNS failure, retried 3 times, one transient Akamai 403), stockinfo
 * 503 and shop.samsung.com/az 503; the p1-smi host answers 400 InvalidResourceError (the same generic 400
 * other markets see there). GPV trade-in: az is not in the buy pages' newHybrisGpvTradein list (uk, ie, jp, be,
 * be_fr, nl), api.shop.samsung.com sku-devices aze/az and gbr/az both answer 503 (DNS failure) and
 * p1.ecom.samsung.com aze trade-in answers 403. No ƏDV (VAT) mention appears on any fetched page. Georgia is
 * not a separate market: /az/support/ge/ holds 35 support pages only, support content under /az/. The sitemaps
 * are still updated (lastmod 2026-12-12), so re-check before ever treating az as a storefront.
 *
 * That is why this directory has only this file. Adding an `AzSamsungService` later means first proving a store
 * exists and moving az from NO_ONLINE_STORE_SITES to AEM_TOKO_SITES; until then the types below refuse it.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

/** Azerbaijan, as a checked brochure-only site (no online store). */
export const AZ_MARKET = NO_ONLINE_STORE_SITES.az;

/** The site code. */
export type AzSiteCode = "az";

/**
 * The online store of Azerbaijan, as a type: `never`.
 *
 * `OnlineStoreFor<"az">` resolves to `never` because "az" is not an OnlineStoreSiteCode — it is a
 * BrochureOnlySiteCode. No value of this type can exist, so no code can hold an Azerbaijani online store, pass
 * one to AemTokoService, or build a service for it: any attempt is a compile error, not a runtime surprise.
 * Compare `OnlineStoreFor<"tr">`, which is `AemTokoSite`.
 */
export type AzOnlineStore = OnlineStoreFor<"az">;

/**
 * The Azerbaijan Samsung service, as a type: `never`, for the same reason. There is no `AzSamsungService`
 * class and there must not be one while az has no online store.
 */
export type AzSamsungService = never;

/**
 * Self-check, evaluated by `tsc` (this file is in src, which the typecheck covers; test files are not).
 * `Equal<A, B>` is true only when A and B are the same type, so each line below fails typecheck the moment
 * the type it guards stops being what it must be — e.g. if someone adds az to AEM_TOKO_SITES without
 * removing it from NO_ONLINE_STORE_SITES, `AzOnlineStore` stops being `never` and this file stops compiling.
 * These aliases emit no code; they exist only to make "no online store" a compile error instead of a comment.
 */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _AzOnlineStoreIsNever = _Assert<_Equal<AzOnlineStore, never>>;
type _AzServiceIsNever = _Assert<_Equal<AzSamsungService, never>>;
