/**
 * Samsung UK (samsung.com/uk): AEM buy pages, per-SKU product pages, Toko Commerce (api.shop.samsung.com) and the GPV
 * trade-in price map. Prices are GBP including 20 % VAT (Toko `taxInfos` uk-vat-tax 20, plus uk-weee-tax 0). Flagships
 * (S26, S26 Ultra, Z Flip8, Z Fold8) have a family /buy/ page with BC_GROUP, listed in top_sitemap.xml; Galaxy A families
 * sit under the series page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) and some models are sold from per-SKU pages only.
 * The S26 FE is sold as an OPT-015 option of the galaxy-s26 page. The UK GPV price map serves `discount_range` {min, max}
 * (max = the maximum credit, equal to `estimated_discount.total`), not JP's condition tiers.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { ExchangeAPI, rangeExchangeDeviceSchema, type RangeExchangeDevice, type ExchangeDevices, type ExchangeQuery } from "../../platforms/aem-toko/exchange-api.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** English query words that differ from slug words. */
export const EN_UK_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  earbuds: "buds",
};

export const UK_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.uk, priceTaxIncluded: true, acceptLanguage: "en-GB,en;q=0.9", aliases: EN_UK_ALIASES, timeoutMs: 60_000 };

export type UkTradeInDevices = ExchangeDevices<RangeExchangeDevice>;

export type UkSamsungServiceOptions = AemTokoServiceOptions;

/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type UkSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type UkSkuPage = AemSkuPageProduct;

export class UkSamsungService extends AemTokoService {
  readonly #exchange: ExchangeAPI<RangeExchangeDevice>;

  constructor(options: UkSamsungServiceOptions = {}) {
    super(UK_MARKET, options);
    this.#exchange = new ExchangeAPI({
      http: this.http, site: AEM_TOKO_SITES.uk, deviceSchema: rangeExchangeDeviceSchema, aliases: EN_UK_ALIASES,
      cached: (key, load, signal) => this.cached("live", key, "live", load, signal),
    });
  }

  /**
   * Trade-in credit toward `sku` for the old devices Samsung UK accepts, from the GPV sku-devices price map.
   * `estimated_discount.total` is the maximum credit (`discount_range.max`); `discount_range.min` is the floor for a
   * device in the worst accepted condition. The map has no per-condition tiers: do not quote good / fair figures.
   */
  getTradeInDevices(sku: string, opts: ExchangeQuery = {}): Promise<UkTradeInDevices> {
    return this.#exchange.getTradeInDevices(sku, opts);
  }
}
