/**
 * Samsung Austria (samsung.com/at): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are EUR including 20 % VAT (Toko `taxInfos` at-gst-tax 20). Family buy pages are listed in top_sitemap.xml, except
 * the Galaxy A57 5G buy page, which is listed in im-sitemap.xml; Galaxy A families sit under the series page
 * (/smartphones/galaxy-a/galaxy-a57-5g/buy/), and some models are listed on per-SKU pages only, whose schema.org Product
 * may carry no offer. A running promotion is in effect (checked 2026-12-12): Toko promotionPrice is below the list price
 * on every checked SKU (Flip8 256 GB 1.299 € list / 1.099 € promo, S26 256 GB 1.099 € / 799 €, A57 128 GB 579 € / 479 €).
 * The Galaxy A17 5G has no family buy page (404) and no online price: its per-SKU pages carry no schema.org offer
 * ("Aktuell nicht verfügbar") and Toko answers skeleton entries for its codes. The S26 FE is sold as an OPT-015 model
 * option of the galaxy-s26 page (256 GB 899 € / 819 € promo, Graphite and Blueberry, both out of stock; 128 GB 799 €).
 * The S26+ 256 GB SKUs mostly have no page price (Pink Gold and Silver Shadow 256 GB are priced, 1.349 € / 999 € promo)
 * and Toko answers skeleton entries for the unpriced ones. The Galaxy Z Flip9 is not sold (no buy page, no sitemap entry).
 * There is no trade-in price map: AT is not in the buying tool's newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl);
 * GPV sku-devices aut/at answers 404 TradeInDeviceNotFound, and the checked buy pages carry no tradeInText at all.
 * Trade-in values are only served by Toko's servicesv2, which robots.txt disallows.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Austrian German query words mapped to slug words. */
export const AT_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  uhr: "watch",
  smartwatch: "watch",
  kopfhörer: "buds",
  ohrhörer: "buds",
};

export const AT_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.at, priceTaxIncluded: true, acceptLanguage: "de-AT,de;q=0.9,en;q=0.8", aliases: AT_ALIASES, timeoutMs: 60_000 };

export type AtSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type AtSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type AtSkuPage = AemSkuPageProduct;

export class AtSamsungService extends AemTokoService {
  constructor(options: AtSamsungServiceOptions = {}) {
    super(AT_MARKET, options);
  }
}
