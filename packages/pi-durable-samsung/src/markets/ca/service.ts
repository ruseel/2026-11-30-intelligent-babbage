/**
 * Samsung Canada, English store (samsung.com/ca): AEM buy pages, per-SKU product pages and Toko Commerce
 * (api.shop.samsung.com). Prices are CAD before sales tax (`taxInfos` is empty; tax depends on the province).
 * Flagships (S26, S26 Ultra, Z Flip8, Z Fold8) have a family /buy/ page with BC_GROUP; Galaxy A and S FE phones are sold
 * from per-SKU pages only (no BC_GROUP), read here through their schema.org Product.
 * There is no trade-in price map: CA trade-in values are only served by Toko's servicesv2, which robots.txt disallows.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** English query words that differ from slug words. */
export const EN_CA_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  earbuds: "buds",
};

export const CA_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.ca, priceTaxIncluded: false, acceptLanguage: "en-CA,en;q=0.9", aliases: EN_CA_ALIASES, timeoutMs: 45_000 };

export type CaSamsungServiceOptions = AemTokoServiceOptions;

/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type CaSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type CaSkuPage = AemSkuPageProduct;

export class CaSamsungService extends AemTokoService {
  constructor(options: CaSamsungServiceOptions = {}) {
    super(CA_MARKET, options);
  }
}
