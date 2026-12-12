/**
 * Samsung Denmark (samsung.com/dk): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are DKK including 25 % moms (Toko `taxInfos` dk-vat-tax 25). Family buy pages are listed in top_sitemap.xml
 * (Flip8, S26, S26 Ultra); the Galaxy A57 5G buy page sits under the series path /smartphones/galaxy-a/galaxy-a57-5g/buy/
 * (groupId 15169) and is listed in im-sitemap.xml instead, like Türkiye. The A17 5G has no family buy page at all:
 * /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, but its per-SKU pages are listed in im-sitemap.xml.
 * Unlike Germany, Italy and Australia, the A17 5G DOES have online prices in Denmark: every 128 GB variant is 2.399 kr
 * (Black lowStock with 1 left, Gray and Blue inStock), while every 256 GB variant has no online price (no page offer
 * and no Toko entry). The Flip8 is 10.499 kr at 256 GB in all four colours (Mint, Pink, Graphite, Cream; Cream 256 GB
 * is outOfStock) and 11.999 kr at 512 GB except Mint 512 GB, which has no page price and no Toko entry. The S26 is
 * sold as an OPT-015 model option of the galaxy-s26 page (groupId 14919, groupName DK_M1/M2) together with the S26+
 * and the S26 FE: S26 256 GB 8.799 kr / promotion 4.999 kr, 512 GB 10.299 kr / promotion 6.499 kr (Pink Gold and
 * Silver Shadow at either storage have no price, nor does White 512 GB), S26+ 256 GB 10.799 kr / 512 GB 12.299 kr
 * (White, Pink Gold and Silver Shadow have no price; Sky Blue 256 GB is lowStock with 2 left, Black 512 GB lowStock
 * with 4 left), S26 FE 128 GB 6.299 kr / 256 GB 6.999 kr in all three colours (Pistachio, Graphite, Blueberry); there
 * is no 512 GB S26 FE and no promotion price on any S26+ or S26 FE SKU. The S26 Ultra (groupId 14950, groupName
 * DK_M3) is 12.299 kr at 256 GB / promotion 7.499 kr, 13.799 kr at 512 GB / promotion 8.999 kr (Cobalt Violet 512 GB
 * has no price) and 16.999 kr at 1 TB (Pink Gold, Silver Shadow and White 1 TB have no price). Toko returns an empty
 * shippingETA for every checked SKU. There is no trade-in price map: DK is not in the buying tool's
 * newHybrisGpvTradein list and GPV sku-devices dnk/dk and gbr/dk are 404s (Resource not found); the pages carry only
 * the headline tradeInDiscountPrice (1.145 kr on Flip8, 5.340 kr on the S26 page) and no tradeInText.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Danish query words mapped to slug words. */
export const DK_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  smartur: "watch",
  ur: "watch",
  "høretelefoner": "buds",
  "øretelefoner": "buds",
};

export const DK_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.dk, priceTaxIncluded: true, acceptLanguage: "da-DK,da;q=0.9,en;q=0.8", aliases: DK_ALIASES, timeoutMs: 60_000 };

export type DkSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type DkSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type DkSkuPage = AemSkuPageProduct;

export class DkSamsungService extends AemTokoService {
  constructor(options: DkSamsungServiceOptions = {}) {
    super(DK_MARKET, options);
  }
}
