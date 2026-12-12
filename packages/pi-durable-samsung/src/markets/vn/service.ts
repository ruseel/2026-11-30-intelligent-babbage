/**
 * Samsung Vietnam (samsung.com/vn): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are VND including 8 % VAT (Toko `taxInfos` vn-vat-tax-new-8% 8). Family buy pages are listed in
 * top_sitemap.xml; the Galaxy A57 5G buy page is the exception, listed in im-sitemap.xml instead. Its buy page sits
 * at /smartphones/galaxy-a57/buy/ (groupId 15372), so the crawler finds it; it is also reachable through its
 * per-SKU pages. The A17 5G has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, and
 * it is sold only from per-SKU pages (Gray, Black and Blue 128 GB 5.189.000 ₫, outOfStock in the schema.org offer;
 * Blue 256 GB 7.490.000 ₫, Gray 256 GB 10.190.000 ₫, also outOfStock). Toko lists no A17 code at all, so A17 SKUs
 * have a page offer but no live fields. The S26 FE is sold as an OPT-015 model option of the galaxy-s26 page
 * (128 GB 18.990.000 ₫, 256 GB 21.990.000 ₫; the 512 GB Graphite SKU has no page price and no Toko entry), while
 * the S26 256 GB is 33.990.000 ₫ (Vàng Hồng and Bạc Shadow have no page price and no Toko entry) and its 512 GB is
 * 39.990.000 ₫ (Vàng Hồng 512 GB outOfStock). The S26+ 256 GB is 29.990.001 ₫ (Bạc Shadow has no page price) and
 * only its Bạc Shadow 512 GB SKU has a price (35.990.000 ₫). The Flip8 is 31.990.000 ₫ at 256 GB and 37.990.000 ₫
 * at 512 GB, all eight SKUs priced and in stock. The A57 5G is 13.490.280 ₫ list / 12.990.000 ₫ promotion at
 * 128 GB and 15.490.440 ₫ list / 14.990.000 ₫ promotion at 256 GB (8 GB RAM); the 256 GB 12 GB RAM SKUs have no
 * price at all; the colour axis is OPT-027. There is no trade-in price map: vn is not in the buying tool's
 * newHybrisGpvTradein list and GPV sku-devices vnm/vn (Resource not found) and gbr/vn (StorePromoDetailsNotFound)
 * are 404s; the pages only carry a general Thu Cũ Đổi Mới notice (Flip8: "Đừng bỏ lỡ ưu đãi đến 3 triệu khi thu
 * cũ đổi mới", tradeInDiscountPrice 21.250.000).
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Vietnamese query words mapped to slug words. */
export const VN_ALIASES: Readonly<Record<string, string>> = {
  "đồng hồ": "watch",
  "máy tính bảng": "tab",
  "tai nghe": "buds",
  "điện thoại gập": "flip",
};

export const VN_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.vn, priceTaxIncluded: true, acceptLanguage: "vi-VN,vi;q=0.9,en;q=0.8", aliases: VN_ALIASES, timeoutMs: 60_000 };

export type VnSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type VnSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type VnSkuPage = AemSkuPageProduct;

export class VnSamsungService extends AemTokoService {
  constructor(options: VnSamsungServiceOptions = {}) {
    super(VN_MARKET, options);
  }
}
