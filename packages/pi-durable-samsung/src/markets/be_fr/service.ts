/**
 * Samsung Belgium, French storefront (samsung.com/be_fr): AEM buy pages, per-SKU product pages and Toko Commerce
 * (api.shop.samsung.com). It is the same Belgian store as samsung.com/be, in French (lang fr-BE): the same eight
 * Flip8 SKUs at the same prices (256 GB 1.299 €, 512 GB 1.499 €), the same S26 / S26+ / S26 FE / A57 / A17 catalogue,
 * the same unpriced SKUs (S26+ 256 GB, A57 512 GB Awesome Lilac) and the same EUR prices including 21 % VAT (Toko
 * `taxInfos` be-vat-tax 21 plus be-copy-tax 4.3, be-environmental-tax 0.12 and be-battery-tax 0.08 on the Flip8 /
 * 0.18 on the S26, A57 and A17, all absolute). Only the BC_GROUP group names differ (BE_FR_B8, BE_FR_M1/M2, BE_FR_A57)
 * and the option labels are French (Modèle, Stockage, Go for GB). There is no standalone Luxembourg site
 * (samsung.com/lu/ is a 404), so this French storefront is the reference for Luxembourg (GDP rank 75), whose
 * customers have no own Samsung store. Family buy pages are listed in top_sitemap.xml; the Galaxy A57 5G buy page
 * is the exception, listed in im-sitemap.xml instead. The A17 5G has no family buy page at all:
 * /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, and it is sold only from per-SKU pages (Gray 128 GB 299 €,
 * inStock; Blue and Black 128 GB also 299 €). The S26 FE is sold as an OPT-015 model option of the galaxy-s26 page
 * (256 GB 899 €, 128 GB 799 €; S26 256 GB 1.099 €, 512 GB 1.299 €), while the S26+ 256 GB SKUs and the A57 512 GB
 * Awesome Lilac SKU have no page price but Toko lists them as ARCHIVED (with a price), so they are unpriced on the
 * buy page, not absent from Toko. There is no per-device trade-in quote for this storefront: be_fr IS in the buy
 * pages' newHybrisGpvTradein list, but GPV sku-devices bel/be_fr answers 404 (StorePromoDetailsNotFound) and
 * gbr/be_fr answers 404 too; the Belgian price map is served only under bel/be, for the Dutch storefront, so no
 * be_fr trade-in tool is built on it. The buy page still shows a general reprise notice (tradeInText, no headline
 * tradeInDiscountPrice) and a /be_fr/reprise/ page, but the exact amount for one old device only appears inside the
 * checkout's reprise flow, which is not a public read endpoint.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** French query words mapped to slug words. */
export const BE_FR_ALIASES: Readonly<Record<string, string>> = {
  tablette: "tab",
  montre: "watch",
  smartwatch: "watch",
  écouteurs: "buds",
  ecouteurs: "buds",
  casque: "buds",
  oreillettes: "buds",
};

export const BE_FR_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.be_fr, priceTaxIncluded: true, acceptLanguage: "fr-BE,fr;q=0.9,en;q=0.8", aliases: BE_FR_ALIASES, timeoutMs: 60_000 };

export type BeFrSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type BeFrSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type BeFrSkuPage = AemSkuPageProduct;

export class BeFrSamsungService extends AemTokoService {
  constructor(options: BeFrSamsungServiceOptions = {}) {
    super(BE_FR_MARKET, options);
  }
}
