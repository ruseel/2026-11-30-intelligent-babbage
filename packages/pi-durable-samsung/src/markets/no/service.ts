/**
 * Samsung Norway (samsung.com/no): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are NOK including 25 % VAT (Toko `taxInfos` no-vat-tax 25). Family buy pages are listed in top_sitemap.xml
 * (Flip8, S26, S26 Ultra); the Galaxy A57 5G buy page sits under the series path /smartphones/galaxy-a/galaxy-a57-5g/buy/
 * (groupId 15166) and is listed in im-sitemap.xml instead, like Türkiye. The A17 5G has no family buy page at all:
 * /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, but its per-SKU pages are listed in im-sitemap.xml.
 * Unlike Germany, Italy and Australia, the A17 5G DOES have online prices in Norway: every 128 GB variant is 3.490 kr
 * (Black lowStock with 1 left, Gray and Blue inStock), while every 256 GB variant has no online price (no page offer
 * and no Toko entry). The Flip8 is 15.490 kr at 256 GB in all four colours (Mint, Pink, Graphite, Cream; Cream 256 GB
 * is outOfStock) and 17.990 kr at 512 GB except Mint 512 GB, which has no page price and no Toko entry. The S26 is
 * sold as an OPT-015 model option of the galaxy-s26 page (groupId 14941, groupName NO_M1/M2) together with the S26+
 * and the S26 FE: S26 256 GB 13.490 kr / 512 GB 15.990 kr (White 512 GB and Pink Gold / Silver Shadow at either
 * storage have no price), S26+ 256 GB 16.490 kr / 512 GB 18.990 kr (White, Pink Gold and Silver Shadow have no price),
 * S26 FE 128 GB 9.490 kr / 256 GB 10.690 kr in all three colours (Pistachio, Graphite, Blueberry); there is no 512 GB
 * S26 FE. The S26 Ultra (groupId 14949) is 18.990 kr at 256 GB, 21.490 kr at 512 GB (Cobalt Violet 512 GB has no
 * price) and 24.990 kr at 1 TB (Pink Gold, Silver Shadow and White 1 TB have no price). No checked NO SKU has a
 * promotion price, and Toko returns an empty shippingETA for every checked SKU. There is no trade-in price map: NO
 * is not in the buying tool's newHybrisGpvTradein list and GPV sku-devices nor/no and gbr/no are 404s; the pages
 * carry only the headline tradeInDiscountPrice (1.749 kr on Flip8, 7.812 kr on the S26 page) and no tradeInText.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Norwegian query words mapped to slug words. */
export const NO_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  nettbrett: "tab",
  smartklokke: "watch",
  klokke: "watch",
  "ørepropper": "buds",
  hodetelefoner: "buds",
};

export const NO_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.no, priceTaxIncluded: true, acceptLanguage: "nb-NO,nb;q=0.9,en;q=0.8", aliases: NO_ALIASES, timeoutMs: 60_000 };

export type NoSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type NoSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type NoSkuPage = AemSkuPageProduct;

export class NoSamsungService extends AemTokoService {
  constructor(options: NoSamsungServiceOptions = {}) {
    super(NO_MARKET, options);
  }
}
