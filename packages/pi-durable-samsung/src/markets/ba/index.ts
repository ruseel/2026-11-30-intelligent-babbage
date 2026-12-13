/**
 * Samsung Bosnia and Herzegovina (samsung.com/ba): there is no online store, so there is deliberately no service, no
 * extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked 2026-12-12: samsung.com/ba answers 200 (bs-BA, siteCode ba, currency BAM) but sells nothing online.
 * The S26, S26 Ultra and Flip8 family /buy/ pages answer 200, yet their BC_GROUP products carry no price or stock
 * key at all (0 occurrences of "price"/salePrice/listPrice), their JSON-LD variants carry no offers, and the only
 * KM amounts on the pages are gift values (Google AI Pro, 206,86 KM). The A57 family /buy/ page is a 404, the A17
 * has no family /buy/ page, and the Flip9 /buy/ page is a 404 (an earlier 403 was an Akamai flake, retried to 404);
 * top_sitemap.xml lists 20 /buy/ pages and no flip9 entry, and im-sitemap.xml lists no flip9 URL at all. The A57
 * and A17 per-SKU pages answer 200 but their schema.org Product has a sku and no offer, and no KM amount at all.
 * The pages say useStore "N", hybrisApiJson is empty, tradeinUse "N", eipUse "N", no tradeInDiscountPrice and no
 * tradeInText; the "Kupite odmah" (Buy now) CTA is Where-To-Buy (wtbUseYn "Y", wtb-sitecode "ba") — partner
 * retailers, not a Samsung checkout (the home page's savings footnote says the amount depends on the sales
 * partner). Toko products for ba answers 503 (DNS failure, twice) on api.shop.samsung.com, 400
 * (InvalidResourceError) on the p1-smi host, shop.samsung.com/ba is 503, and GPV sku-devices bih/ba is a 404
 * (Resource not found) and gbr/ba a 404 (StorePromoDetailsNotFound); ba is not in the newHybrisGpvTradein list.
 *
 * That is why this directory has only this file. Adding a `BaSamsungService` later means first proving a store
 * exists and moving ba from NO_ONLINE_STORE_SITES to AEM_TOKO_SITES; until then the types below refuse it.
 * At merge time, NO_ONLINE_STORE_SITES must be unioned with the bd (Bangladesh) and africa_en entries from the
 * sibling skipped-market branches, which are based on the same main and each carry only their own entry.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

/** Bosnia and Herzegovina, as a checked brochure-only site (no online store). */
export const BA_MARKET = NO_ONLINE_STORE_SITES.ba;

/** The site code. */
export type BaSiteCode = "ba";

/**
 * The online store of Bosnia and Herzegovina, as a type: `never`.
 *
 * `OnlineStoreFor<"ba">` resolves to `never` because "ba" is not an OnlineStoreSiteCode — it is a
 * BrochureOnlySiteCode. No value of this type can exist, so no code can hold a Bosnian online store, pass
 * one to AemTokoService, or build a service for it: any attempt is a compile error, not a runtime surprise.
 * Compare `OnlineStoreFor<"tr">`, which is `AemTokoSite`.
 */
export type BaOnlineStore = OnlineStoreFor<"ba">;

/**
 * The Bosnia and Herzegovina Samsung service, as a type: `never`, for the same reason. There is no
 * `BaSamsungService` class and there must not be one while ba has no online store.
 */
export type BaSamsungService = never;

/**
 * Self-check, evaluated by `tsc` (this file is in src, which the typecheck covers; test files are not).
 * `Equal<A, B>` is true only when A and B are the same type, so each line below fails typecheck the moment
 * the type it guards stops being what it must be — e.g. if someone adds ba to AEM_TOKO_SITES without
 * removing it from NO_ONLINE_STORE_SITES, `BaOnlineStore` stops being `never` and this file stops compiling.
 * These aliases emit no code; they exist only to make "no online store" a compile error instead of a comment.
 */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _BaOnlineStoreIsNever = _Assert<_Equal<BaOnlineStore, never>>;
type _BaServiceIsNever = _Assert<_Equal<BaSamsungService, never>>;
