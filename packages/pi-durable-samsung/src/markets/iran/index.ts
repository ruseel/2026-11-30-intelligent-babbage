/**
 * Samsung Iran (samsung.com/iran): there is no online store, so there is deliberately no service, no
 * extension and no tools in this module — only the fact itself, as a type and a value.
 *
 * Checked live 2026-12-15: home answers 200 (fa-IR, useStore N, gPriceCurrency IRR); top_sitemap.xml
 * (201 locs) and im-sitemap.xml (185 locs) list zero /buy/ pages; S26 landing answers 200 but its /buy/
 * is 404, as are A57/Flip8 family buy pages; an A57 per-SKU page answers 200 with useStore N,
 * priceDisplayYN N, shopServiceYN N, wtbUseYn Y, no offers and no priced amount, and its /buy/ form is
 * 404. Toko v2/iran answers 503 (DNS failure) on api.shop.samsung.com and 400 on p1-smi;
 * shop.samsung.com/iran answers 403. That is a confirmed brochure + Where-To-Buy site, so iran belongs
 * in NO_ONLINE_STORE_SITES and OnlineStoreFor<"iran"> is never.
 */
import { NO_ONLINE_STORE_SITES, type OnlineStoreFor } from "../../platforms/aem-toko/site.ts";

export const IRAN_MARKET = NO_ONLINE_STORE_SITES.iran;
export type IranSiteCode = "iran";
export type IranOnlineStore = OnlineStoreFor<"iran">;
export type IranSamsungService = never;

type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _IranOnlineStoreIsNever = _Assert<_Equal<IranOnlineStore, never>>;
type _IranServiceIsNever = _Assert<_Equal<IranSamsungService, never>>;
