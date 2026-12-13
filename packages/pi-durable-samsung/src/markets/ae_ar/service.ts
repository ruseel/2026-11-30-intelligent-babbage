/**
 * Samsung United Arab Emirates, Arabic version (samsung.com/ae_ar): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are AED including 5 % VAT (Toko `taxInfos` ae-vat-tax 5). The site's default language is Arabic (ar-AE, RTL).
 * The English mirror at /ae/ carries identical data (the same 8 Flip8, 27 S26, 18 S26 Ultra and 16 A57 SKUs with the
 * same prices, promotion prices and stock; only the BC_GROUP groupIds differ: Flip8 15503 vs 15509, S26 14736 vs 14763,
 * S26 Ultra 14755 vs 14772, A57 15174 vs 15176), so the service uses /ae_ar/ and the English mirror is a separate
 * market, not a second source. Toko answers on its own store code /v2/ae_ar (the sa_en precedent, not the
 * levant_ar/jo pattern): the same codes return the same prices and stock as /v2/ae/, only the formattedValue is
 * Arabic (`5٬499.00 د.إ` instead of `5,499.00 AED`).
 * Family buy pages are listed in top_sitemap.xml (Flip8, S26, S26 Ultra) and the Galaxy A57 5G buy page in im-sitemap.xml.
 * The A17 5G has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404.
 * The Galaxy Z Flip8 is priced only at 512 GB: Mint (أخضر فاتح), Graphite (جرافيتي) and Cream (كريمي) are 5,499 AED in stock
 * (page price and Toko agree); Pink (زهري) 512 GB and all four 256 GB SKUs have no online price at all (no page price,
 * Toko skeleton entries). The Galaxy S26 256 GB is 3,999 AED in stock except Black (أسود), which has no online price;
 * S26 512 GB is priced only for Silver Shadow (فضي داكن) (4,799 AED, outOfStock). The S26+ is priced only at 512 GB:
 * Silver Shadow, Sky Blue (أزرق سماوي) and White (أبيض) are 5,499 AED in stock, while its 256 GB SKUs (IMEA codes)
 * and the other 512 GB colours have no online price. The S26 Ultra is priced only at 1 TB: Sky Blue, Pink Gold
 * (ذهبي وردي), Cobalt Violet (بنفسجي غامق) and White are 7,899 AED in stock, while Black and Silver Shadow 1 TB and
 * every 256 GB / 512 GB SKU have no online price. The S26 FE is sold as an OPT-015 model option of the galaxy-s26 page
 * (256 GB 3,059 AED in stock, Pistachio (فستقي) / Graphite / Blueberry (أزرق بلوبيري); no promotion).
 * The A57 5G 128 GB / 8 GB is 1,919 AED in stock for Navy (كحلي أوسوم), Icyblue (أزرق ثلجي أوسوم) and Lilac (ليلكي أوسوم)
 * (Gray (رمادي أوسوم) has no online price), 256 GB / 12 GB is 2,619 AED in stock only for Navy (Icyblue, Gray and Lilac
 * have no online price), 512 GB / 12 GB is 3,199 AED in stock for Gray and Lilac, and every 256 GB / 8 GB SKU has no
 * online price. The A17 5G per-SKU pages embed a schema.org Product with a sku but no offer, and Toko does not list
 * the codes, so the A17 5G has no online price either. The A57 Navy 128 GB per-SKU page is the odd one out: its
 * JSON-LD Product carries no sku at all, so getSkuPage answers no_data for SM-A576BDBMMEA even though the family buy
 * page prices it. The S26 FE per-SKU pages are the other language difference: on /ae/ the Blueberry page's JSON-LD
 * Product carries offers price 3059, but on /ae_ar/ the same page's Product has a sku and no offers at all, so the
 * S26 FE price on /ae_ar/ comes only from the buy page and Toko. There is no trade-in price map: AE_AR is not in the
 * buying tool's newHybrisGpvTradein list and GPV sku-devices are/ae_ar and gbr/ae_ar are 404s; the Flip8 page only
 * carries a general trade-in headline (up to 1,630 AED off, tradeInDiscountPrice "1630") and the S26 / S26 Ultra /
 * A57 pages carry none.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Arabic query words that differ from slug words. */
export const AR_AE_AR_ALIASES: Readonly<Record<string, string>> = {
  "فليب": "flip",
  "تابلت": "tab",
  "جهاز لوحي": "tab",
  "ساعة": "watch",
  "ساعة ذكية": "watch",
  "سماعة": "buds",
  "سماعات": "buds",
};

export const AE_AR_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.ae_ar, priceTaxIncluded: true, acceptLanguage: "ar-AE,ar;q=0.9", aliases: AR_AE_AR_ALIASES, timeoutMs: 60_000 };

export type AeArSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type AeArSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type AeArSkuPage = AemSkuPageProduct;

export class AeArSamsungService extends AemTokoService {
  constructor(options: AeArSamsungServiceOptions = {}) {
    super(AE_AR_MARKET, options);
  }
}
