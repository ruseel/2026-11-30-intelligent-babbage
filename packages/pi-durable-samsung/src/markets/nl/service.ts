/**
 * Samsung Netherlands (samsung.com/nl): AEM buy pages, per-SKU product pages, Toko Commerce (api.shop.samsung.com)
 * and the GPV trade-in price map. Prices are EUR including 21 % VAT (Toko `taxInfos` nl-vat-tax 21 plus nl-copy-tax
 * 5.7, absolute). Family buy pages are listed in top_sitemap.xml; the Galaxy A57 5G buy page is the exception,
 * listed in im-sitemap.xml instead. Its buy page sits under the series path /smartphones/galaxy-a/galaxy-a57-5g/buy/
 * (groupId 15212), so the crawler finds it; it is also reachable through its per-SKU pages. The A17 5G has no family
 * buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, and it is sold only from per-SKU pages
 * (Gray 128 GB 299 €, inStock; Blue and Black 128 GB also 299 €). The S26 FE is sold as an OPT-015 model option of
 * the galaxy-s26 page (256 GB 899 €, 128 GB 799 €; S26 256 GB 1.099 €, 512 GB 1.299 €), while the S26+ 256 GB SKUs, the
 * S26+ 512 GB Pink Gold SKU and the A57 512 GB Awesome Lilac SKU have no page price but Toko lists them as ARCHIVED
 * (with a price), so they are unpriced on the buy page, not absent from Toko. The Flip8 is 1.299 € at 256 GB and
 * 1.499 € at 512 GB, all eight SKUs priced and in stock. The A57 5G is 579 € at 128 GB and 659 € at 256 GB; the
 * colour axis is OPT-027. NL is in the buy pages' newHybrisGpvTradein list, and GPV sku-devices nld/nl answers 200
 * (379 devices for SM-F776BZKGEUB). The NL map serves `discount_range` {min, max} like the UK's, but
 * `estimated_discount.exchange_discount` is a single amount (€0 for every device in the live check), not the UK's
 * {min, max}. BC_GROUP groupName values are store codes (NL_B8, NL_M1/M2, NL_A57), not model names.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { ExchangeAPI, fixedExchangeDeviceSchema, type FixedExchangeDevice, type ExchangeDevices, type ExchangeQuery } from "../../platforms/aem-toko/exchange-api.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Dutch query words mapped to slug words. */
export const NL_ALIASES: Readonly<Record<string, string>> = {
  horloge: "watch",
  tablet: "tab",
  oordopjes: "buds",
  koptelefoon: "buds",
};

export const NL_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.nl, priceTaxIncluded: true, acceptLanguage: "nl-NL,nl;q=0.9", aliases: NL_ALIASES, timeoutMs: 60_000 };

export type NlTradeInDevices = ExchangeDevices<FixedExchangeDevice>;

export type NlSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type NlSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type NlSkuPage = AemSkuPageProduct;

export class NlSamsungService extends AemTokoService {
  readonly #exchange: ExchangeAPI<FixedExchangeDevice>;

  constructor(options: NlSamsungServiceOptions = {}) {
    super(NL_MARKET, options);
    this.#exchange = new ExchangeAPI({
      http: this.http, site: AEM_TOKO_SITES.nl, deviceSchema: fixedExchangeDeviceSchema, aliases: NL_ALIASES,
      cached: (key, load, signal) => this.cached("live", key, "live", load, signal),
    });
  }

  /**
   * Trade-in credit toward `sku` for the old devices Samsung Netherlands accepts, from the GPV sku-devices price map.
   * `estimated_discount.total` is the maximum credit (`discount_range.max`); `discount_range.min` is the floor for a
   * device in the worst accepted condition. `estimated_discount.exchange_discount` is a single amount (in the live
   * check €0 for every device), not the UK's {min, max} range. The map has no per-condition tiers: do not quote
   * good / fair figures.
   */
  getTradeInDevices(sku: string, opts: ExchangeQuery = {}): Promise<NlTradeInDevices> {
    return this.#exchange.getTradeInDevices(sku, opts);
  }
}
