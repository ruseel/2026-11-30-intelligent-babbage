/**
 * Samsung Africa (English) (samsung.com/africa_en): there is no online store, so there is deliberately no
 * service, no extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked 2026-12-12: samsung.com/africa_en answers 200 (en, siteCode africa_en, gPriceCurrency USD — not NGN)
 * but sells nothing online. It is the shared English-language site for Nigeria (the reference country, GDP
 * largest of the group) and 19 other African countries — Angola, Botswana, Eritrea, Ethiopia, Gambia, Ghana,
 * Kenya, Liberia, Malawi, Moçambique, Namibia, Rwanda, Sierra Leone, Swaziland, Tanzania, Uganda, Zambia,
 * Zimbabwe — so none of them gets a separate market. top_sitemap.xml lists 3 /buy/ pages, all old (Galaxy S21
 * 5G, S24, S24 Ultra); im-sitemap.xml lists 11 more (S25, S25 Ultra, S26, S26 Ultra, Flip7, Flip7 FE, Flip8,
 * Fold7, Fold8, Fold8 Ultra, Tab S12) but no A57, no A17 and no S26 FE family buy page, and Flip9 appears
 * nowhere. The S26, S26 Ultra and Flip8 family buy pages answer 200, but their BC_GROUP products carry no
 * price or stock field at all, model_price and list_price are both "", tradeinUse is "N" and the call to action
 * is "Where to buy" (WTB), not Add to cart. The A57, A17 5G, Flip9 and S26 FE family buy pages are 404. The
 * A57, A17 5G, S26 FE and S26 per-SKU pages answer 200 but carry no priced amount at all (no ₦, no NGN, no
 * JSON-LD offer, list_price ""). Across 9 fetched pages there is not one NGN amount, no Buy Now, no Add to
 * cart and no VAT mention; the home page only links a store locator: dealer sales, not an online store. Toko
 * products for africa_en answers 503 (DNS failure, retried), the p1-smi host 400, shop.samsung.com/africa_en
 * 503, GPV sku-devices nga/africa_en is a 404 (Resource not found) and gbr/africa_en a 404
 * (StorePromoDetailsNotFound), and africa_en is not in the buy pages' newHybrisGpvTradein list
 * (uk, ie, jp, be, be_fr, nl). The per-SKU pages are still updated (S26 FE lastmod 2026-08-20, S26 buy
 * 2026-09-11, Flip8 buy 2026-08-31), so re-check before ever treating africa_en as a storefront.
 *
 * That is why this directory has only this file. Adding an `AfricaEnSamsungService` later means first proving
 * a store exists and moving africa_en from NO_ONLINE_STORE_SITES to AEM_TOKO_SITES; until then the types
 * below refuse it.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

/** Africa (English), as a checked brochure-only site (no online store). */
export const AFRICA_EN_MARKET = NO_ONLINE_STORE_SITES.africa_en;

/** The site code. */
export type AfricaEnSiteCode = "africa_en";

/**
 * The online store of Africa (English), as a type: `never`.
 *
 * `OnlineStoreFor<"africa_en">` resolves to `never` because "africa_en" is not an OnlineStoreSiteCode — it is
 * a BrochureOnlySiteCode. No value of this type can exist, so no code can hold an African-English online
 * store, pass one to AemTokoService, or build a service for it: any attempt is a compile error, not a runtime
 * surprise. Compare `OnlineStoreFor<"tr">`, which is `AemTokoSite`.
 */
export type AfricaEnOnlineStore = OnlineStoreFor<"africa_en">;

/**
 * The Africa (English) Samsung service, as a type: `never`, for the same reason. There is no
 * `AfricaEnSamsungService` class and there must not be one while africa_en has no online store.
 */
export type AfricaEnSamsungService = never;

/**
 * Self-check, evaluated by `tsc` (this file is in src, which the typecheck covers; test files are not).
 * `Equal<A, B>` is true only when A and B are the same type, so each line below fails typecheck the moment
 * the type it guards stops being what it must be — e.g. if someone adds africa_en to AEM_TOKO_SITES without
 * removing it from NO_ONLINE_STORE_SITES, `AfricaEnOnlineStore` stops being `never` and this file stops
 * compiling. These aliases emit no code; they exist only to make "no online store" a compile error instead of
 * a comment.
 */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _AfricaEnOnlineStoreIsNever = _Assert<_Equal<AfricaEnOnlineStore, never>>;
type _AfricaEnServiceIsNever = _Assert<_Equal<AfricaEnSamsungService, never>>;
