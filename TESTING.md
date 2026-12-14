# Testing

`bun run verify` is the one command that confirms a change is done: it typechecks every workspace (including the core bench adapters),
runs both packages' offline unit tests (`scripts/test-all.mjs`; `TEST_WORKERS=1` for one after the other), and validates the bench task files.
Evidence is written to `.verify/last-run.txt` (gitignored). `bun run typecheck` and `bun run test` can still be run on their own; selective runs
(`node --test --experimental-strip-types packages/<pkg>/test/<file>.test.ts`) are for the edit loop. The verify command must be green before a commit or push.

Each package's test script runs its files in a single process (`--experimental-test-isolation=none`, Node >= 22.8), and the two packages
run in parallel. Profiling (2026-12-14) showed per-file process startup and module re-import cost ~0.8 CPU s per file and dominated the
suite, while the tests themselves are mostly milliseconds; sharing one process per package removes that repeated work. The trade-off is
shared module and environment state within a package, so a test must restore any global it touches (`process.env`, timers, mocks) and must
not depend on another file having run first. A selective single-file run still uses process isolation, which is how order dependence is
debugged. Typecheck is incremental (`tsBuildInfoFile` under `.verify/tsc/`, gitignored); delete `.verify/tsc/` to force a cold check.

Rules (from the fast-tests skill, https://github.com/hunkim/ai-is-fast-your-tests-are-slow):

- No sleeping on the clock. Code with delays takes an injected `sleep`/`now` (`RequestLimiter`, `SamsungUsApi` retry); tests pass fakes.
  A fake `sleep` that does not move a fake clock makes a limiter loop spin: advance the clock inside `sleep`.
- No real network. `test/fake-samsung.ts` serves recorded fixtures. Simulate the failure you mean: an HTTP 404 is an answer (not retried), a thrown
  error or 503 is retried (inject zero delays).
- Nothing outlives a test: child processes are killed with their whole process group (`adapters/cli.ts`), temp dirs are per test.
- Every new test file stays under ~2 s and has no WAITING time. Check before you commit:
  `python3 <fast-tests>/scripts/profile_tests.py --cmd "node --test --experimental-strip-types {file}" --workers 1 --fail-on-waiting --max-seconds 2 --repeat 5 <files>`
- Every behavior change comes with a test that fails without it.
