/**
 * Samsung Jordan, English version (samsung.com/levant): AEM buy pages, per-SKU product pages and Toko Commerce
 * (api.shop.samsung.com). Prices are JOD as listed on the store: Toko `taxInfos` is empty on every priced SKU
 * found and `vatEligible` is false, and no VAT rate is stated on the live pages or in the launch-offer terms, so
 * no VAT rate is evidenced and `priceTaxIncluded` is false (the CA precedent for an empty `taxInfos`). The
 * default language is English (en-JO). The Arabic mirror at /levant_ar/ carries identical data (the same 25
 * S26 SKUs with no price on either page, the same four S26 Ultra 256 GB SKUs at 999 JOD with the same stock;
 * only the BC_GROUP groupIds differ: S26 14735 vs 14746, S26 Ultra 14775 vs 14780, A57 15249 vs 15250,
 * A37 15257 vs 15258), so the service uses /levant/ and the Arabic mirror is a separate market, not a second source.
 * The AEM siteCode in the page JSON is "levant" but the Toko store code is "jo" (the n_africa/ma precedent):
 * `.../v2/levant_ar/products` is a 503 DNS failure, `.../v2/levant/products` a 403 on the levant_ar run and a 503
 * on the levant run, and the p1-smi CDN host a 400 InvalidResourceError for levant, while `.../v2/jo/products`
 * answers 200; GPV also names Store_id: jo. The buy pages' bcNewHyvStoreDomain is api.shop.samsung.com and
 * newBcStoreDomain is shop.samsung.com; the cart links point at shop.samsung.com/jo_ar/. Family buy pages are
 * listed in top_sitemap.xml (S26, S26 Ultra, S25, S25 Ultra, Flip5, Flip7, Flip7 FE, Fold7 and older families);
 * the Galaxy A57 5G / A36 5G / A56 5G / A37 5G buy pages sit under the series path /smartphones/galaxy-a/.../buy/
 * and are listed in im-sitemap.xml, as are the per-SKU pages. The Galaxy S26 page (group 14735) sells 25 SKUs and
 * carries NO price at all: S26, S26+ and S26 FE are all unpriced on the page, and Toko carries no entry for any of
 * them (codeless entries, not ARCHIVED). The S26 Ultra (group 14775) prices only 256 GB at 999 JOD: Cobalt Violet
 * inStock, Black outOfStock, Pink Gold inStock, Silver Shadow inStock; Sky Blue and White 256 GB and every 512 GB /
 * 1 TB SKU are unpriced on the page and have no Toko entry. The A57 5G (group 15249) prices 256 GB|8 GB at 409 JOD
 * (all four colours inStock) and 256 GB|12 GB at 459 JOD (Light Blue, Gray and Violet inStock; Dark Blue unpriced);
 * 128 GB and 512 GB are unpriced throughout. The A37 5G (group 15257) prices 128 GB|8 GB at 315 JOD and
 * 256 GB|8 GB at 365 JOD (inStock); A36 5G and A56 5G carry no price at all, as do S25, Flip5, Flip7, Flip7 FE and
 * Fold7. The S25 Ultra (group 13005) prices 256 GB at 699 JOD (Titanium Black and Titanium Jetblack inStock) and
 * 1 TB Titanium Whitesilver at 899 JOD with promotion 830 JOD. The A17 5G and A17 (4G) have no family buy page at
 * all (404) and are sold only through per-SKU pages whose schema.org Product has a sku but no offer, and Toko
 * carries no entry for their codes. The S26 FE has no family buy page either: it is sold as an OPT-015 model
 * option of the galaxy-s26 page (unpriced) and through per-SKU pages with no offer. The Galaxy Z Flip8, Galaxy Z
 * Flip9 and Galaxy Z Fold8 are not sold in Jordan at all: their family /buy/ pages are 404 (the Flip8/Fold8
 * per-SKU buy URLs listed in im-sitemap.xml 301-redirect to those 404 family buy pages), Flip9's landing page is
 * 404, and the Flip8/Fold8 marketing landing pages answer 200 with no buy page; the newest Flip with a buy page is
 * the Flip7 (group 13774, 8 SKUs, all unpriced). There is no trade-in price map: levant is not in the buying
 * tool's newHybrisGpvTradein list and GPV sku-devices jor/jo is a 404 (TradeInDeviceNotFound) on the levant_ar run
 * and on retries, a 403 Access Denied once on the levant run, and gbr/jo a 403 then a 404, and
 * p1.ecom.samsung.com/v1/exchange/api/jor/trade-in/sku-devices/jo a 404 (TradeInDeviceNotFound); the pages only
 * carry the general Samsung Trade-in program text (tradeinUse N, no tradeInText or tradeInDiscountPrice). The
 * market declares this absence as `tradeIn: { kind: "none", ... }` on its site entry (site.ts), so the type
 * system, not just prose, records that Jordan has no trade-in quote tool. Instalments (EIP) are 36 months at 0 %
 * on S26 / S26 Ultra (Toko lowestInstallmentAmount 27.75 JOD on the 999 JOD Ultra); the A57 and A37 pages have
 * eipUse N (the A37 page's eipMonth is 36 here, unlike the Arabic mirror's 24). Akamai intermittently 403s
 * individual levant URLs (the Flip8 landing page answered 403 twice before 200 on a retry; GPV jor/jo answered
 * 403 once before 404s); a retry answers 200/404.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** English is the store's own language, so there are no query-word aliases to map. */
export const LEVANT_ALIASES: Readonly<Record<string, string>> = {};

export const LEVANT_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.levant, priceTaxIncluded: false, acceptLanguage: "en-JO,en;q=0.9", aliases: LEVANT_ALIASES, timeoutMs: 60_000 };

export type LevantSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type LevantSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type LevantSkuPage = AemSkuPageProduct;

export class LevantSamsungService extends AemTokoService {
  constructor(options: LevantSamsungServiceOptions = {}) {
    super(LEVANT_MARKET, options);
  }
}
