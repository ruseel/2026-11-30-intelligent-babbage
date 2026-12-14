/**
 * Samsung Russia (samsung.com/ru): a suspended store shell, deliberately neither a service nor a
 * brochure-only `never`. No extension and no tools exist in this module.
 *
 * Checked live 2026-12-15: home answers 200 (ru-RU, useStore Y, gPriceCurrency RUB, title claims an
 * internet-shop); top_sitemap.xml lists 24 /buy/ URLs and im-sitemap.xml 911 per-SKU /buy/ URLs, but
 * S26/Flip8/S26 Ultra/A57 family buy pages answer 404, and a per-SKU /buy/ page answers 200 with
 * priceDisplayYN Y yet shopServiceYN N, price "", data-saleable="false", empty hybrisApiJson, no RUB
 * amount and no offers. Toko v2/ru answers 403 on api.shop.samsung.com and 400 on p1-smi. A store
 * existed and its shell remains, so typing ru as "no online store" would be false; pricing it would
 * invent data. Hence SUSPENDED_SITES.ru and RuOnlineStore = SuspendedSite, while RuSamsungService
 * stays never until a live re-check shows a readable store again.
 */
import { SUSPENDED_SITES, type OnlineStoreFor, type SuspendedSite } from "../../platforms/aem-toko/site.ts";

export const RU_MARKET = SUSPENDED_SITES.ru;
export type RuSiteCode = "ru";
export type RuOnlineStore = OnlineStoreFor<"ru">;
export type RuSamsungService = never;

type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _RuOnlineStoreIsSuspended = _Assert<_Equal<RuOnlineStore, SuspendedSite>>;
type _RuServiceIsNever = _Assert<_Equal<RuSamsungService, never>>;
