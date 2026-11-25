/**
 * Where a SamsungService (and so its page/doc cache) lives, chosen per run and recorded in meta.json:
 *   task    a fresh service for every task: cold cache, no task sees another's pages, so results do not depend on order or concurrency
 *   repeat  one service per repeat round, dropped at the next round
 *   run     one service for the whole run (warm cache; with concurrency > 1 which task hits the cache is timing-dependent)
 * The request limiter is NOT part of the scope: it is one per process whatever the scope, so parallel tasks share the rate budget.
 */
import type { CacheScope } from "../types.ts";

export type ServiceScope<S> = {
  scope: CacheScope;
  /** The service a task should use, and a `release` to call when the task is done. */
  acquire(): { service: S; release(): void };
  /** Start of a repeat round: a `repeat` scope drops its service here. */
  newRepeat(repeat: number): void;
  /** Counters summed over every service this scope has made. */
  totals(): Record<string, number>;
};

export function createServiceScope<S>(scope: CacheScope, make: () => S, statsOf: (s: S) => Record<string, number>): ServiceScope<S> {
  let current: S | undefined;
  let made = 0;
  const done: Record<string, number> = {};
  const add = (into: Record<string, number>, s: S) => {
    for (const [k, v] of Object.entries(statsOf(s))) into[k] = (into[k] ?? 0) + v;
  };
  return {
    scope,
    acquire() {
      if (scope === "task") {
        const service = make();
        made++;
        return { service, release: () => add(done, service) };
      }
      if (!current) (current = make()), made++;
      return { service: current, release: () => {} };
    },
    newRepeat() {
      if (scope === "repeat" && current) (add(done, current), (current = undefined));
    },
    totals() {
      const out = { ...done };
      if (current) add(out, current);
      out.services = made;
      return out;
    },
  };
}

/** The scopes the CLI accepts. */
export const CACHE_SCOPES: CacheScope[] = ["task", "repeat", "run"];
