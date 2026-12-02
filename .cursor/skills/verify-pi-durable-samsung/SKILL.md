---
name: verify-pi-durable-samsung
description: Verify the pi-durable-samsung monorepo (library tools plus samsung-bench CLI) after a code change. Use when a change should be done, before commit or push, or when typecheck, offline tests, or task validation look off.
---

# Verify pi-durable-samsung

This repo is a library and a CLI, not a server. A user (or an agent) calls `samsung_*` tools / `SamsungService`, or runs `npm run ask` / `npm run bench:us`. Verification is offline: recorded fixtures, no samsung.com, no clock sleeps in the unit tests.

The one command that confirms a change is done is `npm run verify` from the repo root. It typechecks every workspace (including the core bench adapters `pi-durable.ts` and `pi-samsung-retrieval.ts`), runs both packages' unit tests, validates the bench task files, and runs the offline babashka tests of the bb eval runner (`bb test`, needs `bb` on PATH). If it exits 0, the change is done for the offline gate.

## Launch

There is no process to keep alive. From the repo root of this monorepo (`packages/pi-durable-samsung` and `packages/samsung-bench`):

```sh
npm install
```

Ready means `npm install` exits 0 and `npm run verify:doctor` exits 0. Node must be `>= 22.6` (the repo's `engines` field; TypeScript is run with `--experimental-strip-types`). An empty data dir is not required. Do not start `npm run live`, `npm run ask`, or a real-model bench as part of launch; those hit samsung.com or a model API.

## Doctor

Read-only check that this checkout is worth driving:

```sh
npm run verify:doctor
```

It confirms Node is new enough, the workspace packages resolve (`pi-durable-samsung`, `@earendil-works/pi-durable`, `@earendil-works/pi-schema`, `typescript`), and `packages/samsung-bench/tsconfig.json` does not exclude the core adapters. Exit 0 is healthy. If it fails, run `npm install` at the repo root and fix whatever it printed; do not typecheck or test a broken install.

## Drive

Prefer the repo's own tests over ad-hoc scripts. From the repo root:

```sh
npm run verify
```

For a tighter edit loop, run one file (still offline, still no sleep):

```sh
node --test --experimental-strip-types packages/pi-durable-samsung/test/service.test.ts
```

Use the feature files under `features/` for the exact file list and the observable end state of each journey. The faux pi-durable adapter test is offline wiring only. Never set `PI_FAUX_CODE` during verification; that script would call live samsung.com. Leave `PI_BASE_URL` unset in these tests for the same reason.

## Evidence

`npm run verify` and `npm run verify:doctor` write `.verify/last-run.txt` at the repo root (gitignored). That file is the proof: command, Node version, each step's exit code, and the captured stdout/stderr. It must include `typecheck exit 0`, a test summary with 0 failed, `validate` reporting `ok` for the us and kr suites, and `bb-test` with `0 failures, 0 errors`.

Proof standards:

- Exercise the public tools, service, or CLI adapters, not internal setters.
- Capture the command and the resulting output, not only the final pass line.
- Unit tests already assert side effects (request counts, fetch timestamps, error values). Do not add a live samsung.com call to "make it more real."
- Mocks and fixtures are the production test boundary. `test/fake-samsung.ts` serves recorded pages. A test that opens the network is a failure of the gate, not a stronger proof.

Copy `.verify/last-run.txt` if you need a run-specific trail. The next verify run overwrites that file.

## Cleanup

Nothing is started, so there is nothing to kill. Do not `killall node` or kill by process name. Do not delete `.verify/`; proof artifacts survive. Scratch that this repo's tests create (temp dirs, in-memory caches) is torn down by the tests themselves.

## Helpers

- `npm run verify` — full gate (`scripts/verify.mjs`).
- `npm run verify:doctor` — read-only doctor (`scripts/verify.mjs --doctor`).

Both are runnable as `node scripts/verify.mjs` and `node scripts/verify.mjs --doctor` from the repo root. The helper is executable, but `npm run` / `node` is the invocation to use.

After the map changes, run `/maintain-verification-skill` so the feature files stay honest.
