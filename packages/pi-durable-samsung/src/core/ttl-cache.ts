/** A value with the time samsung.com produced it (epoch ms). A cache hit keeps the original time. */
export type Fetched<T> = { value: T; fetchedAt: number };

type Entry = { promise: Promise<unknown>; ttl: number; settledAt?: number };

/**
 * Per-key TTL cache that shares the in-flight load (singleflight): concurrent callers of one key wait on one request.
 * A rejected load is forgotten so the next call tries again, unless `keep(error)` says the error is an answer (a 404):
 * then the rejection itself is cached for the TTL (negative cache).
 */
export class TtlCache {
  readonly #now: () => number;
  readonly #entries = new Map<string, Entry>();
  constructor(now: () => number) {
    this.#now = now;
  }

  /** `hit` is true when no new load started: a fresh settled entry, or a load already in flight. */
  get<T>(key: string, ttl: number, load: () => Promise<T>, keep?: (error: unknown) => boolean): { hit: boolean; value: Promise<T> } {
    const e = this.#entries.get(key);
    if (e && (e.settledAt === undefined || this.#now() - e.settledAt < e.ttl)) return { hit: true, value: e.promise as Promise<T> };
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
    this.#entries.set(key, entry);
    return { hit: false, value: promise };
  }
}
