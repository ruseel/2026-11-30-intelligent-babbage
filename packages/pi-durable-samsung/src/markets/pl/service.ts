/**
 * Samsung Poland (samsung.com/pl), checked live 2026-12-12: AEM buy pages, per-SKU product pages and Toko
 * Commerce (api.shop.samsung.com/tokocommercewebservices/v2/pl). Prices are PLN including 23 % VAT
 * (Toko `taxInfos` code `pl-vat-tax`, value 23). Every checked SKU has a promotionPrice below its list price,
 * so the store charges the promotion price while the promotion runs; quote both, naming the list price as regular.
 * Family buy pages are listed in top_sitemap.xml (305 URLs); the Galaxy A57 5G buy page is the exception, listed
 * in im-sitemap.xml (1,132 URLs) instead. Its buy page sits under the series path
 * /smartphones/galaxy-a/galaxy-a57-5g/buy/, so the crawler finds it; it is also reachable through its per-SKU
 * pages. The A17 5G has no family buy page at all: /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, and it is
 * sold only from per-SKU pages. The Galaxy Z Flip9 has no buy page either (404, not sold in Poland). The
 * Galaxy S26 FE is an OPT-015 model option of the galaxy-s26 buy page (128/256 GB in three colours, 512 GB only
 * in Czarny). Trade-in: PL is not in the buying tool's trade-in list and the GPV exchange endpoint answers 404
 * for PL codes, so there is no trade-in tool; buy pages carry only a general Program Odkup notice (up to
 * 3,000 zł on the Flip8 page). A17 5G notes: 128 GB is priced (Gray/Blue 1,299 zł list, 1,069 zł in promotion,
 * in stock; Black 1,299 zł list, 919 zł in promotion, out of stock) but the Gray per-SKU page's schema.org offer
 * (1,199 zł) is stale and disagrees with Toko live (1,069 zł) — Toko is authoritative; 256 GB has no online
 * price (per-SKU pages embed no offer, Toko returns a skeleton entry with no price). S26+ 256 GB note: Biały
 * promotes at 5,599 zł while the other five colours promote at 5,409 zł, all from a 5,999 zł list price.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Polish query words mapped to slug words. */
export const PL_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  zegarek: "watch",
  smartwatch: "watch",
  "inteligentny zegarek": "watch",
  słuchawki: "buds",
  sluchawki: "buds",
};

export const PL_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.pl, priceTaxIncluded: true, acceptLanguage: "pl-PL,pl;q=0.9,en;q=0.8", aliases: PL_ALIASES, timeoutMs: 60_000 };

export type PlSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type PlSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type PlSkuPage = AemSkuPageProduct;

export class PlSamsungService extends AemTokoService {
  constructor(options: PlSamsungServiceOptions = {}) {
    super(PL_MARKET, options);
  }
}
