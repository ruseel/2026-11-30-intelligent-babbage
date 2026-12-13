/**
 * Samsung Lebanon (samsung.com/lb): there is no online store, so there is deliberately no service, no
 * extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked 2026-12-12: samsung.com/lb answers 200 (en-LB, siteCode lb, currency LBP) but sells nothing online.
 * The S26, S26 Ultra, Fold7 and Flip7 family /buy/ pages answer 200, yet their BC_GROUP products carry no price
 * or stock key at all (0 occurrences of "price"/salePrice/listPrice), their JSON-LD carries no offers, and no LBP
 * amount appears anywhere on the pages. The pages say useStore "N", hybrisApiJson is empty, tradeinUse "N",
 * eipUse "N", no tradeInDiscountPrice and no tradeInText; the CTA is Where-To-Buy (wtbUseYn "Y",
 * addToCartCtaType "WTB") — partner retailers, not a Samsung checkout. The Flip8 family /buy/ page is a 404, but
 * its per-SKU /buy/ pages listed in im-sitemap.xml (e.g. Cream 256GB SM-F776BZWOMEA) answer 200 with the same
 * nothing: useStore "N", hybrisApiJson empty, schema.org Product with no offer, no LBP amount, 0 price keys; the
 * S26 FE per-SKU /buy/ page (Blueberry 128GB SM-S741BZVUMEA) is the same. The Flip9 family /buy/ page is a 404
 * and flip9 has 0 entries in top_sitemap.xml and 0 in im-sitemap.xml. The A57-5G family /buy/ page answered 403
 * once then 404 twice (an Akamai flake, retried to 404) and the A17-5G family /buy/ page 403 once then 404; the
 * im-sitemap lists no A57/A17 phone per-SKU buy pages, only accessories. top_sitemap.xml lists 10 family /buy/
 * pages only (S24, S24 Ultra, Flip4, Flip6, Flip7, Flip7 FE, Fold4, Fold6, Fold7, Watch7) — no S26, no Flip8/Flip9,
 * no A57/A17; im-sitemap.xml lists 358 /buy/ URLs (per-SKU) but none carries a price. No VAT rate is asserted:
 * no VAT mention was found on the home or buy pages, and there is no price for it to apply to. Toko products for
 * lb answers 400 (InvalidResourceError) on api.shop.samsung.com, the p1-smi host connection fails (its DNS
 * returns 198.18.240.216, unreachable), shop.samsung.com/lb is 503, and GPV sku-devices lbn/lb is a 404
 * (Resource not found) and gbr/lb a 404 (StorePromoDetailsNotFound); lb is not in the newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl), and /offer/trade-in/ is a 404.
 *
 * That is why this directory has only this file. Adding a `LbSamsungService` later means first proving a store
 * exists and moving lb from NO_ONLINE_STORE_SITES to AEM_TOKO_SITES; until then the types below refuse it.
 * At merge time, NO_ONLINE_STORE_SITES must be unioned with the bd (Bangladesh), africa_en and ba (Bosnia and
 * Herzegovina) entries from the sibling skipped-market branches, which are based on the same main and each carry
 * only their own entry.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

/** Lebanon, as a checked brochure-only site (no online store). */
export const LB_MARKET = NO_ONLINE_STORE_SITES.lb;

/** The site code. */
export type LbSiteCode = "lb";

/**
 * The online store of Lebanon, as a type: `never`.
 *
 * `OnlineStoreFor<"lb">` resolves to `never` because "lb" is not an OnlineStoreSiteCode — it is a
 * BrochureOnlySiteCode. No value of this type can exist, so no code can hold a Lebanese online store, pass
 * one to AemTokoService, or build a service for it: any attempt is a compile error, not a runtime surprise.
 * Compare `OnlineStoreFor<"tr">`, which is `AemTokoSite`.
 */
export type LbOnlineStore = OnlineStoreFor<"lb">;

/**
 * The Lebanon Samsung service, as a type: `never`, for the same reason. There is no
 * `LbSamsungService` class and there must not be one while lb has no online store.
 */
export type LbSamsungService = never;

/**
 * Self-check, evaluated by `tsc` (this file is in src, which the typecheck covers; test files are not).
 * `Equal<A, B>` is true only when A and B are the same type, so each line below fails typecheck the moment
 * the type it guards stops being what it must be — e.g. if someone adds lb to AEM_TOKO_SITES without
 * removing it from NO_ONLINE_STORE_SITES, `LbOnlineStore` stops being `never` and this file stops compiling.
 * These aliases emit no code; they exist only to make "no online store" a compile error instead of a comment.
 */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _LbOnlineStoreIsNever = _Assert<_Equal<LbOnlineStore, never>>;
type _LbServiceIsNever = _Assert<_Equal<LbSamsungService, never>>;
