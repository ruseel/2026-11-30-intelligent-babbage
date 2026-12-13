/**
 * Samsung Uzbekistan, Russian language (samsung.com/uz_ru): there is no online store, so there is deliberately
 * no service, no extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked 2026-12-12: samsung.com/uz_ru answers 200 (ru-RU, lang="uz-ru", gPriceCurrency UZS) but sells nothing
 * online. Six family /buy/ pages answer 200 (S26, S26 Ultra, S25, Flip6, Fold6, Galaxy A) yet their BC_GROUP
 * carries no price for any of 67 SKUs; there is no VAT/НДС mention, no priced UZS amount and no schema.org
 * Offer anywhere, and useStore is "N", hybrisApiJson is empty, tradeinUse is "N" and eipUse is "N". The Flip8,
 * Flip9, Fold8, A57 5G, A17 5G and S26 FE family /buy/ pages are 404, and per-SKU pages answer 200 with no
 * schema.org Product/Offer and no price. Toko products for uz and uz_ru answer 503 (DNS failure, retried, with
 * and without productCodes), the p1-smi host 403, shop.samsung.com/uz_ru and /uz are 503, and GPV sku-devices
 * is 503 too. The uz_uz mirror carries identical data (its S26 buy page has the same group with all 13 prices
 * null), so this is the same brochure store in another language — but uz_uz is a separate market code, recorded
 * by its own work, not here. The sitemaps were last modified 2026-12-12, so re-check before ever treating
 * uz_ru as a storefront.
 *
 * That is why this directory has only this file. Adding a `UzRuSamsungService` later means first proving a
 * store exists and moving uz_ru from NO_ONLINE_STORE_SITES to AEM_TOKO_SITES; until then the types below
 * refuse it.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

/** Uzbekistan (Russian), as a checked brochure-only site (no online store). */
export const UZ_RU_MARKET = NO_ONLINE_STORE_SITES.uz_ru;

/** The site code. */
export type UzRuSiteCode = "uz_ru";

/**
 * The online store of Uzbekistan (Russian), as a type: `never`.
 *
 * `OnlineStoreFor<"uz_ru">` resolves to `never` because "uz_ru" is not an OnlineStoreSiteCode — it is a
 * BrochureOnlySiteCode. No value of this type can exist, so no code can hold an Uzbek (Russian) online store,
 * pass one to AemTokoService, or build a service for it: any attempt is a compile error, not a runtime surprise.
 * Compare `OnlineStoreFor<"tr">`, which is `AemTokoSite`.
 */
export type UzRuOnlineStore = OnlineStoreFor<"uz_ru">;

/**
 * The Uzbekistan (Russian) Samsung service, as a type: `never`, for the same reason. There is no
 * `UzRuSamsungService` class and there must not be one while uz_ru has no online store.
 */
export type UzRuSamsungService = never;

/**
 * Self-check, evaluated by `tsc` (this file is in src, which the typecheck covers; test files are not).
 * `Equal<A, B>` is true only when A and B are the same type, so each line below fails typecheck the moment
 * the type it guards stops being what it must be — e.g. if someone adds uz_ru to AEM_TOKO_SITES without
 * removing it from NO_ONLINE_STORE_SITES, `UzRuOnlineStore` stops being `never` and this file stops compiling.
 * These aliases emit no code; they exist only to make "no online store" a compile error instead of a comment.
 */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _UzRuOnlineStoreIsNever = _Assert<_Equal<UzRuOnlineStore, never>>;
type _UzRuServiceIsNever = _Assert<_Equal<UzRuSamsungService, never>>;
