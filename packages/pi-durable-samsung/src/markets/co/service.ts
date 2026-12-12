/**
 * Samsung Colombia (samsung.com/co): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are COP including 19 % IVA (Toko `taxInfos` co-vat-tax 19). The Galaxy S26 family buy page is listed in
 * top_sitemap.xml; the Galaxy A57 5G and Galaxy A17 have no family buy page at all (404, flat and under
 * /smartphones/galaxy-a/) and are sold from per-SKU pages only, linked from the /smartphones/galaxy-a/ series page.
 * Only two of those per-SKU pages are in the shared crawler's index (the home page links the A57 Navy 256 GB page and
 * the S26 FE Pistachio 512 GB page); the A17 per-SKU pages are in no sitemap and not linked from the home page, so
 * search_sku_pages / get_sku_page cannot reach them.
 * The Galaxy Z Flip8 is not sold in Colombia at all: no buy page (404), no sitemap or home-page mention, and Toko
 * answers skeleton entries for every probed Flip8 code (all colour/storage letters, the base code and the MX LTM
 * codes). The Galaxy Z Flip9 is likewise not sold (buy page 404, no Toko entry).
 * The Galaxy S26 page (groupName "Galaxy S26") also sells the S26+ and the S26 FE as OPT-015 model options. S26
 * 256 GB is $4.679.900 (Toko promotionPrice $3.062.738; the page itself shows no promotion, its promotionPrice equals
 * the list price) in stock in all four colours; S26 512 GB is $5.679.900 (Violeta Cobalto and Blanco in stock, Toko
 * promotionPrice $3.679.138; Negro and Azul Cielo have no page price). S26+ has no page price at either storage
 * (Toko lists 256 GB at $5.549.901 / promotion $4.999.900 and 512 GB at $6.549.900, all outOfStock). S26 FE 256 GB
 * is $4.249.901 (page promotion $3.199.900, Toko promotion $2.472.635; Verde Claro and Violeta preOrder, Negro
 * outOfStock; shipping "Entrega a partir del 16 dic. 2026"); S26 FE 512 GB has no page price and no offer on its
 * per-SKU page (Toko lists $5.249.900 / promotion $3.699.900). S26 shippingETA is "Entregas: mismo día".
 * The Galaxy A57 5G 256 GB is $2.899.900 (Toko promotionPrice $1.826.085) in stock in all four colours (Azul Marino,
 * Gris, Azul claro, Lila); the 128 GB version has no online price (its Toko entries carry no price where they exist,
 * and it has no per-SKU page — the 128 GB URL redirects to the 256 GB page). The Galaxy A17 256 GB / 8 GB is
 * $1.099.900 (Toko promotionPrice $949.900, the per-SKU page's JSON-LD offer) in stock in Black, Gray and Light Blue;
 * 128 GB / 4 GB is $849.900 (promotion $637.505) in stock; 128 GB / 6 GB has no online price (no page offer, Toko
 * carries no price, outOfStock).
 * There is no trade-in price map: CO trade-in values are only served by Toko's servicesv2, which robots.txt disallows
 * (co is not in the buying tool's newHybrisGpvTradein list; GPV sku-devices col/co is a 404 TradeInDeviceNotFound and
 * gbr/co a 404 StorePromoDetailsNotFound). The S26 buy page carries the general "Estreno y Entrego" notice instead
 * (up to $2.561.200, tradeInDiscountPrice 2561200, minimum $79.700).
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Spanish query words mapped to slug words. */
export const CO_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  tableta: "tab",
  reloj: "watch",
  smartwatch: "watch",
  auriculares: "buds",
  auricular: "buds",
  audífonos: "buds",
  audifonos: "buds",
};

export const CO_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.co, priceTaxIncluded: true, acceptLanguage: "es-CO,es;q=0.9,en;q=0.8", aliases: CO_ALIASES, timeoutMs: 60_000 };

export type CoSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type CoSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type CoSkuPage = AemSkuPageProduct;

export class CoSamsungService extends AemTokoService {
  constructor(options: CoSamsungServiceOptions = {}) {
    super(CO_MARKET, options);
  }
}
