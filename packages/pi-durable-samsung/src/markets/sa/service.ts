/**
 * Samsung Saudi Arabia (samsung.com/sa): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are SAR including 15 % VAT (Toko `taxInfos` sa-vat-tax 15). The site's default language is Arabic (ar-SA);
 * the English mirror at /sa_en/ is not used by this service, so option names, notices and shipping text are Arabic.
 * Family buy pages are listed in top_sitemap.xml (Flip8, S26) and the Galaxy A57 5G buy page in im-sitemap.xml.
 * The A17 5G has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404.
 * The Galaxy Z Flip8 is listed with no online price at all: its BC_GROUP carries no price for any of its 8 SKUs and
 * Toko answers skeleton entries (no code, price or stock) for all of them, like IN's Flip8. The Galaxy S26 256 GB
 * (SM-S942B…OMEA) likewise has no page price and no Toko entry, while S26 512 GB is 5,299 SAR and S26+ is 5,049 SAR
 * at 256 GB / 5,849 SAR at 512 GB (Cobalt Violet, Black and White 512 GB have no price). The S26 FE is sold as an
 * OPT-015 model option of the galaxy-s26 page (128 GB 2,799 SAR list / 2,499 promo, 256 GB 3,199 / 2,949,
 * 512 GB 3,999 / 3,699). The A57 5G 128 GB is 1,799 SAR (Gray outOfStock, Lilac lowStock; Navy and Icyblue have no
 * price), 256 GB is 2,349 SAR at 12 GB RAM and 2,099 SAR at 8 GB RAM (several variants have no price), and 512 GB
 * is 2,949 SAR. The A17 5G per-SKU pages embed a schema.org Product with a sku but no offer, and Toko does not list
 * the codes, so the A17 5G has no online price either. There is no trade-in price map: SA is not in the buying
 * tool's newHybrisGpvTradein list and GPV sku-devices sau/sa and gbr/sa are 404s; the pages only carry a general
 * trade-in headline (up to 3,085 SAR on Flip8 / S26, up to 2,945 SAR on the A57 page).
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Arabic query words mapped to slug words. */
export const SA_ALIASES: Readonly<Record<string, string>> = {
  تابلت: "tab",
  "جهاز لوحي": "tab",
  ساعة: "watch",
  "ساعة ذكية": "watch",
  سماعة: "buds",
  سماعات: "buds",
};

export const SA_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.sa, priceTaxIncluded: true, acceptLanguage: "ar-SA,ar;q=0.9,en;q=0.8", aliases: SA_ALIASES, timeoutMs: 60_000 };

export type SaSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type SaSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type SaSkuPage = AemSkuPageProduct;

export class SaSamsungService extends AemTokoService {
  constructor(options: SaSamsungServiceOptions = {}) {
    super(SA_MARKET, options);
  }
}
