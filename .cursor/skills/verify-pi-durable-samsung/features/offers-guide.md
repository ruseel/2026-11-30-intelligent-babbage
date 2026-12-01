# Offers guide

`samsung_get_offers` returns a curated `OfferGuide`: a quotable `summary` and ranked `groups` (instant discount, trade-in, add-on deals, app perks, conditional). Amounts come from the data; gated offers are not public prices.

## Sub-features

- `ranked-groups` lists public offers in the rank order above, with a summary a model can almost quote.
- `real-amounts` never invents a saving; unknown values are `valueUnknown`, and `saves` matches the stated prices.
- `standalone-basis` measures some add-on savings against the current solo price (`savesBasis: "vs_standalone"`), not against list.
- `conditional-offers` sit in `conditional` and are not added to the public price.
- `detail-flag` hides the raw offer list unless `detail:true`.

## How to get to it (user POV)

- An agent script calls `tools.samsung_get_offers({ family, sku })` and prints `o.asOf`, `o.summary`, and `o.groups`.
- A program calls `SamsungService.getOfferGuide`.
- A person asks a benefit question through `npm run ask` (live; not this offline journey).

## Driving it with the verify command

Preconditions:

- `npm run verify:doctor` exits 0.
- `PI_FAUX_CODE` and `PI_BASE_URL` are unset.

- **Curated guide.** Run `node --test --experimental-strip-types packages/pi-durable-samsung/test/offers.test.ts`. Exit 0. Tests pass for ranked groups, no invented amounts, trade-in as "up to", gated offers last, and `detail:true` adding the raw list.
- **Codemode print path.** Run `node --test --experimental-strip-types packages/pi-durable-samsung/test/codemode-e2e.test.ts`. Exit 0. The offers test prints a guide whose `kinds` start with `instant_discount` and include `conditional`.
- **Proof.** For a change that also touches types or tips, run `npm run verify` and keep `.verify/last-run.txt`.

## Gotchas

- Do not add the parts of a bundle price to "check" the total. The add-on group says a bundle price covers the whole bundle.
- `endsOn` is a US Eastern calendar date; `asOf` is UTC.
- The live S26 sample in `test/fixtures/offers-s26-sample.json` is the fixture, not a live pull. Do not refresh it during verification.
