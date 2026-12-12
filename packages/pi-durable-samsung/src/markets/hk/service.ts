/**
 * Samsung Hong Kong (samsung.com/hk): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are HKD with no sales tax (Toko `taxInfos` hk-gst-tax 0). The site's default language is Traditional Chinese
 * (zh-HK); the English mirror at /hk_en/ is not used by this service, so option names, notices and shipping text are
 * in Traditional Chinese. Family buy pages are listed in top_sitemap.xml (Flip8, S26, S26 Ultra) and the Galaxy A57 5G
 * buy page (/smartphones/galaxy-a57-5g/buy/) in im-sitemap.xml. The A17 5G has no family buy page at all:
 * /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, so it is sold from per-SKU pages only. There is no Galaxy S26 FE
 * in Hong Kong: no buy page (404), no sitemap entry, and it is not an OPT-015 option of the galaxy-s26 page.
 * The Galaxy Z Flip8 Mint (晶瑛綠) and Pink (櫻花粉) are HK$9,498 at 256 GB and HK$11,098 at 512 GB (Mint 512 GB
 * outOfStock, Pink 512 GB inStock), while Graphite (霧岩灰) and Cream (雪絨白) have no page price and Toko answers
 * skeleton entries for them. The Galaxy S26 256 GB is HK$7,798 (Black, Sky Blue and Cobalt Violet only) and its 512 GB
 * is HK$9,398 (Black, Pink Gold and Silver Shadow; Sky Blue, Cobalt Violet and White have no price). The Galaxy S26+
 * 256 GB is HK$9,698 (Black inStock, Cobalt Violet outOfStock; Sky Blue has no price) and its 512 GB is HK$11,298
 * (Cobalt Violet, Pink Gold and Silver Shadow; Black, Sky Blue and White have no price). The Galaxy S26 Ultra 256 GB
 * is HK$11,498 (Black and Cobalt Violet; Sky Blue has no price), its 512 GB is HK$13,098 in all six colours, and its
 * 1 TB is HK$16,298 (Sky Blue, Pink Gold and Silver Shadow; Black and Cobalt Violet have no price). The Galaxy A57 5G
 * 256 GB is HK$5,398 in all four colours in stock, while its 512 GB is HK$6,598 for Awesome Navy only (Gray, Icyblue
 * and Lilac have no price); Hong Kong sells no 128 GB A57. The Galaxy A17 5G does have an online price in Hong Kong
 * (unlike Germany, Italy and Australia): 128 GB HK$2,498 and 256 GB HK$3,398, all three colours in stock.
 * There is no trade-in price map: HK is not in the buying tool's newHybrisGpvTradein list; GPV sku-devices hkg/hk and
 * gbr/hk are 404s. The pages only carry general trade-in notices (a price guarantee of up to HK$3,000 and an extra
 * HK$400 rebate on the Flip8 page; up to HK$1,950 on the A57 page).
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Traditional Chinese query words mapped to slug words. */
export const HK_ALIASES: Readonly<Record<string, string>> = {
  平板: "tab",
  平板電腦: "tab",
  手錶: "watch",
  智能手錶: "watch",
  耳機: "buds",
  耳筒: "buds",
};

export const HK_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.hk, priceTaxIncluded: true, acceptLanguage: "zh-HK,zh;q=0.9,en;q=0.8", aliases: HK_ALIASES, timeoutMs: 60_000 };

export type HkSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type HkSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type HkSkuPage = AemSkuPageProduct;

export class HkSamsungService extends AemTokoService {
  constructor(options: HkSamsungServiceOptions = {}) {
    super(HK_MARKET, options);
  }
}
