/**
 * Samsung Indonesia (samsung.com/id): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are IDR including 11 % PPN (Toko `taxInfos` id-vat-tax 11). Family buy pages are listed in top_sitemap.xml; the
 * Galaxy A57 5G family buy page is /smartphones/galaxy-a57/buy/ (listed in im-sitemap.xml, like AU) and its BC_GROUP
 * carries no prices at all, so A57 prices only come from Toko through the per-SKU pages. The A17 5G has no family buy
 * page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, and its per-SKU pages embed a schema.org Product with
 * a sku but no offer and Toko does not list the codes, so the A17 5G has no online price in Indonesia (like DE/IT).
 * The Flip8 is the opposite of TR: only Cream 256 GB has a page price (19.999.000 Rp, outOfStock); Mint, Pink and
 * Graphite 256 GB have no page price and no Toko entry (skeleton entries). All four 512 GB colours are 23.999.000 Rp;
 * Mint, Pink and Graphite are inStock, Cream is outOfStock. The S26 buy page sells S26+, S26 and S26 FE as OPT-015
 * model options: S26 256 GB is priced only for Cobalt Violet and Black (17.499.000 Rp), S26+ 256/512 GB and S26 512 GB
 * have no price; S26 FE 128 GB is 11.999.000 Rp and 256 GB 13.999.000 Rp, 512 GB only Graphite (17.999.000 Rp).
 * There is no trade-in price map: id is not in the buying tool's newHybrisGpvTradein list and GPV sku-devices idn/id
 * and gbr/id are 404s; the pages only carry a general trade-in notice with a cap (8.900.000 Rp on Flip8, 6.900.000 Rp
 * on the S26 page, 13.600.000 Rp on S26 Ultra) and a 1.000.000 Rp minimum.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Indonesian query words mapped to slug words. */
export const ID_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  "jam tangan": "watch",
  jam: "watch",
  earbuds: "buds",
  earphone: "buds",
};

export const ID_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.id, priceTaxIncluded: true, acceptLanguage: "id-ID,id;q=0.9,en;q=0.8", aliases: ID_ALIASES, timeoutMs: 60_000 };

export type IdSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type IdSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type IdSkuPage = AemSkuPageProduct;

export class IdSamsungService extends AemTokoService {
  constructor(options: IdSamsungServiceOptions = {}) {
    super(ID_MARKET, options);
  }
}
