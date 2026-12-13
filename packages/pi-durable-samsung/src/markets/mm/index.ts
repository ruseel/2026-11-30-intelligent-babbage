/**
 * Samsung Myanmar (samsung.com/mm): there is no online store, so there is deliberately no service, no
 * extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked 2026-12-12: samsung.com/mm answers 200 (my-MM, siteCode mm, currency MMK) but sells nothing online.
 * Seven family /buy/ pages answer 200 (S26, S26 Ultra, Flip8, Flip7, Fold7, Fold8, S25 Ultra), yet their BC_GROUP
 * products carry no price or stock key at all (only priceBar* Yn flags), model_price/list_price are empty, the pages
 * contain 0 MMK amounts, and their JSON-LD carries no priceCurrency or offers. The A57, S26 FE and A17 family
 * /buy/ pages are 404s (an earlier 403 on A57 and on S26 Ultra was an Akamai flake, retried to 404 and 200);
 * top_sitemap.xml lists 16 /buy/ pages, all older models (Flip4, Fold5, Tab S9, S23 Ultra, S23, S22, Fold4,
 * S22 Ultra, Tab S8, Fold3 5G, Flip3 5G, S24 Ultra, S24, Flip6, Fold6, Flip5), and im-sitemap.xml lists 11 /buy/
 * pages with still no A57, A17, S26 FE or Flip9 entry. The pages say useStore "N", hybrisApiJson is empty,
 * tradeinUse "N", eipUse "N", no tradeInDiscountPrice and no tradeInText, and no VAT rate is stated anywhere on the
 * pages (vatUseYn is only set for co); the "Where to Buy" CTA (wTBCtaText, wtbUseYn "Y", wtb-sitecode "mm") is
 * partner retailers, not a Samsung checkout. Toko products for mm answers 503 (DNS failure, twice) on
 * api.shop.samsung.com, the p1-smi host is unreachable (curl 000), shop.samsung.com/mm is 503, and GPV
 * sku-devices mmr/mm is a 404 (Resource not found) and gbr/mm a 404 (StorePromoDetailsNotFound); mm is not in the
 * newHybrisGpvTradein list.
 *
 * That is why this directory has only this file. Adding a `MmSamsungService` later means first proving a store
 * exists and moving mm from NO_ONLINE_STORE_SITES to AEM_TOKO_SITES; until then the types below refuse it.
 * At merge time, NO_ONLINE_STORE_SITES must be unioned with the bd (Bangladesh), africa_en, ba and other
 * skipped-market entries from the sibling branches, which are based on the same main and each carry only their own
 * entry.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

/** Myanmar, as a checked brochure-only site (no online store). */
export const MM_MARKET = NO_ONLINE_STORE_SITES.mm;

/** The site code. */
export type MmSiteCode = "mm";

/**
 * The online store of Myanmar, as a type: `never`.
 *
 * `OnlineStoreFor<"mm">` resolves to `never` because "mm" is not an OnlineStoreSiteCode — it is a
 * BrochureOnlySiteCode. No value of this type can exist, so no code can hold a Myanmar online store, pass
 * one to AemTokoService, or build a service for it: any attempt is a compile error, not a runtime surprise.
 * Compare `OnlineStoreFor<"tr">`, which is `AemTokoSite`.
 */
export type MmOnlineStore = OnlineStoreFor<"mm">;

/**
 * The Myanmar Samsung service, as a type: `never`, for the same reason. There is no
 * `MmSamsungService` class and there must not be one while mm has no online store.
 */
export type MmSamsungService = never;

/**
 * Self-check, evaluated by `tsc` (this file is in src, which the typecheck covers; test files are not).
 * `Equal<A, B>` is true only when A and B are the same type, so each line below fails typecheck the moment
 * the type it guards stops being what it must be — e.g. if someone adds mm to AEM_TOKO_SITES without
 * removing it from NO_ONLINE_STORE_SITES, `MmOnlineStore` stops being `never` and this file stops compiling.
 * These aliases emit no code; they exist only to make "no online store" a compile error instead of a comment.
 */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _MmOnlineStoreIsNever = _Assert<_Equal<MmOnlineStore, never>>;
type _MmServiceIsNever = _Assert<_Equal<MmSamsungService, never>>;
