/**
 * Samsung New Zealand (samsung.com/nz): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are NZD including 15 % GST (Toko `taxInfos` nz-gst-tax 15). Family buy pages are listed in top_sitemap.xml
 * (Flip8, S26, S26 Ultra); the Galaxy A57 family buy page sits at /smartphones/galaxy-a57/buy/ (not under the galaxy-a
 * series page, like AU) and is listed in im-sitemap.xml, which also lists the A17 and S26 FE per-SKU pages.
 * The S26 page (group 14731) also sells the Galaxy S26+ and Galaxy S26 FE as OPT-015 model options. The Galaxy Z Flip8
 * carries a page-only promotion price: 256 GB 2,299 NZD / promo 1,959 NZD in stock in all four colours (Mint, Pink,
 * Graphite, Cream); 512 GB 2,699 NZD / promo 2,299 NZD in stock except Pink, which has no page price and no Toko entry.
 * Toko carries no promotionPrice for any Flip8 SKU. The S26 is 1,999 NZD at 256 GB and 2,399 NZD at 512 GB, the S26+ is
 * 2,399 NZD at 256 GB and 2,799 NZD at 512 GB, all in stock except the Pink Gold SKUs (no page price, Toko skeleton
 * entries) and the S26+ 512 GB Sky Blue and White SKUs (no page price). The S26 FE is 1,349 NZD at 128 GB, 1,549 NZD at
 * 256 GB and 1,949 NZD at 512 GB (Graphite only). The S26 Ultra is 2,749 NZD at 256 GB, 3,149 NZD at 512 GB and
 * 3,949 NZD at 1 TB; 1 TB is priced only in Black and Sky Blue (in stock), Pink Gold has no price at any storage. The
 * A57 5G has only 8 GB RAM and no 512 GB: 8 GB | 128 GB 899 NZD (Awesome Navy and Awesome Lilac in stock) and
 * 8 GB | 256 GB 1,199 NZD (Awesome Navy only; Awesome Icyblue, Awesome Grey and Awesome Lilac 256 GB have no page price
 * and no Toko entry). Its colour axis is OPT-027, not OPT-031. The Galaxy A17 5G has no family buy page (404) but,
 * unlike Australia, its per-SKU pages embed schema.org offers with prices: A17 5G 128 GB 529 NZD in stock (Black and
 * Blue), A17 LTE 128 GB Black 449 NZD in stock, A17 LTE 128 GB Light Blue 279 NZD outOfStock with no Toko entry.
 * The S26 FE per-SKU pages embed offers too (Graphite 128 GB 1,349 NZD in stock), unlike Kazakhstan's.
 * There is no trade-in price map: NZ trade-in values are only served by Toko's servicesv2, which robots.txt disallows
 * (nz is not in the buying tool's newHybrisGpvTradein list; GPV sku-devices nzl/nz is a 404 TradeInDeviceNotFound and
 * gbr/nz a 404 StorePromoDetailsNotFound). The buy pages carry only the headline tradeInDiscountPrice ("1130", up to
 * $1,130) and no tradeInText. The Galaxy Z Flip9 is not sold in New Zealand: its /buy/ page is a 404 and it appears
 * in no sitemap.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** English query words that differ from slug words. */
export const EN_NZ_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  earbuds: "buds",
};

export const NZ_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.nz, priceTaxIncluded: true, acceptLanguage: "en-NZ,en;q=0.9", aliases: EN_NZ_ALIASES, timeoutMs: 60_000 };

export type NzSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type NzSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type NzSkuPage = AemSkuPageProduct;

export class NzSamsungService extends AemTokoService {
  constructor(options: NzSamsungServiceOptions = {}) {
    super(NZ_MARKET, options);
  }
}
