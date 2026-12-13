/**
 * Samsung Mongolia (samsung.com/mn): there is no online store, so there is deliberately no service, no
 * extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked 2026-12-13: samsung.com/mn answers 200 (mn-MN, siteCode mn, currency MNT in hidden fields only)
 * but sells nothing online. The S26, S26 Ultra, Flip8 and Fold8 family /buy/ pages answer 200, yet their
 * BC_GROUP products carry no price or stock key at all (0 occurrences of "price"/salePrice/listPrice across
 * the 8/16/6/6-entry products dicts), their JSON-LD variants carry no offers, and no page fetched (9 pages)
 * shows a single ₮ amount; the CTA is Where-To-Buy (addToCartCtaType "WTB", "Хаанаас худалдаж авах" /
 * "Хаанаас авах вэ"), not a checkout. The pages say useStore empty, hybrisApiJson empty, tradeinUse "N",
 * eipUse "N", no tradeInDiscountPrice and no tradeInText, wtbUseYn "Y", and no НӨАТ/VAT statement anywhere.
 * The A57, A17, S26 FE and Flip9 family /buy/ pages are 404s, as are /offer/mobile-trade-in/ and
 * /offer/trade-in/. The A57 and A17 per-SKU /buy/ pages answer 200 but render as Where-To-Buy pages (their
 * titles start "Хаанаас худалдаж авах ..."), with no BC_GROUP and no ₮ amount. im-sitemap.xml lists 1,394
 * /buy/ pages, mostly old models (A03/A04, S24, Watch6); current models: S26 2, Flip8 1, Fold8 2, A57
 * per-SKU 12, A17 per-SKU 6, Flip9 0, S26 FE 0, Flip7 0, Fold7 0, S25 FE 0 (latest lastmod 2026-12-07).
 * Toko products for mn answers 503 (DNS failure, twice) on api.shop.samsung.com, the p1-smi host fails to
 * connect at all, shop.samsung.com/mn is 503, and GPV sku-devices mng/mn and gbr/mn are 404s (Resource not
 * found); mn is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl).
 *
 * That is why this directory has only this file. Adding a `MnSamsungService` later means first proving a store
 * exists and moving mn from NO_ONLINE_STORE_SITES to AEM_TOKO_SITES; until then the types below refuse it.
 * At merge time, NO_ONLINE_STORE_SITES must be unioned with the bd (Bangladesh), africa_en and ba entries
 * from the sibling skipped-market branches, which are based on the same main and each carry only their own entry.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

/** Mongolia, as a checked brochure-only site (no online store). */
export const MN_MARKET = NO_ONLINE_STORE_SITES.mn;

/** The site code. */
export type MnSiteCode = "mn";

/**
 * The online store of Mongolia, as a type: `never`.
 *
 * `OnlineStoreFor<"mn">` resolves to `never` because "mn" is not an OnlineStoreSiteCode — it is a
 * BrochureOnlySiteCode. No value of this type can exist, so no code can hold a Mongolian online store, pass
 * one to AemTokoService, or build a service for it: any attempt is a compile error, not a runtime surprise.
 * Compare `OnlineStoreFor<"tr">`, which is `AemTokoSite`.
 */
export type MnOnlineStore = OnlineStoreFor<"mn">;

/**
 * The Mongolia Samsung service, as a type: `never`, for the same reason. There is no
 * `MnSamsungService` class and there must not be one while mn has no online store.
 */
export type MnSamsungService = never;

/**
 * Self-check, evaluated by `tsc` (this file is in src, which the typecheck covers; test files are not).
 * `Equal<A, B>` is true only when A and B are the same type, so each line below fails typecheck the moment
 * the type it guards stops being what it must be — e.g. if someone adds mn to AEM_TOKO_SITES without
 * removing it from NO_ONLINE_STORE_SITES, `MnOnlineStore` stops being `never` and this file stops compiling.
 * These aliases emit no code; they exist only to make "no online store" a compile error instead of a comment.
 */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _MnOnlineStoreIsNever = _Assert<_Equal<MnOnlineStore, never>>;
type _MnServiceIsNever = _Assert<_Equal<MnSamsungService, never>>;
