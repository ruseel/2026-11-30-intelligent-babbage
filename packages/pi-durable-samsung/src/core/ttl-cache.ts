/** A value with the time samsung.com produced it (epoch ms). A cache hit keeps the original time. */
export type Fetched<T> = { value: T; fetchedAt: number };

type Entry = { promise: Promise<unknown>; ttl: number; settledAt?: number };

/** Default bound on entries: parsed JP buy pages are ~0.8 MB each and GPV price maps ~200 KB. */
export const DEFAULT_MAX_ENTRIES = 256;

/**
 * Per-key TTL cache that shares the in-flight load (singleflight): concurrent callers of one key wait on one request.
 * A rejected load is forgotten so the next call tries again, unless `keep(error)` says the error is an answer (a 404):
 * then the rejection itself is cached for the TTL (negative cache).
 * The load runs without any caller's AbortSignal: a caller that passes `signal` stops waiting when it aborts, while the
 * load goes on for the other waiters. Past `maxEntries`, expired then least recently used settled entries are evicted.
 */
export class TtlCache {
  readonly #now: () => number;
  readonly #max: number;
  readonly #entries = new Map<string, Entry>();
  constructor(now: () => number, opts: { maxEntries?: number } = {}) {
    this.#now = now;
    this.#max = opts.maxEntries ?? DEFAULT_MAX_ENTRIES;
  }

  get size(): number {
    return this.#entries.size;
  }

  /** `hit` is true when no new load started: a fresh settled entry, or a load already in flight. */
  get<T>(key: string, ttl: number, load: () => Promise<T>, keep?: (error: unknown) => boolean, signal?: AbortSignal): { hit: boolean; value: Promise<T> } {
    const e = this.#entries.get(key);
    if (e && (e.settledAt === undefined || this.#now() - e.settledAt < e.ttl)) {
      this.#entries.delete(key); // most recently used goes last
      this.#entries.set(key, e);
      return { hit: true, value: waitFor(e.promise as Promise<T>, signal) };
    }
    const entry: Entry = { promise: Promise.resolve(), ttl };
    const promise = load().then(
      (v) => ((entry.settledAt = this.#now()), v),
      (err: unknown) => {
        if (keep?.(err)) entry.settledAt = this.#now();
        else if (this.#entries.get(key) === entry) this.#entries.delete(key);
        throw err;
      },
    );
    entry.promise = promise;
    promise.catch(() => {}); // a cached rejection is observed by its callers, not reported as unhandled
    this.#entries.delete(key);
    this.#entries.set(key, entry);
    this.#evict();
    return { hit: false, value: waitFor(promise, signal) };
  }

  #evict(): void {
    if (this.#entries.size <= this.#max) return;
    const now = this.#now();
    for (const [k, e] of this.#entries) if (e.settledAt !== undefined && now - e.settledAt >= e.ttl) this.#entries.delete(k);
    for (const [k, e] of this.#entries) {
      if (this.#entries.size <= this.#max) return;
      if (e.settledAt !== undefined) this.#entries.delete(k); // in-flight loads stay: their waiters share them
    }
  }
}

/** `promise`, or a rejection with the signal's reason as soon as `signal` aborts. */
function waitFor<T>(promise: Promise<T>, signal: AbortSignal | undefined): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) return Promise.reject(signal.reason);
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(signal.reason);
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener("abort", onAbort));
  });
}
