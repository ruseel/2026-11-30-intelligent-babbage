/**
 * Samsung Greece (samsung.com/gr): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are EUR including 24 % VAT (Toko `taxInfos` gr-vat-tax 24) plus absolute gr-weee-tax 0.03 and gr-rb-tax
 * (0.16 on S26, 0.24 on Flip8, 0.34 on S26+/S26 FE/S26 Ultra/A57/A17). The site's default language is Greek (el-GR).
 * No promotion price is running anywhere in Greece on 2026-12-12: every checked SKU's promotionPrice equals its list
 * price in BC_GROUP and Toko returns no promotionPrice at all.
 * Family buy pages are listed in top_sitemap.xml (Flip8, S26, S26 Ultra, Fold8, Fold8 Ultra); the Galaxy A57 5G
 * family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in im-sitemap.xml, under the galaxy-a series).
 * BC_GROUP groupName values are store codes (GR_B8, GR_M1/M2, GR_M3, Galaxy A57 5G), not model names. The S26 page
 * (group GR_M1/M2) also sells the Galaxy S26+ and Galaxy S26 FE as OPT-015 model options.
 * The Galaxy Z Flip8 is 1.349 € at 256 GB and 1.549 € at 512 GB, inStock in every colour except Pink 256 GB
 * (SM-F776BLIGEUE), which has no page price and no Toko entry (skeleton, not ARCHIVED). The Galaxy S26 is 1.149 €
 * at 256 GB and 1.349 € at 512 GB (all five colours, inStock). The Galaxy S26+ is priced on the page in only 4 SKUs:
 * 256 GB Sky Blue and Black 1.399,01 €, 512 GB Cobalt Violet and Black 1.599 €, all inStock; every other S26+ SKU has
 * no page price and no Toko entry (skeleton, not ARCHIVED). The Galaxy S26 FE is 798,99 € at 128 GB (Pistachio,
 * Graphite, Blueberry, inStock), 899 € at 256 GB (Graphite only, inStock) and 1.099 € at 512 GB (Graphite only,
 * inStock); Pistachio and Blueberry 256 GB have no page price and no Toko entry. The Galaxy S26 Ultra has only
 * 12 SKUs: 256 GB 1.599 € (White, Cobalt Violet, Sky Blue, Black, inStock), 512 GB 1.799 € (Pink Gold, White, Cobalt
 * Violet, Sky Blue, Black, inStock) and 1 TB 2.199 € (Black only, inStock); Silver Shadow 512 GB and 1 TB have no
 * page price and no Toko entry, and there is no Pink Gold or Silver Shadow 256 GB SKU at all. The Galaxy A57 5G:
 * 128 GB 589,91 € (all four colours, inStock) and 256 GB 669,90 € (Awesome Navy outOfStock, the other three inStock);
 * there is no 512 GB in Greece. Its colour axis is OPT-027 (not OPT-031) and its colour names are Awesome Navy,
 * Awesome Gray, Awesome Icyblue and Awesome Lilac.
 * The Galaxy A17 is sold in Greece as Galaxy A17 5G, model SM-A176B — not the LTE SM-A175F (whose per-SKU pages are
 * also listed in im-sitemap.xml but were not checked as a sold model). It has no family buy page (404); its per-SKU
 * pages are listed in im-sitemap.xml in both the plain and /buy/ forms. The 128 GB variants are 299 € inStock and
 * the 256 GB variants 459 € inStock (Black, Blue, Gray; both the schema.org offer and Toko agree, no promotion).
 * The Galaxy Z Flip9 is not sold in Greece: its /buy/ page is a 404 and it appears in no sitemap. There is no
 * trade-in price map: gr is not in the buying tool's newHybrisGpvTradein list and GPV sku-devices grc/gr, gr/gr
 * and gbr/gr are 404s; the Flip8 page only carries a trade-in notice (tradeInDiscountPrice 0, tradeInText about
 * Foxway valuing the returned device, "Trade-In την παλιά σας συσκευή (ακόμη και σπασμένη ή ραγισμένη),
 * λαμβάνετε από τη Foxway την εκτιμώμενη αξία της συσκευής που επιθυμείτε να επιστρέψετε."), the S26 / S26 Ultra /
 * A57 pages carry no tradeInDiscountPrice and no tradeInText at all, and /offer/mobile-trade-in/ is a 404, so there
 * is no per-device quote and no headline maximum to cite. Instalments (EIP) are 36 months on every buy page.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Greek query words mapped to slug words. */
export const GR_ALIASES: Readonly<Record<string, string>> = {
  "φλιπ": "flip",
  "ταμπλέτα": "tab",
  "ρολόι": "watch",
  "ακουστικά": "buds",
};

export const GR_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.gr, priceTaxIncluded: true, acceptLanguage: "el-GR,el;q=0.9,en;q=0.8", aliases: GR_ALIASES, timeoutMs: 60_000 };

/** GR has no trade-in quote tool: the site entry must stay `none` (checked 2026-12-12, GPV grc/gr, gr/gr and gbr/gr are 404s). */
type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type _Assert<T extends true> = T;
type _GrTradeInKind = typeof AEM_TOKO_SITES.gr.tradeIn extends { readonly kind: infer K } ? K : never;
type _GrTradeInIsNone = _Assert<_Equal<_GrTradeInKind, "none">>;

export type GrSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type GrSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type GrSkuPage = AemSkuPageProduct;

export class GrSamsungService extends AemTokoService {
  constructor(options: GrSamsungServiceOptions = {}) {
    super(GR_MARKET, options);
  }
}
