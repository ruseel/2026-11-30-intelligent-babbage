/**
 * Samsung North Macedonia (samsung.com/mk): there is no online store, so there is deliberately no service, no
 * extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked 2026-12-12: samsung.com/mk answers 200 (mk-MK, siteCode mk, currency MKD) but sells nothing online.
 * The S26, S26 Ultra, Flip8 and Fold8 family /buy/ pages answer 200, yet their BC_GROUP products carry no price
 * key at all (0 occurrences of "price", model_price and list_price are both ""), their JSON-LD variants carry no
 * offers, and the only denar amounts on the pages are "100 дена" in the "100 days to be 100 percent convinced"
 * banner — not a price. The A57, A17, S26 FE and Flip9 family /buy/ pages are 404s (an occasional 403 is an Akamai
 * flake, retried to 404); top_sitemap.xml lists 20 /buy/ pages and no flip9, a57, a17 or s26-fe entry, and
 * im-sitemap.xml (1,392 URLs) lists no flip9 or fold9 URL at all. The A57 and A17 per-SKU pages answer 200 but
 * their schema.org Product has a sku and no offer, their salePrice appears only as an unfilled template
 * placeholder, and no MKD amount at all. The pages say useStore "N", hybrisApiJson is empty, tradeinUse "N",
 * eipUse "N", no tradeInDiscountPrice and no tradeInText; the "Купи веднаш" (Buy now) CTA is Where-To-Buy
 * (addToCartCtaType "WTB", wtbUseYn "Y", wtb-sitecode "mk") — partner retailers, not a Samsung checkout. The buy
 * page's newHybrisGpvTradein list is ["uk", "ie", "jp", "be", "be_fr", "nl"], so mk is not in it, and there is no
 * VAT rate anywhere on the site (vatUseYn is "N" for mk). Toko products for mk answers 503 (DNS failure, three
 * times) on api.shop.samsung.com, 400 (InvalidResourceError) on the p1-smi host, shop.samsung.com/mk is 503, and
 * GPV sku-devices mkd/mk is a 404 (Resource not found) and gbr/mk a 404 (StorePromoDetailsNotFound).
 *
 * That is why this directory has only this file. Adding a `MkSamsungService` later means first proving a store
 * exists and moving mk from NO_ONLINE_STORE_SITES to AEM_TOKO_SITES; until then the types below refuse it.
 * At merge time, NO_ONLINE_STORE_SITES must be unioned with the bd (Bangladesh), africa_en and ba entries from
 * the sibling skipped-market branches, which are based on the same main and each carry only their own entry.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

/** North Macedonia, as a checked brochure-only site (no online store). */
export const MK_MARKET = NO_ONLINE_STORE_SITES.mk;

/** The site code. */
export type MkSiteCode = "mk";

/**
 * The online store of North Macedonia, as a type: `never`.
 *
 * `OnlineStoreFor<"mk">` resolves to `never` because "mk" is not an OnlineStoreSiteCode — it is a
 * BrochureOnlySiteCode. No value of this type can exist, so no code can hold a Macedonian online store, pass
 * one to AemTokoService, or build a service for it: any attempt is a compile error, not a runtime surprise.
 * Compare `OnlineStoreFor<"tr">`, which is `AemTokoSite`.
 */
export type MkOnlineStore = OnlineStoreFor<"mk">;

/**
 * The North Macedonia Samsung service, as a type: `never`, for the same reason. There is no
 * `MkSamsungService` class and there must not be one while mk has no online store.
 */
export type MkSamsungService = never;

/**
 * Self-check, evaluated by `tsc` (this file is in src, which the typecheck covers; test files are not).
 * `Equal<A, B>` is true only when A and B are the same type, so each line below fails typecheck the moment
 * the type it guards stops being what it must be — e.g. if someone adds mk to AEM_TOKO_SITES without
 * removing it from NO_ONLINE_STORE_SITES, `MkOnlineStore` stops being `never` and this file stops compiling.
 * These aliases emit no code; they exist only to make "no online store" a compile error instead of a comment.
 */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _MkOnlineStoreIsNever = _Assert<_Equal<MkOnlineStore, never>>;
type _MkServiceIsNever = _Assert<_Equal<MkSamsungService, never>>;
