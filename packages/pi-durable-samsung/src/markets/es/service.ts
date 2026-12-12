/**
 * Samsung Spain (samsung.com/es): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are EUR including 21 % VAT (Toko `taxInfos` es-vat-tax 21). Family buy pages are listed in top_sitemap.xml; Galaxy A
 * families sit under the series page (/smartphones/galaxy-a/galaxy-a57-5g/buy/), and some models are listed on per-SKU
 * pages only, whose schema.org Product may carry an offer.
 * Unlike Italy and Germany, the Galaxy A17 5G does have a page price in Spain: its per-SKU pages (Black, Blue and Gray,
 * 256 GB only) embed a schema.org Product with an Offer of 319 €, but availability is outOfStock and Toko does not list
 * the codes, so it cannot be ordered online. The Galaxy Z Flip8 Menta (Mint) has no online price in Spain: both its
 * 256 GB and 512 GB SKUs carry no page price and Toko answers skeleton entries for them; the Rosa 512 GB SKU has a
 * price but is out of stock, while Grafito and Blanco are in stock. The Galaxy S26 FE is sold as an OPT-015 model
 * option of the galaxy-s26 page: unlike Italy, its Pistacho 128 GB has a price (799 €); the 512 GB Pistacho and
 * Grafito SKUs have no page price and no Toko entry, while Arándano 512 GB has a Toko live price (1.098,99 €) with
 * no page price. The Galaxy A57 5G Navy 128 GB has a price in Spain (unlike Italy); the Gray 128 GB is out of stock
 * and the 512 GB SKUs have no price.
 * There is no trade-in price map: ES trade-in values are only served by Toko's servicesv2, which robots.txt disallows
 * (es is not in the buying tool's newHybrisGpvTradein list; GPV sku-devices esp/es is a 404 TradeInDeviceNotFound).
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Spanish query words mapped to slug words. */
export const ES_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  tableta: "tab",
  reloj: "watch",
  smartwatch: "watch",
  auriculares: "buds",
  auricular: "buds",
  cascos: "buds",
};

export const ES_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.es, priceTaxIncluded: true, acceptLanguage: "es-ES,es;q=0.9,en;q=0.8", aliases: ES_ALIASES, timeoutMs: 60_000 };

export type EsSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type EsSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type EsSkuPage = AemSkuPageProduct;

export class EsSamsungService extends AemTokoService {
  constructor(options: EsSamsungServiceOptions = {}) {
    super(ES_MARKET, options);
  }
}
