/**
 * Samsung Saudi Arabia, English (samsung.com/sa_en): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are SAR including 15 % VAT (Toko `taxInfos` sa-vat-tax 15). The site's default language is English (en-SA); it is the
 * English mirror of the Arabic-default Saudi store at /sa/, with its own Toko store code sa_en serving the same catalog: a
 * programmatic diff of all 75 buy-page SKUs between the two locales found 0 differences in code, price, promo, currency and stock.
 * Family buy pages are listed in top_sitemap.xml (Flip8, S26) and the Galaxy A57 5G buy page in im-sitemap.xml.
 * The A17 5G has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404.
 * The Galaxy Z Flip8 is listed with no online price at all: its BC_GROUP carries no price for any of its 8 SKUs and
 * Toko answers skeleton entries (no code, price or stock) for all of them, like IN's Flip8. The Galaxy S26 256 GB
 * (SM-S942B…OMEA) likewise has no page price and no Toko entry, while S26 512 GB is 5,299 SAR and S26+ is 5,049 SAR
 * at 256 GB / 5,849 SAR at 512 GB (Cobalt Violet, Black and White 512 GB have no price). The S26 Ultra is 5,899 SAR
 * at 256 GB, 6,699 SAR at 512 GB and 8,299 SAR at 1 TB (Pink Gold and Silver Shadow 256 GB and Silver Shadow 512 GB
 * have no price). The S26 FE is sold as an OPT-015 model option of the galaxy-s26 page (128 GB 2,799 SAR list / 2,499
 * promo, 256 GB 3,199 / 2,949, 512 GB 3,999 / 3,699). The A57 5G 128 GB is 1,799 SAR (Gray outOfStock, Lilac lowStock;
 * Navy and Icyblue have no price), 256 GB is 2,349 SAR at 12 GB RAM and 2,099 SAR at 8 GB RAM (several variants have
 * no price), and 512 GB is 2,949 SAR. The A17 5G per-SKU pages embed a schema.org Product with a sku but no offer, and
 * Toko does not list the codes, so the A17 5G has no online price either. There is no trade-in price map: SA_EN is not
 * in the buying tool's newHybrisGpvTradein list and GPV sku-devices sau/sa_en and gbr/sa_en are 404s; the pages only
 * carry a general trade-in headline (up to 3,085 SAR on Flip8 / S26, up to 2,945 SAR on the A57 page). The Flip9 is
 * not sold: /smartphones/galaxy-z/galaxy-z-flip9/buy/ is a 404 and the sitemaps contain no flip9 URLs. Checked 2026-12-12.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** English query words that differ from slug words. */
export const EN_SA_EN_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  earbuds: "buds",
};

export const SA_EN_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.sa_en, priceTaxIncluded: true, acceptLanguage: "en-SA,en;q=0.9", aliases: EN_SA_EN_ALIASES, timeoutMs: 60_000 };

export type SaEnSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type SaEnSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type SaEnSkuPage = AemSkuPageProduct;

export class SaEnSamsungService extends AemTokoService {
  constructor(options: SaEnSamsungServiceOptions = {}) {
    super(SA_EN_MARKET, options);
  }
}
