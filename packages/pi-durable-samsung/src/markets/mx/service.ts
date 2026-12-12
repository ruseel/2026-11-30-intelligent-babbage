/**
 * Samsung Mexico (samsung.com/mx): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are MXN including 16 % IVA (Toko `taxInfos` mx-vat-tax 16). Family buy pages are listed in top_sitemap.xml; the
 * Galaxy S26 family page also sells the S26+ and the S26 FE as OPT-015 model options, and the Galaxy S26 FE has per-SKU
 * pages under /smartphones/galaxy-s/ too.
 * Unlike Italy, Mexico has no Galaxy A57 5G family buy page at all: /smartphones/galaxy-a/galaxy-a57-5g/buy/ is a 404 and
 * the A57 is sold from per-SKU pages only, whose schema.org Product carries a sku but no offer (Toko lists the codes at
 * $10,999 for 128 GB / $12,399 for 256 GB, all outOfStock except the Navy 256 GB, which is inStock with salesStatus
 * ARCHIVED). The Galaxy A17 5G is the same shape: per-SKU pages only, no offer, Toko lists all three codes at $4,599.01
 * outOfStock (PDP_NOT_AVAILABLE).
 * The Galaxy S26 and S26+ have no online price on the galaxy-s26 buy page: their SKUs are listed without a price and only
 * the S26 FE 256 GB SKUs are priced ($19,299, in stock in Pistache, Grafito and Mora azul). Toko does list S26/S26+ prices
 * ($24,499–$34,999) but outOfStock/ARCHIVED, and the buying tool only refreshes live fields for SKUs with a page price, so
 * the tools report no price for them. The Galaxy Z Flip8 512 GB Rosa is in stock at $32,999 and the Grafito 512 GB is the
 * same price on pre-order; the Menta and Crema 512 GB SKUs and the Grafito 256 GB SKU have no page price (Toko lists the
 * Menta/Crema 512 GB at $32,999 outOfStock/ARCHIVED, likewise not surfaced by the tools). No promotionPrice was found on
 * any live-checked MX SKU.
 * There is no trade-in price map: MX trade-in values are only served by Toko's servicesv2, which robots.txt disallows
 * (mx is not in the buying tool's newHybrisGpvTradein list; GPV sku-devices mex/mx is a 404 TradeInDeviceNotFound and
 * gbr/mx a 404 StorePromoDetailsNotFound). The buy pages carry a general Galaxy Canje notice instead (Flip8: a bonus from
 * $200 to $16,930, tradeInDiscountPrice 16930).
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Spanish query words mapped to slug words. */
export const MX_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  tableta: "tab",
  reloj: "watch",
  smartwatch: "watch",
  audífonos: "buds",
  audifonos: "buds",
  auriculares: "buds",
};

export const MX_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.mx, priceTaxIncluded: true, acceptLanguage: "es-MX,es;q=0.9,en;q=0.8", aliases: MX_ALIASES, timeoutMs: 60_000 };

export type MxSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type MxSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type MxSkuPage = AemSkuPageProduct;

export class MxSamsungService extends AemTokoService {
  constructor(options: MxSamsungServiceOptions = {}) {
    super(MX_MARKET, options);
  }
}
