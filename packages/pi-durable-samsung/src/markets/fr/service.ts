/**
 * Samsung France (samsung.com/fr): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are EUR including 20 % VAT (Toko `taxInfos` fr-vat-tax 20, plus the absolute fr-weee-tax and fr-private-copy-tax).
 * Family buy pages are listed in top_sitemap.xml; Galaxy A families sit under the series page
 * (/smartphones/galaxy-a/galaxy-a57-5g/buy/), and some models are listed on per-SKU pages only.
 * Unlike Germany, the Galaxy A17 5G does have an online price in France (schema.org offer 279 €, Toko 299 € list / 279 € promo).
 * There is no trade-in price map: FR trade-in values are only served by Toko's servicesv2, which robots.txt disallows.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** French query words mapped to slug words. */
export const FR_ALIASES: Readonly<Record<string, string>> = {
  tablette: "tab",
  montre: "watch",
  smartwatch: "watch",
  écouteurs: "buds",
  ecouteurs: "buds",
  casque: "buds",
  oreillettes: "buds",
};

export const FR_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.fr, priceTaxIncluded: true, acceptLanguage: "fr-FR,fr;q=0.9,en;q=0.8", aliases: FR_ALIASES, timeoutMs: 60_000 };

export type FrSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type FrSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type FrSkuPage = AemSkuPageProduct;

export class FrSamsungService extends AemTokoService {
  constructor(options: FrSamsungServiceOptions = {}) {
    super(FR_MARKET, options);
  }
}
