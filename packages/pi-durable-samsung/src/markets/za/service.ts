/**
 * Samsung South Africa (samsung.com/za): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are ZAR including 15 % VAT (Toko `taxInfos` za-vat-tax 15). The buy pages' bcNewHyvStoreDomain is
 * api.shop.samsung.com (newBcStoreDomain is shop.samsung.com); the p1-smi CDN host answers the same Toko entries.
 * Family buy pages are listed in top_sitemap.xml (Flip8, S26, S26 Ultra); the Galaxy A57 family buy page sits under
 * the series page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) and is listed in im-sitemap.xml, which also lists the
 * A17 per-SKU pages. The b2c-sitemap.xml is a sitemap index (im, da, assorted, vd), like SA's.
 * The Galaxy Z Flip8 is sold only at 256 GB in South Africa (four colours, list R26,999, promotion R24,999; Mint and
 * Cream lowStock with 1 left, Pink and Graphite inStock); there is no 512 GB Flip8 SKU. The Galaxy S26 256 GB is
 * R20,999 (promotion R18,999) in stock in five colours, but its 512 GB SKUs and every Galaxy S26+ SKU (256 GB and
 * 512 GB) carry no page price and Toko answers skeleton entries for them, so neither can be ordered online. The
 * Galaxy S26 FE is sold as an OPT-015 model option of the galaxy-s26 page (128 GB R15,499 / promotion R13,999,
 * 256 GB R17,999 / promotion R16,499); Graphite 256 GB is the exception: it has no page price, but Toko lists it at
 * R17,999 / R16,499 in stock, while its own per-SKU page's JSON-LD says outOfStock at R16,499. The Galaxy S26 Ultra
 * 256 GB is R30,999 (promotion R26,999), 512 GB R35,999 with no promotion, 1 TB R43,499 (Black only priced).
 * The Galaxy A57 5G is sold only at 256 GB / 8 GB in South Africa (Awesome Gray and Awesome Navy, R12,399 /
 * promotion R10,499, in stock); there is no 128 GB A57 SKU. Unlike Australia, Germany and Italy, the Galaxy A17 5G
 * does have an online price in South Africa: its only per-SKU page (Black 128 GB, SM-A176BZKEAFA) embeds a
 * schema.org offer of R5,499 in stock, and Toko lists the code at R5,499 in stock (5 left).
 * There is no trade-in price map: ZA trade-in values are only served by Toko's servicesv2, which robots.txt
 * disallows (za is not in the buying tool's newHybrisGpvTradein list; GPV sku-devices zaf/za is a 404 Resource not
 * found and gbr/za a 404 StorePromoDetailsNotFound). The buy pages carry no tradeInText or tradeInDiscountPrice at
 * all; the Flip8 page only carries the disclaimer "*Trade-in value is device and grading dependent. T&Cs apply."
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** English query words that differ from slug words. */
export const EN_ZA_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  earbuds: "buds",
};

export const ZA_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.za, priceTaxIncluded: true, acceptLanguage: "en-ZA,en;q=0.9", aliases: EN_ZA_ALIASES, timeoutMs: 60_000 };

export type ZaSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type ZaSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type ZaSkuPage = AemSkuPageProduct;

export class ZaSamsungService extends AemTokoService {
  constructor(options: ZaSamsungServiceOptions = {}) {
    super(ZA_MARKET, options);
  }
}
