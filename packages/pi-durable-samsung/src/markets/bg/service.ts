/**
 * Samsung Bulgaria (samsung.com/bg): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are EUR including 20 % VAT (Toko `taxInfos` bg-vat-tax 20). The site's default language is Bulgarian (bg-BG).
 * The AEM siteCode in the page JSON is "bg" and the Toko store code is "bg".
 * Family buy pages are listed in top_sitemap.xml (S26, S26 Ultra, Flip8, Fold8, Fold8 Ultra) and im-sitemap.xml (A57 5G
 * under the galaxy-a series, so getProduct finds it through the family index after the flat URL's 404); the S26 page
 * (group BG_M1/M2) also sells the Galaxy S26+ and Galaxy S26 FE as OPT-015 model options. The Galaxy Z Flip8 Mint
 * 256 GB (SM-F776BLGGEUE) has NO online price anywhere: its BC_GROUP carries no price and Toko answers a skeleton entry
 * (no code, price or stock) for it, while the other Flip8 256 GB colours are 1,299 EUR and Mint 512 GB is 1,499 EUR.
 * The S26 is 1,099 EUR at 256 GB and 1,299 EUR at 512 GB (all six colours, all inStock); the S26+ is 1,349 EUR at
 * 256 GB and 1,549 EUR at 512 GB; the S26 FE is 799 EUR at 128 GB, 899 EUR at 256 GB and 1,099 EUR at 512 GB (all three
 * colours, all inStock). The S26 Ultra is 1,549 EUR at 256 GB, 1,749 EUR at 512 GB and 2,149 EUR at 1 TB (all inStock).
 * The Fold8 is 1,999/2,199/2,599 EUR and the Fold8 Ultra 2,199/2,399/2,799 EUR (256 GB/512 GB/1 TB, all inStock).
 * The A57 5G: 128 GB|8 GB 579 EUR, 256 GB|8 GB 659 EUR and 512 GB|12 GB 899 EUR (all four colours, all inStock); its
 * colour axis is OPT-027, not OPT-031. There is no promotion price anywhere: every priced SKU's promotion price equals
 * its list price. The A17 has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, and its
 * per-SKU pages carry a schema.org Product with a sku but no offer for the 256 GB variants (Toko has no entry for
 * them either), while the 128 GB variants are priced in Toko (A17 5G 128 GB 299 EUR inStock; A17 4G 128 GB 249 EUR,
 * 256 GB 409 EUR except Black 256 GB, which Toko does not list) and carry an Offer on their per-SKU pages. The S26 FE
 * per-SKU pages carry a schema.org Product with an Offer (899 EUR for Graphite 256 GB, inStock). The Galaxy Z Flip9
 * is not sold in Bulgaria: its /buy/ page and landing page are 404s and it appears in no sitemap. There is no
 * trade-in price map: bg is not in the buying tool's newHybrisGpvTradein list and GPV sku-devices bgr/bg is a 404
 * (UnknownResourceError) and gbr/bg a 404 (StorePromoDetailsNotFound); the pages only carry a headline trade-in amount
 * (tradeInDiscountPrice 565 EUR on the S26/S26 Ultra pages, 386 EUR on Flip8, 655 EUR on Fold8/Fold8 Ultra, 162 EUR on
 * A57, with tradeInText "Вземи незабавна отстъпка с Trade-In. Можеш да замениш телефон, таблет или часовник." on
 * S26/S26 Ultra and "Вземи незабавна отстъпка, когато върнеш стария си смартфон, таблет или часовник." on Flip8) and
 * the trade-in service name (Trade-In), with no per-device quote. Instalments are not offered: eipUse is N on every
 * buy page (S26/S26 Ultra carry eipMonth 24 and eipRate 10 in the group but eipUse N).
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Bulgarian query words mapped to slug words. */
export const BG_ALIASES: Readonly<Record<string, string>> = {
  "флип": "flip",
  "таблет": "tab",
  "часовник": "watch",
  "слушалки": "buds",
};

export const BG_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.bg, priceTaxIncluded: true, acceptLanguage: "bg-BG,bg;q=0.9,en;q=0.7", aliases: BG_ALIASES, timeoutMs: 60_000 };

export type BgSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type BgSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type BgSkuPage = AemSkuPageProduct;

export class BgSamsungService extends AemTokoService {
  constructor(options: BgSamsungServiceOptions = {}) {
    super(BG_MARKET, options);
  }
}
