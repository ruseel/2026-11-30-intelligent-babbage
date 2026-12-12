/**
 * Samsung Peru (samsung.com/pe): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are PEN including 18 % IGV (Toko `taxInfos` pe-vat-tax 18). The Galaxy S26 family buy page is listed in
 * top_sitemap.xml; the Galaxy S26 Ultra buy page too. The Galaxy A57 5G and Galaxy A17 have no family buy page at all
 * (404, flat and under /smartphones/galaxy-a/) and are sold from per-SKU pages only, all of them listed in
 * im-sitemap.xml. The A17 sold in Peru is the 4G model (its per-SKU page titles say "Galaxy A17 4G"); there is no
 * 128 GB A17 or A57 variant in Peru at all (the per-SKU pages' BV-buyingOptionData lists only 256 GB A17 codes and
 * 256/512 GB A57 codes, and no 128 GB code answers in Toko).
 * The Galaxy Z Flip8 is not sold in Peru at all: no buy page (404, confirmed on three retries), no sitemap or
 * home-page mention, and Toko answers skeleton entries for every probed Flip8 code (the base code SM-F776B and six
 * LTP variants). The Galaxy Z Flip9 is likewise not sold (buy page 404, Toko skeleton for SM-F786B and six variants).
 * The Galaxy S26 page (groupName "Galaxy S26", groupId 14768) also sells the S26+ and the S26 FE as OPT-015 model
 * options. Only ten of its 25 SKUs carry a page price: S26 512 GB is S/ 5,599.01 (Toko promotionPrice S/ 3,999) in
 * stock in all four colours; S26 FE 128 GB is S/ 3,399 (Toko promotion S/ 2,399) and S26 FE 256 GB is S/ 3,799
 * (Toko promotion S/ 2,799), both in stock in all three colours. The S26 256 GB has no page price (Toko lists
 * S/ 4,799 / promotion S/ 3,699, all outOfStock); the S26+ has no page price at either storage (Toko 256 GB
 * S/ 5,399 / promotion S/ 4,199 and 512 GB S/ 6,199 / promotion S/ 4,799, all outOfStock); the S26 FE 512 GB has no
 * page price (Toko S/ 4,599 / promotion S/ 3,499, all outOfStock). The page carries no promotionPrice at all and no
 * deliveryMsg; Toko shippingETA is "Entregas: en 1-2 días laborables" on every SKU. EIP is 18 months at 0 %.
 * The Galaxy S26 Ultra has its own buy page (groupId 14776): 256 GB is S/ 6,299.01 (Toko promotion S/ 4,799), in
 * stock only in Black; 512 GB is S/ 7,099 (promotion S/ 5,299) in stock in all five colours; 1 TB is S/ 8,699
 * (promotion S/ 6,299), in stock only in Pink Gold (Cobalt Violet outOfStock, Black no page price).
 * The A57 per-SKU pages' schema.org offers carry the promotion price: Gray/Lilac 256 GB offer S/ 1,899 inStock
 * (Toko list S/ 2,399 / promotion S/ 1,899, inStock all three colours); Navy 512 GB offer S/ 2,499 inStock (Toko
 * list S/ 3,299 / promotion S/ 2,499); Lilac 512 GB has a Product with no offer (Toko S/ 3,299 / promotion
 * S/ 2,499, outOfStock). The Navy 256 GB page embeds no schema.org Product at all, so get_sku_page answers no_data
 * for SM-A576BDBNLTP even though Toko lists it (S/ 2,399 / promotion S/ 1,899, inStock).
 * The A17 per-SKU pages: Black 256 GB offer S/ 1,149 inStock (Toko list S/ 1,549 / promotion S/ 1,149, inStock);
 * Light Blue 256 GB has a Product with no offer (Toko S/ 1,549 / promotion S/ 1,149, outOfStock).
 * There is no trade-in price map: PE trade-in values are only served by Toko's servicesv2, which robots.txt disallows
 * (pe is not in the buying tool's newHybrisGpvTradein list; GPV sku-devices per/pe is a 404 Resource not found and
 * gbr/pe a 404 Resource not found). The S26 buy page carries the general "Plan Canje Galaxy" notice instead (up to
 * S/ 3,180, tradeInDiscountPrice 3180).
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Spanish query words mapped to slug words. */
export const PE_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  tableta: "tab",
  reloj: "watch",
  smartwatch: "watch",
  auriculares: "buds",
  auricular: "buds",
  audífonos: "buds",
  audifonos: "buds",
};

export const PE_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.pe, priceTaxIncluded: true, acceptLanguage: "es-PE,es;q=0.9,en;q=0.8", aliases: PE_ALIASES, timeoutMs: 60_000 };

export type PeSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type PeSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type PeSkuPage = AemSkuPageProduct;

export class PeSamsungService extends AemTokoService {
  constructor(options: PeSamsungServiceOptions = {}) {
    super(PE_MARKET, options);
  }
}
