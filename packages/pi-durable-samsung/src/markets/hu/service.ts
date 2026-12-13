/**
 * Samsung Hungary (samsung.com/hu): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are HUF including 27 % VAT (Toko `taxInfos` hu-vat-tax 27). The site's default language is Hungarian (hu-HU).
 * Family buy pages are listed in top_sitemap.xml (Flip8, S26, S26 Ultra, Fold8, Fold8 Ultra); the Galaxy A57 5G family
 * buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml, under the galaxy-a series, so
 * getProduct finds it through the family index after the flat URL's 404) and carries prices. The S26 page (group
 * HU_M1/M2) also sells the Galaxy S26+ and Galaxy S26 FE as OPT-015 model options. The Galaxy S26 is 419,990 Ft at
 * 256 GB (Égkék and Kékeslila outOfStock on the page; Fekete, Fehér and Rózsaarany have no page price — Fekete has no
 * Toko entry either, while Égkék is inStock in Toko with 2 units, so the page stock and the live stock disagree for
 * that one SKU) and 499,990 Ft at 512 GB inStock, except Ködös ezüst and Rózsaarany, which have no page price. The
 * S26+ is 519,990 Ft at 256 GB and 599,990 Ft at 512 GB inStock, except Rózsaarany 256 GB, which has no page price.
 * The S26 FE is 309,990 Ft at 128 GB and 349,990 Ft at 256 GB inStock (all three colours); at 512 GB only Áfonya is
 * priced (429,990 Ft, outOfStock) while Pisztácia and Grafit have no page price. The S26 Ultra is 599,990 Ft at
 * 256 GB (Kékeslila outOfStock, Fehér inStock; Fekete and Égkék have no page price), 679,990 Ft at 512 GB inStock
 * except Ködös ezüst, which has no page price, and 799,990 Ft at 1 TB (Fekete, inStock). There is no promotion price
 * anywhere: Toko promotionPrice is null and the pages' promotionPriceDisplay equals the list price on every SKU. The
 * A57 5G: 128 GB | 8 GB 224,989 Ft, 256 GB | 8 GB 254,991 Ft and 512 GB | 12 GB 349,990 Ft (Navy and Gray only), all
 * inStock; its colour axis is OPT-027 and its colours are Awesome Navy / Gray / Lilac / Icyblue (Király tengerészkék /
 * szürke / lila / jegeskék). The A17 5G has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a
 * 404, and it is sold only through per-SKU pages, whose schema.org Product DOES carry an offer: 128 GB 119,990 Ft
 * inStock in all three colours (Black, Blue, Gray) and 256 GB 179,989 Ft inStock (Black, Blue); Gray 256 GB
 * (SM-A176BZADEUE) has no offer and no Toko entry. The Galaxy Z Flip8 is 499,990 Ft at 256 GB inStock (Pink,
 * Graphite, Cream) and 569,990 Ft at 512 GB inStock (Pink, Graphite). The Galaxy Z Fold8 is 759,990 Ft at 256 GB
 * inStock (Graphite, Cream; Lavender has no page price) and 829,989 Ft at 512 GB inStock (Lavender, Graphite). The
 * Galaxy Z Fold8 Ultra is 829,989 Ft at 256 GB inStock (Lavender, Graphite, Misty Green) and 899,991 Ft at 512 GB
 * (Graphite, inStock); the other 512 GB and 1 TB SKUs have no page price. The Galaxy Z Flip9 is not sold in Hungary:
 * its /buy/ page is a 404 and it appears in no sitemap. There is no trade-in price map: hu is not in the buying
 * tool's newHybrisGpvTradein list and GPV sku-devices hun/hu is a 404 (Resource not found) and gbr/hu a 404 (Resource
 * not found); a per-SKU probe is a 404 (TradeInDeviceNotFound). The pages carry no tradeInDiscountPrice headline and
 * no tradeInText at all; the trade-in service is named Készülékbeszámítás (Toko availableServices, validity false).
 * Instalments (EIP) are 36 months at 16.99 % interest (eipMonth 36, eipRate 16.99; Toko lowestInstallmentInterest
 * 0.1699) on every buy page — not 0 %.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Hungarian query words mapped to slug words. */
export const HU_ALIASES: Readonly<Record<string, string>> = {
  "táblagép": "tab",
  "okosóra": "watch",
  "fülhallgató": "buds",
};

export const HU_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.hu, priceTaxIncluded: true, acceptLanguage: "hu-HU,hu;q=0.9,en;q=0.7", aliases: HU_ALIASES, timeoutMs: 60_000 };

export type HuSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type HuSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type HuSkuPage = AemSkuPageProduct;

export class HuSamsungService extends AemTokoService {
  constructor(options: HuSamsungServiceOptions = {}) {
    super(HU_MARKET, options);
  }
}
