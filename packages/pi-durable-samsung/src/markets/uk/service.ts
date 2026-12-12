/**
 * Samsung UK (samsung.com/uk): AEM buy pages, per-SKU product pages, Toko Commerce (api.shop.samsung.com) and the GPV
 * trade-in price map. Prices are GBP including 20 % VAT (Toko `taxInfos` uk-vat-tax 20, plus uk-weee-tax 0). Flagships
 * (S26, S26 Ultra, Z Flip8, Z Fold8) have a family /buy/ page with BC_GROUP, listed in top_sitemap.xml; Galaxy A families
 * sit under the series page (/smartphones/galaxy-a/galaxy-a57-5g/buy/) and some models are sold from per-SKU pages only.
 * The S26 FE is sold as an OPT-015 option of the galaxy-s26 page. The UK GPV price map serves `discount_range` {min, max}
 * (max = the maximum credit, equal to `estimated_discount.total`), not JP's condition tiers.
 */
import { SamsungLookupError } from "../../core/errors.ts";
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { queryTokens } from "../../platforms/aem-toko/families.ts";
import { getSkuDevices, isGpvSite, type GpvSkuDevice } from "../../platforms/aem-toko/gpv-exchange.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** English query words that differ from slug words. */
export const EN_UK_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  earbuds: "buds",
};

export const UK_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.uk, priceTaxIncluded: true, acceptLanguage: "en-GB,en;q=0.9", aliases: EN_UK_ALIASES, timeoutMs: 60_000 };

export type UkTradeInDevices = {
  siteCode: string;
  /** The Samsung.com SKU (…EUB) the credit applies to. */
  sku: string;
  /** When the exchange API answered (ISO). */
  fetchedAt: string;
  /** Devices in the whole price map. */
  total: number;
  /** Devices matching `query` (all of them when there is none). */
  matched: number;
  /** Brands in the price map, to retry a query that matched nothing. */
  brands: string[];
  /** Best match first (shortest model name, so "iPhone 15 Pro" ranks Pro before Pro Max), or highest credit first without a query; at most `limit`. */
  devices: GpvSkuDevice[];
};

export type UkSamsungServiceOptions = AemTokoServiceOptions;

/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type UkSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type UkSkuPage = AemSkuPageProduct;

export class UkSamsungService extends AemTokoService {
  constructor(options: UkSamsungServiceOptions = {}) {
    super(UK_MARKET, options);
  }

  /**
   * Trade-in credit toward `sku` for the old devices Samsung UK accepts, from the GPV sku-devices price map.
   * `estimated_discount.total` is the maximum credit (`discount_range.max`); `discount_range.min` is the floor for a
   * device in the worst accepted condition. The map has no per-condition tiers: do not quote good / fair figures.
   */
  async getTradeInDevices(sku: string, opts: { query?: string; limit?: number; signal?: AbortSignal } = {}): Promise<UkTradeInDevices> {
    const code = sku.trim().toUpperCase();
    const site = this.site;
    if (!isGpvSite(site)) throw new SamsungLookupError("no_data", `${site.siteCode} has no GPV trade-in exchange`);
    const { value: all, fetchedAt } = await this.cached("live", `sku-devices:${code}`, "live", () => getSkuDevices(this.http, site, code), opts.signal);
    const tokens = opts.query ? queryTokens(opts.query, EN_UK_ALIASES) : [];
    if (opts.query && !tokens.length) throw new SamsungLookupError("no_data", `Query "${opts.query}" has no device words`);
    const compact = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[^a-z0-9]+/g, "");
    const matches = tokens.length
      ? all.filter((d) => tokens.every((t) => compact(`${d.brand} ${d.name} ${d.memory}`).includes(t))).sort((a, b) => extraLength(a) - extraLength(b) || b.estimated_discount.total.amount - a.estimated_discount.total.amount)
      : [...all].sort((a, b) => b.estimated_discount.total.amount - a.estimated_discount.total.amount);
    return {
      siteCode: this.site.siteCode,
      sku: code,
      fetchedAt: new Date(fetchedAt).toISOString(),
      total: all.length,
      matched: matches.length,
      brands: [...new Set(all.map((d) => d.brand))],
      devices: matches.slice(0, opts.limit ?? 20),
    };
  }
}

/** Name length without the storage size, so 1TB and 256GB variants of one model tie. */
const extraLength = (d: GpvSkuDevice) => d.name.replace(d.memory, "").trim().length;
