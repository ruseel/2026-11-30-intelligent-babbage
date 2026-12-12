/**
 * Samsung Israel (samsung.com/il): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are ILS including 18 % VAT (Toko `taxInfos` il-vat-tax 18). Family buy pages are listed in top_sitemap.xml; the
 * Galaxy A57 5G buy page sits under the series page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) and is listed in
 * im-sitemap.xml instead. Akamai intermittently 403s individual IL URLs (the A57 buy page); a retry answers 200.
 * The Galaxy A17 5G has no family buy page and no online price at all: its per-SKU pages carry a schema.org Product
 * with a sku but no offers, and Toko does not list the SM-A175F codes. The Galaxy Z Flip8 Pink (ורוד) has no online
 * price either: both its 256 GB and 512 GB SKUs carry no page price and Toko answers skeleton entries for them; Mint,
 * Graphite and Cream are 3.999 ₪ at 256 GB and 4.749 ₪ at 512 GB, all in stock. The Galaxy S26 FE is sold as an
 * OPT-015 model option of the galaxy-s26 page (256 GB 2.649 ₪ in all three colours; Graphite and Blueberry 128 GB
 * 2.299 ₪ and 512 GB 3.299 ₪, while Pistachio 128 GB and 512 GB have no page price and no Toko entry). The Galaxy S26
 * is 3.249 ₪ at 256 GB and 3.749 ₪ at 512 GB, the S26+ 3.699 ₪ and 4.299 ₪. The Galaxy A57 5G is 1.749 ₪ at 128 GB and
 * 1.999 ₪ at 256 GB in all four colours, all in stock. The S26 FE per-SKU pages carry schema.org Product offers
 * (Blueberry 256 GB 2.649 ₪ inStock); the sitemap briefly listed a wrong code for that page (SM-S741BZVGTUR, HTTP 404)
 * and now lists SM-S741BZVGMEC.
 * There is no trade-in price map: IL is not in the buying tool's newHybrisGpvTradein list and GPV sku-devices isr/il
 * and gbr/il are 404s; the pages only carry a general notice (up to 4.440 ₪ for the old device, Flip8
 * tradeInDiscountPrice 4440).
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Hebrew query words mapped to slug words. */
export const IL_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  "טאבלט": "tab",
  "שעון": "watch",
  "שעון חכם": "watch",
  "אוזניות": "buds",
};

export const IL_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.il, priceTaxIncluded: true, acceptLanguage: "he-IL,he;q=0.9,en;q=0.8", aliases: IL_ALIASES, timeoutMs: 60_000 };

export type IlSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type IlSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type IlSkuPage = AemSkuPageProduct;

export class IlSamsungService extends AemTokoService {
  constructor(options: IlSamsungServiceOptions = {}) {
    super(IL_MARKET, options);
  }
}
