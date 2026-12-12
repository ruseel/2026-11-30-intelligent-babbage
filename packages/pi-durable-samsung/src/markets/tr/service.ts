/**
 * Samsung Türkiye (samsung.com/tr): AEM buy pages, per-SKU product pages and Toko Commerce (p1-smi-api-cdn.shop.samsung.com).
 * Prices are TRY including 20 % KDV (Toko `taxInfos` tr-vat-tax 20). Family buy pages are listed in top_sitemap.xml; the
 * Galaxy A57 5G buy page is the exception, listed in im-sitemap.xml instead. Its buy page sits under the series path
 * /smartphones/galaxy-a/galaxy-a57-5g/buy/ (groupId 15178), so the crawler finds it; it is also reachable through its
 * per-SKU pages. The A17 5G has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404.
 * inStock and Toko inStock) and every 256 GB variant is 25.999 TL (Toko inStock); only Gray and Blue 128 GB have a page offer
 * (19.999 TL, outOfStock) with no Toko entry. The S26 FE is sold as an OPT-015 model option of the galaxy-s26 page
 * (256 GB 54.999 TL, 512 GB 71.999 TL; S26 256 GB 86.999 TL, S26+ 256 GB 103.999 TL), while S26 and S26+ 512 GB SKUs have no
 * page price and no Toko entry. The Flip8 is 115.999 TL at 256 GB and 132.999 TL at 512 GB; Pink 256/512 GB and Cream 512 GB
 * have no page price and no Toko entry. All live-checked Flip8, S26 and A57 SKUs with a price are in stock except the A57
 * Icyblue 128 GB, Gray 128 GB and Lilac 256 GB, which Toko reports outOfStock. There is no trade-in price map: TR is not in
 * the buying tool's newHybrisGpvTradein list and GPV sku-devices tur/tr and gbr/tr are 404s; the pages only carry general
 * Takas+ notices (7.000 TL on Flip8, 4.000 TL on S26 FE).
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Turkish query words mapped to slug words. */
export const TR_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  saat: "watch",
  "akıllı saat": "watch",
  kulaklık: "buds",
  kulaklik: "buds",
};

export const TR_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.tr, priceTaxIncluded: true, acceptLanguage: "tr-TR,tr;q=0.9,en;q=0.8", aliases: TR_ALIASES, timeoutMs: 60_000 };

export type TrSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type TrSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type TrSkuPage = AemSkuPageProduct;

export class TrSamsungService extends AemTokoService {
  constructor(options: TrSamsungServiceOptions = {}) {
    super(TR_MARKET, options);
  }
}
