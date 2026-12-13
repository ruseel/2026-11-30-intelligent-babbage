/**
 * Samsung Estonia (samsung.com/ee): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are EUR including 24 % VAT (Toko `taxInfos` ee-vat-tax 24). The site's default language is Estonian (et-EE).
 * Family buy pages are listed in top_sitemap.xml (Flip8 as galaxy-flip8, S26, S26 Ultra, Fold7, Flip7); the Galaxy A57 5G
 * family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml, under the galaxy-a series, so
 * getProduct finds it through the family index after the flat URL's 404).
 * The Galaxy Flip8 is 1,339 € / promo 1,229 € at 256 GB and 1,549 € / promo 1,439 € at 512 GB, all eight SKUs inStock
 * (Mint, Pink, Graphite, Cream; the model is sold as "Galaxy Flip8", without the Z). The S26 page (group EE_M1/M2) also
 * sells the Galaxy S26+ and Galaxy S26 FE as OPT-015 model options. The S26 is 1,139 € / promo 1,029 € at 256 GB and
 * 1,339 € / promo 1,209 € at 512 GB in Black, Sky Blue, Cobalt Violet and White, all inStock; Pink Gold and Silver Shadow
 * have no page price and no Toko entry (skeleton) in either size. The S26+ is 1,389 € / promo 1,259 € at 256 GB and
 * 1,599 € / promo 1,439 € at 512 GB in Black, Sky Blue and Cobalt Violet, all inStock; Pink Gold has no page price and no
 * Toko entry in either size. The S26 FE is 819 € / promo 719 € at 128 GB, 919 € / promo 819 € at 256 GB and 1,129 € /
 * promo 1,029 € at 512 GB in Pistachio, Graphite and Blueberry, all inStock. The S26 Ultra is 1,599 € / promo 1,449 € at
 * 256 GB, 1,799 € / promo 1,629 € at 512 GB and 2,209 € / promo 1,969 € at 1 TB; Black, Sky Blue and Cobalt Violet are
 * priced in all three sizes and White in 256/512 GB only (there is no White 1 TB SKU), all inStock; Pink Gold and Silver
 * Shadow have no page price and no Toko entry in any size. The A57 5G: 8 GB | 128 GB 589 € / promo 499 € and 8 GB |
 * 256 GB 679 € / promo 589 € (all four colours); Awesome Icyblue 256 GB has no promotion price in Toko (its page promo
 * equals the 679 € list price), and there is no 512 GB in Estonia. Its colour axis is OPT-027 (not OPT-031). The A17
 * has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, and its per-SKU pages are listed in
 * im-sitemap.xml in both the plain and /buy/ forms. The A17 5G (SM-A176B) 128 GB per-SKU pages embed a schema.org offer
 * of 259 € (the promotion price), inStock; Toko lists 309 € / promo 259 € inStock. The A17 (LTE, SM-A175F) 128 GB
 * per-SKU pages embed an offer of 219 €, inStock; Toko lists 259 € / promo 219 € inStock. There is no 256 GB A17 in
 * Estonia. The Galaxy Z Flip9 is not sold in Estonia: both /smartphones/galaxy-flip9/buy/ and
 * /smartphones/galaxy-z-flip9/buy/ are 404s and it appears in no sitemap. There is no trade-in price map: ee is not in
 * the buying tool's newHybrisGpvTradein list and GPV sku-devices est/ee and gbr/ee are 404s (Resource not found).
 * The pages only carry a headline trade-in amount (tradeInDiscountPrice 805 € on the Flip8 page, 885 € on the S26 Ultra page,
 * 259 € on the A57 page; the S26 page has no tradeInDiscountPrice) and the trade-in text ("Tagasiost kuni 655 € ... 60–150 €"
 * on Flip8/S26/S26 Ultra, "Säästa tagasiostuga koheselt kuni 259€." on A57), with the trade-in service named Tagasiost.
 * Instalments (EIP) are 24 months at 0 % on Flip8/S26/S26 Ultra and A57.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Estonian query words mapped to slug words. */
export const EE_ALIASES: Readonly<Record<string, string>> = {
  "tahvelarvuti": "tab",
  "käekell": "watch",
  "kõrvaklapid": "buds",
};

export const EE_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.ee, priceTaxIncluded: true, acceptLanguage: "et-EE,et;q=0.9,en;q=0.8", aliases: EE_ALIASES, timeoutMs: 60_000 };

/** EE has no trade-in quote tool: the site entry must stay `none` (checked 2026-12-12, GPV est/ee and gbr/ee are 404s). */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type _Assert<T extends true> = T;
type _EeTradeInKind = typeof AEM_TOKO_SITES.ee.tradeIn extends { readonly kind: infer K } ? K : never;
type _EeTradeInIsNone = _Assert<_Equal<_EeTradeInKind, "none">>;

export type EeSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type EeSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type EeSkuPage = AemSkuPageProduct;

export class EeSamsungService extends AemTokoService {
  constructor(options: EeSamsungServiceOptions = {}) {
    super(EE_MARKET, options);
  }
}
