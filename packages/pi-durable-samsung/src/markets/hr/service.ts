/**
 * Samsung Croatia (samsung.com/hr): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are EUR including 25 % VAT (Toko `taxInfos` hr-vat-tax 25); there is no promotion price anywhere (BC_GROUP
 * promotionPrice equals the list price, Toko carries no promotionPrice field) and no copyright tax. The site's default
 * language is Croatian (hr-HR). Family buy pages are listed in top_sitemap.xml (Flip8, S26, S26 Ultra, Fold8); the
 * Galaxy A57 5G family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml, under the
 * galaxy-a series page). BC_GROUP groupName values are store codes (HR_B8, HR_M1/M2, HR_A57, HR_H8, GR_M3 — the
 * S26 Ultra code is shared with Greece), not model names.
 * The Galaxy Z Flip8 is 1.299 € at 256 GB (Grafitna and Krem, inStock) and 1.499 € at 512 GB (Grafitna and Krem,
 * inStock); Ružičasta (Pink) has no page price and no Toko entry at either storage. The galaxy-s26 page sells three
 * models as OPT-015 options: Galaxy S26 (256 GB 1.099 € in Cobalt Violet, Black and Sky Blue inStock, White
 * outOfStock; 512 GB has no page price and no Toko entry for any colour), Galaxy S26+ (only Black and White are
 * priced: 256 GB 1.349 € inStock; Cobalt Violet / Sky Blue 256 GB and all 512 GB have no page price and no Toko
 * entry), and Galaxy S26 FE (128 GB Grafitna 799 € inStock, the only priced 128 GB; 256 GB 899 € in Borovnica,
 * Grafitna and Pistacija, all inStock; 512 GB Grafitna 1.119 € inStock, the only priced 512 GB; there is no family
 * buy page for it). The Galaxy S26 Ultra page sells only Black: 256 GB 1.549 € inStock and 1 TB 2.149 € outOfStock;
 * Cobalt Violet, Sky Blue and White in all storages and Black 512 GB have no page price and no Toko entry. The
 * Galaxy A57 5G: 128 GB Navy 579 € inStock (the only priced 128 GB), 256 GB 659 € in Navy, Gray and Icyblue, all inStock, Lilac 256 GB has
 * no page price and no Toko entry, and 512 GB has no page price and no Toko entry for any colour. Its colour axis
 * is OPT-027 (not OPT-031) and its colour names are Fenomenalna tamnoplava, Fenomenalna siva, Fenomenalna ledeno
 * plava and Fenomenalna lila.
 * The Galaxy A17 is sold in Croatia as both Galaxy A17 5G (model SM-A176B) and Galaxy A17 (LTE, model SM-A175F).
 * It has no family buy page (404); its per-SKU pages are listed in im-sitemap.xml in the plain form only. None of
 * its per-SKU pages embeds a schema.org offer and Toko has no entry for any A17 code, so the A17 has no online
 * price in Croatia at all. The Galaxy Z Flip9 is not sold in Croatia: its /buy/ page is a 404 and it appears in no
 * sitemap. There is no trade-in price map: hr is not in the buying tool's newHybrisGpvTradein list and GPV
 * sku-devices hrv/hr and gbr/hr are 404s (Resource not found); the S26, S26 Ultra and A57 pages only carry the
 * general notice that the minimum estimated value of the old device must be over 40 € to take part in the buyback
 * programme ("Minimalna procijenjena vrijednost Vašeg starog uređaja mora biti veća od 40 € kako biste mogli
 * sudjelovati u programu otkupa."), with no per-device quote and no tradeInDiscountPrice on any page.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Croatian query words mapped to slug words. */
export const HR_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  sat: "watch",
  pametni: "watch",
  "slušalice": "buds",
  "slušalica": "buds",
};

export const HR_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.hr, priceTaxIncluded: true, acceptLanguage: "hr-HR,hr;q=0.9,en;q=0.8", aliases: HR_ALIASES, timeoutMs: 60_000 };

/** HR has no trade-in quote tool: the site entry must stay `none` (checked 2026-12-12, GPV hrv/hr and gbr/hr are 404s). */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type _Assert<T extends true> = T;
type _HrTradeInKind = typeof AEM_TOKO_SITES.hr.tradeIn extends { readonly kind: infer K } ? K : never;
type _HrTradeInIsNone = _Assert<_Equal<_HrTradeInKind, "none">>;

export type HrSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type HrSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type HrSkuPage = AemSkuPageProduct;

export class HrSamsungService extends AemTokoService {
  constructor(options: HrSamsungServiceOptions = {}) {
    super(HR_MARKET, options);
  }
}
