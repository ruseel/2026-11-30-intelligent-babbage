/**
 * Marks a Response served through the Node undici HTTP cache, so the client can
 * report a hit or a 304 revalidation without importing undici (Workers stay clean),
 * and drop a stored response whose body turned out not to be the page (a 200 block page).
 */
export type HttpCacheOutcome = "hit" | "revalidated" | "miss";

const outcomes = new WeakMap<Response, HttpCacheOutcome>();
const droppers = new WeakMap<Response, () => void>();

export function setHttpCacheOutcome(res: Response, outcome: HttpCacheOutcome, drop?: () => void): void {
  outcomes.set(res, outcome);
  if (drop) droppers.set(res, drop);
}

export function getHttpCacheOutcome(res: Response): HttpCacheOutcome | undefined {
  return outcomes.get(res);
}

/** Forget the stored copy of `res`; a no-op for a response that did not come through the HTTP cache. */
export function dropFromHttpCache(res: Response): void {
  droppers.get(res)?.();
}
