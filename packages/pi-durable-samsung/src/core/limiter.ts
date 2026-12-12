/**
 * Shared request limiter for samsung.com: a token bucket (sustained rate + burst), a cap on requests in flight, and a
 * `penalize()` pause that every waiting caller honors (used after HTTP 403/429 so one blocked request slows the whole process).
 * samsung.com sits behind Akamai: a burst of ~150 requests got an IP blocked, so share ONE limiter across every service in a process.
 * `now` and `sleep` are injectable so tests run on a fake clock without waiting.
 */
export type LimiterOptions = {
  /** Sustained requests per second. Default 4. */
  ratePerSec?: number;
  /** Bucket size: requests allowed back to back before the rate applies. Default 12. */
  burst?: number;
  /** Requests in flight at once. Default 4. */
  maxConcurrent?: number;
  now?: () => number;
  sleep?: (ms: number, signal?: AbortSignal) => Promise<void>;
};

export type LimiterStats = { acquired: number; waitedMs: number; penalties: number; peakInFlight: number };

export const realSleep = (ms: number, signal?: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason ?? new Error("aborted"));
    const t = setTimeout(done, ms);
    const onAbort = () => (clearTimeout(t), reject(signal!.reason ?? new Error("aborted")));
    function done() {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }
    signal?.addEventListener("abort", onAbort, { once: true });
  });

export class RequestLimiter {
  readonly ratePerSec: number;
  readonly burst: number;
  readonly maxConcurrent: number;
  readonly #now: () => number;
  readonly #sleep: (ms: number, signal?: AbortSignal) => Promise<void>;
  #tokens: number;
  #refilledAt: number;
  #pausedUntil = 0;
  #inFlight = 0;
  #queue: (() => void)[] = [];
  readonly stats: LimiterStats = { acquired: 0, waitedMs: 0, penalties: 0, peakInFlight: 0 };

  constructor(o: LimiterOptions = {}) {
    this.ratePerSec = Math.max(0.1, o.ratePerSec ?? 4);
    this.burst = Math.max(1, Math.floor(o.burst ?? 12));
    this.maxConcurrent = Math.max(1, Math.floor(o.maxConcurrent ?? 4));
    this.#now = o.now ?? Date.now;
    this.#sleep = o.sleep ?? realSleep;
    this.#tokens = this.burst;
    this.#refilledAt = this.#now();
  }

  /** Stop handing out slots for `ms` (a block or throttle was seen). Later calls extend, never shorten, the pause. */
  penalize(ms: number): void {
    this.#pausedUntil = Math.max(this.#pausedUntil, this.#now() + ms);
    this.stats.penalties++;
  }

  /** Wait for a slot, run `fn`, release the slot. */
  async run<T>(fn: () => Promise<T>, signal?: AbortSignal): Promise<T> {
    await this.#acquire(signal);
    try {
      signal?.throwIfAborted();
      return await fn();
    } finally {
      this.#release();
    }
  }

  async #acquire(signal?: AbortSignal): Promise<void> {
    signal?.throwIfAborted();
    const t0 = this.#now();
    while (this.#inFlight >= this.maxConcurrent) {
      await new Promise<void>((resolve, reject) => {
        const wake = () => {
          signal?.removeEventListener("abort", onAbort);
          resolve();
        };
        const onAbort = () => {
          const index = this.#queue.indexOf(wake);
          if (index !== -1) this.#queue.splice(index, 1);
          reject(signal?.reason ?? new Error("aborted"));
        };
        this.#queue.push(wake);
        signal?.addEventListener("abort", onAbort, { once: true });
      });
      if (signal?.aborted) {
        this.#queue.shift()?.();
        throw signal.reason ?? new Error("aborted");
      }
    }
    this.#inFlight++; // reserve before waiting so the concurrency cap holds while we sleep for a token
    this.stats.peakInFlight = Math.max(this.stats.peakInFlight, this.#inFlight);
    try {
      for (;;) {
        const now = this.#now();
        if (now < this.#pausedUntil) {
          await this.#sleep(this.#pausedUntil - now, signal);
          continue;
        }
        this.#tokens = Math.min(this.burst, this.#tokens + ((now - this.#refilledAt) / 1000) * this.ratePerSec);
        this.#refilledAt = now;
        if (this.#tokens >= 1) {
          this.#tokens -= 1;
          break;
        }
        await this.#sleep(Math.ceil(((1 - this.#tokens) / this.ratePerSec) * 1000), signal);
      }
    } catch (e) {
      this.#release();
      throw e;
    }
    this.stats.acquired++;
    this.stats.waitedMs += this.#now() - t0;
  }

  #release(): void {
    this.#inFlight--;
    this.#queue.shift()?.();
  }
}
