/**
 * Samsung Taiwan (samsung.com/tw): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are TWD with 5% VAT included (Toko `taxInfos` tw-vat-tax 5 on every SKU; no promotion price runs on any SKU).
 * The site's default language is Traditional Chinese (zh-TW). Family buy pages are listed in top_sitemap.xml (Flip8,
 * S26, S26 Ultra). The Galaxy S26+ and S26 FE have no family buy page (404): they are OPT-015 model options of the
 * galaxy-s26 buy page, and the S26 FE also has per-SKU pages. The Galaxy A57 5G and A17 5G have no family buy page
 * (404) and are sold from per-SKU pages only. There is no Galaxy Z Flip9 in Taiwan: no buy page (404), no sitemap
 * entry. The Galaxy Z Flip8 256 GB is NT$38,900 (櫻花粉, 石墨灰, 奶油白 — 薄荷綠 has no 256 GB SKU) and its 512 GB is
 * NT$44,900 (all four colours), all in stock. The Galaxy S26 256 GB is NT$33,900 (four colours) and its 512 GB is
 * NT$39,900 (six colours; 漫遊藍 and 漫遊金 are preOrder in Toko). The Galaxy S26+ 256 GB is NT$42,900 (four colours)
 * and its 512 GB is NT$48,900 (six colours), all in stock. The Galaxy S26 FE 256 GB|8 GB is NT$25,900 (開心果綠,
 * 藍莓紫, 巧酥黑 — 巧酥黑 is preOrder in Toko); Taiwan sells no 128 GB S26 FE. The Galaxy S26 Ultra 256 GB is
 * NT$49,900 (four colours), its 512 GB is NT$55,900 (six colours; 漫遊金 and 漫遊銀 are preOrder in Toko) and its
 * 1 TB is NT$67,900 (漫遊紫 preOrder, 漫遊黑 and 漫遊金 in stock). The Galaxy A57 5G 256 GB|8 GB is NT$19,990
 * (休閒藍, 雅痞藍, 莫蘭紫), its 256 GB|12 GB is NT$22,490 (all four colours; 休閒藍 is preOrder in Toko) and its
 * 512 GB|12 GB is NT$26,990 (休閒藍 and 雅痞藍 only). The Galaxy A17 5G 128 GB is NT$10,490 with 6 GB RAM and
 * NT$11,490 with 8 GB RAM (逆襲黑, 追浪藍, 快閃灰), all in stock.
 * There is no trade-in price map: TW is not in the buying tool's newHybrisGpvTradein list; GPV sku-devices twn/tw is a
 * 404 (TradeInDeviceNotFound) and gbr/tw a 404 (StorePromoDetailsNotFound). The pages only carry a general
 * trade-in notice (舊換新, up to NT$26,300 off).
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Traditional Chinese query words mapped to slug words. */
export const TW_ALIASES: Readonly<Record<string, string>> = {
  平板: "tab",
  平板電腦: "tab",
  手錶: "watch",
  智能手錶: "watch",
  耳機: "buds",
  耳筒: "buds",
};

export const TW_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.tw, priceTaxIncluded: true, acceptLanguage: "zh-TW,zh;q=0.9,en;q=0.8", aliases: TW_ALIASES, timeoutMs: 60_000 };

export type TwSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type TwSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type TwSkuPage = AemSkuPageProduct;

export class TwSamsungService extends AemTokoService {
  constructor(options: TwSamsungServiceOptions = {}) {
    super(TW_MARKET, options);
  }
}
