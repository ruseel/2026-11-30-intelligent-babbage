/**
 * Samsung India (samsung.com/in): AEM buy pages, per-SKU product pages and Toko Commerce (p1-smi-api-cdn.shop.samsung.com).
 * Prices are INR as listed on the store, including 18% GST (Toko taxInfos carry in-gst-tax 18). Family buy pages are listed
 * in top_sitemap.xml; Galaxy A families sit under the series page (galaxy-a53-5g) or flat (galaxy-a17, galaxy-a57), and
 * per-SKU pages live under /galaxy-a/. Unlike the S26, A17 and A57 buy pages, whose BC_GROUP carries price, promotionPrice
 * and stockLevelStatus per SKU, the Galaxy Z Flip8 buy page carries no price at all in BC_GROUP, and Toko answers skeleton
 * entries for all eight of its variant SKUs (its base code SM-F776B answers outOfStock with no price), so the shared service
 * never calls Toko for it (no priced SKUs) and the tools report the page's own banner and trade-in notice instead. There is
 * no trade-in price map: IN trade-in values are only served by Toko's servicesv2, which robots.txt disallows.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** English query words mapped to slug words. */
export const IN_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  watch: "watch",
  smartwatch: "watch",
  earbuds: "buds",
  earphones: "buds",
  headphones: "buds",
};

export const IN_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.in, priceTaxIncluded: true, acceptLanguage: "en-IN,en;q=0.9", aliases: IN_ALIASES, timeoutMs: 60_000 };

export type InSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type InSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type InSkuPage = AemSkuPageProduct;

export class InSamsungService extends AemTokoService {
  constructor(options: InSamsungServiceOptions = {}) {
    super(IN_MARKET, options);
  }
}
