/**
 * Samsung Portuguese-speaking Africa (samsung.com/africa_pt): there is no online store, so there is deliberately
 * no service, no extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked 2026-12-12: samsung.com/africa_pt answers 200 (pt-PT, siteCode africa_pt) but sells nothing online.
 * It is one Portuguese-language site for four countries (Angola, Mozambique, Cabo Verde, Guinea-Bissau), which
 * use four different currencies (AOA, MZN, CVE, XOF), so no single price or VAT could apply in any case. The
 * S26 and S26 Ultra family /buy/ pages answer 200 with a Buying Tool (model, storage and colour selectors) yet
 * show no price, no currency and no Buy Now / Add to cart at all — the S26 Ultra tool lists only 512 GB while
 * its FAQ lists 256 GB / 512 GB / 1 TB — and the "cheaper" FAQ mentions promotions only, never trade-in. The
 * Flip8 /buy/ page answers 200 with FAQs only and no price, and all-smartphones lists no products or prices
 * (footnotes only). top_sitemap.xml lists /buy/ pages only for older models (Tab S7 FE, S21 5G, S20, Note20,
 * S24 / S24 Ultra), none for the S26 family. Toko products for africa_pt answers 503 on api.shop.samsung.com,
 * shop.samsung.com/africa_pt is 503, and GPV sku-devices ago/africa_pt and gbr/africa_pt are both 404s.
 *
 * That is why this directory has only this file. Adding an `AfricaPtSamsungService` later means first proving a
 * store exists and moving africa_pt from NO_ONLINE_STORE_SITES to AEM_TOKO_SITES; until then the types below
 * refuse it. At merge time, NO_ONLINE_STORE_SITES must be unioned with the bd (Bangladesh), africa_en, ba and
 * other skipped-market entries from the sibling branches, which are based on the same main and each carry only
 * their own entry. The four covered countries (Angola, Mozambique, Cabo Verde, Guinea-Bissau) are not separate
 * markets: Angola is the reference country (largest GDP) and the site is shared.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

/** Portuguese-speaking Africa, as a checked brochure-only site (no online store). */
export const AFRICA_PT_MARKET = NO_ONLINE_STORE_SITES.africa_pt;

/** The site code. */
export type AfricaPtSiteCode = "africa_pt";

/**
 * The online store of Portuguese-speaking Africa, as a type: `never`.
 *
 * `OnlineStoreFor<"africa_pt">` resolves to `never` because "africa_pt" is not an OnlineStoreSiteCode — it is a
 * BrochureOnlySiteCode. No value of this type can exist, so no code can hold an africa_pt online store, pass
 * one to AemTokoService, or build a service for it: any attempt is a compile error, not a runtime surprise.
 * Compare `OnlineStoreFor<"tr">`, which is `AemTokoSite`.
 */
export type AfricaPtOnlineStore = OnlineStoreFor<"africa_pt">;

/**
 * The Portuguese-speaking Africa Samsung service, as a type: `never`, for the same reason. There is no
 * `AfricaPtSamsungService` class and there must not be one while africa_pt has no online store.
 */
export type AfricaPtSamsungService = never;

/**
 * Self-check, evaluated by `tsc` (this file is in src, which the typecheck covers; test files are not).
 * `Equal<A, B>` is true only when A and B are the same type, so each line below fails typecheck the moment
 * the type it guards stops being what it must be — e.g. if someone adds africa_pt to AEM_TOKO_SITES without
 * removing it from NO_ONLINE_STORE_SITES, `AfricaPtOnlineStore` stops being `never` and this file stops compiling.
 * These aliases emit no code; they exist only to make "no online store" a compile error instead of a comment.
 */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _AfricaPtOnlineStoreIsNever = _Assert<_Equal<AfricaPtOnlineStore, never>>;
type _AfricaPtServiceIsNever = _Assert<_Equal<AfricaPtSamsungService, never>>;
