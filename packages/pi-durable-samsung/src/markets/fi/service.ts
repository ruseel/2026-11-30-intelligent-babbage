/**
 * Samsung Suomi (samsung.com/fi): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are EUR including 25.5 % ALV (Toko `taxInfos` fi-vat-tax 25.5, the only tax line). The default language is
 * Finnish (fi-FI). Family buy pages are listed in top_sitemap.xml; the Galaxy A57 5G buy page is the exception,
 * listed in im-sitemap.xml instead. Its buy page sits under the series path /smartphones/galaxy-a/galaxy-a57-5g/buy/
 * (groupId 15171), so the crawler finds it; it is also reachable through its per-SKU pages. The A17 5G has no family
 * buy page at all: its per-SKU pages are listed in im-sitemap.xml instead. The A17 5G DOES have online prices in
 * Finland (unlike DE/IT): every 128 GB variant is 299 € (Toko inStock, except Black which is lowStock with 1 unit and
 * no promotion price; Gray and Blue carry a 199 € promotion price), while the 256 GB variants have no page price and
 * Toko returns skeleton entries for them. The S26 FE is sold as an OPT-015 model option of the galaxy-s26 page
 * (128 GB 819 € list / 799 € promotion, 256 GB 919 € / 899 €; Pistachio, Graphite and Blueberry, all inStock),
 * together with the S26 (256 GB 1.149 € / 899 €, 512 GB 1.349 € / 1.099 €) and the S26+ (256 GB 1.419 € / 999 €,
 * 512 GB 1.619 € / 1.199 €; Sky Blue 256 GB is lowStock with 2 units); Pink Gold and Silver Shadow have no online
 * price on either, and S26 White 512 GB has none either. The S26 Ultra is 1.619 € / 1.299 € at 256 GB, 1.819 € /
 * 1.499 € at 512 GB and 2.219 € at 1 TB (no promotion price at 1 TB); Pink Gold, Silver Shadow and White 1 TB and
 * Cobalt Violet 512 GB have no online price. The Flip8 is 1.369 € at 256 GB (all four colours; Cream is outOfStock,
 * the rest inStock) and 1.569 € at 512 GB (Cream, Graphite and Pink inStock; Mint has no price), with no promotion
 * price on any Flip8 SKU. The A57 5G is 599 € / 449 € at 128 GB (Awesome Gray, Awesome Navy and Awesome Lilac
 * inStock; Awesome Icyblue has no price) and 679,01 € / 499 € at 256 GB (all four colours inStock). There is no
 * trade-in price map: FI is not in the buying tool's newHybrisGpvTradein list and GPV sku-devices fin/fi answers 404
 * (TradeInDeviceNotFound; an Akamai 403 block page was observed intermittently earlier on 2026-12-12); the pages only
 * carry a general headline (tradeInDiscountPrice 872 € on Flip8, 725 € on S26; tradeInNoTitle "Älä missaa vaihtoalennusta").
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Finnish query words mapped to slug words. */
export const FI_ALIASES: Readonly<Record<string, string>> = {
  tabletti: "tab",
  kello: "watch",
  älykello: "watch",
  kuulokkeet: "buds",
  nappikuulokkeet: "buds",
};

export const FI_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.fi, priceTaxIncluded: true, acceptLanguage: "fi-FI,fi;q=0.9,en;q=0.8", aliases: FI_ALIASES, timeoutMs: 60_000 };

export type FiSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type FiSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type FiSkuPage = AemSkuPageProduct;

export class FiSamsungService extends AemTokoService {
  constructor(options: FiSamsungServiceOptions = {}) {
    super(FI_MARKET, options);
  }
}
