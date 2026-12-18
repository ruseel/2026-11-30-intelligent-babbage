/**
 * Typed client for the observed samsung.com/us endpoints, on the shared core HTTP client.
 */
import { ASSET_ORIGIN, endpoints, HELP_ORIGIN, ORIGIN, SHOP_ORIGIN, type BridgeDataType } from "./endpoints.ts";
import { SamsungHttpClient, type SamsungApiOptions } from "../core/http.ts";
import type { Fetched } from "../core/ttl-cache.ts";
import { SamsungLookupError } from "../core/errors.ts";
import type {
  AddOnDataResponse,
  BuySpaIdEntry,
  BvReviewsResponse,
  BvStatistics,
  CompareFeatures,
  EcomDataResponse,
  EddProductResponse,
  FeatureBenefitsResponse,
  NextData,
  OfferExchangeResponse,
  PricingPromotionResponse,
  SpecsResponse,
} from "./types.ts";

export { SamsungApiError, type ApiStats, type RetryOptions, type SamsungApiOptions } from "../core/http.ts";

/** www.samsung.com, the Compare JSON on asset.ecom, US Toko Commerce, and Order Help articles. */
const US_ALLOW = [`${ORIGIN}/`, `${ASSET_ORIGIN}/public/configurator-pdp/`, `${SHOP_ORIGIN}/tokocommercewebservices/v2/`, `${HELP_ORIGIN}/articles/`];

export class SamsungUsApi extends SamsungHttpClient {
  constructor(options: SamsungApiOptions = {}) {
    super({ ...options, allow: US_ALLOW });
  }

  /** Buy page SSR state. `/buy/` redirects to the family's default SKU URL; the state covers every SKU. */
  async getBuyPage(category: string, family: string, signal?: AbortSignal): Promise<Fetched<NextData>> {
    const url = endpoints.buyPage(category, family);
    const { value: html, fetchedAt } = await this.fetched(url, signal, "text/html,application/xhtml+xml");
    return { value: parseNextData(html, url), fetchedAt };
  }
  getEcomData(groupId: string, signal?: AbortSignal) {
    return this.json<EcomDataResponse>(endpoints.ecomData(groupId), signal);
  }
  getSpecs(groupId: string, modelCode: string, signal?: AbortSignal) {
    return this.json<SpecsResponse>(endpoints.bridgeData("Specs", groupId, modelCode), signal);
  }
  getFeatureBenefits(groupId: string, modelCode: string, signal?: AbortSignal) {
    return this.json<FeatureBenefitsResponse>(endpoints.bridgeData("FeatureBenefits", groupId, modelCode), signal);
  }
  getOffers(groupId: string, signal?: AbortSignal) {
    return this.json<OfferExchangeResponse>(endpoints.bridgeData("Offer,ExchangeDevices", groupId), signal);
  }
  getAddOns(groupId: string, signal?: AbortSignal) {
    return this.json<AddOnDataResponse>(endpoints.bridgeData("AddOnData", groupId), signal);
  }
  getPricingPromotion(groupId: string, signal?: AbortSignal) {
    return this.json<PricingPromotionResponse>(endpoints.pricingPromotion(groupId), signal);
  }
  getReviewStatistics(productId: string, signal?: AbortSignal) {
    return this.json<BvStatistics>(endpoints.bvStatistics(productId), signal);
  }
  getReviews(productId: string, opts: { page?: number; limit?: number; sort?: string } = {}, signal?: AbortSignal) {
    return this.json<BvReviewsResponse>(endpoints.bvReviews(productId, opts.page, opts.limit, opts.sort), signal);
  }
  /** Landing-page HTML (4 MB). Parse with `parseFaqJsonLd`. */
  getLandingPage(category: string, family: string, signal?: AbortSignal) {
    return this.fetched(endpoints.landingPage(category, family), signal, "text/html,application/xhtml+xml");
  }
  getTradeInPage(signal?: AbortSignal) {
    return this.fetched(endpoints.tradeInPage(), signal, "text/html,application/xhtml+xml");
  }
  getGalaxyCardPage(signal?: AbortSignal) {
    return this.fetched(endpoints.galaxyCardPage(), signal, "text/html,application/xhtml+xml");
  }
  getFinancingPage(signal?: AbortSignal) {
    return this.fetched(endpoints.financingPage(), signal, "text/html,application/xhtml+xml");
  }
  getPolicyPage(url: string, signal?: AbortSignal) {
    return this.fetched(url, signal, "text/html,application/xhtml+xml");
  }
  getSupportAnswer(id: string, signal?: AbortSignal) {
    return this.fetched(endpoints.supportAnswer(id), signal, "text/html,application/xhtml+xml");
  }
  getCompareFeatures(category: string, signal?: AbortSignal) {
    return this.json<CompareFeatures>(endpoints.compareFeatures(category), signal);
  }
  /** Global SKU <-> BuySpaId (groupId) <-> buySpaUrl table (~3.6 MB). Cacheable (not live data). */
  getBuySpaIds(signal?: AbortSignal) {
    return this.json<BuySpaIdEntry[]>(endpoints.buySpaIds(), signal);
  }
  /** ZIP-aware delivery modes, dates, store pickup, and installation/haul-away/white-glove service prices. */
  getDeliveryModes(skus: string[], zipCode: string, signal?: AbortSignal) {
    return this.json<EddProductResponse[]>(endpoints.deliveryModes(skus, zipCode), signal);
  }
  /** Raw bridge-data access for other observed data types. */
  getBridgeData<T = unknown>(dataType: BridgeDataType, groupId: string, modelCode?: string, signal?: AbortSignal) {
    return this.json<T>(endpoints.bridgeData(dataType, groupId, modelCode), signal);
  }
}

/**
 * A 200 page without buy-page state is an answer, not an outage: samsung.com redirects an old model's /buy/ to a category
 * page (galaxy-z-flip6 -> /us/smartphones/galaxy-z/). Akamai blocks are 403s, retried in #fetchWithRetry.
 */
export function parseNextData(html: string, url = ""): NextData {
  const m = /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/.exec(html);
  if (!m) throw new SamsungLookupError("no_data", `${url} is not a buy page (no __NEXT_DATA__; samsung.com may redirect an old model to a category page). Use samsung_search.`);
  const data = JSON.parse(m[1]!) as NextData;
  if (!data.props?.pageProps?.productData?.products) throw new SamsungLookupError("no_data", `${url} has no product list in __NEXT_DATA__ (not a buy page). Use samsung_search.`);
  return data;
}
