# Product lookup

A caller can search samsung.com/us families, read one model's variants with prices and stock, and get specs or facts the spec table does not carry (water resistance, S Pen, exclusive colors).

## Sub-features

- `search-families` returns distinct slugs for models such as S26, S26+, S26 FE, and Ultra, including plus, `+`, and Korean model words.
- `product-scope` returns only the requested family's variants and lists siblings as `relatedFamilies`.
- `live-price` merges buy-page variants with ecom-data prices when the fixture provides them.
- `missing-spec-rows` answers S Pen, IP rating, and exclusive colors from device facts, footnotes, or FAQ, not from the spec table.
- `unknown-sku` is an error, not a silent fallback to another family on the same page.

## How to get to it (user POV)

- An agent script calls `tools.samsung_search`, then `tools.samsung_get_product` / `samsung_get_specs` / `samsung_get_device_facts` / `samsung_get_faq` / `samsung_get_footnotes`.
- A program constructs `SamsungService` and calls `search`, `getProduct`, `getSpecs`, and the same fact methods.
- A person asks the same question through `npm run ask` (live; not this offline journey).

## Driving it with the verify command

Preconditions:

- `npm run verify:doctor` exits 0.
- `PI_FAUX_CODE` and `PI_BASE_URL` are unset.

- **Family search and product scope.** Run `node --test --experimental-strip-types packages/pi-durable-samsung/test/family.test.ts`. Exit 0. The search test reports distinct slugs for S26 / S26+ / S26 FE / Ultra, and a product test reports only that family's variants plus `relatedFamilies`.
- **Merged overview, specs, and hidden facts.** Run `node --test --experimental-strip-types packages/pi-durable-samsung/test/service.test.ts`. Exit 0. Tests pass for live ecom-data prices, exclusive colors, water-resistance footnotes, Compare-JSON S Pen / IP facts, and an unknown SKU error.
- **Proof.** If this was part of a broader change, run `npm run verify` and keep `.verify/last-run.txt`. The file must show `typecheck exit 0` and both packages' tests with 0 failed.

## Gotchas

- The spec table has no water-resistance or S Pen row. A proof that only calls `getSpecs` for those facts is the wrong path; use the service tests above.
- One buy page can serve several models. Mixing S26 and S26+ prices is a failure, even if the URL looks shared.
- Search hits use `buyUrl`; the product object uses `url`. The tip must print `p.url`.
- These tests must not open samsung.com. If a test hangs on a socket, the fixture `fetch` was not injected.
