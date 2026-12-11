/**
 * Samsung China (samsung.com.cn): AEM buy pages and Toko Commerce (p1-smz-api-cdn.shop.samsung.com.cn). Prices are CNY.
 * There is no trade-in price map: samsung.com.cn has no GPV exchange API.
 */
import { AemTokoService, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Chinese product words mapped to slug words. 盖乐世 is Galaxy; 心系天下 is the samsung-w line; 小/大/三折叠 are Flip, Fold, TriFold. */
export const ZH_ALIASES: Readonly<Record<string, string>> = {
  盖乐世: "galaxy",
  三星: "samsung",
  心系天下: "w",
  三折叠: "trifold",
  小折叠: "flip",
  大折叠: "fold",
  平板电脑: "tab",
  平板: "tab",
  手表: "watch",
  耳机: "buds",
  戒指: "ring",
};

export const CN_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.cn, priceTaxIncluded: true, acceptLanguage: "zh-CN,zh;q=0.9", aliases: ZH_ALIASES, timeoutMs: 45_000 };

export type CnSamsungServiceOptions = AemTokoServiceOptions;

export class CnSamsungService extends AemTokoService {
  constructor(options: CnSamsungServiceOptions = {}) {
    super(CN_MARKET, options);
  }
}
