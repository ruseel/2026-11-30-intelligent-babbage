/**
 * Samsung North Africa (samsung.com/n_africa): the shared AEM storefront for Algeria, Morocco and Tunisia
 * (French, siteCode n_africa, lang fr-MA, title "Samsung Maroc"; /dz/, /ma/ and /tn/ are all 404, so there is no
 * standalone Algerian site). The store is Morocco's: buy pages carry priceCurrency MAD, Toko Commerce answers only
 * under /v2/ma (api.shop.samsung.com/…/v2/n_africa is a 503 DNS failure, the p1-smi CDN host 400s for /v2/n_africa),
 * cart and account links point to shop.samsung.com/ma, and every SKU code ends in MWD. There are no DZD amounts
 * anywhere on the site, so prices here are MAD and any ground truth must say so. Prices include VAT (Toko taxInfos
 * ma-vat-tax 20). The Galaxy S26 family buy page (groupId 14803, "Galaxy S26") sells S26+, S26 and S26 FE as OPT-015
 * model options: S26+ 256 GB 12 990 MAD (promo 11 794.92; Sky Blue and White inStock, Cobalt Violet and Black
 * unpriced), S26+ 512 GB 14 990 (promo 13 610.92; Black outOfStock), S26 256 GB 10 990 (promo 9 980; Cobalt Violet
 * unpriced), S26 512 GB 12 990 (promo 11 794.92; Cobalt Violet and Black unpriced), S26 FE 256 GB 7 990.01
 * (Pistachio inStock, Blueberry outOfStock, Graphite unpriced; no promo). The S26 Ultra page (groupId 14804,
 * "Galaxy S26 Ultra") sells 256 GB 14 990 (promo 13 610.92; Pink Gold unpriced), 512 GB 16 990 (promo 15 426.92;
 * Silver Shadow has no promo), 1 TB 20 990 (promo 19 058.92; Black and one Sky Blue code unpriced). The Galaxy A57
 * 5G buy page (groupId 15299, under /smartphones/galaxy-a/galaxy-a57-5g/buy/) sells only 256 GB|8 GB at 6 249 MAD
 * with no promo (Navy, IcyBlue and Lilac inStock, Gray outOfStock); the 128 GB variant has no online price (its
 * per-SKU page carries a schema.org Product with no offer, Toko lists no A57 128 GB code). The A17 5G has no family
 * buy page: its per-SKU pages sell 128 GB|4 Go 2 749.01 MAD, 128 GB|6 Go 3 249 MAD and 256 GB 4 249 MAD, all inStock;
 * the A17 (4G) has per-SKU pages with no schema.org offer and no Toko entry, so no online price. The Galaxy Z
 * Flip8 and Flip9 are not sold at all (buy pages 404, no sitemap entry); the newest Flip listed is the Flip6, whose
 * buy URL answers 301 to the Galaxy Z series listing page, which has no BC_GROUP and no prices, so it is not
 * buyable online either. Unpriced SKUs have no page price and
 * Toko answers skeleton entries for them, not ARCHIVED with a price. There is no trade-in price map: n_africa is
 * not in the buying tool's newHybrisGpvTradein list and GPV sku-devices mar/dza/tun/gbr/n_africa are all 404s; the
 * /offer/mobile-trade-in/ page is program info only (a 1 000 DH supplement on the trade-in value when buying a
 * Galaxy S25 series phone, no per-device amounts). The market declares this absence as `tradeIn: { kind: "none",
 * ... }` on its site entry (site.ts), so the type system, not just prose, records that North Africa has no
 * trade-in quote tool. Akamai intermittently 403s individual n_africa URLs (an S26 FE per-SKU page, the S25 buy
 * page); a retry answers 200.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** French query words mapped to slug words (same as FR: the storefront is French). */
export const FR_N_AFRICA_ALIASES: Readonly<Record<string, string>> = {
  tablette: "tab",
  montre: "watch",
  smartwatch: "watch",
  écouteurs: "buds",
  ecouteurs: "buds",
  casque: "buds",
  oreillettes: "buds",
};

export const N_AFRICA_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.n_africa, priceTaxIncluded: true, acceptLanguage: "fr-MA,fr;q=0.9", aliases: FR_N_AFRICA_ALIASES, timeoutMs: 60_000 };

export type NAfricaSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type NAfricaSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type NAfricaSkuPage = AemSkuPageProduct;

export class NAfricaSamsungService extends AemTokoService {
  constructor(options: NAfricaSamsungServiceOptions = {}) {
    super(N_AFRICA_MARKET, options);
  }
}
