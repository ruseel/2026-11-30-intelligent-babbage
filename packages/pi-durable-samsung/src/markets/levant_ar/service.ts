/**
 * Samsung Jordan, Arabic version (samsung.com/levant_ar): AEM buy pages, per-SKU product pages and Toko Commerce
 * (api.shop.samsung.com). Prices are JOD as listed on the store: Toko `taxInfos` is empty on every priced SKU
 * found and `vatEligible` is false, and no VAT rate is stated on the live pages or in the launch-offer terms, so
 * no VAT rate is evidenced and `priceTaxIncluded` is false (the CA precedent for an empty `taxInfos`). The
 * default language is Arabic (ar-JO, RTL). The English mirror at /levant/ carries identical data (the same 25
 * S26 SKUs with no price on either page, the same four S26 Ultra 256 GB SKUs at 999 JOD with the same stock;
 * only the BC_GROUP groupIds differ: S26 14735 vs 14746, S26 Ultra 14775 vs 14780), so the service uses
 * /levant_ar/ and the English mirror is a separate future market, not a second source.
 * The AEM siteCode in the page JSON is "levant_ar" but the Toko store code is "jo" (the n_africa/ma precedent):
 * `.../v2/levant_ar/products` is a 503 DNS failure, `.../v2/levant/products` a 403, and the p1-smi CDN host a 400
 * InvalidResourceError for levant_ar, while `.../v2/jo/products` answers 200; GPV also names Store_id: jo. The
 * buy pages' bcNewHyvStoreDomain is api.shop.samsung.com and newBcStoreDomain is shop.samsung.com; the cart
 * links point at shop.samsung.com/jo_ar/. Family buy pages are listed in top_sitemap.xml (S26, S26 Ultra, S25,
 * S25 Ultra, Flip5, Flip7, Flip7 FE, Fold7 and older families); the Galaxy A57 5G / A36 5G / A56 5G / A37 5G buy
 * pages sit under the series path /smartphones/galaxy-a/.../buy/ and are listed in im-sitemap.xml, as are the
 * per-SKU pages. The Galaxy S26 page (group 14746) sells 25 SKUs and carries NO price at all: S26, S26+ and S26 FE
 * are all unpriced on the page, and Toko carries no entry for any of them (codeless entries, not ARCHIVED). The
 * S26 Ultra (group 14780) prices only 256 GB at 999 JOD: Cobalt Violet inStock, Black outOfStock, Pink Gold
 * inStock, Silver Shadow inStock; Sky Blue and White 256 GB and every 512 GB / 1 TB SKU are unpriced on the page
 * and have no Toko entry. The A57 5G (group 15250) prices 256 GB|8 GB at 409 JOD (all four colours inStock) and
 * 256 GB|12 GB at 459 JOD (LIGHT BLUE, GRAY and VIOLET inStock; DARK BLUE unpriced); 128 GB and 512 GB are
 * unpriced throughout. The A37 5G prices 128 GB|8 GB at 315 JOD and 256 GB|8 GB at 365 JOD (inStock); A36 5G and
 * A56 5G carry no price at all, as do S25, Flip5, Flip7, Flip7 FE and Fold7. The S25 Ultra prices 256 GB at
 * 699 JOD (Titanium Black and Titanium Jetblack inStock) and 1 TB Titanium Whitesilver at 899 JOD with promotion
 * 830 JOD. The A17 5G and A17 (4G) have no family buy page at all (404) and are sold only through per-SKU pages
 * whose schema.org Product has a sku but no offer, and Toko carries no entry for their codes. The S26 FE has no
 * family buy page either: it is sold as an OPT-015 model option of the galaxy-s26 page (unpriced) and through
 * per-SKU pages with no offer. The Galaxy Z Flip8, Galaxy Z Flip9 and Galaxy Z Fold8 are not sold in Jordan at
 * all: their /buy/ pages and landing pages are 404s and they have zero sitemap entries in im- or top_sitemap.xml;
 * the newest Flip with a buy page is the Flip7 (unpriced) and the Flip6 /buy/ URL answers a generic smartphones
 * page with no BC_GROUP, while Fold6 / S24 / S24 Ultra /buy/ URLs answer 301. There is no trade-in price map:
 * levant_ar is not in the buying tool's newHybrisGpvTradein list and GPV sku-devices jor/jo is a 404
 * (UnknownResourceError), gbr/jo a 403, and p1.ecom.samsung.com/v1/exchange/api/jor/trade-in/sku-devices/jo a
 * 404 (TradeInDeviceNotFound); the pages only carry the general Samsung Trade-in program text (tradeinUse N, no
 * tradeInText or tradeInDiscountPrice). The market declares this absence as `tradeIn: { kind: "none", ... }` on
 * its site entry (site.ts), so the type system, not just prose, records that Jordan has no trade-in quote tool.
 * Instalments (EIP) are 36 months at 0 % on S26 / S26 Ultra (Toko lowestInstallmentAmount 27.75 JOD on the
 * 999 JOD Ultra) and 24 months on A37; the A57 page has eipUse N. Akamai intermittently 403s individual
 * levant_ar URLs (the top_sitemap.xml, an A57 buy page, an A17 per-SKU page); a retry answers 200/404.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Arabic query words mapped to slug words. */
export const LEVANT_AR_ALIASES: Readonly<Record<string, string>> = {
  "فليب": "flip",
  "تابلت": "tab",
  "جهاز لوحي": "tab",
  "ساعة": "watch",
  "ساعة ذكية": "watch",
  "سماعة": "buds",
  "سماعات": "buds",
};

export const LEVANT_AR_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.levant_ar, priceTaxIncluded: false, acceptLanguage: "ar-JO,ar;q=0.9,en;q=0.8", aliases: LEVANT_AR_ALIASES, timeoutMs: 60_000 };

export type LevantArSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type LevantArSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type LevantArSkuPage = AemSkuPageProduct;

export class LevantArSamsungService extends AemTokoService {
  constructor(options: LevantArSamsungServiceOptions = {}) {
    super(LEVANT_AR_MARKET, options);
  }
}
