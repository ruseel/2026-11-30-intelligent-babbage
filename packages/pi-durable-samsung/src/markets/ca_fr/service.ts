/**
 * Samsung Canada, French storefront (samsung.com/ca_fr): AEM buy pages, per-SKU product pages and Toko Commerce
 * (api.shop.samsung.com). This is the French mirror of the same Canadian store as /ca/ (English), not a separate
 * store: the buy pages carry the same model codes (all ...XAC), the same CAD prices and the same Toko data — Toko
 * `…/v2/ca_fr/products?productCodes=…&fields=SIMPLE_INFO` answers identically to `…/v2/ca/…` for the same codes
 * (checked 2026-12-13: Flip8 Menthe 256 GB 1,549.99 CAD, S26 256 GB 1,399.99 CAD, A57 Navy 128 GB 779.99 CAD, A17
 * Black 128 GB 379.99 CAD; only `formattedValue` and service names are localised), so this service uses Toko site
 * code `ca_fr` directly, with no `tokoSiteCode` override. Only the page language differs (fr-CA, lang="fr-CA";
 * option axes Appareil/Stockage/Couleur, storage written "256 GB" — GB, not Go — colour names French: Menthe, Rose,
 * Crème, Or rose, Ombre argent, Violet cobalt, Noir, Bleu ciel, Pistache, Bleuet, Graphite, Lavande).
 * Prices are CAD before sales tax (`taxInfos` is empty; tax depends on the province). eipMonth is 36.
 * Family buy pages are listed in top_sitemap.xml (S26, S26 Ultra, Flip8, Fold8, Fold8 Ultra). The Galaxy A57 5G and
 * A17 5G have no family buy page at all (404 in both locales): their per-SKU pages are listed in im-sitemap.xml.
 * The S26 FE is an OPT-015 model option of the galaxy-s26 page.
 * The Galaxy Z Flip8 is listed with a price for all 8 SKUs: 256 GB 1,549.99 CAD and 512 GB 1,829.99 CAD, all inStock
 * (Menthe included, unlike ch_fr where Mint had no price). The Galaxy S26 Ultra 1 TB is priced only for Noir
 * (SM-S948WZKFXAC, 2,849.99 CAD, inStock); the other four 1 TB SKUs (Bleu ciel, Or rose, Ombre argent, Violet
 * cobalt) have no price on the buy page and Toko returns skeleton entries for them. The Galaxy S26 page also sells
 * the S26+ and the S26 FE as OPT-015 model options: S26 256 GB is 1,399.99 CAD and 512 GB 1,679.99 CAD; S26+ 256 GB
 * is 1,679.99 CAD and 512 GB 1,959.99 CAD; S26 FE 128 GB is 1,049.99 CAD and 256 GB 1,189.99 CAD, all inStock.
 * The A57 5G per-SKU pages (Awesome Navy 8 GB) carry schema.org offers: 128 GB 779.99 CAD (SM-A576WDBAXAC) and
 * 256 GB 899.99 CAD (SM-A576WDBFXAC), both inStock, and Toko agrees. The A17 5G Black 128 GB per-SKU page also
 * carries a schema.org offer, 379.99 CAD (SM-A176WZKAXAC, inStock, Toko level 159) — unlike ch_fr, the A17 does
 * have an online price in Canada. No promotionPrice field on any buy page at check time (no active promotion).
 * There is no trade-in price map: ca_fr is not in the buying tool's newHybrisGpvTradein list and GPV sku-devices
 * can/ca_fr is a 404 (StorePromoDetailsNotFound); the pages only carry headline maxima ("Éco. jusqu’à 738 $ sur le
 * Galaxy Z Flip8", "Éco. jusqu’à 888$ sur le Galaxy S26+ (512 Go)", "Éco. jusqu’à 1 153.00 $ sur le Galaxy S26
 * Ultra") in the trade-in service.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** French query words mapped to slug words. */
export const CA_FR_ALIASES: Readonly<Record<string, string>> = {
  tablette: "tab",
  montre: "watch",
  smartwatch: "watch",
  écouteurs: "buds",
  oreillettes: "buds",
};

export const CA_FR_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.ca_fr, priceTaxIncluded: false, acceptLanguage: "fr-CA,fr;q=0.9,en;q=0.8", aliases: CA_FR_ALIASES, timeoutMs: 60_000 };

export type CaFrSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type CaFrSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type CaFrSkuPage = AemSkuPageProduct;

export class CaFrSamsungService extends AemTokoService {
  constructor(options: CaFrSamsungServiceOptions = {}) {
    super(CA_FR_MARKET, options);
  }
}
