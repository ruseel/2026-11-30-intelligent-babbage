/**
 * Samsung Sverige (samsung.com/se): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are SEK including 25 % moms (Toko `taxInfos` se-vat-tax 25; se-weee-tax, se-chemical-tax and se-copyfee-tax are
 * 0). Family buy pages are listed in top_sitemap.xml; the Galaxy A57 5G buy page is the exception, listed in
 * im-sitemap.xml instead. Its buy page sits under the series path /smartphones/galaxy-a/galaxy-a57-5g/buy/
 * (groupId 15164), so the crawler finds it; it is also reachable through its per-SKU pages. The A17 5G has no family buy
 * page at all: its per-SKU pages are listed in im-sitemap.xml instead. The A17 5G DOES have online prices in Sweden
 * (unlike DE/IT): every 128 GB variant is 3.490 kr (Toko inStock, except Black which is lowStock with 1 unit), while the
 * 256 GB variants have no page offer and Toko returns skeleton entries for them. The S26 FE is sold as an OPT-015 model
 * option of the galaxy-s26 page (128 GB 9.490 kr list / 7.490 kr promotion, 256 GB 10.690 kr list / 8.690 kr promotion;
 * Pistachio, Graphite and Blueberry, all inStock), together with the S26 (256 GB 12.990 kr, 512 GB 14.990 kr) and the
 * S26+ (256 GB 15.990 kr, 512 GB 18.490 kr); Pink Gold and Silver Shadow have no online price on either, and S26 White
 * 512 GB has none either. The Flip8 is 15.490 kr at 256 GB (all four colours; Cream is outOfStock, the rest inStock) and
 * 17.990 kr at 512 GB (Cream, Graphite and Pink inStock; Mint has no price). No checked SE SKU has a promotion price
 * except the S26 FE; an earlier Flip8 promotion (10.490 kr, seen 2026-11-13) has ended. The A57 5G is 6.490 kr at 128 GB
 * (Awesome Gray, Awesome Navy and Awesome Lilac inStock; Awesome Icyblue has no price) and 7.490 kr at 256 GB (all four
 * colours inStock). There is no trade-in price map: SE is not in the buying tool's newHybrisGpvTradein list and GPV
 * sku-devices swe/se and gbr/se are 404s; the pages only carry a general notice (tradeInDiscountPrice 9.601 kr on
 * Flip8, 7.931 kr on S26; tradeInNoTitle "Gäller även vid sprucken skärm").
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Swedish query words mapped to slug words. */
export const SE_ALIASES: Readonly<Record<string, string>> = {
  surfplatta: "tab",
  klocka: "watch",
  smartklocka: "watch",
  "hörlurar": "buds",
  "hörlur": "buds",
};

export const SE_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.se, priceTaxIncluded: true, acceptLanguage: "sv-SE,sv;q=0.9,en;q=0.8", aliases: SE_ALIASES, timeoutMs: 60_000 };

export type SeSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type SeSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type SeSkuPage = AemSkuPageProduct;

export class SeSamsungService extends AemTokoService {
  constructor(options: SeSamsungServiceOptions = {}) {
    super(SE_MARKET, options);
  }
}
