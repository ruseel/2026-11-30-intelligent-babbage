/**
 * Samsung Italy (samsung.com/it): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are EUR including 22 % VAT (Toko `taxInfos` it-vat-tax 22). Family buy pages are listed in top_sitemap.xml; Galaxy A
 * families sit under the series page (/smartphones/galaxy-a/galaxy-a57-5g/buy/), and some models are listed on per-SKU
 * pages only, whose schema.org Product may carry no offer.
 * Like Germany (unlike France), the Galaxy A17 5G has no online price in Italy: its per-SKU page embeds a schema.org
 * Product with a sku but no offer, and Toko does not list the code. The Galaxy A57 5G Navy 128 GB SKU
 * (SM-A576BDBBEUE) likewise has no page price and no Toko entry; the S26 FE Pistachio 128 GB (SM-S741BLGDEUB) is the
 * same on the galaxy-s26 page. All live-checked Flip8, S26 and A57 SKUs are in stock; no out-of-stock SKU was found.
 * There is no trade-in price map: IT trade-in values are only served by Toko's servicesv2, which robots.txt disallows
 * (it is not in the buying tool's newHybrisGpvTradein list; GPV sku-devices ita/it is a 404 TradeInDeviceNotFound).
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Italian query words mapped to slug words. */
export const IT_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  orologio: "watch",
  smartwatch: "watch",
  auricolari: "buds",
  auricolare: "buds",
  cuffie: "buds",
};

export const IT_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.it, priceTaxIncluded: true, acceptLanguage: "it-IT,it;q=0.9,en;q=0.8", aliases: IT_ALIASES, timeoutMs: 60_000 };

export type ItSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type ItSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type ItSkuPage = AemSkuPageProduct;

export class ItSamsungService extends AemTokoService {
  constructor(options: ItSamsungServiceOptions = {}) {
    super(IT_MARKET, options);
  }
}
