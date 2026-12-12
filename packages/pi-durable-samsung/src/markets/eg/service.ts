/**
 * Samsung Egypt (samsung.com/eg): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are EGP including VAT (Toko `taxInfos` eg-vat-tax 14 on every priced SKU found). The default language is
 * Arabic (ar-EG, RTL); there is no English mirror. Family buy pages for the flagships are listed only in
 * top_sitemap.xml (S26, S26 Ultra, Fold8, Fold8 Ultra); the Galaxy A57 5G buy page sits under the series path
 * /smartphones/galaxy-a/galaxy-a57-5g/buy/ (groupId 15260) and is listed in im-sitemap.xml, as are the per-SKU pages.
 * The A17 5G has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, and only the 256 GB
 * variants are sold (23,850 EGP, all inStock); the A17 (4G) sells 128 GB Black (12,730 EGP, outOfStock) and 256 GB
 * Gray / Light Blue (18,350 EGP, inStock) through per-SKU pages. The S26 FE has no family buy page either: it is sold
 * as an OPT-015 model option of the galaxy-s26 page (256 GB 45,950 EGP; 512 GB 57,500 EGP, all inStock) and through
 * per-SKU product pages whose schema.org offer price is the list price (Blueberry 256 GB: 45,950 EGP, inStock).
 * No EG SKU carries a promotion price: promotionPriceDisplay on the buy pages equals the list price. The Galaxy Z Flip8
 * is not sold in Egypt at all: no family page, no buy page (both 404) and no sitemap entry; the Flip5 buy page answers
 * 200 but every SKU is unpriced, the Flip6 buy page is a 404 and its one per-SKU page carries no price, so no Flip has
 * any price in Egypt. The Galaxy Z Flip9 is not sold either. S26 256 GB Cobalt Violet, A57 Navy 256 GB|8 GB and
 * 256 GB|12 GB, Gray 256 GB|8 GB and Violet 256 GB|8 GB, Fold8 Lavender/Cream 1 TB and Fold8 Ultra 512 GB (all colours)
 * have no price on their buy pages, and Toko carries no entry for them at all (a codeless entry, not ARCHIVED), so they
 * are not buyable online. There is no trade-in price map: EG is not in the buying tool's newHybrisGpvTradein list and
 * GPV sku-devices egy/eg is a 404 and gbr/eg a 403; the pages only carry the general Samsung Trade-in program text
 * (tradeinUse N, no tradeInText or tradeInDiscountPrice). The market declares this absence as
 * `tradeIn: { kind: "none", ... }` on its site entry (site.ts), so the type system, not just prose, records that
 * Egypt has no trade-in quote tool.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

export const EG_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.eg, priceTaxIncluded: true, acceptLanguage: "ar-EG,ar;q=0.9,en;q=0.8", aliases: {}, timeoutMs: 60_000 };

export type EgSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type EgSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type EgSkuPage = AemSkuPageProduct;

export class EgSamsungService extends AemTokoService {
  constructor(options: EgSamsungServiceOptions = {}) {
    super(EG_MARKET, options);
  }
}
