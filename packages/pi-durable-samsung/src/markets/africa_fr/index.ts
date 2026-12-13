/**
 * Samsung Africa (French) (samsung.com/africa_fr): there is no online store, so there is deliberately no
 * service, no extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked 2026-12-12: samsung.com/africa_fr answers 200 (fr, lang fr-002, siteCode africa_fr, gPriceCurrency
 * USD — not XOF/FCFA) but sells nothing online. It is the shared French-language site for Côte d'Ivoire (the
 * reference country, GDP largest of the group) and 23 other African countries — Benin, Burkina Faso, Burundi,
 * Cameroon, Central African Republic, Chad, Comoros, Congo, DR Congo, Djibouti, Gabon, Guinea, Madagascar, Mali,
 * Mauritania, Mauritius, Mayotte, Niger, Réunion, Rwanda, Senegal, Seychelles, Togo — 24 fr-XX alternates
 * verified in top_sitemap.xml (the brief's 25th country is not corroborated there), so none of them gets a
 * separate market. top_sitemap.xml lists 7 /buy/ pages, all old (Galaxy S22, S22 Ultra, S21 5G, Fold3 5G,
 * Flip3 5G, S24, S24 Ultra); im-sitemap.xml lists 13 more (S25, S25 Ultra, S26, S26 Ultra, Flip7, Flip7 FE,
 * Flip8, Fold7, Fold8, Fold8 Ultra, Tab S12, S21 FE 5G, SmartTag) but no A57, no A17 and no S26 FE family buy
 * page, and Flip9 appears nowhere. The S26, S26 Ultra, S25 and Flip8 family buy pages answer 200, but
 * model_price and list_price are both "", tradeinUse is "N", hybrisApiJson is empty and there is no Add to cart.
 * The S24 and S24 Ultra buy pages are 404, and so are the A57, A17 and Flip9 family pages. The A57, A17 5G and
 * S26 FE per-SKU pages answer 200 but carry no priced amount at all (no FCFA, no XOF, no JSON-LD offer,
 * list_price "" / model_price "0"). Across 16 fetched product pages there is not one FCFA/XOF amount, no Add to
 * cart and no TVA/VAT mention; the home page only links a store locator (/africa_fr/storelocator/): dealer
 * sales, not an online store. Toko products for africa_fr answers 503 (DNS failure, retried), the p1-smi host
 * 400 (InvalidResourceError), shop.samsung.com/africa_fr 503, GPV sku-devices civ/africa_fr is a 404 (Resource
 * not found) and gbr/africa_fr a 404 (StorePromoDetailsNotFound), and africa_fr is not in the buy pages'
 * newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl). The buy pages are still updated (S26 buy lastmod
 * 2026-09-11, Flip8 buy 2026-09-01, S26 FE per-SKU 2026-08-21/24), so re-check before ever treating africa_fr
 * as a storefront.
 *
 * That is why this directory has only this file. Adding an `AfricaFrSamsungService` later means first proving
 * a store exists and moving africa_fr from NO_ONLINE_STORE_SITES to AEM_TOKO_SITES; until then the types
 * below refuse it.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

/** Africa (French), as a checked brochure-only site (no online store). */
export const AFRICA_FR_MARKET = NO_ONLINE_STORE_SITES.africa_fr;

/** The site code. */
export type AfricaFrSiteCode = "africa_fr";

/**
 * The online store of Africa (French), as a type: `never`.
 *
 * `OnlineStoreFor<"africa_fr">` resolves to `never` because "africa_fr" is not an OnlineStoreSiteCode — it is
 * a BrochureOnlySiteCode. No value of this type can exist, so no code can hold an African-French online
 * store, pass one to AemTokoService, or build a service for it: any attempt is a compile error, not a runtime
 * surprise. Compare `OnlineStoreFor<"tr">`, which is `AemTokoSite`.
 */
export type AfricaFrOnlineStore = OnlineStoreFor<"africa_fr">;

/**
 * The Africa (French) Samsung service, as a type: `never`, for the same reason. There is no
 * `AfricaFrSamsungService` class and there must not be one while africa_fr has no online store.
 */
export type AfricaFrSamsungService = never;

/**
 * Self-check, evaluated by `tsc` (this file is in src, which the typecheck covers; test files are not).
 * `Equal<A, B>` is true only when A and B are the same type, so each line below fails typecheck the moment
 * the type it guards stops being what it must be — e.g. if someone adds africa_fr to AEM_TOKO_SITES without
 * removing it from NO_ONLINE_STORE_SITES, `AfricaFrOnlineStore` stops being `never` and this file stops
 * compiling. These aliases emit no code; they exist only to make "no online store" a compile error instead of
 * a comment.
 */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _AfricaFrOnlineStoreIsNever = _Assert<_Equal<AfricaFrOnlineStore, never>>;
type _AfricaFrServiceIsNever = _Assert<_Equal<AfricaFrSamsungService, never>>;
