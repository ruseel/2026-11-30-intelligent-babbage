/**
 * Samsung Japan (samsung.com/jp): AEM buy pages, Toko Commerce (api.shop.samsung.com) and the GPV trade-in price map.
 * Prices are JPY, tax included. Carrier SKUs (docomo, au, SoftBank, Rakuten Mobile) are on the page without a price.
 */
import { SamsungLookupError } from "../../core/errors.ts";
import { AemTokoService, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { queryTokens } from "../../platforms/aem-toko/families.ts";
import { getSkuDevices, isGpvSite, type GpvSkuDevice } from "../../platforms/aem-toko/gpv-exchange.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Katakana model and brand words as they appear in Japanese queries, mapped to slug and device-name words. */
export const JA_ALIASES: Readonly<Record<string, string>> = {
  ギャラクシー: "galaxy",
  フリップ: "flip",
  フォールド: "fold",
  ウルトラ: "ultra",
  プラス: "plus",
  エッジ: "edge",
  タブレット: "tab",
  タブ: "tab",
  ウォッチ: "watch",
  バッズ: "buds",
  リング: "ring",
  アイフォーン: "iphone",
  アイフォン: "iphone",
  ピクセル: "pixel",
  エクスペリア: "xperia",
  アクオス: "aquos",
  プロ: "pro",
  マックス: "max",
  ミニ: "mini",
};

export const JP_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.jp, priceTaxIncluded: true, acceptLanguage: "ja-JP,ja;q=0.9", aliases: JA_ALIASES, timeoutMs: 60_000 };

export type JpTradeInDevices = {
  siteCode: string;
  /** The Samsung.com SKU (…SJP) the credit applies to. */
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

export type JpSamsungServiceOptions = AemTokoServiceOptions;

export class JpSamsungService extends AemTokoService {
  constructor(options: JpSamsungServiceOptions = {}) {
    super(JP_MARKET, options);
  }

  /**
   * Trade-in credit toward `sku` for the old devices Samsung Japan accepts, from the GPV sku-devices price map.
   * `estimated_discount.total` is the maximum credit (`discount_range.upto`); `discount_range` gives the lower tiers good / fair, and recycle.
   */
  async getTradeInDevices(sku: string, opts: { query?: string; limit?: number; signal?: AbortSignal } = {}): Promise<JpTradeInDevices> {
    const code = sku.trim().toUpperCase();
    const site = this.site;
    if (!isGpvSite(site)) throw new SamsungLookupError("no_data", `${site.siteCode} has no GPV trade-in exchange`);
    const { value: all, fetchedAt } = await this.cached("live", `sku-devices:${code}`, "live", () => getSkuDevices(this.http, site, code), opts.signal);
    const tokens = opts.query ? queryTokens(opts.query, JA_ALIASES) : [];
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
