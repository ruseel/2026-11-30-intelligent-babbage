/**
 * Samsung Caribbean English (samsung.com/latin_en): there is no online store, so there is deliberately no
 * service, no extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked 2026-12-12: samsung.com/latin_en answers 200 (en-419 "Samsung Caribbean", siteCode latin_en,
 * countryCode PA, currency PAB) but sells nothing online. All four sitemaps (top 282, im 656, vd 698, assorted
 * 180 URLs — 1,816 in total) contain zero /buy/ pages: S26, S26 Ultra, Fold8, Fold8 Ultra and Flip8 have
 * landing/compare/specs only, Flip9 and S26 FE landings are 404, and A57/A17 exist only as per-SKU product
 * pages (the A57 family page is 404). Four fetched pages (home, S26, A57 SKU, A17 SKU) carry no priced amount
 * at all: price "", hybrisApiJson empty, no BC_GROUP, no schema.org Offer, no Buy Now, no Add to cart. The S26
 * "Buy now" is an outlink to shop.samsung.com/latin/car/ — the /latin/ (Spanish) site's Caribbean shop (USD),
 * not a latin_en store (AEM declares PAB, the shop declares USD; shop.samsung.com/latin_en is 403). Toko
 * products for latin_en answers 503 (DNS failure), the p1-smi host redirects to the US shop app, GPV
 * sku-devices is 503 and the exchange probes 404/403, VAT is never mentioned, and the home page has no store
 * locator or where-to-buy. The sitemaps were last updated 2026-12-12, so re-check before ever treating
 * latin_en as a storefront.
 *
 * This site covers the Bahamas, Jamaica and Trinidad and Tobago in English; the base country is Trinidad and
 * Tobago (largest GDP of the three). Those countries are not separate markets: they share this one site.
 *
 * That is why this directory has only this file. Adding a `LatinEnSamsungService` later means first proving a
 * store exists and moving latin_en from NO_ONLINE_STORE_SITES to AEM_TOKO_SITES; until then the types below
 * refuse it.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

/** The Caribbean English site, as a checked brochure-only site (no online store). */
export const LATIN_EN_MARKET = NO_ONLINE_STORE_SITES.latin_en;

/** The site code. */
export type LatinEnSiteCode = "latin_en";

/**
 * The online store of the Caribbean English site, as a type: `never`.
 *
 * `OnlineStoreFor<"latin_en">` resolves to `never` because "latin_en" is not an OnlineStoreSiteCode — it is a
 * BrochureOnlySiteCode. No value of this type can exist, so no code can hold a Caribbean English online store,
 * pass one to AemTokoService, or build a service for it: any attempt is a compile error, not a runtime surprise.
 * Compare `OnlineStoreFor<"tr">`, which is `AemTokoSite`.
 */
export type LatinEnOnlineStore = OnlineStoreFor<"latin_en">;

/**
 * The Caribbean English Samsung service, as a type: `never`, for the same reason. There is no
 * `LatinEnSamsungService` class and there must not be one while latin_en has no online store.
 */
export type LatinEnSamsungService = never;

/**
 * Self-check, evaluated by `tsc` (this file is in src, which the typecheck covers; test files are not).
 * `Equal<A, B>` is true only when A and B are the same type, so each line below fails typecheck the moment
 * the type it guards stops being what it must be — e.g. if someone adds latin_en to AEM_TOKO_SITES without
 * removing it from NO_ONLINE_STORE_SITES, `LatinEnOnlineStore` stops being `never` and this file stops
 * compiling. These aliases emit no code; they exist only to make "no online store" a compile error instead of
 * a comment.
 */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _LatinEnOnlineStoreIsNever = _Assert<_Equal<LatinEnOnlineStore, never>>;
type _LatinEnServiceIsNever = _Assert<_Equal<LatinEnSamsungService, never>>;
