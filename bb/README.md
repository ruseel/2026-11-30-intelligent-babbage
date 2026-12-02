# bb eval: the eval suite through `pi --mode rpc`, in Clojure (babashka)

Runs samsung-bench tasks by starting `pi --mode rpc` once per task (pi's built-in `codemode` plus
`scripts/pi-samsung-ext.ts`), collecting the answer and metrics from its JSONL event stream, and writing a run directory in the
**same layout the TS path writes** (`packages/samsung-bench/runs/<id>/`). The TS code stays; nothing in `src/` or the TS
adapters was replaced.

Grading is **not reimplemented**. `bb grade` shells out to the existing TypeScript grader and judge
(`node src/cli.ts grade`, then the new `evalreport` command for `eval.json`), so `grades.json` and `eval.json` are the same
format, with the same stale-fact rules and the same Fireworks judge.

## Needs

- `bb` (babashka) on PATH, `pi` 1.6.x on PATH (`npm i -g @earendil-works/pi-coding-agent@1.6.0`), `npm install` done at the repo root.
- `FIREWORKS_API_KEY` in the environment (model and judge). It is never read, printed, or written by this code.

## Commands (run from the repo root)

```sh
bb tasks                                   # list
bb eval --suite kr                         # whole KR suite: run, grade with the judge, print the summary
bb eval --suite kr --run-id kr-bb-test     # choose the run id (default kr-bb-<model>-<timestamp>)
bb eval --task k01                         # one task (ids or id prefixes, comma separated): a full small run
bb ask --task k01                          # ask one task once, print the transcript, write no run
bb grade --run-id kr-bb-test [--no-judge]  # (re)grade a run with the TS grader, writes grades.json + eval.json
bb summary --run-id kr-bb-test             # pass, mean score, total time, samsung.com requests of a graded run
bb test                                    # offline tests (fake pi process, no network); part of `npm run verify`
```

Flags: `--suite us|kr|all` (default kr), `--concurrency 2`, `--timeout-ms 180000`, `--provider fireworks`,
`--model accounts/fireworks/models/deepseek-v4p1-flash-1017`, `--no-judge`, `--overwrite`.
An existing run id is refused unless `--overwrite` (same rule as the TS runner).

## Data shapes

| shape | where | what |
|---|---|---|
| Task | `bench.task` | the task JSON on disk (`:id :question :persona :site ...`) |
| event | `bench.rpc` | one JSON line from pi's stdout |
| observation | `bench.rpc` | the events folded: text deltas, finished tool calls, model turns, final assistant message |
| transcript | `bench.transcript` | the answer record, the TS `Transcript`: `runs/<id>/transcripts/<task>.json` |
| meta | `bench.run` | the run record, `runs/<id>/meta.json` |
| summary | `bench.grade` | headline numbers read back from `eval.json` |

## Functions you can call one at a time (REPL: `bb nrepl-server` or `bb repl`)

```clojure
(require '[bench.task :as task] '[bench.rpc :as rpc] '[bench.transcript :as tr] '[bench.run :as run] '[bench.grade :as grade])

;; 1. load the suite and tasks (pure data)
(def t (first (task/load-suite "packages/samsung-bench" "kr" ["k01"])))
(task/->request t)

;; 2. start a pi rpc session and ask (spawns pi; needs the key)
(def r (rpc/run-pi! {:cmd (into ["pi"] (rpc/pi-args {:ext-path (str (.getAbsolutePath (clojure.java.io/file "scripts/pi-samsung-ext.ts")))
                                                      :session-dir "/tmp/pi-sess"}))
                     :question (:question t) :timeout-ms 120000}))

;; 3. collect the response and metrics (pure)
(:obs r)                                   ; text, tools, turns, final message
(tr/build {:run-id "scratch" :task t :adapter "pi-rpc:x" :started-at "" :finished-at "" :latency-ms 0 :run r :timeout-ms 120000})

;; 3b. no pi? replay a recorded stream
(rpc/fold-events (line-seq (clojure.java.io/reader "bb/test/fixtures/rpc-ok.jsonl")))

;; whole ask in one call (writes only pi's logs under runs/scratch/)
(run/ask-task! "scratch" t {:repo "."})

;; 4. save results
(run/run-suite! "my-run" [t] "kr" {:repo "."})          ; meta.json + transcripts/

;; 5. grade through the TS grader, then read the numbers
(grade/grade! "my-run" {:repo "." :no-judge true})
(grade/run-summary "packages/samsung-bench/runs" "my-run")
```

Each namespace's docstring lists its own shapes and functions.

## What differs from the TS `pi-durable` adapter (read before comparing runs)

- **Harness.** The TS adapter drives the model through the pi-durable library with the repo's own preamble and a 12-turn cap.
  This path uses pi's coding-agent harness (its system prompt plus the extension's prompt), `codemode`, and no turn cap
  (the timeout is the only bound). Only the task question is sent, as in `scripts/pi-rpc-bench-us.mjs`.
- **Answer.** The text of the last assistant message, not every text delta of the run.
- **Process per task.** Every question runs in its own `pi` process: cold in-memory caches, and its own samsung.com rate limiter
  (default concurrency 2, so up to 2 x 4 requests/s). The TS adapter shares one process, one limiter and one HTTP cache.
- **Metrics.** Total time, tokens, tool calls and failed tool calls come from the RPC events. samsung.com request counts come from
  the extension, which writes `api.stats` to `$SAMSUNG_STATS_FILE` at `agent_end` (set per task by this runner; the file lives
  in `runs/<id>/stats/`). **Duplicates and 404s are not measured** over RPC: the profile records them as 0 with
  `samsung.measured: false`. Turn-limit hits are always false.
- **Extra files** in the run dir: `sessions/<task>/*.jsonl` (pi's session log), `stderr/<task>.log`, `stats/<task>.json`.
  `runs/` is gitignored.
