/**
 * Samsung Australia (samsung.com/au): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are AUD including 10 % GST (Toko `taxInfos` au-gst-tax 10). Family buy pages are listed in top_sitemap.xml
 * (Flip8, S26, S26 Ultra); the Galaxy A57 family buy page sits at /smartphones/galaxy-a57/buy/ (not under the galaxy-a
 * series page) and is listed in im-sitemap.xml, which also lists the A17 per-SKU pages.
 * Only one Flip8 SKU has an online price: Mint 256 GB (SM-F776BLGAATS) at $1,949, low in stock (6 left); the other
 * seven SKUs (incl. Mint 512 GB) have no page price and Toko returns skeleton entries for them. The S26 FE is sold as
 * an OPT-015 model option of the galaxy-s26 page: 128 GB $1,149 in stock; 256 GB only Blueberry is priced ($1,299),
 * Pistachio and Graphite 256 GB have no online price; 512 GB Graphite $1,599, low in stock. On the A57 page the storage
 * options are named RAM-first ("8 GB | 128 GB"), so the storage filter matches the option name's start, not "128".
 * Like Italy and Germany (unlike France and the UK), the Galaxy A17 5G has no online price in Australia: its per-SKU
 * page embeds a schema.org Product with a sku but no offer, and Toko does not list the code. Its /buy/ page exists
 * but embeds no BC_GROUP.
 * There is no trade-in price map: AU trade-in values are only served by Toko's servicesv2, which robots.txt disallows
 * (au is not in the buying tool's newHybrisGpvTradein list; GPV sku-devices aus/au is a 404 TradeInDeviceNotFound).
 * The buy pages carry only the headline tradeInDiscountPrice ("870", up to $870) and no tradeInText.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** English query words that differ from slug words. */
export const EN_AU_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  earbuds: "buds",
};

export const AU_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.au, priceTaxIncluded: true, acceptLanguage: "en-AU,en;q=0.9", aliases: EN_AU_ALIASES, timeoutMs: 60_000 };

export type AuSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type AuSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type AuSkuPage = AemSkuPageProduct;

export class AuSamsungService extends AemTokoService {
  constructor(options: AuSamsungServiceOptions = {}) {
    super(AU_MARKET, options);
  }
}
