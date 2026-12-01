# Errors and compare

A bad family or SKU comes back as a value `{ error: { code, message, didYouMean } }`, not a thrown rejection, so sibling calls in the same script keep their results. Compare still returns the products that loaded. Guessed slugs are not retried blindly.

## Sub-features

- `error-value` resolves a failed tool to `{ error }` so `Promise.all` siblings keep their results.
- `partial-compare` returns the other products when one family is unknown, and is an error only when every product fails.
- `negative-cache` does not refetch a 404 family within the page TTL, and still names candidates.
- `no-guessed-slug` tips tell the model to take slugs from `samsung_search` or `relatedFamilies`, with no hard-coded slug to copy.
- `no-data-page` treats a 200 page that is not a buy page like a missing family and remembers it.

## How to get to it (user POV)

- An agent script runs independent `samsung_*` calls together and checks `r.error` on each result.
- An agent calls `tools.samsung_compare({ products: [...] })` with a mix of real and unknown families.
- The per-turn samsung tips tell the script how to handle errors and slugs.

## Driving it with the verify command

Preconditions:

- `npm run verify:doctor` exits 0.
- `PI_FAUX_CODE` and `PI_BASE_URL` are unset.

- **Partial compare and wrong SKU.** Run `node --test --experimental-strip-types packages/pi-durable-samsung/test/partial.test.ts`. Exit 0. A compare with one unknown family still lists the other products and records the failure; every product failing is an error.
- **404 memory and tips.** Run `node --test --experimental-strip-types packages/pi-durable-samsung/test/guessed-slug.test.ts packages/pi-durable-samsung/test/extension.test.ts`. Exit 0. A 404 is not requested again within the page TTL. The tips mention `p.url` (not `p.buyUrl`) and say to take slugs from search, and they mention `.error` or `allSettled`.
- **Sibling calls in codemode.** Run `node --test --experimental-strip-types packages/pi-durable-samsung/test/codemode-e2e.test.ts`. Exit 0. The test named for a failing tool in `Promise.all` still has the sibling SKU.
- **Proof.** Run `npm run verify` after any change here and keep `.verify/last-run.txt`.

## Gotchas

- A 10-minute memory for a 200 page with no product data is intentional and pending a product decision. Do not drop it in a drive, and do not treat changing it as part of this journey.
- A server error (5xx) must not be remembered as an unknown family; `guessed-slug.test.ts` covers that.
- Tips used to force `Promise.all` as if a throw would cancel siblings. The current contract is that samsung calls resolve to `{ error }`, so `Promise.all` is safe. Assert `.error` or `allSettled`, not a single wording.
