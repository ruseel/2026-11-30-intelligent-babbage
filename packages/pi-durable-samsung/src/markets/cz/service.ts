/**
 * Samsung Czechia (samsung.com/cz): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are CZK including 21 % VAT (Toko `taxInfos` cz-vat-tax 21; the A57/A17 SKUs also carry cz-weee-tax 2.38 absolute).
 * The site is in Czech (html lang cs-CZ); there is no English mirror (/cz_en/ is a 404). Family buy pages are listed in
 * top_sitemap.xml (Flip8, S26, S26 Ultra, Fold8); the Galaxy A57 5G buy page sits under the series path
 * /smartphones/galaxy-a/galaxy-a57-5g/buy/ (groupId 15237, groupName CZ_A57_5G) and is listed in im-sitemap.xml instead.
 * The A17 5G has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, and only the 128 GB variants
 * are sold through per-SKU pages (Black and Blue 7.290 Kč inStock; Gray has no online price — no page offer and no Toko entry).
 * The S26+ and S26 FE have no family buy pages either: both are sold as OPT-015 model options of the galaxy-s26 page
 * (groupId 14917, groupName CZ_M1/M2). The Galaxy Z Flip8 (groupId 15648, groupName CZ_B8) is 31.990 Kč at 256 GB
 * (promo 30.590 Kč) and 36.890 Kč at 512 GB (promo 35.690 Kč) in Mint, Pink, Graphite and Cream; Pink 256 GB is outOfStock.
 * The S26 is 26.790 Kč at 256 GB and 31.690 Kč at 512 GB with no promotion price (page promotionPrice equals the price; Toko
 * returns none); Cobalt Violet and Sky Blue 256 GB are outOfStock. The S26+ is 32.890 Kč (promo 31.290 Kč) at 256 GB and
 * 37.790 Kč (promo 35.790 Kč) at 512 GB; its Silver Shadow 256 GB page stock (outOfStock) disagrees with Toko live (inStock),
 * and live wins. The S26 FE is 19.690 Kč (promo 17.990 Kč) at 128 GB and 22.190 Kč (promo 19.990 Kč) at 256 GB, both 8 GB RAM;
 * Pistachio and Blueberry 256 GB are outOfStock, and its per-SKU offer price is the promotion price (Blueberry 256 GB:
 * 19.990 Kč, outOfStock). The S26 Ultra (groupId 14997, groupName CZ_M3) is 37.790 Kč (promo 36.090 Kč) at 256 GB, 42.690 Kč
 * (promo 39.990 Kč) at 512 GB and 52.390 Kč (promo 50.590 Kč) at 1 TB, all inStock. The Galaxy Z Fold8 (groupId 15627,
 * groupName CZ_H8) is 48.990 Kč (promo 45.990 Kč) at 256 GB, 53.990 Kč (promo 52.490 Kč) at 512 GB and 63.990 Kč (promo
 * 62.990 Kč) at 1 TB, all inStock. The Galaxy A57 5G is 14.090 Kč (promo 13.490 Kč) at 128 GB|8 GB and 16.090 Kč (promo
 * 15.390 Kč) at 256 GB|8 GB in Awesome Navy, Awesome Gray, Awesome Icyblue and Awesome Lilac; only Navy has a 512 GB|12 GB
 * variant and it has no price (page price undefined, Toko does not know the code). The A57 page has tradeinUse Y but an empty
 * tradeInDiscountPrice. The Galaxy Z Flip9 is not sold at all: its buy and landing pages are 404 and it has no sitemap entry.
 * There is no trade-in price map: CZ is not in the buying tool's newHybrisGpvTradein list and GPV sku-devices cze/cz and
 * gbr/cz are 404s; the pages carry only the general Samsung Trade-in program text and a headline tradeInDiscountPrice
 * (17.132 Kč on the Flip8 and S26 pages — the maximum for a Galaxy Z Fold7 1 TB — 15.990 Kč on the S26 Ultra page), not a
 * quote for a device. The market declares this absence as `tradeIn: { kind: "none", ... }` on its site entry (site.ts), so
 * the type system, not just prose, records that Czechia has no trade-in quote tool.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Czech query words mapped to slug words. */
export const CZ_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  hodinky: "watch",
  "sluchátka": "buds",
  sluchatka: "buds",
};

export const CZ_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.cz, priceTaxIncluded: true, acceptLanguage: "cs-CZ,cs;q=0.9,en;q=0.8", aliases: CZ_ALIASES, timeoutMs: 60_000 };

export type CzSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type CzSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type CzSkuPage = AemSkuPageProduct;

export class CzSamsungService extends AemTokoService {
  constructor(options: CzSamsungServiceOptions = {}) {
    super(CZ_MARKET, options);
  }
}
