/**
 * Samsung Philippines (samsung.com/ph): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are PHP including 12 % VAT (Toko `taxInfos` ph-vat-tax 12). Family buy pages are listed in top_sitemap.xml
 * (Flip8, S26, S26 Ultra); the Galaxy A57 family buy page sits at /smartphones/galaxy-a57/buy/ (not under the
 * galaxy-a series page, like AU) and is listed in im-sitemap.xml instead, which also lists the A17 per-SKU pages.
 * Many SKUs have no page price at all and Toko returns skeletons for them: Flip8 Mint 256 GB and Graphite/Cream
 * 512 GB; every S26/S26+ SKU except Silver Shadow 512 GB (S26 ₱82,990 list / ₱74,691 promo, inStock; S26+
 * ₱98,990 / ₱89,091, inStock); A57 Navy/Icyblue/Gray 512 GB, Navy/Gray 128 GB and Icyblue 256 GB. The Flip8 is ₱77,990 list /
 * ₱67,990 promo at 256 GB (Pink, Graphite, Cream, inStock) and ₱91,990 / ₱81,990 at 512 GB (Mint, Pink, inStock).
 * The S26 FE is sold as an OPT-015 model option of the galaxy-s26 page (128 GB ₱46,990; 256 GB only Pistachio is
 * priced, ₱53,990, inStock; 512 GB ₱67,990, inStock). The A57 5G is ₱31,290 at 128 GB (Awesome Icyblue, Awesome
 * Lilac) and ₱35,690 at 256 GB; the page marks every priced A57 SKU outOfStock, but Toko reports the Navy 256 GB
 * inStock (1 left). The 512 GB Awesome Lilac is ₱49,190 list / ₱39,352 promo, outOfStock. The
 * A17 5G has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, but unlike DE/IT/AU it
 * does have online prices on its per-SKU pages (Black 128 GB ₱16,490, inStock; Gray 128 GB ₱16,490, outOfStock;
 * Gray 256 GB ₱19,889.99, outOfStock). There is no trade-in price map: PH is not in the buying tool's
 * newHybrisGpvTradein list and GPV sku-devices phl/ph and gbr/ph are 404s; the pages only carry general trade-in
 * notices (up to ₱51,100 on Flip8, up to ₱39,725 on S26, up to ₱9,985 on A57).
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** English query words that differ from slug words. */
export const EN_PH_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  earbuds: "buds",
};

export const PH_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.ph, priceTaxIncluded: true, acceptLanguage: "en-PH,en;q=0.9", aliases: EN_PH_ALIASES, timeoutMs: 60_000 };

export type PhSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type PhSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type PhSkuPage = AemSkuPageProduct;

export class PhSamsungService extends AemTokoService {
  constructor(options: PhSamsungServiceOptions = {}) {
    super(PH_MARKET, options);
  }
}
