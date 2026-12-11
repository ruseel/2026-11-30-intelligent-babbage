/**
 * Marks a Response served through the Node undici HTTP cache, so the client can
 * report a hit or a 304 revalidation without importing undici (Workers stay clean).
 */
export type HttpCacheOutcome = "hit" | "revalidated" | "miss";

const outcomes = new WeakMap<Response, HttpCacheOutcome>();

export function setHttpCacheOutcome(res: Response, outcome: HttpCacheOutcome): void {
  outcomes.set(res, outcome);
}

export function getHttpCacheOutcome(res: Response): HttpCacheOutcome | undefined {
  return outcomes.get(res);
}
