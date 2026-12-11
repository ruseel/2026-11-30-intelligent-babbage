/**
 * Node-only RFC 9111 HTTP cache for the samsung.com clients, built on undici's cache interceptor.
 * Origin cache-control is ignored: every successful GET is stored with a configurable
 * TTL (default 24 h) so a landing page without max-age and a buy page with max-age=442
 * are both served from cache with no network until that TTL elapses, then revalidated.
 * Live data (ecom-data and Toko price/stock, offers, pricing promotions, add-on prices, reviews:
 * `isLiveData`) is never stored: the service keeps it for seconds to minutes instead.
 *
 * Do not import this module from Workers. Use `createHttpCache` / `createHttpCacheFetch`
 * and pass the resulting `fetch` as SamsungApiOptions.fetch.
 */
import { AsyncLocalStorage } from "node:async_hooks";
import { Agent, fetch as undiciFetch, interceptors, cacheStores, type Dispatcher } from "undici";
import { setHttpCacheOutcome, type HttpCacheOutcome } from "./http-cache-outcome.ts";

/**
 * Responses that carry price, stock, offers, bundle prices or reviews. They change during the day, so this cache must
 * not keep them. `pathAndQuery` is a URL or its path + query; only the path and query decide, so it covers every host.
 */
export function isLiveData(pathAndQuery: string): boolean {
  const u = new URL(pathAndQuery, "https://www.samsung.com");
  if (u.pathname.includes("/getEddForProductsAndDeliveryModes") || TOKO_LIVE.test(u.pathname) || GPV_SKU_DEVICES.test(u.pathname)) return true;
  if (!u.pathname.includes("/gapi/v1/bridge/cacheable/")) return false;
  if (u.pathname.endsWith("/ecom-data") || u.pathname.includes("/cacheable/bv/")) return true;
  return u.pathname.endsWith("/bridge-data") && LIVE_BRIDGE.has(u.searchParams.get("data_type") ?? "");
}
const LIVE_BRIDGE = new Set(["Offer,ExchangeDevices", "PricingPromotion", "Promotions", "AddOnData"]);
/** Toko Commerce price + stock (`products?productCodes=…`) and stock only (`products/stockinfo`), on any site code. */
const TOKO_LIVE = /^\/tokocommercewebservices\/v2\/[^/]+\/products(?:\/stockinfo)?\/?$/;
/** GPV trade-in price map for one SKU: the AEM-storefront counterpart of bridge-data Offer,ExchangeDevices. */
const GPV_SKU_DEVICES = /^\/v1\/exchange\/api\/[^/]+\/trade-in\/sku-devices\//;

/** Freshness lifetime written onto GET responses. Origin max-age / missing cache-control is replaced with this. */
export const DEFAULT_HTTP_CACHE_TTL_SECONDS = 86_400;

const DEFAULT_MAX_SIZE = 128 * 1024 * 1024;
const DEFAULT_MAX_ENTRY_SIZE = 16 * 1024 * 1024;
const DEFAULT_MAX_COUNT = 2048;

export type HttpCacheOptions = {
  /** SQLite file path (undici SqliteCacheStore). Unset = in-memory. */
  path?: string;
  /** Seconds the rewritten Cache-Control max-age lasts. Default 86400 (or SAMSUNG_HTTP_CACHE_TTL). */
  ttlSeconds?: number;
  /** Injected store (tests). Overrides `path`. */
  store?: CacheStore;
  /** Memory store budget, bytes. Default 128 MiB (several 4 MiB landing pages). */
  maxSize?: number;
  /** Memory/SQLite max bytes for one response. Default 16 MiB. */
  maxEntrySize?: number;
};

/** The subset of undici's CacheStore the factory accepts; kept local so callers need no undici types. */
export type CacheStore = {
  get(key: unknown): unknown;
  createWriteStream(key: unknown, value: unknown): unknown;
  delete(key: unknown): unknown;
  close?(): void;
};

export type HttpCache = {
  fetch: typeof fetch;
  close(): Promise<void>;
};

type Attempt = { network: boolean; status?: number };

const pending = new AsyncLocalStorage<Attempt>();

function ttlOf(options: HttpCacheOptions): number {
  const raw = options.ttlSeconds ?? (process.env.SAMSUNG_HTTP_CACHE_TTL !== undefined ? Number(process.env.SAMSUNG_HTTP_CACHE_TTL) : DEFAULT_HTTP_CACHE_TTL_SECONDS);
  return Number.isFinite(raw) && raw >= 0 ? raw : DEFAULT_HTTP_CACHE_TTL_SECONDS;
}

function pathOf(options: HttpCacheOptions): string | undefined {
  if (options.store) return undefined;
  if (options.path !== undefined) return options.path || undefined;
  const env = process.env.SAMSUNG_HTTP_CACHE;
  return env ? env : undefined;
}

function isFreshnessStatus(status: number): boolean {
  return status === 200 || status === 304 || (status >= 301 && status <= 308);
}

/** Closer to the network than the cache: the cache then sees our TTL (or no-store for live data), not the origin's. */
function rewriteTtl(ttlSeconds: number): Dispatcher.DispatcherComposeInterceptor {
  return (dispatch) => (opts, handler) => {
    const method = (opts.method ?? "GET").toUpperCase();
    if (method !== "GET" && method !== "HEAD") return dispatch(opts, handler);
    const live = isLiveData(opts.path ?? "/");
    const orig = handler.onResponseStart?.bind(handler);
    handler.onResponseStart = (controller, status, headers, statusMessage) => {
      if (live) headers["cache-control"] = "no-store";
      else if (isFreshnessStatus(status)) headers["cache-control"] = `public, max-age=${ttlSeconds}`;
      return orig?.(controller, status, headers, statusMessage);
    };
    return dispatch(opts, handler);
  };
}

/** Innermost: only runs when the cache interceptor goes to the network (miss or revalidation). */
function trackNetwork(): Dispatcher.DispatcherComposeInterceptor {
  return (dispatch) => (opts, handler) => {
    const box = pending.getStore();
    if (!box) return dispatch(opts, handler);
    box.network = true;
    const orig = handler.onResponseStart?.bind(handler);
    handler.onResponseStart = (controller, status, headers, statusMessage) => {
      box.status = status;
      return orig?.(controller, status, headers, statusMessage);
    };
    return dispatch(opts, handler);
  };
}

function makeStore(options: HttpCacheOptions): { store: CacheStore; closeStore: () => void } {
  if (options.store) return { store: options.store, closeStore: () => {} };
  const file = pathOf(options);
  const maxEntrySize = options.maxEntrySize ?? DEFAULT_MAX_ENTRY_SIZE;
  if (file) {
    const store = new cacheStores.SqliteCacheStore({ location: file, maxEntrySize });
    return { store, closeStore: () => store.close() };
  }
  return {
    store: new cacheStores.MemoryCacheStore({
      maxSize: options.maxSize ?? DEFAULT_MAX_SIZE,
      maxEntrySize,
      maxCount: DEFAULT_MAX_COUNT,
    }),
    closeStore: () => {},
  };
}

/**
 * Build a fetch that caches GET responses for `ttlSeconds`. Close it to shut the undici Agent
 * (and a SQLite store) so tests do not leak handles.
 */
export function createHttpCache(options: HttpCacheOptions = {}): HttpCache {
  const ttlSeconds = ttlOf(options);
  const { store, closeStore } = makeStore(options);
  const agent = new Agent().compose(
    trackNetwork(),
    rewriteTtl(ttlSeconds),
    // private: samsung.com sends Set-Cookie on HTML pages, and undici's shared cache
    // refuses to store those even when Cache-Control is public. This is a per-process cache.
    interceptors.cache({ store: store as never, type: "private" }),
  );
  const fetchImpl = (async (input: Parameters<typeof fetch>[0], init?: RequestInit) => {
    const box: Attempt = { network: false };
    const res = await pending.run(box, () => undiciFetch(input as never, { ...(init as object), dispatcher: agent } as never));
    const outcome: HttpCacheOutcome = !box.network ? "hit" : box.status === 304 ? "revalidated" : "miss";
    const u = new URL(String(input instanceof Request ? input.url : input));
    setHttpCacheOutcome(res as unknown as Response, outcome, () => void store.delete({ origin: u.origin, method: "GET", path: u.pathname + u.search }));
    return res as unknown as Response;
  }) as typeof fetch;
  return {
    fetch: fetchImpl,
    async close() {
      closeStore();
      await agent.close();
    },
  };
}

export function createHttpCacheFetch(options: HttpCacheOptions = {}): typeof fetch {
  return createHttpCache(options).fetch;
}
