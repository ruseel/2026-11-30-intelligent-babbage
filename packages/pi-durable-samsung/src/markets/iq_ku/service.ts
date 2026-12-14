/**
 * Samsung Iraq, Kurdish (Sorani) edition (samsung.com/iq_ku): AEM buy pages, per-SKU product pages and Toko
 * Commerce (api.shop.samsung.com). Prices are IQD as listed on the store: Toko `taxInfos` carry iq-vat-tax 0 on
 * every priced SKU found (Iraq has no VAT), so prices carry no tax amount. The default language is Kurdish
 * (ku-IQ, RTL). The Arabic mirror at /iq_ar/ is the same store: the same codes return the same prices, promotion
 * prices and stock on /v2/iq_ar/ as on /v2/iq_ku/ (checked 2026-12-13 on S26, S26+, S26 Ultra and Flip7 codes;
 * S26 FE and A57 codes are codeless on both), so the service reads only the Kurdish pages and the Arabic mirror
 * is a separate future market, not a second source. The AEM siteCode and the Toko store code are both "iq_ku"
 * (the sa_en/ae_ar precedent, not the levant_ar/jo pattern): `.../v2/iq_ku/products` answers 200 on
 * api.shop.samsung.com, while the buy pages' newBcStoreDomain host p1-smi-api-cdn.shop.samsung.com 403s for
 * iq_ku. Family buy pages are listed only in top_sitemap.xml (S26, S26 Ultra, Flip7 and older families; 19 /buy/
 * URLs); per-SKU pages are listed in im-sitemap.xml. The Galaxy S26 page (group 14782) sells S26 and S26+ as
 * OPT-015 options (22 SKUs): S26 256 GB is 1,885,000 IQD with all six colours outOfStock; S26 512 GB Black /
 * Silver Shadow / Pink Gold is 2,000,000 IQD with promotion 1,435,000 IQD inStock (Sky Blue / Cobalt Violet /
 * White unpriced); S26+ 256 GB has no price at all (four colours, and Toko carries no entry for them); S26+
 * 512 GB Pink Gold / Silver Shadow / Cobalt Violet / Black is 2,220,000 IQD inStock (Sky Blue / White unpriced).
 * The S26 Ultra (group 14789, 16 SKUs) prices 512 GB at 2,494,000 IQD with promotion 1,880,000 IQD (Black
 * outOfStock, the other five colours inStock) and 1 TB Pink Gold / Silver Shadow / Cobalt Violet / Black at
 * 3,010,000 IQD inStock (Sky Blue / White unpriced); 256 GB has no price at all. The Flip7 (group 13789, 8 SKUs)
 * prices 256 GB Blue Shadow / Jetblack at 1,570,000 IQD with promotion 1,230,000 IQD and 512 GB Blue Shadow /
 * Jetblack / Mint at 1,804,000 IQD with promotion 1,333,000 IQD, all inStock; Coralred is unpriced at both
 * storages and Mint 256 GB is unpriced. The S26 FE, A57 5G and A17 5G / A17 have no family buy page at all
 * (404): their per-SKU pages embed a schema.org Product with no offer (the A57 per-SKU /buy/ URL 301-redirects
 * to samsung.com/us/), and Toko carries no entry for any of their codes (codeless entries, not ARCHIVED), so
 * none of them has an online price. The Galaxy Z Flip8 and Flip9 are not sold in Iraq at all: their family and
 * buy pages are 404 and they have zero sitemap entries; the newest Flip with a buy page is the Flip7. There is
 * no trade-in price map: iq_ku is not in the buying tool's newHybrisGpvTradein list and GPV sku-devices
 * irq/iq_ku is a 404 (Resource not found) and gbr/iq_ku a 404 (StorePromoDetailsNotFound); the pages only carry
 * the general Samsung Trade-in program text (tradeinUse N, no tradeInText or tradeInDiscountPrice). The market
 * declares this absence as `tradeIn: { kind: "none", ... }` on its site entry (site.ts), so the type system, not
 * just prose, records that Iraq has no trade-in quote tool. eipUse is N on the checked pages and Toko carries no
 * lowestInstallmentAmount, so no instalment figure is evidenced. Since 2026-12-13 Akamai broadly 403s this VM's
 * IP on samsung.com and api.shop.samsung.com; the facts above are from the 2026-12-13 raw capture, and a live
 * re-check is still owed when the block lifts.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Kurdish query words mapped to slug words. */
export const IQ_KU_ALIASES: Readonly<Record<string, string>> = {
  "فلیپ": "flip",
  "تابلێت": "tab",
  "کاتژمێر": "watch",
  "کاتژمێری زیرەک": "watch",
  "بیستۆک": "buds",
};

export const IQ_KU_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.iq_ku, priceTaxIncluded: true, acceptLanguage: "ku-IQ,ku;q=0.9,ar;q=0.8,en;q=0.7", aliases: IQ_KU_ALIASES, timeoutMs: 60_000 };

export type IqKuSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type IqKuSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type IqKuSkuPage = AemSkuPageProduct;

export class IqKuSamsungService extends AemTokoService {
  constructor(options: IqKuSamsungServiceOptions = {}) {
    super(IQ_KU_MARKET, options);
  }
}
