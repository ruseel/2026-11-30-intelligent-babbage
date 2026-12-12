/**
 * Samsung Thailand (samsung.com/th): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are THB including 7 % VAT (Toko `taxInfos` th-vat-tax 7). The site's default language is Thai (th-TH).
 * Family buy pages are listed in top_sitemap.xml (Flip8, S26, S26 Ultra); the Galaxy A57 5G family buy page is
 * /smartphones/galaxy-a57/buy/ (listed in im-sitemap.xml, like ID) and, unlike ID, it carries prices. The S26 FE is
 * sold as an OPT-015 model option of the galaxy-s26 page (128 GB 24,900 ฿ / promo 20,900 ฿, 256 GB 28,900 ฿ /
 * promo 24,900 ฿; no 512 GB), while S26 256 GB is 38,900 ฿ / promo 29,900 ฿, S26 512 GB only White 46,900 ฿ /
 * promo 32,900 ฿, S26+ 256 GB 45,900 ฿ / promo 31,900 ฿ and 512 GB Cobalt Violet + White 53,900 ฿ / promo 39,900 ฿;
 * Pink Gold has no page price anywhere on the S26 / S26+ / S26 Ultra pages. The S26 Ultra page sells 256 GB
 * 50,900 ฿ / promo 43,900 ฿ and 512 GB 58,900 ฿ / promo 51,900 ฿ (both except Pink Gold); 1 TB has no page price
 * and no Toko entry. The Flip8 is 42,900 ฿ at 256 GB (all four colours, inStock) and 50,900 ฿ at 512 GB for
 * Graphite and Cream only; Mint and Pink 512 GB have no page price and no Toko entry. The A57 5G: 8 GB | 128 GB
 * 17,999 ฿ / promo 16,999 ฿ and 8 GB | 256 GB 19,999 ฿ / promo 18,999 ฿ (all three colours, inStock); 12 GB |
 * 256 GB Navy and Gray are 22,999 ฿ outOfStock and Lilac has no price; 12 GB | 512 GB Gray is 27,999 ฿
 * outOfStock and Navy / Lilac have no price. The A17 5G has no family buy page at all:
 * /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, and its per-SKU pages are listed in im-sitemap.xml in both
 * the plain and /buy/ forms. Its 128 GB variants (Black, Blue) are 10,999 ฿ / promo 8,999 ฿, inStock, in Toko;
 * the 256 GB variants embed a schema.org offer (9,999 ฿, outOfStock) but Toko does not list the codes and the
 * pages carry no list price, so they have no live fields. The Galaxy Z Flip9 is not sold in Thailand: its
 * /buy/ page and its family page are both 404s and it appears in no sitemap. There is no trade-in price map:
 * th is not in the buying tool's newHybrisGpvTradein list and GPV sku-devices tha/th and gbr/th are 404s
 * (Resource not found); the pages only carry a headline trade-in amount (tradeInDiscountPrice 25,200 ฿ on the
 * Flip8 / S26 / S26 Ultra pages, 12,700 ฿ on the A57 page) and the trade-in service name (เก่าแลกใหม่รับส่วนลด),
 * with no per-device quote.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Thai query words mapped to slug words. */
export const TH_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  "แท็บเล็ต": "tab",
  "นาฬิกา": "watch",
  "หูฟัง": "buds",
};

export const TH_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.th, priceTaxIncluded: true, acceptLanguage: "th-TH,th;q=0.9,en;q=0.8", aliases: TH_ALIASES, timeoutMs: 60_000 };

export type ThSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type ThSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type ThSkuPage = AemSkuPageProduct;

export class ThSamsungService extends AemTokoService {
  constructor(options: ThSamsungServiceOptions = {}) {
    super(TH_MARKET, options);
  }
}
