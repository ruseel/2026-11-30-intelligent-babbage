/**
 * Samsung Kazakhstan (samsung.com/kz_ru): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are KZT including 16 % VAT (Toko `taxInfos` kz-vat-tax 16). The site's default language is Russian (ru-KZ):
 * the Russian pages live under /kz_ru/ (lang="ru-KZ") and the Kazakh mirror under /kz_kz/ (lang="kk-KZ") carries
 * identical data (Flip8 BC_GROUP price None on both, tradeInDiscountPrice 500000 on both), so the service uses /kz_ru/.
 * The AEM siteCode in the page JSON is "kz_ru", but the Toko store code is "kz": both
 * api.shop.samsung.com/tokocommercewebservices/v2/kz/products and .../v2/kz_ru/products answer identically, and GPV
 * names Store_id: kz, so AEM_TOKO_SITES.kz uses siteCode "kz" with pageRoot /kz_ru/.
 * Family buy pages are listed in top_sitemap.xml (Flip8, S26, S26 Ultra, Fold8, Fold8 Ultra, Flip7, Flip7 FE, Flip6);
 * the Galaxy A57 5G family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml, under the
 * galaxy-a series, so getProduct finds it through the family index after the flat URL's 404) and carries prices.
 * The S26 page (group M12) also sells the Galaxy S26+ and Galaxy S26 FE as OPT-015 model options. The Galaxy Z Flip8
 * has NO online price anywhere: its BC_GROUP carries no price for any of its 8 SKUs and Toko answers skeleton entries
 * (no code, price or stock) for all 8. The S26 is 617,990 ₸ at 256 GB (all six colours) and 737,990 ₸ at 512 GB, except
 * Pink Gold 512 GB (SM-S942BZDQSKZ), which has no page price while Toko lists it ARCHIVED 737,990 ₸ outOfStock. The S26+
 * is priced on the page in only 4 SKUs, all outOfStock (Pink Gold 256 GB 724,990 ₸, Cobalt Violet 256 GB 724,990 ₸,
 * Black 512 GB 844,990 ₸, Pink Gold 512 GB 844,990 ₸); every other S26+ SKU has
 * no page price and Toko lists it ARCHIVED (724,990/844,990 ₸, outOfStock). The S26 FE is 429,990 ₸ / promo 399,990 ₸
 * at 128 GB and 489,990 ₸ / promo 459,990 ₸ at 256 GB (Graphite inStock in both sizes; Pistachio 128 GB outOfStock);
 * Blueberry 128/256 GB and Pistachio 256 GB have no page price and no Toko entry. The S26 Ultra is 879,990 ₸ at
 * 256 GB, 999,990 ₸ at 512 GB and 1,179,990 ₸ at 1 TB, with no promotion price anywhere; 1 TB SKUs are preOrder or
 * outOfStock. The A57 5G: 8 GB | 128 GB 309,990 ₸ / promo 259,990 ₸ and 8 GB | 256 GB 339,990 ₸ / promo 279,990 ₸ (all
 * four colours); there is no 512 GB and no 12 GB RAM in Kazakhstan. The A17 has no family buy page at all:
 * /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, and its per-SKU pages carry a schema.org Product with a sku but
 * no offer. Toko lists four of its codes ARCHIVED (128 GB 139,990 ₸, 256 GB 169,990 ₸, all outOfStock) and has no
 * entry for Black 128 GB (SM-A175FZKCSKZ) or Light Blue 128 GB (SM-A175FLBCSKZ). The S26 FE per-SKU pages carry no
 * schema.org Product at all (only WebPage/BreadcrumbList/FAQPage), so getSkuPage for an S26 FE code is no_data.
 * The Galaxy Z Flip9 is not sold in Kazakhstan: its /buy/ page is a 404 and it appears in no sitemap. There is no
 * trade-in price map: kz is not in the buying tool's newHybrisGpvTradein list and GPV sku-devices kaz/kz and gbr/kz
 * are 404s (TradeInDeviceNotFound / StorePromoDetailsNotFound); the pages only carry a headline trade-in amount
 * (tradeInDiscountPrice 500,000 ₸ on the Flip8 / S26 / S26 Ultra pages, with tradeInText
 * "От 40 000 ₸ за любое устройство, включая разбитые" on Flip8/S26 and "Обменяйте старый смартфон" on S26 Ultra/A57;
 * the A57 page has no tradeInDiscountPrice) and the trade-in service name (Трейд-ин), with no per-device quote.
 * Instalments (EIP) are 24 months at 0 % on Flip8/S26/S26 Ultra and 6 months at 0 % on A57.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Russian query words mapped to slug words. */
export const KZ_ALIASES: Readonly<Record<string, string>> = {
  "флип": "flip",
  "планшет": "tab",
  "часы": "watch",
  "наушники": "buds",
};

export const KZ_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.kz, priceTaxIncluded: true, acceptLanguage: "ru-KZ,ru;q=0.9,kk;q=0.8,en;q=0.7", aliases: KZ_ALIASES, timeoutMs: 60_000 };

export type KzSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type KzSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type KzSkuPage = AemSkuPageProduct;

export class KzSamsungService extends AemTokoService {
  constructor(options: KzSamsungServiceOptions = {}) {
    super(KZ_MARKET, options);
  }
}
