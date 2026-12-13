/**
 * Samsung Lithuania (samsung.com/lt): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are EUR including 21 % VAT (Toko `taxInfos` lt-vat-tax 21). The site's default language is Lithuanian (lt-LT).
 * Family buy pages are listed in top_sitemap.xml (Flip8 as galaxy-flip8, S26, S26 Ultra, Fold7, Flip7); the Galaxy A57 5G
 * family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml, under the galaxy-a series, so
 * getProduct finds it through the family index after the flat URL's 404).
 * The Galaxy Flip8 is 1,309 € / promo 1,199 € at 256 GB and 1,509 € / promo 1,399 € at 512 GB, all eight SKUs inStock
 * (Mint, Pink, Graphite, Cream; the model is sold as "Galaxy Flip8", without the Z). The S26 page (group LT_M1/M2) also
 * sells the Galaxy S26+ and Galaxy S26 FE as OPT-015 model options. The S26 is 1,109 € / promo 999 € at 256 GB and
 * 1,309 € / promo 1,179 € at 512 GB in Black, Sky Blue, Cobalt Violet and White, all inStock; Pink Gold and Silver Shadow
 * have no page price and no Toko entry (skeleton) in either size. The S26+ is 1,359 € / promo 1,229 € at 256 GB and
 * 1,559 € / promo 1,399 € at 512 GB in Black, Sky Blue and Cobalt Violet, all inStock; Pink Gold has no page price and no
 * Toko entry in either size. The S26 FE is 799 € / promo 699 € at 128 GB, 899 € / promo 799 € at 256 GB and 1,099 € /
 * promo 999 € at 512 GB in Pistachio, Graphite and Blueberry, all inStock. The S26 Ultra is 1,559 € / promo 1,409 € at
 * 256 GB, 1,759 € / promo 1,589 € at 512 GB and 2,159 € / promo 1,919 € at 1 TB; Black, Sky Blue and Cobalt Violet are
 * priced in all three sizes and White in 256/512 GB only (there is no White 1 TB SKU), all inStock; Pink Gold and Silver
 * Shadow have no page price and no Toko entry in any size. The A57 5G: 8 GB | 128 GB 579 € / promo 489 € and 8 GB |
 * 256 GB 659 € / promo 569 € (all four colours); Awesome Icyblue 256 GB has no promotion price in Toko (its page promo
 * equals the 659 € list price), and there is no 512 GB in Lithuania. Its colour axis is OPT-027 (not OPT-031). The A17
 * has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, and its per-SKU pages are listed in
 * im-sitemap.xml in both the plain and /buy/ forms. The A17 5G (SM-A176B) 128 GB per-SKU pages embed a schema.org offer
 * of 249 € (the promotion price), inStock; Toko lists 299 € / promo 249 € inStock. The A17 (LTE, SM-A175F) 128 GB
 * per-SKU pages embed an offer of 209 €, inStock; Toko lists 249.01 € / promo 209 € inStock. There is no 256 GB A17 in
 * Lithuania. The Galaxy Z Flip9 is not sold in Lithuania: both /smartphones/galaxy-flip9/buy/ and
 * /smartphones/galaxy-z-flip9/buy/ are 404s and it appears in no sitemap. There is no trade-in price map: lt is not in
 * the buying tool's newHybrisGpvTradein list and GPV sku-devices ltu/lt and gbr/lt are 404s (StorePromoDetailsNotFound);
 * servicesv2 getTradeInSimpleInfo answers with generic FOXWAY placeholder models at 0.0, no per-device quote. The pages
 * only carry a headline trade-in amount (tradeInDiscountPrice 805 € on the Flip8 page, 885 € on the S26 Ultra page,
 * 259 € on the A57 page; the S26 page has no tradeInDiscountPrice) and the trade-in text ("sutaupyti iki 665 € ... 60–150 €"
 * on Flip8/S26/S26 Ultra, "Sutaupykite iki 259€ su grąžinimu." on A57), with the trade-in service named Atpirkimas.
 * Instalments (EIP) are 24 months at 0 % on Flip8/S26/S26 Ultra and A57.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Lithuanian query words mapped to slug words. */
export const LT_ALIASES: Readonly<Record<string, string>> = {
  "planšetė": "tab",
  "laikrodis": "watch",
  "ausinės": "buds",
};

export const LT_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.lt, priceTaxIncluded: true, acceptLanguage: "lt-LT,lt;q=0.9,en;q=0.8", aliases: LT_ALIASES, timeoutMs: 60_000 };

/** LT has no trade-in quote tool: the site entry must stay `none` (checked 2026-12-12, GPV ltu/lt and gbr/lt are 404s). */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type _Assert<T extends true> = T;
type _LtTradeInKind = typeof AEM_TOKO_SITES.lt.tradeIn extends { readonly kind: infer K } ? K : never;
type _LtTradeInIsNone = _Assert<_Equal<_LtTradeInKind, "none">>;

export type LtSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type LtSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type LtSkuPage = AemSkuPageProduct;

export class LtSamsungService extends AemTokoService {
  constructor(options: LtSamsungServiceOptions = {}) {
    super(LT_MARKET, options);
  }
}
