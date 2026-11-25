/**
 * URL builders for endpoints OBSERVED in network traffic of samsung.com/us buy pages (research/ANALYSIS.md).
 * Query parameter names and values are copied from captured requests; nothing here is a documented API.
 * None of these paths is disallowed by samsung.com/robots.txt (which disallows /us/api/, /*\/search/, …).
 */
export const ORIGIN = "https://www.samsung.com";
export const ASSET_ORIGIN = "https://asset.ecom.samsung.com";
const BRIDGE = `${ORIGIN}/us/gapi/v1/bridge/cacheable`;

const qs = (params: Record<string, string>) => new URLSearchParams(params).toString().replace(/%2C/g, ",");

export const endpoints = {
  /** Family buy page (HTML with __NEXT_DATA__). `category` e.g. "smartphones", `family` e.g. "galaxy-s26-ultra". */
  buyPage: (category: string, family: string) => `${ORIGIN}/us/${seg(category)}/${seg(family)}/buy/`,
  /** Live price / stock / carrier per SKU of a family. Observed exactly with these params. */
  ecomData: (groupId: string) =>
    `${BRIDGE}/ecom-data?${qs({ group_id: groupId, component: "catalog,inventory,pricing,paymentOptions", site_id: "0", store_type: "B2C", version: "v2" })}`,
  /** data_type=Specs | FeatureBenefits (need modelCode), Offer,ExchangeDevices | Promotions | AddOnData (group only). */
  bridgeData: (dataType: BridgeDataType, groupId: string, modelCode?: string) =>
    `${BRIDGE}/bridge-data?${qs({ data_type: dataType, store_type: "B2C", group_id: groupId, ...(modelCode ? { modelCode } : {}), version: "v2" })}`,
  /** Seen only with site_id=us&channel_code=Web&multistore=us. */
  pricingPromotion: (groupId: string) =>
    `${BRIDGE}/bridge-data?${qs({ data_type: "PricingPromotion", store_type: "B2C", group_id: groupId, site_id: "us", channel_code: "Web", version: "v2", multistore: "us" })}`,
  /** BazaarVoice proxy. Seen in archived traffic (Wayback), not in my live capture (reviews were SSR there). */
  bvStatistics: (productId: string) => `${BRIDGE}/bv/statistics?${qs({ productId, locale: "en_US" })}`,
  bvReviews: (productId: string, page = 1, limit = 8, sort = "relevancy:a1") =>
    `${BRIDGE}/bv/reviews?${qs({ productId, locale: "en_US", page: String(page), limit: String(limit), sort })}`,
  /** Product landing page (AEM HTML, ~4 MB): FAQPage JSON-LD with product-specific Q&A (S Pen, colors, storage). Allowed by robots.txt. */
  landingPage: (category: string, family: string) => `${ORIGIN}/us/${seg(category)}/${seg(family)}/`,
  /** Samsung Trade-In program page: FAQPage JSON-LD, promo lines and legal terms (15-day rule, $25 deduction). */
  tradeInPage: () => `${ORIGIN}/us/trade-in/`,
  /** Curated spec table behind the buy page's Compare section (public asset host, no robots file). */
  compareFeatures: (category: string) => `${ASSET_ORIGIN}/public/configurator-pdp/features/${seg(category)}.json`,
  /** Sitemap tree used for family discovery. */
  sitemap: () => `${ORIGIN}/us/sitemap.xml`,
} as const;

export type BridgeDataType = "Specs" | "FeatureBenefits" | "Offer,ExchangeDevices" | "Promotions" | "AddOnData";

function seg(s: string): string {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(s)) throw new Error(`Invalid URL segment: ${s}`);
  return s;
}
