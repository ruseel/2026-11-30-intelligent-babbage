/**
 * Samsung Singapore (samsung.com/sg): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are SGD including 9 % GST (Toko `taxInfos` sg-gst-tax-9). Family buy pages are listed in top_sitemap.xml
 * (Flip8, S26, S26 Ultra); the Galaxy A57 family buy page sits at /smartphones/galaxy-a57/buy/ (not under the galaxy-a
 * series page) and is listed in im-sitemap.xml, which also lists the A17 per-SKU pages.
 * Five of the eight Flip8 SKUs have an online price: Mint 256 GB (SM-F776BLGAXSP) $1,678, outOfStock; Graphite 256 GB
 * $1,678 in stock (2 left) and 512 GB $1,978 in stock (7 left); Cream 256 GB $1,678 in stock (27 left) and 512 GB
 * $1,978 in stock (4 left). Mint 512 GB and both Pink SKUs have no page price and Toko returns skeleton entries for
 * them. The S26 FE is sold as an OPT-015 model option of the galaxy-s26 page: 128 GB $1,017.99, 256 GB $1,168 and
 * 512 GB $1,468, all in stock in every colour. On the same page, S26 Sky Blue 256/512 GB has no online price; the
 * other S26 colours are 256 GB $1,588 and 512 GB $1,888, and every S26+ colour is 256 GB $1,778 and 512 GB $2,078.
 * On the A57 page the storage options are named storage-first ("128 GB｜8 GB"). Only four of the thirteen A57 SKUs
 * have an online price: Awesome Navy 128 GB $678 outOfStock, Navy 256 GB (8 GB) $768 in stock, Icyblue 256 GB (8 GB)
 * $768 in stock and Lilac 256 GB (8 GB) $768 in stock; every Grey SKU and every 12 GB / 512 GB SKU has none.
 * Unlike Italy, Germany and Australia, the Galaxy A17 5G DOES have online prices in Singapore: all four 5G codes are
 * priced in Toko (Black 128 GB $428, Gray 128 GB $428, Blue 128 GB $428). The saleable Blue page is SM-A176BZBJXSP
 * (schema.org offer $428, inStock); the second Blue code SM-A176BZBHXSP is $328 in Toko but its page is not saleable
 * (no schema.org offer). The live im-sitemap also lists Galaxy A17 (4G, SM-A175F) SKU pages.
 * There is no trade-in price map: SG trade-in values are only served by Toko's servicesv2, which robots.txt disallows
 * (sg is not in the buying tool's newHybrisGpvTradein list; GPV sku-devices sgp/sg and gbr/sg are 404s).
 * The buy pages carry only the headline tradeInDiscountPrice ("679" Flip8, "840" S26, "200" A57; $10 minimum) and no
 * tradeInText. No checked SG SKU has a promotion price.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** English query words that differ from slug words. */
export const EN_SG_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  earbuds: "buds",
};

export const SG_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.sg, priceTaxIncluded: true, acceptLanguage: "en-SG,en;q=0.9", aliases: EN_SG_ALIASES, timeoutMs: 60_000 };

export type SgSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type SgSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type SgSkuPage = AemSkuPageProduct;

export class SgSamsungService extends AemTokoService {
  constructor(options: SgSamsungServiceOptions = {}) {
    super(SG_MARKET, options);
  }
}
