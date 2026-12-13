/**
 * Samsung Uzbekistan, Uzbek edition (samsung.com/uz_uz): there is no online store, so there is deliberately no
 * service, no extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked 2026-12-12: samsung.com/uz_uz answers 200 (uz-UZ, siteCode uz_uz, currency UZS in the hidden inputs
 * only) but sells nothing online. The 7 fetched family buy pages (S26, S26 Ultra, S25, S25 Ultra, galaxy-a,
 * Flip6, Fold6) carry no price field at all in BC_GROUP (0 "price" occurrences), no stock field, tradeinUse N,
 * eipUse N, and the call to action is "Sotuv nuqtalari" (sales points, WTB), not Add to cart: no Buy Now, no
 * Add to cart and no numeric UZS amount on any fetched page. The S26 page lists S26+ / S26 / S26 FE as model
 * options (13 SKUs, SM-...SOZ) and the galaxy-a page lists A57 5G / A37 5G / A27 5G / A17 (23 SKUs) — all
 * unpriced. Flip8, Flip9, Fold8, the A57 family, the A17 family and the S26 FE family /buy/ pages are 404,
 * and Flip8/Flip9 appear in no sitemap (top/im/vd/da/assorted). The per-SKU pages (A57 Gray 256 GB
 * SM-A576BZAFSOZ, A57 Navy 512 GB, A17 Black 128 GB SM-A175FZKCSOZ, S26 FE Graphite 256 GB SM-S741BZKCSOZ)
 * answer 200 but embed no schema.org Product at all, so no offer. The buy pages declare no Hybris store
 * (newBcStoreDomain shop.samsung.com, bcNewHyvStoreDomain and gpvStoreDomain empty; uz_uz is not in the
 * newHybrisGpvTradein list). Toko products for uz, uz_uz and uz_ru answer 503 (DNS failure, retried;
 * intermittent Akamai 403), the p1-smi/p1-smn3 hosts 400, shop.samsung.com/uz_uz and /uz are 503, and GPV
 * sku-devices uzb/uz, uzb/uz_uz, gbr/uz and gbr/uz_uz are 404s. VAT is never mentioned, so no VAT rate can be
 * stated. The home page only links official stores ("Samsung rasmiy do'konlari") and sales points: dealer
 * sales, not an online store. The Russian mirror samsung.com/uz_ru is the same store (identical model codes,
 * identical priceless BC_GROUP; S26 groupId 15054 uz_uz vs 15042 uz_ru), so it gets no separate market.
 * Re-check before ever treating uz_uz as a storefront: the pages are still maintained (home S26 CTA
 * data-update-date 20260915), so a store could open later.
 *
 * That is why this directory has only this file. Adding a `UzUzSamsungService` later means first proving a
 * store exists and moving uz_uz from NO_ONLINE_STORE_SITES to AEM_TOKO_SITES; until then the types below
 * refuse it.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

/** Uzbekistan (Uzbek edition), as a checked brochure-only site (no online store). */
export const UZ_UZ_MARKET = NO_ONLINE_STORE_SITES.uz_uz;

/** The site code. */
export type UzUzSiteCode = "uz_uz";

/**
 * The online store of Uzbekistan (Uzbek edition), as a type: `never`.
 *
 * `OnlineStoreFor<"uz_uz">` resolves to `never` because "uz_uz" is not an OnlineStoreSiteCode — it is a
 * BrochureOnlySiteCode. No value of this type can exist, so no code can hold an Uzbek online store, pass
 * one to AemTokoService, or build a service for it: any attempt is a compile error, not a runtime surprise.
 * Compare `OnlineStoreFor<"tr">`, which is `AemTokoSite`.
 */
export type UzUzOnlineStore = OnlineStoreFor<"uz_uz">;

/**
 * The Uzbekistan (Uzbek edition) Samsung service, as a type: `never`, for the same reason. There is no
 * `UzUzSamsungService` class and there must not be one while uz_uz has no online store.
 */
export type UzUzSamsungService = never;

/**
 * Self-check, evaluated by `tsc` (this file is in src, which the typecheck covers; test files are not).
 * `Equal<A, B>` is true only when A and B are the same type, so each line below fails typecheck the moment
 * the type it guards stops being what it must be — e.g. if someone adds uz_uz to AEM_TOKO_SITES without
 * removing it from NO_ONLINE_STORE_SITES, `UzUzOnlineStore` stops being `never` and this file stops compiling.
 * These aliases emit no code; they exist only to make "no online store" a compile error instead of a comment.
 */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _UzUzOnlineStoreIsNever = _Assert<_Equal<UzUzOnlineStore, never>>;
type _UzUzServiceIsNever = _Assert<_Equal<UzUzSamsungService, never>>;
