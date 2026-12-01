# pi-durable-samsung verification map

This directory is the maintained source for verifying the user-facing behavior of the pi-durable-samsung library and the samsung-bench CLI. Read the index before driving a change, then use the matching feature file as the recipe.

## Baseline preconditions

- Work from the monorepo root (the directory with `packages/pi-durable-samsung` and `packages/samsung-bench`).
- Node `>= 22.6` and a completed `npm install`.
- `npm run verify:doctor` exits 0.
- Do not drive a live samsung.com or model-API session as verification. The offline fixtures in `packages/pi-durable-samsung/test/fixtures` are the source of truth for these journeys.
- Leave `PI_FAUX_CODE` and `PI_BASE_URL` unset so adapter tests cannot reach the network.

## Driving conventions

- Start every recipe from a clean process (each `node --test` invocation is isolated). The tests inject their own `fetch` and clocks.
- Treat every command as literal. Keep quoted names and flags unchanged.
- Prefer `npm run verify` when the change could affect types, more than one package, or bench adapters. Use a single test file only in the edit loop, then still run `npm run verify` before commit.
- Restore nothing after a run; tests do not mutate the repo. Do not remove `.verify/` during cleanup.

## Proof and skip reporting

- Capture the command, exit code, and the test or typecheck summary, not only "it passed."
- Keep `.verify/last-run.txt` after `npm run verify`. That file is the artifact.
- A journey that needs a missing fixture reports a failure. Do not weaken the journey to make it pass.
- Do not report a skipped adapter test as verified. If the faux pi-durable test is skipped, the library checkout or `PI_SAMSUNG_DIR` is wrong; fix that first.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph describing the user-visible behavior. It then uses exactly four H2 sections in this order.

1. `Sub-features` lists short IDs with one line for each behavior.
2. `How to get to it (user POV)` lists every user entry point.
3. `Driving it with the verify command` starts with `Preconditions:` and uses labeled bullets that pair each user action with an exact command and observable result.
4. `Gotchas` lists traps that can waste or invalidate a verification run.

## Features

- [product-lookup](product-lookup.md) — search families, live or SSR prices, related models, and facts that are not in the spec table.
- [offers-guide](offers-guide.md) — curated offer groups, real amounts, and gated offers that are not public prices.
- [errors-and-compare](errors-and-compare.md) — guessed slugs, 404 memory, error values that do not cancel siblings, and partial compares.
- [http-cache-and-freshness](http-cache-and-freshness.md) — 24-hour cache for static pages, no long cache for live prices, real fetch times, and in-flight dedupe.
- [bench-offline](bench-offline.md) — mock and faux adapters, profiles, and task-file validation, all without a network.
