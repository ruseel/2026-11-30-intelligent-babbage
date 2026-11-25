# Testing

`npm test` at the repo root runs both packages' suites at the same time (`scripts/test-all.mjs`, `TEST_WORKERS=1` for one after the other)
and prints one line per package. `npm run typecheck` is the other half of the gate. Both must be green before a commit or push; the
full suite is the gate, selective runs (`node --test --experimental-strip-types packages/<pkg>/test/<file>.test.ts`) are for the edit loop.

Rules (from the fast-tests skill, https://github.com/hunkim/ai-is-fast-your-tests-are-slow):

- No sleeping on the clock. Code with delays takes an injected `sleep`/`now` (`RequestLimiter`, `SamsungUsApi` retry); tests pass fakes.
  A fake `sleep` that does not move a fake clock makes a limiter loop spin: advance the clock inside `sleep`.
- No real network. `test/fake-samsung.ts` serves recorded fixtures. Simulate the failure you mean: an HTTP 404 is an answer (not retried), a thrown
  error or 503 is retried (inject zero delays).
- Nothing outlives a test: child processes are killed with their whole process group (`adapters/cli.ts`), temp dirs are per test.
- Every new test file stays under ~2 s and has no WAITING time. Check before you commit:
  `python3 <fast-tests>/scripts/profile_tests.py --cmd "node --test --experimental-strip-types {file}" --workers 1 --fail-on-waiting --max-seconds 2 --repeat 5 <files>`
- Every behavior change comes with a test that fails without it.
