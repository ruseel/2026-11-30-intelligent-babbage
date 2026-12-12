/**
 * Samsung Pakistan (samsung.com/pk): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are PKR including GST (Toko `taxInfos` pk-gst-tax 17 where present; the field is empty on many SKUs — all A57
 * SKUs and a seemingly arbitrary subset of the S26/S26+/S26 Ultra SKUs carry no taxInfos at all). Family buy pages are
 * listed in im-sitemap.xml (the top_sitemap.xml only carries landing, specs, compare and reviews pages); per-SKU pages in im-sitemap.xml too. The Galaxy A57 5G buy page sits under the series path
 * /smartphones/galaxy-a/galaxy-a57-5g/buy/ (groupId 15253), so the crawler finds it; it is also reachable through its
 * per-SKU pages. The A17 5G has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, and only
 * the 256 GB variants are sold (104.999 PKR, all inStock); the A17 (4G) sells 128 GB (76.999 PKR) and 256 GB (99.999
 * PKR) through per-SKU pages. The S26 FE has no family buy page either: it is sold as an OPT-015 model option of the
 * galaxy-s26 page (256 GB 249.999 PKR, promo 237.999 PKR; 512 GB 319.999 PKR, promo 304.999 PKR) and through per-SKU
 * pages whose schema.org offer price is the promotion price (Blueberry 256 GB: 237.999 PKR, outOfStock).
 * Every priced S26/S26+/S26 FE/S26 Ultra/A57 SKU carries a promotion price below its list price. The Galaxy Z Flip8
 * is not sold in Pakistan at all: no family page, no buy page (both 404) and no sitemap entry; the newest Flip sold
 * is the Galaxy Z Flip6, sold from per-SKU pages (Mint 512 GB SM-F741BLGEPKD: 384.999 PKR, inStock; its family buy
 * page is gone, 404). The Galaxy Z Flip9 is not sold either. S26 256 GB Pink Gold and Silver Shadow, S26 Ultra
 * 512 GB Black and Silver Shadow, and A57 Navy 256 GB|12 GB have no price on their buy pages; Toko lists them as
 * ARCHIVED (with a price), so they are not buyable online. There is no trade-in price map: PK is not in the buying
 * tool's newHybrisGpvTradein list and GPV sku-devices pak/pk and gbr/pk are 404s; the pages only carry the general
 * Samsung Trade-in program text (tradeinUse N, no tradeInText or tradeInDiscountPrice). The market declares this
 * absence as `tradeIn: { kind: "none", ... }` on its site entry (site.ts), so the type system, not just prose,
 * records that Pakistan has no trade-in quote tool.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

export const PK_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.pk, priceTaxIncluded: true, acceptLanguage: "en-PK,en;q=0.9", aliases: {}, timeoutMs: 60_000 };

export type PkSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type PkSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type PkSkuPage = AemSkuPageProduct;

export class PkSamsungService extends AemTokoService {
  constructor(options: PkSamsungServiceOptions = {}) {
    super(PK_MARKET, options);
  }
}
