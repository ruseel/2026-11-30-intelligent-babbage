/**
 * Samsung Albania (samsung.com/al): there is no online store, so there is deliberately no service, no
 * extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked 2026-12-13: samsung.com/al answers 200 (sq-AL, siteCode al, currency ALL) but sells nothing online.
 * The S26, S26 Ultra, Flip8 and Fold8 family /buy/ pages answer 200, yet their BC_GROUP products (25 + 12 + 6
 * + 9 = 52 SKUs) carry no price or stock key at all (BC_GROUP "price" occurrences: 4, all priceBar UI flags),
 * their JSON-LD variants carry no offers, and the only ALL amounts on the pages are gift values (Google AI Pro
 * for 6 months, 9,938.23 ALL; Google One 1,656.37 ALL/month after the trial). The A57 and A17 family /buy/
 * pages are 404s and the Flip9 /buy/ page is a 404; top_sitemap.xml lists 18 /buy/ pages and no
 * a57/a17/s26-fe/flip9 entry, and im-sitemap.xml lists no smartphone pages for flip9/a57/a17 at all, only their
 * accessories. (The S24 /buy/ page is listed in the sitemap but answers 404 live.) The pages say useStore "N",
 * hybrisApiJson is empty, tradeinUse "N", eipUse "N", no tradeInDiscountPrice and no tradeInText; the
 * "Bli tani" (Buy now) CTA is Where-To-Buy (wtbUseYn "Y", wtb-sitecode "al", addToCartCtaType "WTB") —
 * partner retailers, not a Samsung checkout. Toko products for al answers 503 (DNS failure) on
 * api.shop.samsung.com (both v2/al and v2/alb), the p1-smi host times out, shop.samsung.com/al is 503, and GPV
 * sku-devices alb/al is a 404 (Resource not found) and gbr/al a 404 (Resource not found); al is not in the
 * newHybrisGpvTradein list. No VAT-inclusive device price exists to state.
 *
 * That is why this directory has only this file. Adding an `AlSamsungService` later means first proving a store
 * exists and moving al from NO_ONLINE_STORE_SITES to AEM_TOKO_SITES; until then the types below refuse it.
 * At merge time, NO_ONLINE_STORE_SITES must be unioned with the bd (Bangladesh), africa_en, and ba (Bosnia and
 * Herzegovina) entries from the sibling skipped-market branches, which are based on the same main and each carry
 * only their own entry.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

/** Albania, as a checked brochure-only site (no online store). */
export const AL_MARKET = NO_ONLINE_STORE_SITES.al;

/** The site code. */
export type AlSiteCode = "al";

/**
 * The online store of Albania, as a type: `never`.
 *
 * `OnlineStoreFor<"al">` resolves to `never` because "al" is not an OnlineStoreSiteCode — it is a
 * BrochureOnlySiteCode. No value of this type can exist, so no code can hold an Albanian online store, pass
 * one to AemTokoService, or build a service for it: any attempt is a compile error, not a runtime surprise.
 * Compare `OnlineStoreFor<"tr">`, which is `AemTokoSite`.
 */
export type AlOnlineStore = OnlineStoreFor<"al">;

/**
 * The Albania Samsung service, as a type: `never`, for the same reason. There is no
 * `AlSamsungService` class and there must not be one while al has no online store.
 */
export type AlSamsungService = never;

/**
 * Self-check, evaluated by `tsc` (this file is in src, which the typecheck covers; test files are not).
 * `Equal<A, B>` is true only when A and B are the same type, so each line below fails typecheck the moment
 * the type it guards stops being what it must be — e.g. if someone adds al to AEM_TOKO_SITES without
 * removing it from NO_ONLINE_STORE_SITES, `AlOnlineStore` stops being `never` and this file stops compiling.
 * These aliases emit no code; they exist only to make "no online store" a compile error instead of a comment.
 */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _AlOnlineStoreIsNever = _Assert<_Equal<AlOnlineStore, never>>;
type _AlServiceIsNever = _Assert<_Equal<AlSamsungService, never>>;
