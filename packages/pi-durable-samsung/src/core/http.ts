/**
 * Fetch client shared by every samsung.com storefront: a URL-prefix allow-list, browser headers, per-request timeout,
 * retry with backoff, the shared request limiter, an optional body cache and content-free observer events.
 * Pure `fetch` (Workers, Node, Bun); no DOM, no fs. Storefront clients (SamsungUsApi, aem-toko) build on it.
 */
import { realSleep, type RequestLimiter } from "./limiter.ts";
import { dropFromHttpCache, getHttpCacheOutcome } from "./http-cache-outcome.ts";
import type { SamsungObserver } from "./observe.ts";
import type { Fetched } from "./ttl-cache.ts";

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

/** Default cap for one response body. JP buy pages are 4–5 MB; the HTTP cache stores at most 16 MiB per entry. */
export const DEFAULT_MAX_BODY_BYTES = 16 * 1024 * 1024;
const MAX_REDIRECTS = 5;
const REDIRECT = new Set([301, 302, 303, 307, 308]);

/**
 * A 200 that is not the page: Akamai's "Access Denied" or bot-challenge interstitial. Only small HTML bodies are looked at,
 * so a real page that happens to mention one of these words is never mistaken for one.
 */
export function isBlockPage(body: string): boolean {
  return body.length < 100_000 && /<title>\s*(?:Access Denied|Pardon Our Interruption|Just a moment)|errors\.edgesuite\.net|\/_sec\/cp_challenge|sec-if-cpt-container|bm-verify/i.test(body);
}

/** Statuses worth another attempt. 403 is Akamai's block page: retried after a long pause, and the limiter is told to stop everyone. */
const RETRYABLE = new Set([403, 408, 425, 429, 500, 502, 503, 504]);

const DEFAULT_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36";

export class SamsungApiError extends Error {
  readonly status: number | undefined;
  readonly url: string;
  /** Unset: decided by status (no status = network failure, retried). False for answers no retry changes (oversized body, redirect off the allow-list). */
  readonly retryable: boolean | undefined;
  constructor(message: string, url: string, status?: number, retryable?: boolean) {
    super(message);
    this.name = "SamsungApiError";
    this.url = url;
    this.status = status;
    this.retryable = retryable;
  }
}

/** A fetched body with the URL that answered it (after redirects). */
export type FetchedBody = Fetched<string> & { url: string };

export type HttpClientOptions = SamsungApiOptions & {
  /** URL prefixes this client may fetch (scheme + host + path start). Anything else throws before a request is made. */
  allow: readonly string[];
  /** Default "en-US,en;q=0.9". */
  acceptLanguage?: string;
  /** Largest body accepted, bytes. Default 16 MiB. */
  maxBodyBytes?: number;
};

export class SamsungHttpClient {
  readonly #allow: readonly string[];
  readonly #acceptLanguage: string;
  readonly #fetch: typeof fetch;
  readonly #ua: string;
  readonly #timeout: number;
  readonly #maxBody: number;
  readonly #cache: SamsungApiOptions["cache"];
  readonly #limiter: RequestLimiter | undefined;
  readonly #retry: Required<RetryOptions>;
  readonly #now: () => number;
  readonly stats: ApiStats = { requests: 0, retries: 0, failures: 0 };
  /** The observer of this client; the service and catalog built on it report their cache lookups here too. */
  readonly observe: SamsungObserver | undefined;

  constructor(options: HttpClientOptions) {
    this.#allow = options.allow;
    this.#acceptLanguage = options.acceptLanguage ?? "en-US,en;q=0.9";
    const r = options.retry ?? {};
    this.#retry = { retries: r.retries ?? 2, baseDelayMs: r.baseDelayMs ?? 500, maxDelayMs: r.maxDelayMs ?? 8000, sleep: r.sleep ?? realSleep, random: r.random ?? Math.random };
    this.#limiter = options.limiter;
    this.#fetch = options.fetch ?? ((i, init) => fetch(i, init));
    this.#ua = options.userAgent ?? DEFAULT_UA;
    this.#timeout = options.timeoutMs ?? 20_000;
    this.#maxBody = options.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES;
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
   * `url` is where the body came from: redirects are followed one hop at a time, each hop checked against the allow-list.
   */
  async fetched(url: string, signal?: AbortSignal, accept = "application/json, text/plain, */*"): Promise<FetchedBody> {
    this.#check(url, url);
    const cached = await this.#cache?.get(url);
    if (this.#cache) this.observe?.({ type: "cache", layer: "http", key: url, hit: cached !== undefined });
    if (cached !== undefined) return { value: cached, fetchedAt: this.#now(), url };
    const got = await this.#fetchWithRetry(url, accept, signal);
    if (got.url === url) await this.#cache?.set(url, got.value); // a body-only cache cannot remember a redirect
    return got;
  }

  #check(target: string, asked: string): void {
    if (this.#allow.some((prefix) => target.startsWith(prefix))) return;
    throw new SamsungApiError(target === asked ? `Only URLs under ${this.#allow.join(", ")} are allowed` : `Redirected to ${target}, outside the allowed URLs`, asked, undefined, false);
  }

  async #fetchWithRetry(url: string, accept: string, signal?: AbortSignal): Promise<FetchedBody> {
    const { retries, baseDelayMs, maxDelayMs, sleep, random } = this.#retry;
    for (let attempt = 0; ; attempt++) {
      let failure: SamsungApiError;
      let retryAfterMs: number | undefined;
      const asked = performance.now();
      let sent: number | undefined; // unset while queued on the limiter: an attempt that never left reports nothing
      let status: number | "error" = "error";
      try {
        const once = () => ((sent = performance.now()), this.#attempt(url, accept, signal));
        const { res, url: from } = await (this.#limiter ? this.#limiter.run(once, signal) : once());
        const outcome = getHttpCacheOutcome(res);
        if (outcome) this.observe?.({ type: "cache", layer: "http", key: url, hit: outcome !== "miss", ...(outcome === "revalidated" ? { revalidated: true } : {}) });
        if (outcome === "hit") sent = undefined; // not a network attempt: skip the request event in `finally`
        else status = outcome === "revalidated" ? 304 : res.status;
        if (res.ok) {
          const value = await this.#body(res, url);
          if (isBlockPage(value)) {
            dropFromHttpCache(res); // the RFC 9111 cache stored it as a page; it must not serve it for a day
            this.#limiter?.penalize(Math.min(maxDelayMs * 2, 10_000));
            throw new SamsungApiError(`HTTP ${res.status} with a bot-challenge or Access Denied page instead of content (Akamai block)`, url, res.status, true);
          }
          const age = outcome === "hit" ? Number(res.headers.get("age")) : 0; // a 304 revalidation confirms the body is current
          return { value, fetchedAt: this.#now() - (Number.isFinite(age) && age > 0 ? age * 1000 : 0), url: from };
        }
        failure = new SamsungApiError(`HTTP ${res.status}${res.status === 403 ? " (Akamai may be blocking this IP)" : ""}`, url, res.status);
        const ra = Number(res.headers.get("retry-after"));
        if (Number.isFinite(ra) && ra > 0) retryAfterMs = Math.min(ra * 1000, maxDelayMs);
        if (res.status === 403 || res.status === 429) this.#limiter?.penalize(retryAfterMs ?? Math.min(maxDelayMs * 2, 10_000));
      } catch (e) {
        if (signal?.aborted) throw e; // the caller gave up: never retry that
        failure = e instanceof SamsungApiError ? e : networkError(e, url, this.#timeout);
      } finally {
        if (sent !== undefined) this.observe?.({ type: "request", url, attempt, status, waitMs: sent - asked, ms: performance.now() - sent });
      }
      const retryable = failure.retryable ?? (failure.status === undefined || RETRYABLE.has(failure.status));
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

  /** One attempt: redirects are followed by hand so every hop is checked against the allow-list before it is requested. */
  async #attempt(url: string, accept: string, signal?: AbortSignal): Promise<{ res: Response; url: string }> {
    const timeout = AbortSignal.timeout(this.#timeout);
    const init: RequestInit = {
      headers: { "user-agent": this.#ua, accept, "accept-language": this.#acceptLanguage },
      redirect: "manual",
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    };
    let at = url;
    for (let hop = 0; ; hop++) {
      let res: Response;
      try {
        res = await this.#fetch(at, init);
      } catch (e) {
        this.stats.requests++;
        throw e;
      }
      // A fresh RFC 9111 hit never left the box: it is not an HTTP attempt.
      if (getHttpCacheOutcome(res) !== "hit") this.stats.requests++;
      const location = REDIRECT.has(res.status) ? res.headers.get("location") : null;
      if (!location) return { res, url: at };
      await res.body?.cancel();
      if (hop >= MAX_REDIRECTS) throw new SamsungApiError(`More than ${MAX_REDIRECTS} redirects`, url, res.status, false);
      at = new URL(location, at).href;
      this.#check(at, url);
    }
  }

  /** The body as text, refused past `maxBodyBytes` (by Content-Length up front, else while streaming). */
  async #body(res: Response, url: string): Promise<string> {
    const tooBig = () => new SamsungApiError(`Response body is larger than ${this.#maxBody} bytes`, url, res.status, false);
    if (Number(res.headers.get("content-length")) > this.#maxBody) {
      await res.body?.cancel();
      throw tooBig();
    }
    if (!res.body) return "";
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let size = 0;
    let text = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return text + decoder.decode();
      size += value.byteLength;
      if (size > this.#maxBody) {
        await reader.cancel();
        throw tooBig();
      }
      text += decoder.decode(value, { stream: true });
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
}

/** A failure with no HTTP answer: a timeout, a DNS or connection error. Not labelled as an Akamai block: nothing says it is one. */
function networkError(e: unknown, url: string, timeoutMs: number): SamsungApiError {
  const name = e instanceof Error ? e.name : "";
  if (name === "TimeoutError") return new SamsungApiError(`No answer within ${timeoutMs} ms`, url);
  const cause = e instanceof Error && e.cause instanceof Error ? ` (${e.cause.message})` : "";
  return new SamsungApiError(`Request failed: ${e instanceof Error ? e.message : String(e)}${cause}`, url);
}
