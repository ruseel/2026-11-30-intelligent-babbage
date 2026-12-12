/**
 * Samsung Romania (samsung.com/ro): AEM buy pages, per-SKU product pages and Toko Commerce (api.shop.samsung.com).
 * Prices are RON including 21 % VAT (Toko `taxInfos` ro-vat-tax 21, plus ro-weee-tax 0.1 absolute). Family buy pages are listed in top_sitemap.xml
 * (Flip8, S26, S26 Ultra); the Galaxy A57 5G buy page sits under the series path /smartphones/galaxy-a/galaxy-a57-5g/buy/
 * (groupId 15189) and is listed in im-sitemap.xml instead, like Norway and Türkiye. The A17 5G has no family buy page at all:
 * /smartphones/galaxy-a/galaxy-a17-5g/buy/ is a 404, but its per-SKU pages are listed in im-sitemap.xml.
 * Unlike Germany, Italy and Australia, the A17 5G DOES have online prices in Romania: every 128 GB variant is 1.599 lei
 * (Black, Gray and Blue all inStock), while every 256 GB variant has no online price (no page offer and no Toko entry). The Flip8 is 6.849 lei at 256 GB
 * in Pink, Graphite and Cream (Mint 256 GB has no page price and no Toko entry) and 7.899 lei at 512 GB in all four colours. The S26 is
 * sold as an OPT-015 model option of the galaxy-s26 page (groupId 14934, groupName RO_M1/M2) together with the S26+
 * and the S26 FE: S26 256 GB 5.799 lei / 512 GB 6.849 lei (Pink Gold at either storage has no price), S26+ 256 GB 7.099 lei / 512 GB 8.149 lei
 * in all six colours, S26 FE 128 GB 4.198,64 lei / 256 GB 4.748,63 lei / 512 GB 5.798,63 lei (Blueberry 512 GB is 5.799,12 lei, a real 0,49 lei
 * difference confirmed by Toko); unlike Norway, the S26 FE has a 512 GB version in Romania. The S26 Ultra (groupId 15007, groupName "PT_M3",
 * shared with Portugal) is 8.149 lei at 256 GB, 9.199 lei at 512 GB and 11.299 lei at 1 TB in all six colours. No checked RO SKU has a
 * promotion price (Toko returns no promotionPrice; the BC_GROUP promotionPrice equals the price), and Toko returns an empty shippingETA for every
 * checked SKU. There is no trade-in price map: RO is not in the buying tool's newHybrisGpvTradein list and GPV sku-devices rou/ro and gbr/ro are 404s;
 * the pages carry only a headline tradeInDiscountPrice (2.043 lei on Flip8, 2.990 lei on the S26 and S26 Ultra pages, 857 lei on A57) and a general
 * tradeInText ("Beneficiezi de discount instant când dai la schimb vechiul tău device…" on Flip8, "Ai reducere instant prin Trade-in." on S26,
 * "Obții o reducere instantanee, atunci când folosești pentru Trade-In un dispozitiv eligibil!" on A57), not a quote for a device.
 */
import { AemTokoService, type AemSkuPageHit, type AemSkuPageProduct, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** Romanian query words mapped to slug words. */
export const RO_ALIASES: Readonly<Record<string, string>> = {
  tabletă: "tab",
  tableta: "tab",
  ceas: "watch",
  smartwatch: "watch",
  căști: "buds",
  casti: "buds",
};

export const RO_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.ro, priceTaxIncluded: true, acceptLanguage: "ro-RO,ro;q=0.9,en;q=0.8", aliases: RO_ALIASES, timeoutMs: 60_000 };

/**
 * Trade-in support for the RO storefront, as a type: RO has no trade-in quote tool. ro is not in the buy pages'
 * newHybrisGpvTradein list (uk, ie, jp, be, be_fr, nl only) and GPV sku-devices rou/ro and gbr/ro are 404s
 * (TradeInDeviceNotFound / StorePromoDetailsNotFound), so no per-device trade-in value exists to quote.
 * `tradeIn` is the literal `false`, not `boolean`, so any code that treats RO as a trade-in site fails the type check.
 */
export type RoCapabilities = { readonly tradeIn: false };
export const RO_CAPABILITIES: RoCapabilities = { tradeIn: false };
/** No per-device trade-in quote exists for RO, so there is no quote value of this type to return. */
export type RoTradeInQuote = never;

export type RoSamsungServiceOptions = AemTokoServiceOptions;
/** Per-SKU page search hit (AemTokoService.searchSkuPages). */
export type RoSkuPageHit = AemSkuPageHit;
/** One SKU from its own page (AemTokoService.getSkuPage). */
export type RoSkuPage = AemSkuPageProduct;

export class RoSamsungService extends AemTokoService {
  constructor(options: RoSamsungServiceOptions = {}) {
    super(RO_MARKET, options);
  }
}
