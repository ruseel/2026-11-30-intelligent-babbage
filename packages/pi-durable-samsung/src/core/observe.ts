/**
 * Content-free facts the client and service report to an optional observer, for profiling where a question's time went.
 * URLs, statuses, cache keys and times only: never a request or response body.
 */
export type CacheLayer = "http" | "page" | "doc" | "live" | "sitemap" | "buyspa";

export type SamsungEvent =
  /** One HTTP attempt (a retried request reports each attempt; `attempt` 0 is the first). `waitMs` is time queued on the limiter, `ms` the request itself up to the body read. */
  | { type: "request"; url: string; attempt: number; status: number | "error"; waitMs: number; ms: number }
  /** The pause before the next attempt of `url`. */
  | { type: "backoff"; url: string; ms: number }
  /** A lookup in one of the caches; a miss is followed by the fetch that fills it. `revalidated` means the RFC 9111 HTTP cache sent a conditional request and got 304. */
  | { type: "cache"; layer: CacheLayer; key: string; hit: boolean; revalidated?: boolean }
  /** A samsung_* tool returned an error value (`{ error }`) instead of throwing: still a failed call. */
  | { type: "tool_error"; tool: string; code: string };

export type SamsungObserver = (event: SamsungEvent) => void;
