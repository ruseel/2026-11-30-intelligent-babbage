/**
 * Samsung Malaysia (samsung.com/my): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are MYR; Toko `taxInfos` carry my-gst-tax 0 (no separable tax on the listed prices). Family buy pages are
 * listed in top_sitemap.xml (Flip8, S26, S26 Ultra); the Galaxy A57 family buy page sits at
 * /smartphones/galaxy-a57/buy/ (not under the galaxy-a series page) and is listed in im-sitemap.xml, which also lists
 * the A17 and S26 FE per-SKU pages. The site's language is English (en-MY).
 * Six of the eight Flip8 SKUs have an online price: Graphite and Cream 256 GB RM 5,399 (promo RM 4,899) in stock
 * (8 and 1 left) and all four 512 GB colours RM 6,199 (promo RM 5,699), Pink 512 GB out of stock; Mint and Pink
 * 256 GB have no page price and Toko returns skeleton entries for them. On the galaxy-s26 page only two S26/S26+
 * SKUs are priced: S26+ White 256 GB RM 5,399 (promo RM 5,099) in stock (11 left) and S26 White 512 GB RM 5,499
 * (promo RM 4,899) out of stock; every other S26/S26+ SKU has no page price and no Toko entry. The S26 FE is sold
 * as an OPT-015 model option of the galaxy-s26 page: 128 GB RM 2,899 in stock in every colour, 256 GB RM 3,299
 * (Pistachio out of stock, Graphite in stock; Blueberry has no price) and 512 GB RM 4,099 in stock in every colour.
 * The A57 page has nine SKUs: 256 GB 12 GB Navy RM 2,799 and Grey RM 2,799, both out of stock, Icyblue with no price;
 * all three 512 GB 12 GB colours RM 3,199 in stock; all three 256 GB 8 GB SKUs have no online price. The Galaxy A17
 * 5G has NO online price in Malaysia: it has no family buy page, its per-SKU pages embed a schema.org Product with a
 * sku but no offer, and Toko returns skeleton entries for the A17 codes (like ID). The S26 FE Blueberry 256 GB
 * per-SKU page has no schema.org Product at all, so getSkuPage answers no_data for SM-S741BZVCXME. The Galaxy Z
 * Flip9 is not sold (buy page 404, absent from every sitemap).
 * There is no trade-in price map: MY trade-in values are only served by Toko's servicesv2, which robots.txt disallows
 * (my is not in the buying tool's newHybrisGpvTradein list; GPV sku-devices mys/my and gbr/my are 404s).
 * The buy pages carry only the headline tradeInDiscountPrice ("3145" Flip8, "3510" S26 and A57) and no tradeInText.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** English query words that differ from slug words. */
export const EN_MY_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  earbuds: "buds",
};

export const MY_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.my, priceTaxIncluded: true, acceptLanguage: "en-MY,en;q=0.9", aliases: EN_MY_ALIASES, timeoutMs: 60_000 };

export type MySamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type MySkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type MySkuPage = AemSkuPageProduct;

export class MySamsungService extends AemTokoService {
  constructor(options: MySamsungServiceOptions = {}) {
    super(MY_MARKET, options);
  }
}
