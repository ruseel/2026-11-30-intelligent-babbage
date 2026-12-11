/**
 * Samsung Germany (samsung.com/de): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are EUR including 19 % VAT (Toko `taxInfos` de-vat-tax 19). Family buy pages are listed in top_sitemap.xml; Galaxy A
 * families sit under the series page (/smartphones/galaxy-a/galaxy-a57-5g/buy/), and some models are listed on per-SKU
 * pages only, whose schema.org Product may carry no offer.
 * There is no trade-in price map: DE trade-in values are only served by Toko's servicesv2, which robots.txt disallows.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** German query words mapped to slug words. */
export const DE_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  uhr: "watch",
  smartwatch: "watch",
  kopfhörer: "buds",
  ohrhörer: "buds",
};

export const DE_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.de, priceTaxIncluded: true, acceptLanguage: "de-DE,de;q=0.9,en;q=0.8", aliases: DE_ALIASES, timeoutMs: 60_000 };

export type DeSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type DeSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type DeSkuPage = AemSkuPageProduct;

export class DeSamsungService extends AemTokoService {
  constructor(options: DeSamsungServiceOptions = {}) {
    super(DE_MARKET, options);
  }
}
