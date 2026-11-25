/**
 * Typed fetch client for the observed samsung.com/us endpoints. Pure `fetch` (Workers, Node, Bun); no DOM, no fs.
 */
import { ASSET_ORIGIN, endpoints, ORIGIN, type BridgeDataType } from "./endpoints.ts";
import type {
  AddOnDataResponse,
  BvReviewsResponse,
  BvStatistics,
  CompareFeatures,
  EcomDataResponse,
  FeatureBenefitsResponse,
  NextData,
  OfferExchangeResponse,
  PricingPromotionResponse,
  SpecsResponse,
} from "./types.ts";

export type SamsungApiOptions = {
  fetch?: typeof fetch;
  /** Plain-fetch requests without a browser UA were not tested; the default mimics desktop Chrome. */
  userAgent?: string;
  /** Per-request timeout. Default 20 s (Akamai tarpits blocked clients instead of refusing them). */
  timeoutMs?: number;
  /** Optional cache (e.g. Workers Cache API or a Map). Bridge responses carry `cache-control: public, max-age` 190–900 s. */
  cache?: { get(url: string): Promise<string | undefined> | string | undefined; set(url: string, body: string): unknown };
};

const DEFAULT_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36";

export class SamsungApiError extends Error {
  readonly status: number | undefined;
  readonly url: string;
  constructor(message: string, url: string, status?: number) {
    super(message);
    this.name = "SamsungApiError";
    this.url = url;
    this.status = status;
  }
}

export class SamsungUsApi {
  readonly #fetch: typeof fetch;
  readonly #ua: string;
  readonly #timeout: number;
  readonly #cache: SamsungApiOptions["cache"];

  constructor(options: SamsungApiOptions = {}) {
    this.#fetch = options.fetch ?? ((i, init) => fetch(i, init));
    this.#ua = options.userAgent ?? DEFAULT_UA;
    this.#timeout = options.timeoutMs ?? 20_000;
    this.#cache = options.cache;
  }

  async text(url: string, signal?: AbortSignal, accept = "application/json, text/plain, */*"): Promise<string> {
    if (!url.startsWith(`${ORIGIN}/`) && !url.startsWith(`${ASSET_ORIGIN}/public/configurator-pdp/`))
      throw new SamsungApiError("Only www.samsung.com (and the Compare JSON on asset.ecom.samsung.com) URLs are allowed", url);
    const cached = await this.#cache?.get(url);
    if (cached !== undefined) return cached;
    const timeout = AbortSignal.timeout(this.#timeout);
    const res = await this.#fetch(url, {
      headers: { "user-agent": this.#ua, accept, "accept-language": "en-US,en;q=0.9" },
      redirect: "follow",
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    }).catch((e: unknown) => {
      throw new SamsungApiError(`Request failed (Akamai may be blocking this IP): ${String(e)}`, url);
    });
    if (!res.ok) throw new SamsungApiError(`HTTP ${res.status}`, url, res.status);
    const body = await res.text();
    await this.#cache?.set(url, body);
    return body;
  }

  async json<T>(url: string, signal?: AbortSignal): Promise<T> {
    const body = await this.text(url, signal);
    try {
      return JSON.parse(body) as T;
    } catch {
      throw new SamsungApiError(`Not JSON (bot challenge page?): ${body.slice(0, 80)}`, url);
    }
  }

  /** Buy page SSR state. `/buy/` redirects to the family's default SKU URL; the state covers every SKU. */
  async getBuyPage(category: string, family: string, signal?: AbortSignal): Promise<NextData> {
    const url = endpoints.buyPage(category, family);
    return parseNextData(await this.text(url, signal, "text/html,application/xhtml+xml"), url);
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
    return this.text(endpoints.landingPage(category, family), signal, "text/html,application/xhtml+xml");
  }
  getTradeInPage(signal?: AbortSignal) {
    return this.text(endpoints.tradeInPage(), signal, "text/html,application/xhtml+xml");
  }
  getCompareFeatures(category: string, signal?: AbortSignal) {
    return this.json<CompareFeatures>(endpoints.compareFeatures(category), signal);
  }
  /** Raw bridge-data access for other observed data types. */
  getBridgeData<T = unknown>(dataType: BridgeDataType, groupId: string, modelCode?: string, signal?: AbortSignal) {
    return this.json<T>(endpoints.bridgeData(dataType, groupId, modelCode), signal);
  }
}

export function parseNextData(html: string, url = ""): NextData {
  const m = /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/.exec(html);
  if (!m) throw new SamsungApiError("No __NEXT_DATA__ on page (not a buy-spa page, or a bot challenge)", url);
  const data = JSON.parse(m[1]!) as NextData;
  if (!data.props?.pageProps?.productData?.products) throw new SamsungApiError("__NEXT_DATA__ has no productData", url);
  return data;
}
