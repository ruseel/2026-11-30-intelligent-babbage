/**
 * Samsung Palestine (samsung.com/ps): there is no online store, so there is deliberately no service, no
 * extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked 2026-12-12: samsung.com/ps answers 200 (ar-PS, RTL Arabic, siteCode ps) but sells nothing online.
 * top_sitemap.xml lists 249 URLs with 14 /buy/ pages, all old models (S21 5G, S23, S23 Ultra, S24, S24 Ultra,
 * Flip3/4/5/6 5G, Fold3/4/5/6, Tab S8); im-sitemap.xml lists 177 URLs with 5 /buy/ pages (S21 FE 5G, S25,
 * S25 Ultra, Flip7, Fold7). The S26 and S26 Ultra family /buy/ pages exist live but are in neither sitemap,
 * and A57 and A17 have no family /buy/ page at all. 7 family /buy/ pages (S26, S26 Ultra, S25, S25 Ultra,
 * Flip7, Fold7, S24) and 3 per-SKU pages (A57 5G 256GB, A17 256GB, S26 FE 256GB) all answer 200, yet every one
 * says useStore "N", hybrisApiJson is empty, priceCurrency is empty, tradeinUse "N" and eipUse "N" on the buy
 * pages, the BC_GROUP products carry no price or stock key and no price-key value, and the 10 fetched pages
 * contain not one numeric amount in any currency; the per-SKU JSON-LD is WebPage/Breadcrumb/FAQ only, with no
 * Product offer, and VAT is never mentioned. The CTA is Where-To-Buy (addToCartCtaType "WTB", wTBCtaText
 * "أماكن الشراء", wtbUseYn "Y") — partner retailers, not a Samsung checkout. Toko products for ps answers 503
 * (DNS failure) on api.shop.samsung.com, 400 (InvalidResourceError) on the p1-smi host, shop.samsung.com/ps
 * is 503, and GPV sku-devices pse/ps is a 404 (StorePromoDetailsNotFound) and gbr/ps a 404 (Resource not
 * found); ps is not in the newHybrisGpvTradein list. The S26 FE per-SKU page first answered 403 twice — an
 * Akamai flake, retried to 200 with the same empty result. No currency can be claimed: no priced amount
 * exists anywhere on the site.
 *
 * That is why this directory has only this file. Adding a `PsSamsungService` later means first proving a store
 * exists and moving ps from NO_ONLINE_STORE_SITES to AEM_TOKO_SITES; until then the types below refuse it.
 * At merge time, NO_ONLINE_STORE_SITES must be unioned with the bd, africa_en and ba entries from the
 * sibling skipped-market branches, which are based on the same main and each carry only their own entry.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

/** Palestine, as a checked brochure-only site (no online store). */
export const PS_MARKET = NO_ONLINE_STORE_SITES.ps;

/** The site code. */
export type PsSiteCode = "ps";

/**
 * The online store of Palestine, as a type: `never`.
 *
 * `OnlineStoreFor<"ps">` resolves to `never` because "ps" is not an OnlineStoreSiteCode — it is a
 * BrochureOnlySiteCode. No value of this type can exist, so no code can hold a Palestinian online store, pass
 * one to AemTokoService, or build a service for it: any attempt is a compile error, not a runtime surprise.
 * Compare `OnlineStoreFor<"tr">`, which is `AemTokoSite`.
 */
export type PsOnlineStore = OnlineStoreFor<"ps">;

/**
 * The Palestine Samsung service, as a type: `never`, for the same reason. There is no `PsSamsungService`
 * class and there must not be one while ps has no online store.
 */
export type PsSamsungService = never;

/**
 * Self-check, evaluated by `tsc` (this file is in src, which the typecheck covers; test files are not).
 * `Equal<A, B>` is true only when A and B are the same type, so each line below fails typecheck the moment
 * the type it guards stops being what it must be — e.g. if someone adds ps to AEM_TOKO_SITES without
 * removing it from NO_ONLINE_STORE_SITES, `PsOnlineStore` stops being `never` and this file stops compiling.
 * These aliases emit no code; they exist only to make "no online store" a compile error instead of a comment.
 */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _PsOnlineStoreIsNever = _Assert<_Equal<PsOnlineStore, never>>;
type _PsServiceIsNever = _Assert<_Equal<PsSamsungService, never>>;
