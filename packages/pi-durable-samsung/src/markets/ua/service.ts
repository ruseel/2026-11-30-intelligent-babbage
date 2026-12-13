/**
 * Samsung Ukraine (samsung.com/ua): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are UAH including 20 % VAT (Toko `taxInfos` ua-vat-tax 20). The site's default language is Ukrainian (uk-UA).
 * The AEM siteCode is "ua" and the Toko store code is "ua" too: api.shop.samsung.com/tokocommercewebservices/v2/ua/products
 * answers 200 (the buy pages' newBcStoreDomain is api.shop.samsung.com; p1-smi-api-cdn.shop.samsung.com/.../v2/ua is a 400
 * InvalidResourceError). Family buy pages are listed in top_sitemap.xml (S26, S26 Ultra, Fold8, Fold8 Ultra, Fold7, S25,
 * S25 Ultra, S24, Flip7, Flip7 FE); the Galaxy A57 5G family buy page is /smartphones/galaxy-a/galaxy-a57-5g/buy/ (listed in
 * im-sitemap.xml, under the galaxy-a series, so getProduct finds it through the family index after the flat URL's 403 flake)
 * and carries prices. The S26 page (group UA_M1/M2) also sells the Galaxy S26+ and Galaxy S26 FE as OPT-015 model options.
 * The Galaxy Z Flip8 is NOT sold online in Ukraine: its /buy/ page answers 404 (three tries; top_sitemap.xml still lists it),
 * its family page carries no buy link, there are no Flip8 phone per-SKU pages in im-sitemap.xml, and Toko answers skeleton
 * entries (no code, price or stock) for its variant codes. The Galaxy Z Flip7's /buy/ page is a 404 too (after a 403 flake),
 * and Galaxy Fold7's /buy/ 301-redirects to the Fold8 buy page. The Galaxy Z Flip9 is not sold in Ukraine: its /buy/ page
 * is a 404 and it appears in no sitemap. The S26 is 50,599 ₴ / promo 42,999 ₴ at 256 GB and 61,999 ₴ / promo 52,699 ₴ at
 * 512 GB (all four colours inStock). The S26+ is 60,499 ₴ / promo 51,399 ₴ at 256 GB and 70,999 ₴ / promo 60,299 ₴ at 512 GB
 * (all inStock). The S26 FE is 34,999 ₴ at 128 GB (Graphite promo 31,499 ₴ inStock; Pistachio 34,999 ₴ with no promo,
 * outOfStock), 39,499 ₴ / promo 35,499 ₴ at 256 GB and 48,499 ₴ / promo 43,599 ₴ at 512 GB (all inStock). The S26 Ultra is
 * 71,499 ₴ / promo 60,799 ₴ at 256 GB, 81,999 ₴ / promo 69,699 ₴ at 512 GB and 99,999 ₴ / promo 84,999 ₴ at 1 TB (all inStock).
 * The A57 5G: 8 GB | 128 GB 26,499 ₴ / promo 25,199 ₴, 8 GB | 256 GB 29,899 ₴ / promo 28,399 ₴ and 12 GB | 512 GB 42,399 ₴ /
 * promo 40,299 ₴ (all four colours; Lilac 256 GB outOfStock). The A17 has no family buy page at all:
 * /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, but its per-SKU pages DO carry a schema.org Product with an offer
 * (unlike KZ): Black 128 GB (SM-A175FZKBEUC, 4/128 ГБ) 9,899 ₴ outOfStock and Gray 256 GB (SM-A175FZAEEUC, 8/256 ГБ) 16,199 ₴
 * outOfStock, and Toko lists both PURCHASABLE at the same prices. The S26 FE per-SKU pages also carry a Product with an
 * offer (the promotion price: Graphite 128 GB 31,499 ₴ inStock). There is no trade-in price map: ua is not in the buying
 * tool's newHybrisGpvTradein list and GPV sku-devices ukr/ua and gbr/ua are 404s (StorePromoDetailsNotFound); the pages
 * only carry a headline trade-in amount (tradeInDiscountPrice 42,099 ₴ on the S26 page, 43,499 ₴ on the S26 Ultra page,
 * 43,999 ₴ on the Fold8 page, with tradeInText "Обмінюйте свій пристрій ... та отримуйте до 38 499 грн зарахування на
 * картку за нього й до 3 600 грн додаткової вигоди в кошику" on S26 (5 000 грн on S26 Ultra, 5 500 грн on Fold8); the A57
 * page has no tradeInDiscountPrice) and the trade-in service name (Trade-in), with no per-device quote. Instalments (EIP) are 25 months at 0 % on S26/S26 Ultra/Fold8 and 20 months
 * on A57 (eipRate absent there); the A17 per-SKU pages advertise 0 % credit up to 15 months.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Ukrainian query words mapped to slug words. */
export const UA_ALIASES: Readonly<Record<string, string>> = {
  "фліп": "flip",
  "планшет": "tab",
  "годинник": "watch",
  "навушники": "buds",
};

export const UA_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.ua, priceTaxIncluded: true, acceptLanguage: "uk-UA,uk;q=0.9,en;q=0.7", aliases: UA_ALIASES, timeoutMs: 60_000 };

export type UaSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type UaSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type UaSkuPage = AemSkuPageProduct;

export class UaSamsungService extends AemTokoService {
  constructor(options: UaSamsungServiceOptions = {}) {
    super(UA_MARKET, options);
  }
}
