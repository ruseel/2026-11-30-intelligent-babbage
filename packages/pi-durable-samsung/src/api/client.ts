/**
 * Typed fetch client for the observed samsung.com/us endpoints. Pure `fetch` (Workers, Node, Bun); no DOM, no fs.
 */
import { ASSET_ORIGIN, endpoints, HELP_ORIGIN, ORIGIN, SHOP_ORIGIN, type BridgeDataType } from "./endpoints.ts";
import { realSleep, type RequestLimiter } from "./limiter.ts";
import { getHttpCacheOutcome } from "./http-cache-outcome.ts";
import type { SamsungObserver } from "./observe.ts";
import type { Fetched } from "../cache.ts";
import { SamsungLookupError } from "../errors.ts";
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

export type RetryOptions = {
  /** Extra attempts after the first one. Default 2; 0 turns retrying off. */
  retries?: number;
  /** First backoff; doubles per attempt with full jitter. Default 500 ms. */
  baseDelayMs?: number;
  /** Cap for one backoff (and for a Retry-After). Default 8 s. */
  maxDelayMs?: number;
  /** Injected in tests so backoff costs no wall time. */
  sleep?: (ms: number, signal?: AbortSignal) => Promise<void>;
  /** 0..1, injected in tests. */
  random?: () => number;
};

/** Counters since construction: `requests` counts every HTTP attempt (a retried request counts each time). */
export type ApiStats = { requests: number; retries: number; failures: number };

export type SamsungApiOptions = {
  fetch?: typeof fetch;
  /** Plain-fetch requests without a browser UA were not tested; the default mimics desktop Chrome. */
  userAgent?: string;
  /** Per-request timeout. Default 20 s (Akamai tarpits blocked clients instead of refusing them). */
  timeoutMs?: number;
  /** Optional cache (e.g. Workers Cache API or a Map). Bridge responses carry `cache-control: public, max-age` 190–900 s. */
  cache?: { get(url: string): Promise<string | undefined> | string | undefined; set(url: string, body: string): unknown };
  /** Shared across every API/service of the process so parallel callers stay under Akamai's burst limit. */
  limiter?: RequestLimiter;
  /** Retry with backoff for transient failures (network error, timeout, 408/425/429/5xx, 403 block). 404 and other 4xx are answers, not retried. */
  retry?: RetryOptions;
  /** Told about every HTTP attempt, backoff and cache lookup (content-free). Unset = nothing is measured. */
  observe?: SamsungObserver;
  /** Clock for `fetchedAt` stamps (injected in tests). */
  now?: () => Date;
};

/** Statuses worth another attempt. 403 is Akamai's block page: retried after a long pause, and the limiter is told to stop everyone. */
const RETRYABLE = new Set([403, 408, 425, 429, 500, 502, 503, 504]);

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
  readonly #limiter: RequestLimiter | undefined;
  readonly #retry: Required<RetryOptions>;
  readonly #now: () => number;
  readonly stats: ApiStats = { requests: 0, retries: 0, failures: 0 };
  /** The observer of this client; the service and catalog built on it report their cache lookups here too. */
  readonly observe: SamsungObserver | undefined;

  constructor(options: SamsungApiOptions = {}) {
    const r = options.retry ?? {};
    this.#retry = { retries: r.retries ?? 2, baseDelayMs: r.baseDelayMs ?? 500, maxDelayMs: r.maxDelayMs ?? 8000, sleep: r.sleep ?? realSleep, random: r.random ?? Math.random };
    this.#limiter = options.limiter;
    this.#fetch = options.fetch ?? ((i, init) => fetch(i, init));
    this.#ua = options.userAgent ?? DEFAULT_UA;
    this.#timeout = options.timeoutMs ?? 20_000;
    this.#cache = options.cache;
    this.observe = options.observe;
    const now = options.now;
    this.#now = now ? () => now().getTime() : Date.now;
  }

  async text(url: string, signal?: AbortSignal, accept = "application/json, text/plain, */*"): Promise<string> {
    return (await this.fetched(url, signal, accept)).value;
  }

  /**
   * The body with the time samsung.com sent it: the time of the call, or for a hit of the RFC 9111 HTTP cache that time
   * minus the response's Age. (The simple `cache` option stores bodies only: its hits are stamped with the time of the call.)
   */
  async fetched(url: string, signal?: AbortSignal, accept = "application/json, text/plain, */*"): Promise<Fetched<string>> {
    if (
      !url.startsWith(`${ORIGIN}/`) &&
      !url.startsWith(`${ASSET_ORIGIN}/public/configurator-pdp/`) &&
      !url.startsWith(`${SHOP_ORIGIN}/tokocommercewebservices/v2/`) &&
      !url.startsWith(`${HELP_ORIGIN}/articles/`)
    )
      throw new SamsungApiError("Only www.samsung.com, asset.ecom.samsung.com Compare JSON, p1-smu-api-cdn.shop.samsung.com Toko URLs, and order-help.us.samsung.com articles are allowed", url);
    const cached = await this.#cache?.get(url);
    if (this.#cache) this.observe?.({ type: "cache", layer: "http", key: url, hit: cached !== undefined });
    if (cached !== undefined) return { value: cached, fetchedAt: this.#now() };
    const got = await this.#fetchWithRetry(url, accept, signal);
    await this.#cache?.set(url, got.value);
    return got;
  }

  async #fetchWithRetry(url: string, accept: string, signal?: AbortSignal): Promise<Fetched<string>> {
    const { retries, baseDelayMs, maxDelayMs, sleep, random } = this.#retry;
    for (let attempt = 0; ; attempt++) {
      let failure: SamsungApiError;
      let retryAfterMs: number | undefined;
      const asked = performance.now();
      let sent: number | undefined; // unset while queued on the limiter: an attempt that never left reports nothing
      let status: number | "error" = "error";
      try {
        const once = () => ((sent = performance.now()), this.#attempt(url, accept, signal));
        const res = await (this.#limiter ? this.#limiter.run(once, signal) : once());
        const outcome = getHttpCacheOutcome(res);
        if (outcome) this.observe?.({ type: "cache", layer: "http", key: url, hit: outcome !== "miss", ...(outcome === "revalidated" ? { revalidated: true } : {}) });
        if (outcome === "hit") {
          sent = undefined; // not a network attempt: skip the request event in `finally`
          const age = Number(res.headers.get("age"));
          return { value: await res.text(), fetchedAt: this.#now() - (Number.isFinite(age) && age > 0 ? age * 1000 : 0) };
        }
        status = outcome === "revalidated" ? 304 : res.status;
        if (res.ok) return { value: await res.text(), fetchedAt: this.#now() }; // a 304 revalidation confirms the body is current
        failure = new SamsungApiError(`HTTP ${res.status}`, url, res.status);
        const ra = Number(res.headers.get("retry-after"));
        if (Number.isFinite(ra) && ra > 0) retryAfterMs = Math.min(ra * 1000, maxDelayMs);
        if (res.status === 403 || res.status === 429) this.#limiter?.penalize(retryAfterMs ?? Math.min(maxDelayMs * 2, 10_000));
      } catch (e) {
        if (signal?.aborted) throw e; // the caller gave up: never retry that
        failure = e instanceof SamsungApiError ? e : new SamsungApiError(`Request failed (Akamai may be blocking this IP): ${String(e)}`, url);
      } finally {
        if (sent !== undefined) this.observe?.({ type: "request", url, attempt, status, waitMs: sent - asked, ms: performance.now() - sent });
      }
      const retryable = failure.status === undefined || RETRYABLE.has(failure.status);
      if (!retryable || attempt >= retries) {
        this.stats.failures++;
        throw failure;
      }
      this.stats.retries++;
      const delay = retryAfterMs ?? Math.floor(random() * Math.min(maxDelayMs, baseDelayMs * 2 ** attempt));
      this.observe?.({ type: "backoff", url, ms: delay });
      await sleep(delay, signal);
    }
  }

  async #attempt(url: string, accept: string, signal?: AbortSignal): Promise<Response> {
    const timeout = AbortSignal.timeout(this.#timeout);
    try {
      const res = await this.#fetch(url, {
        headers: { "user-agent": this.#ua, accept, "accept-language": "en-US,en;q=0.9" },
        redirect: "follow",
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      });
      // A fresh RFC 9111 hit never left the box: it is not an HTTP attempt.
      if (getHttpCacheOutcome(res) !== "hit") this.stats.requests++;
      return res;
    } catch (e) {
      this.stats.requests++;
      throw e;
    }
  }

  async json<T>(url: string, signal?: AbortSignal): Promise<Fetched<T>> {
    const { value: body, fetchedAt } = await this.fetched(url, signal);
    try {
      return { value: JSON.parse(body) as T, fetchedAt };
    } catch {
      throw new SamsungApiError(`Not JSON (bot challenge page?): ${body.slice(0, 80)}`, url);
    }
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
