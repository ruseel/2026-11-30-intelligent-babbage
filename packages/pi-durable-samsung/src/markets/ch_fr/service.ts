/**
 * Samsung Switzerland, French storefront (samsung.com/ch_fr): AEM buy pages, per-SKU product pages and Toko
 * Commerce (api.shop.samsung.com). This is the French mirror of the same Swiss store as /ch/ (German), not a
 * separate store: the buy pages carry the same model codes, the same CHF prices and the same Toko data — Toko
 * `…/v2/ch_fr/products?productCodes=…&fields=SIMPLE_INFO` answers identically to `…/v2/ch/…` for the same codes
 * (checked 2026-12-12: S26 979 CHF, Flip8 Graphite 1,149 CHF with promotion 1,049 CHF, A57 Lilac 256 GB 549 CHF
 * with promotion 349 CHF, Mint skeleton entries), so this service uses Toko site code `ch_fr` directly, with no
 * `tokoSiteCode` override. Only the page language differs (fr-CH, lang="fr-CH"; option axes Appareil/Stockage/
 * Couleur, storage "256 Go", the Flip8 storage axis is spelled "Storage"; /ch_de/ and /ch_it/ are 404s).
 * Prices are CHF including 8.1 % VAT (Toko `taxInfos` ch-vat-tax 8.1, plus the absolute ch-weee-tax 0.19 and
 * ch-copy-tax 4.56 or 5.32 depending on the SKU). The site's default language is French (fr-CH).
 * Family buy pages are listed in top_sitemap.xml (Flip8, S26) and the Galaxy A57 5G buy page in im-sitemap.xml.
 * The A17 5G has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404.
 * The Galaxy Z Flip8 is listed with a price for most SKUs, but Mint has none at either storage and Pink 256 GB has
 * none either: 256 GB is 1,149 CHF (Graphite promotion 1,049, Cream 1,149 with no promotion) and 512 GB is 1,299 CHF
 * (promotion 1,199). The Galaxy S26 page also sells the S26+ and the S26 FE as OPT-015 model options: S26 256 GB is
 * 979 CHF and 512 GB 1,129 CHF in every colour; S26+ 256 GB is 1,159 CHF and 512 GB 1,309 CHF, but several variants
 * (Sky Blue both storages, Silver Shadow both, Pink Gold 512 GB, Black 512 GB, White 256 GB) have no price; the S26 FE
 * is 128 GB 649 CHF (promotion 549) / 256 GB 729 CHF (promotion 629), except Blueberry 128 GB, which has no price.
 * The A57 5G has 12 SKUs (4 colours x 128/256/512 GB): every 128 GB variant has no price in BC_GROUP and no Toko entry,
 * 256 GB is 549 CHF (promotion 349, out of stock; Gray has no price) and 512 GB is 749 CHF (promotion 449, in stock;
 * Gray and Lilac have no price). The A17 5G per-SKU pages embed a schema.org Product with a sku but no offer, and Toko
 * does not list the codes, so the A17 5G has no online price either. Note the A57 5G 128 GB per-SKU pages carry stray
 * JSON-LD offers (Navy 320.93 CHF, Gray 419 CHF, Icyblue 319 CHF, Lilac 419 CHF) with an empty list price: BC_GROUP and
 * Toko have no price for those SKUs, so the buying tool cannot sell them and the JSON-LD figure is not a shop price.
 * There is no trade-in price map: ch_fr is not in the buying tool's newHybrisGpvTradein list and GPV sku-devices
 * che/ch_fr and gbr/ch_fr are 404s (StorePromoDetailsNotFound); the pages only carry the headline "Jusqu'à CHF 542*
 * de valeur de reprise !" in the trade-in service.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** French query words mapped to slug words. */
export const CH_FR_ALIASES: Readonly<Record<string, string>> = {
  tablette: "tab",
  montre: "watch",
  smartwatch: "watch",
  écouteurs: "buds",
  oreillettes: "buds",
};

export const CH_FR_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.ch_fr, priceTaxIncluded: true, acceptLanguage: "fr-CH,fr;q=0.9,en;q=0.8", aliases: CH_FR_ALIASES, timeoutMs: 60_000 };

export type ChFrSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type ChFrSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type ChFrSkuPage = AemSkuPageProduct;

export class ChFrSamsungService extends AemTokoService {
  constructor(options: ChFrSamsungServiceOptions = {}) {
    super(CH_FR_MARKET, options);
  }
}
