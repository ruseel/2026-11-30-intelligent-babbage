/**
 * URL builders for endpoints OBSERVED in network traffic of samsung.com/us buy pages (research/ANALYSIS.md).
 * Query parameter names and values are copied from captured requests; nothing here is a documented API.
 * None of these paths is disallowed by samsung.com/robots.txt (which disallows /us/api/, /*\/search/, …).
 */
export const ORIGIN = "https://www.samsung.com";
export const ASSET_ORIGIN = "https://asset.ecom.samsung.com";
export const SHOP_ORIGIN = "https://p1-smu-api-cdn.shop.samsung.com";
/** Samsung US Order Help center (returns, restocking fees, order support articles). Allowed by its robots.txt. */
export const HELP_ORIGIN = "https://order-help.us.samsung.com";
const BRIDGE = `${ORIGIN}/us/gapi/v1/bridge/cacheable`;

const qs = (params: Record<string, string>) => new URLSearchParams(params).toString().replace(/%2C/g, ",");

export const endpoints = {
  /** Family buy page (HTML with __NEXT_DATA__). `category` e.g. "smartphones", `family` e.g. "galaxy-s26-ultra". */
  /** Family buy page, or the product/series page itself when the department has no /buy/ (soundbars). */
  buyPage: (category: string, family: string) => (isNestedCategory(category) ? shopPath(category, family) : `${shopPath(category, family)}buy/`),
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
  landingPage: (category: string, family: string) => shopPath(category, family),
  /** Samsung Trade-In program page: FAQPage JSON-LD, promo lines and legal terms (15-day rule, $25 deduction). */
  tradeInPage: () => `${ORIGIN}/us/trade-in/`,
  /** Samsung Galaxy Card landing page (AEM HTML): fees/APR footnotes, VIP Advantage perk, pre-qualify link. Barclays is the issuer. */
  galaxyCardPage: () => `${ORIGIN}/us/samsung-card/`,
  /** Samsung Galaxy Card support answers (AEM accordion pages): ANS10013111 = Benefits & Cash Rewards, ANS10013094 = Application & Issuance. */
  /** Order Help article "What is Samsung's return policy?" (return window, restocking fees by category, damage reporting). */
  returnPolicy: () => `${HELP_ORIGIN}/articles/returns-refunds/what-is-samsungs-return-policy/669e3173cd7d5a05a5318406`,
  /** Samsung Care+ overview (plans, cracked-screen fee, theft/loss deductible, when you can buy it). */
  carePlusPage: () => `${ORIGIN}/us/support/samsung-care-plus/`,
  tvTradeInTerms: () => `${ORIGIN}/us/tv-trade-in/terms-and-conditions/`,
  supportAnswer: (id: string) => {
    if (!/^ANS\d+$/.test(id)) throw new Error(`Invalid support answer id: ${id}`);
    return `${ORIGIN}/us/support/answer/${id}/`;
  },
  /** Curated spec table behind the buy page's Compare section (public asset host, no robots file). */
  compareFeatures: (category: string) => `${ASSET_ORIGIN}/public/configurator-pdp/features/${seg(category)}.json`,
  /** ZIP-aware delivery modes, dates, store pickup, and installation/haul-away/white-glove service prices (Toko Commerce). */
  deliveryModes: (skus: string[], postCode: string, storeId = "us") =>
    `${SHOP_ORIGIN}/tokocommercewebservices/v2/${seg(storeId)}/products/getEddForProductsAndDeliveryModes?productCodes=${encodeURIComponent(skus.join(","))}&postCode=${encodeURIComponent(postCode)}&journey=CART`,
  /** Global SKU <-> BuySpaId (groupId) <-> buySpaUrl mapping (~3.6 MB, cacheable). */
  buySpaIds: () => `${BRIDGE}/bridge-data?${qs({ data_type: "BuySpaIds", store_type: "B2C", version: "v2" })}`,
  /** Sitemap tree used for family discovery. */
  sitemap: () => `${ORIGIN}/us/sitemap.xml`,
} as const;

/**
 * Responses that carry price, stock, offers, bundle prices or reviews. They change during the day, so a long-lived
 * cache must not keep them (see http-cache.ts). `pathAndQuery` is a URL or its path + query.
 */
export function isLiveData(pathAndQuery: string): boolean {
  const u = new URL(pathAndQuery, ORIGIN);
  if (u.pathname.includes("/getEddForProductsAndDeliveryModes")) return true;
  if (!u.pathname.includes("/gapi/v1/bridge/cacheable/")) return false;
  if (u.pathname.endsWith("/ecom-data") || u.pathname.includes("/cacheable/bv/")) return true;
  return u.pathname.endsWith("/bridge-data") && LIVE_BRIDGE.has(u.searchParams.get("data_type") ?? "");
}
const LIVE_BRIDGE = new Set(["Offer,ExchangeDevices", "PricingPromotion", "Promotions", "AddOnData"]);

export type BridgeDataType = "Specs" | "FeatureBenefits" | "Offer,ExchangeDevices" | "Promotions" | "AddOnData" | "BuySpaIds";

function seg(s: string): string {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(s)) throw new Error(`Invalid URL segment: ${s}`);
  return s;
}

/** One or more `/`-separated segments, each passing `seg` (e.g. "audio-devices/soundbar"). */
function segs(path: string): string {
  const parts = path.split("/").filter(Boolean);
  if (!parts.length) throw new Error(`Invalid URL path: ${path}`);
  return parts.map(seg).join("/");
}

/**
 * Shop departments whose product pages live one level deeper than phones/TVs:
 * `/us/audio-devices/soundbar/<family>/` rather than `/us/<category>/<family>/`.
 * The product/series page itself carries __NEXT_DATA__ / FAQ JSON-LD; there is no `/buy/` URL (404).
 */
export const NESTED_DEPARTMENTS = new Set(["audio-devices"]);

/** True when `category` is a two-level shop path such as "audio-devices/soundbar". */
export const isNestedCategory = (category: string) => category.includes("/");

export function shopPath(category: string, family: string): string {
  return `${ORIGIN}/us/${segs(category)}/${seg(family)}/`;
}
