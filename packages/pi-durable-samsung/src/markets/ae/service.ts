/**
 * Samsung United Arab Emirates (samsung.com/ae): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are AED including 5 % VAT (Toko `taxInfos` ae-vat-tax 5). The site's default language is English (en-AE).
 * Family buy pages are listed in top_sitemap.xml (Flip8, S26) and the Galaxy A57 5G buy page in im-sitemap.xml.
 * The A17 5G has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404.
 * The Galaxy Z Flip8 is priced only at 512 GB: Mint, Graphite and Cream are 5,499 AED in stock (page price and Toko agree);
 * Pink 512 GB and all four 256 GB SKUs have no online price at all (no page price, Toko skeleton entries). The Galaxy S26
 * 256 GB is 3,999 AED in stock except Black, which has no online price; S26 512 GB is priced only for Silver Shadow
 * (4,799 AED, outOfStock). The S26+ is priced only at 512 GB: Silver Shadow, Sky Blue and White are 5,499 AED in stock,
 * while its 256 GB SKUs (IMEA codes) and the other 512 GB colours have no online price. The S26 FE is sold as an
 * OPT-015 model option of the galaxy-s26 page (256 GB 3,059 AED in stock, Pistachio / Graphite / Blueberry; no promotion).
 * The A57 5G 128 GB / 8 GB is 1,919 AED in stock for Navy, Icyblue and Lilac (Gray has no online price), 256 GB / 12 GB
 * is 2,619 AED in stock only for Navy (Icyblue, Gray and Lilac have no online price), 512 GB / 12 GB is 3,199 AED in
 * stock for Gray and Lilac, and every 256 GB / 8 GB SKU has no online price. The A17 5G per-SKU pages embed a schema.org
 * Product with a sku but no offer, and Toko does not list the codes, so the A17 5G has no online price either. The A57
 * Navy 128 GB per-SKU page is the odd one out: its JSON-LD Product carries no sku at all, so getSkuPage answers no_data
 * for SM-A576BDBMMEA even though the family buy page prices it. There is no trade-in price map: AE is not in the buying
 * tool's newHybrisGpvTradein list and GPV sku-devices are/ae and gbr/ae are 404s; the Flip8 page only carries a general
 * trade-in headline (up to 1,630 AED off, tradeInDiscountPrice "1630") and the S26 / A57 pages carry none.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** English query words that differ from slug words. */
export const EN_AE_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  earbuds: "buds",
};

export const AE_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.ae, priceTaxIncluded: true, acceptLanguage: "en-AE,en;q=0.9", aliases: EN_AE_ALIASES, timeoutMs: 60_000 };

export type AeSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type AeSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type AeSkuPage = AemSkuPageProduct;

export class AeSamsungService extends AemTokoService {
  constructor(options: AeSamsungServiceOptions = {}) {
    super(AE_MARKET, options);
  }
}
