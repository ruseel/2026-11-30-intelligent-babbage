# HTTP cache and freshness

Static samsung.com documents can be reused for 24 hours without a network. Live price, stock, offer, and review responses are not stored in that cache. A cached value reports the time it was really fetched, not the time of the later call. Parallel tools on one family share one in-flight download.

## Sub-features

- `static-hit` serves a buy page or landing page from the HTTP cache on the second call within the TTL, with no network.
- `live-excluded` never stores ecom-data, offers, or reviews in the 24-hour HTTP cache.
- `fetched-at` on a cache hit is the original fetch time (or the time samsung.com sent the page), not now.
- `short-live-ttl` reuses ecom-data for seconds, then fetches the live price again.
- `singleflight` makes four parallel tools on one family fetch its buy page once.

## How to get to it (user POV)

- `ask` and the `pi-durable` / `pi-retrieval` adapters pass an undici HTTP cache as `fetch`.
- A program calls `createHttpCache` or `createHttpCacheFetch` from `pi-durable-samsung/http-cache` and passes it to `SamsungService`.
- `SAMSUNG_HTTP_CACHE` selects a SQLite file; `SAMSUNG_HTTP_CACHE_TTL` changes the static TTL.

## Driving it with the verify command

Preconditions:

- `npm run verify:doctor` exits 0.
- `PI_FAUX_CODE` and `PI_BASE_URL` are unset.

- **HTTP cache policy.** Run `node --test --experimental-strip-types packages/pi-durable-samsung/test/http-cache.test.ts packages/pi-durable-samsung/test/live-freshness.test.ts`. Exit 0. Static pages hit the cache; live price, stock, offer, and review URLs do not; a cached buy page keeps the time it was sent.
- **Service timestamps and dedupe.** Run `node --test --experimental-strip-types packages/pi-durable-samsung/test/cache-time.test.ts packages/pi-durable-samsung/test/dedupe.test.ts`. Exit 0. Cached FAQ, specs, and offers keep their fetch time; four parallel tools on one family fetch the buy page once; ecom-data is fetched again after a minute of fake time.
- **Proof.** Run `npm run verify` and keep `.verify/last-run.txt`.

## Gotchas

- Tests inject a fake clock or a short TTL. A one-second wait in an HTTP-cache revalidation test is part of that file today; do not add new real sleeps, and do not use the wall clock to prove TTL.
- `createHttpCache` is Node-only. Do not import `pi-durable-samsung/http-cache` from the Workers typecheck project (`tsconfig.json` excludes it; `tsconfig.node.json` includes it).
- Cookie-bearing HTML is stored in a private per-process cache. A "shared" cache would refuse those responses; that is already how the factory is configured.
