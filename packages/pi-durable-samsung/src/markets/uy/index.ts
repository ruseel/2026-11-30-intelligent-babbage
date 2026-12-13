/**
 * Samsung Uruguay (samsung.com/uy): there is no online store, so there is deliberately no service, no
 * extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked 2026-12-13: samsung.com/uy answers 200 (es-UY, siteCode uy, currency UYU) but sells nothing online.
 * The home page says useStore "N" and carries no $U/UYU amount at all. top_sitemap.xml lists only 7 /buy/ pages and
 * all are old models (S21 5G, S22 Ultra, S22, S24 Ultra, S24, Flip3 5G, Fold3 5G); im-sitemap.xml adds only S21 FE 5G,
 * S23 Ultra and S23 /buy/ pages, also old. The S26, S26 Ultra, Flip8, Fold8 and A57 family /buy/ pages are 404s and
 * the S23 /buy/ page is a 404 too; there is no flip9 URL in either sitemap. The old /buy/ pages that do answer 200
 * (S24, S22, Flip3) carry no price at all: their BC_GROUP products have no salePrice/listPrice key (the "price"
 * occurrences are only UI flags such as priceBarCtaUseYn), no $U/UYU amount appears anywhere, hybrisApiJson is empty,
 * and the CTA is Where-To-Buy (addToCartCtaType "WTB", "Dónde comprar", wtbUseYn "Y", wtb-sitecode "uy") — partner
 * retailers, not a Samsung checkout (the home page links out to stienda.uy, a retailer). The A57, A17 and S26 FE
 * per-SKU pages answer 200 but their schema.org Product has a sku and no offer, no JSON-LD, no UYU amount, and the
 * price box is an empty template shell; useStore "N", hybrisApiJson empty, wtbUseYn "Y". The S22 page's bare
 * tradeInDiscountPrice "570" is a legacy number with no currency and no product price attached to it. Toko products
 * for uy answers 503 (DNS failure) on api.shop.samsung.com and 400 (InvalidResourceError) on the p1-smi host,
 * shop.samsung.com/uy is a 301 to the separate regional Magento storefront shop.samsung.com/latin/uy (currency USD,
 * not UYU; its category/search HTML shells carry no product prices), and GPV sku-devices ury/uy and gbr/uy are 503s
 * (DNS failure); uy is not in the newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl), /offer/mobile-trade-in/ is a
 * 404, and "IVA" appears 0 times on the home and S24 buy pages.
 *
 * That is why this directory has only this file. Adding a `UySamsungService` later means first proving a store
 * exists and moving uy from NO_ONLINE_STORE_SITES to AEM_TOKO_SITES; until then the types below refuse it.
 * At merge time, NO_ONLINE_STORE_SITES must be unioned with the bd (Bangladesh), africa_en, ba (Bosnia and
 * Herzegovina) and any other skipped-market entries from the sibling skipped-market branches, which are based on the
 * same main and each carry only their own entry. The shop.samsung.com/latin/uy Magento storefront is a separate
 * regional platform, not an AEM + Toko store, and belongs to the separate "latin" batch unit.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

/** Uruguay, as a checked brochure-only site (no online store). */
export const UY_MARKET = NO_ONLINE_STORE_SITES.uy;

/** The site code. */
export type UySiteCode = "uy";

/**
 * The online store of Uruguay, as a type: `never`.
 *
 * `OnlineStoreFor<"uy">` resolves to `never` because "uy" is not an OnlineStoreSiteCode — it is a
 * BrochureOnlySiteCode. No value of this type can exist, so no code can hold a Uruguayan online store, pass
 * one to AemTokoService, or build a service for it: any attempt is a compile error, not a runtime surprise.
 * Compare `OnlineStoreFor<"tr">`, which is `AemTokoSite`.
 */
export type UyOnlineStore = OnlineStoreFor<"uy">;

/**
 * The Uruguay Samsung service, as a type: `never`, for the same reason. There is no
 * `UySamsungService` class and there must not be one while uy has no online store.
 */
export type UySamsungService = never;

/**
 * Self-check, evaluated by `tsc` (this file is in src, which the typecheck covers; test files are not).
 * `Equal<A, B>` is true only when A and B are the same type, so each line below fails typecheck the moment
 * the type it guards stops being what it must be — e.g. if someone adds uy to AEM_TOKO_SITES without
 * removing it from NO_ONLINE_STORE_SITES, `UyOnlineStore` stops being `never` and this file stops compiling.
 * These aliases emit no code; they exist only to make "no online store" a compile error instead of a comment.
 */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _UyOnlineStoreIsNever = _Assert<_Equal<UyOnlineStore, never>>;
type _UyServiceIsNever = _Assert<_Equal<UySamsungService, never>>;
