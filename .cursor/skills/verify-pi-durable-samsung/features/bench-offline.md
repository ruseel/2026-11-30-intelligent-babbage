# Bench offline adapters

samsung-bench can run and grade tasks without a network: mock adapters for the runner, a faux pi-durable wiring check, and task-file validation. A change to the library still has to typecheck these adapters.

## Sub-features

- `mock-runner` records ok, error, and timeout outcomes and writes transcripts.
- `faux-wiring` runs the real pi-durable adapter with `PI_PROVIDER=faux` and returns the canned text, with no samsung.com and no model key.
- `profile-isolation` attributes samsung.com requests and tool calls to the question that caused them, and stores no question or answer text in the profile.
- `task-validate` accepts the us and kr task files and reports fact counts.
- `adapter-typecheck` compiles `pi-durable.ts` and `pi-samsung-retrieval.ts` with the workspace `pi-durable-samsung` types.

## How to get to it (user POV)

- `bun run bench:mock` or `bun run test` in `packages/samsung-bench`.
- `bun run validate` for task-file sanity.
- `bun run typecheck` / `bun run verify` for adapter compilation.
- A live `bun run bench:us -- --adapter pi-durable` is a different path and is not this journey.

## Driving it with the verify command

Preconditions:

- `bun run verify:doctor` exits 0.
- `PI_FAUX_CODE` and `PI_BASE_URL` are unset. `PI_PROVIDER` may be set by a test and is restored after.

- **Runner and faux adapter.** Run `node --test --experimental-strip-types packages/samsung-bench/test/adapters.test.ts packages/samsung-bench/test/profile.test.ts`. Exit 0. No test is skipped. The faux adapter returns the canned answer, and the parallel-question profile test keeps each request on its own question.
- **Task files and the full gate.** Run `bun run verify`. Exit 0. `.verify/last-run.txt` contains `typecheck exit 0`, both packages passing, and validate lines for `us:` and `kr:` ending in `ok`.
- **Proof.** Keep `.verify/last-run.txt`. A skipped faux test means the workspace library was not resolved; that is a failed drive, not a pass.

## Gotchas

- `packages/samsung-bench/tsconfig.json` must include the core adapters. Excluding them would make `tsc` green while the bindings are wrong.
- The library is the workspace package `pi-durable-samsung`. `PI_SAMSUNG_DIR` is only for another checkout at runtime.
- `PI_FAUX_CODE` turns the faux model into a live samsung.com client. A leftover value from a shell profile will fail this journey or, worse, open the network. Unset it.
- Bench `results/` files are large run artifacts. Do not commit new ones as proof of this journey.
