/**
 * Samsung Slovakia (samsung.com/sk): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are EUR including 23 % VAT (Toko `taxInfos` sk-vat-tax 23). The site's default language is Slovak (sk-SK).
 * Family buy pages are listed in top_sitemap.xml (Galaxy Z Flip8 as galaxy-z-flip8, S26, S26 Ultra, Fold8); the Galaxy
 * A57 5G family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml, under the galaxy-a
 * series, so getProduct finds it through the family index after the flat URL's 404).
 * Checked 2026-12-12 (raw captures; samsung.com answered Akamai 403 to this VM on 2026-12-14, so the live re-check is
 * still owed). The Galaxy Z Flip8 is 1,329 € / promo 1,249 € at 256 GB and 1,539 € / promo 1,469 € at 512 GB, all eight
 * SKUs inStock (Mint, Pink, Graphite, Cream). The S26 page (group SK_M1/M2) also sells the Galaxy S26+ and Galaxy S26 FE
 * as OPT-015 model options. The S26 is 1,129 € / promo 1,069 € at 256 GB in Black (inStock), Sky Blue and White (both
 * outOfStock); Pink Gold, Silver Shadow and Cobalt Violet have no page price and no Toko entry at 256 GB. At 512 GB the
 * S26 is 1,329 € / promo 1,279 € in all six colours, inStock. The S26+ is 1,379 € / promo 1,299 € at 256 GB in Black,
 * Sky Blue, Silver Shadow, Cobalt Violet and White (all outOfStock; Pink Gold has no page price and no Toko entry) and
 * 1,589 € / promo 1,509 € at 512 GB in all six colours, inStock. The S26 FE is 799 € / promo 759 € at 128 GB in
 * Pistachio, Graphite and Blueberry, inStock, and 899 € / promo 854 € at 256 GB in Pistachio and Graphite, inStock;
 * Blueberry 256 GB has no page price and no Toko entry, and there is no 512 GB S26 FE in Slovakia. The S26 Ultra is
 * 1,589 € / promo 1,499 € at 256 GB and 1,789 € / promo 1,699 € at 512 GB in all six colours, inStock, and 2,199 € /
 * promo 2,099 € at 1 TB in Black, Silver Shadow, Cobalt Violet and White, inStock; Pink Gold and Sky Blue 1 TB have no
 * page price and no Toko entry. The A57 5G: 8 GB | 128 GB 589 € / promo 559 € and 8 GB | 256 GB 679 € / promo 645 €
 * in all four colours; Awesome Navy and Awesome Gray are inStock in both sizes, Awesome Icyblue and Awesome Lilac are
 * outOfStock in Toko in both sizes (the Icyblue 256 GB buy page itself says inStock), and Awesome Navy 512 GB
 * (SM-A576BDBHEUE) has no page price and no Toko entry. Its colour axis is OPT-027 (not OPT-031), and its colour names
 * are the English Awesome Navy / Awesome Gray / Awesome Icyblue / Awesome Lilac. The A17 has no family buy page at all:
 * /smartphones/galaxy-a/galaxy-a17-5g/buy/ and /smartphones/galaxy-a/galaxy-a17/buy/ are 404s, and its per-SKU pages are
 * listed in im-sitemap.xml in both the plain and /buy/ forms. The A17 5G (SM-A176B) 128 GB Black per-SKU page embeds a
 * schema.org offer of 309 €, inStock, and Toko lists 309 € with no promotion price, inStock; Blue is 309 € outOfStock
 * and Gray has no page offer and no Toko entry. The A17 LTE (SM-A175F) 128 GB per-SKU pages embed no offer and Toko has
 * no entry for them. There is no 256 GB A17 in Slovakia. The Galaxy Z Flip9 is not sold in Slovakia: both
 * /smartphones/galaxy-flip9/buy/ and /smartphones/galaxy-z-flip9/buy/ are 404s and it appears in no sitemap. There is no
 * trade-in price map: sk is not in the buying tool's newHybrisGpvTradein list and GPV sku-devices svk/sk and gbr/sk are
 * 404s (Resource not found). The pages only carry a headline trade-in amount (tradeInDiscountPrice 705 € on the Flip8,
 * S26, S26 Ultra and Fold8 pages; the A57 page has none) and the trade-in text ("Odpredaj nám svoje staré zariadenie a
 * ušetri" on Flip8/S26/S26 Ultra/Fold8, "Odpredaj nám svoje staré zariadenie a ušetri!" on A57); tradeinUse is "Y" only
 * on the Flip8 page and "N" on the S26, S26 Ultra, Fold8 and A57 pages.
 * Instalments (EIP) are 24 months at 0 % on Flip8/S26/S26 Ultra and A57.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Slovak query words mapped to slug words. */
export const SK_ALIASES: Readonly<Record<string, string>> = {
  "tablet": "tab",
  "hodinky": "watch",
  "slúchadlá": "buds",
};

export const SK_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.sk, priceTaxIncluded: true, acceptLanguage: "sk-SK,sk;q=0.9,en;q=0.8", aliases: SK_ALIASES, timeoutMs: 60_000 };

/** SK has no trade-in quote tool: the site entry must stay `none` (checked 2026-12-12, GPV svk/sk and gbr/sk are 404s). */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type _Assert<T extends true> = T;
type _SkTradeInKind = typeof AEM_TOKO_SITES.sk.tradeIn extends { readonly kind: infer K } ? K : never;
type _SkTradeInIsNone = _Assert<_Equal<_SkTradeInKind, "none">>;

export type SkSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type SkSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type SkSkuPage = AemSkuPageProduct;

export class SkSamsungService extends AemTokoService {
  constructor(options: SkSamsungServiceOptions = {}) {
    super(SK_MARKET, options);
  }
}
