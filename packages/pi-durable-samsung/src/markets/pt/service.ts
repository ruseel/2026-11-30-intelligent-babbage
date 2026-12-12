/**
 * Samsung Portugal (samsung.com/pt): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are EUR including 23 % VAT (Toko `taxInfos` pt-vat-tax 23) plus an absolute pt-copyright-tax of 15 EUR on
 * every priced SKU. The site's default language is Portuguese (pt-PT). Family buy pages are listed in top_sitemap.xml
 * (Flip8, S26, S26 Ultra); the Galaxy A57 5G family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in
 * im-sitemap.xml, under the galaxy-a series page). BC_GROUP groupName values are store codes (PT_B8_New, PT_M1/M2,
 * PT_A57, PT_M3 — the S26 Ultra code is shared with Romania), not model names.
 * The Galaxy Z Flip8 is 1.349,90 € at 256 GB (all four colours, inStock) and 1.549,90 € at 512 GB; every SKU carries a
 * promotion price (949,90 € / 999,90 € at 256 GB, 1.199,90 € / 1.249,90 € at 512 GB). The galaxy-s26 page sells three
 * models as OPT-015 options: Galaxy S26 (256 GB 1.139,90 € / promo 849,90 € or 829,90 €, 512 GB 1.339,90 € / promo
 * 929,90 € or 899,90 €; Azul and Branco have no page price and no Toko entry, so they are genuinely unpriced — their
 * per-SKU pages embed JSON-LD ghost offers that must not be cited as prices), Galaxy S26+ (only Preto is priced:
 * 256 GB 1.399,90 € / promo 1.099,90 €, 512 GB 1.599,90 € / promo 1.199,90 €; Violeta 256 GB has no page price but
 * Toko lists it ARCHIVED at 1.399,90 € / promo 1.099,90 € outOfStock, so it is "no price on the buy page", not
 * "not sold"), and Galaxy S26 FE (256 GB 899,90 € / promo 699,90 € in Pistácio, Grafite and Azul escuro; 512 GB
 * Grafite and Azul escuro 1.099,90 € / promo 899,90 €; Pistácio 512 GB has no page price and no Toko entry; there
 * is no 128 GB S26 FE in Portugal and no family buy page for it). The Galaxy S26 Ultra page sells all 18 SKUs:
 * 256 GB 1.599,90 € / promo 1.199,90 € or 1.149,90 €, 512 GB 1.799,90 € / promo 1.299,90 € or 1.249,90 €, 1 TB
 * 2.199,90 € / promo 1.599,90 € or 1.549,90 €; Azul 1 TB is outOfStock, the rest inStock. The Galaxy A57 5G:
 * 128 GB 599,90 € / promo 469,90 € (Azul Escuro and Cinzento outOfStock, Violeta inStock, Azul Claro has no page
 * price and no Toko entry), 256 GB 699,89 € / promo 529,90 € (all four colours, inStock), 512 GB has no page price
 * and no Toko entry for any colour. Its colour axis is OPT-027 (not OPT-031) and its colour names are Azul Escuro,
 * Cinzento, Azul Claro and Violeta.
 * The Galaxy A17 is sold in Portugal as Galaxy A17 (LTE), model SM-A175F — not "A17 5G" (ES/RO sell the 5G
 * SM-A176B). It has no family buy page (404); its per-SKU pages are listed in im-sitemap.xml in both the plain and
 * /buy/ forms. The 128 GB variants embed a schema.org offer (Preto 199,90 €, Cinzento and Azul claro 179,90 €,
 * all outOfStock); Toko lists only Preto (269,90 € / promo 199,90 €, outOfStock) and answers skeleton entries for
 * the other two. The 256 GB variants embed an offer of 279,90 € inStock and Toko lists them (439,90 € / promo
 * 279,90 €, inStock). The Galaxy Z Flip9 is not sold in Portugal: its /buy/ page is a 404 and it appears in no
 * sitemap. There is no trade-in price map: pt is not in the buying tool's newHybrisGpvTradein list and GPV
 * sku-devices prt/pt and gbr/pt are 404s; the pages only carry a headline trade-in amount (tradeInDiscountPrice
 * 700 € on the Flip8 / S26 / S26 Ultra pages, 500 € on the A57 page) and the S26 page's trade-in promotion text
 * ("Consiga até 743 € ao trocar um dispositivo elegível!"), with no per-device quote.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Portuguese query words mapped to slug words. */
export const PT_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  relógio: "watch",
  smartwatch: "watch",
  auriculares: "buds",
  auricular: "buds",
  auscultadores: "buds",
};

export const PT_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.pt, priceTaxIncluded: true, acceptLanguage: "pt-PT,pt;q=0.9,en;q=0.8", aliases: PT_ALIASES, timeoutMs: 60_000 };

/** PT has no trade-in quote tool: the site entry must stay `none` (checked 2026-12-12, GPV prt/pt and gbr/pt are 404s). */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type _Assert<T extends true> = T;
type _PtTradeInKind = typeof AEM_TOKO_SITES.pt.tradeIn extends { readonly kind: infer K } ? K : never;
type _PtTradeInIsNone = _Assert<_Equal<_PtTradeInKind, "none">>;

export type PtSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type PtSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type PtSkuPage = AemSkuPageProduct;

export class PtSamsungService extends AemTokoService {
  constructor(options: PtSamsungServiceOptions = {}) {
    super(PT_MARKET, options);
  }
}
