/**
 * Samsung Japan (samsung.com/jp): AEM buy pages, Toko Commerce (api.shop.samsung.com) and the GPV trade-in price map.
 * Prices are JPY, tax included. Carrier SKUs (docomo, au, SoftBank, Rakuten Mobile) are on the page without a price.
 */
import { AemTokoService, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { ExchangeAPI, conditionExchangeDeviceSchema, type ConditionExchangeDevice, type ExchangeDevices, type ExchangeQuery } from "../../platforms/aem-toko/exchange-api.ts";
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

export type JpTradeInDevices = ExchangeDevices<ConditionExchangeDevice>;

export type JpSamsungServiceOptions = AemTokoServiceOptions;

export class JpSamsungService extends AemTokoService {
  readonly #exchange: ExchangeAPI<ConditionExchangeDevice>;

  constructor(options: JpSamsungServiceOptions = {}) {
    super(JP_MARKET, options);
    this.#exchange = new ExchangeAPI({
      http: this.http, site: AEM_TOKO_SITES.jp, deviceSchema: conditionExchangeDeviceSchema, aliases: JA_ALIASES,
      cached: (key, load, signal) => this.cached("live", key, "live", load, signal),
    });
  }

  /**
   * Trade-in credit toward `sku` for the old devices Samsung Japan accepts, from the GPV sku-devices price map.
   * `estimated_discount.total` is the maximum credit (`discount_range.upto`); `discount_range` gives the lower tiers good / fair, and recycle.
   */
  getTradeInDevices(sku: string, opts: ExchangeQuery = {}): Promise<JpTradeInDevices> {
    return this.#exchange.getTradeInDevices(sku, opts);
  }
}
