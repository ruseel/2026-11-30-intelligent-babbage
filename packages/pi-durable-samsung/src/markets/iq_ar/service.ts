/**
 * Samsung Iraq, Arabic version (samsung.com/iq_ar): AEM buy pages, per-SKU product pages and Toko Commerce
 * (api.shop.samsung.com). Prices are IQD (د.ع) as listed on the store: Toko `taxInfos` carries iq-vat-tax 0.0
 * on every priced SKU found and `vatEligible` is false, so no VAT is added on top of the listed price and
 * `priceTaxIncluded` is true (the final consumer price; the HK precedent for a zero-rate store). The default
 * language is Arabic (ar-IQ, RTL). The Kurdish mirror at /iq_ku/ carries identical data (the same 22 S26 SKUs
 * with the same 13 priced, the same 16 S26 Ultra SKUs with the same 10 priced, same prices and stock; only
 * the BC_GROUP groupIds differ: S26 14761 vs 14782, S26 Ultra 14771 vs 14789), so the service uses /iq_ar/
 * and the Kurdish mirror is a separate market, not a second source.
 * The AEM siteCode is "iq_ar" and the Toko store code is also "iq_ar" (no override, the ae_ar precedent):
 * `.../v2/iq_ar/products` answers 200 on api.shop.samsung.com (the buy pages' bcNewHyvStoreDomain) and on the
 * p1-smi CDN host; `.../v2/iq/products` answers identically and `.../v2/irq/products` a 503. The cart links
 * point at shop.samsung.com/iq_ar/. Family buy pages are listed in top_sitemap.xml (S26, S26 Ultra, S25,
 * S25 Ultra, Flip5, Flip6, Flip7, Flip7 FE, Fold5, Fold6, Fold7 and older families); im-sitemap.xml lists the
 * per-SKU pages. The Galaxy S26 page (group 14761) sells 22 SKUs (S26 and S26+ as OPT-015 options; the S26 FE
 * is NOT an option of this page): S26 256 GB is 1,885,000 IQD outOfStock in all six colours, S26 512 GB is
 * 2,000,000 IQD with promotion 1,435,000 IQD inStock in Pink Gold, Silver Shadow and Black (Sky Blue, Cobalt
 * Violet and White unpriced), S26+ 256 GB is unpriced throughout and S26+ 512 GB is 2,220,000 IQD inStock in
 * four colours. The S26 Ultra (group 14771) prices 512 GB at 2,494,000 IQD with promotion 1,880,000 IQD
 * (Black outOfStock, the other five colours inStock) and 1 TB at 3,010,000 IQD inStock in four colours;
 * 256 GB is unpriced throughout. The Flip7 (group 13776) prices 256 GB at 1,570,000 IQD with promotion
 * 1,230,000 IQD and 512 GB at 1,804,000 IQD with promotion 1,333,000 IQD; the Fold7 prices 256 GB at
 * 2,740,000 IQD and 512 GB at 2,972,000 IQD with promotion 2,250,000 IQD. The S25 page prices only the
 * S25 FE option (1,050,000 IQD, promotion 850,000 IQD, two colours inStock). The Galaxy A57 5G, S26 FE and
 * A17 5G have no family buy page at all (404) and no landing page (A57 and S26 FE 404): they are sold only
 * through per-SKU pages whose schema.org Product has a sku but no offer, and Toko carries no entry for any
 * of their codes (codeless entries, not ARCHIVED), so they have no online price. The Galaxy Z Flip8, Galaxy Z
 * Flip9 and Galaxy Z Fold8 are not sold in Iraq at all: their /buy/ pages and landing pages are 404s and they
 * have zero sitemap entries in im- or top_sitemap.xml; the newest Flip with a priced buy page is the Flip7.
 * There is no trade-in price map: iq_ar is not in the buying tool's newHybrisGpvTradein list and GPV
 * sku-devices irq/iq_ar is a 404, gbr/iq_ar a 404, and p1.ecom.samsung.com/v1/exchange/api/irq/trade-in/
 * sku-devices/iq_ar a 404; the pages carry no tradeInText or tradeInDiscountPrice (tradeinUse N, eipUse N on
 * every checked buy page). The market declares this absence as `tradeIn: { kind: "none", ... }` on its site
 * entry (site.ts), so the type system, not just prose, records that Iraq has no trade-in quote tool.
 * Evidence was collected live on 2026-12-12; a 2026-12-14 re-probe of samsung.com/iq_ar, the S26 buy page and
 * Toko answered Akamai 403 on every retry (a broad VM-IP block since 2026-12-13), so the cross-check digest
 * was seeded offline from the collected bodies (see ground-truth/MANIFEST.md).
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Arabic query words mapped to slug words. */
export const IQ_AR_ALIASES: Readonly<Record<string, string>> = {
  "فليب": "flip",
  "تابلت": "tab",
  "جهاز لوحي": "tab",
  "ساعة": "watch",
  "ساعة ذكية": "watch",
  "سماعة": "buds",
  "سماعات": "buds",
};

export const IQ_AR_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.iq_ar, priceTaxIncluded: true, acceptLanguage: "ar-IQ,ar;q=0.9,en;q=0.8", aliases: IQ_AR_ALIASES, timeoutMs: 60_000 };

export type IqArSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type IqArSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type IqArSkuPage = AemSkuPageProduct;

export class IqArSamsungService extends AemTokoService {
  constructor(options: IqArSamsungServiceOptions = {}) {
    super(IQ_AR_MARKET, options);
  }
}
