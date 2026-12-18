# samsung-bench

A small, persona-grounded QA benchmark for agents that answer questions about Samsung Galaxy phones sold on
**samsung.com/us** (price and deals, color/storage options, specs, comparisons, availability, reviews, trade-in).
Built to evaluate the pi-durable codemode Samsung library in the sibling workspace package `packages/pi-durable-samsung`,
but any agent can be plugged in.

Style: SWE-bench / convex-evals / Rails LLM bench: one JSON file per task, a runner that calls the agent under test and
saves transcripts, a grader (deterministic checks first, LLM judge second), and an aggregated report.

```
samsung-bench/
  personas/sampled.json          49 personas from nvidia/Nemotron-Personas-USA (seed 20261125) + skipped minors
  personas/sampled-spec.json     7 personas from nvidia/Nemotron-Personas-USA (seed 20261218)
  tasks-spec/spec01…spec07-*.json suite "spec": spec-threshold filtering on samsung.com/us, exact-set + codemode-trace grading
  personas/sampled-kr.json       30 personas from nvidia/Nemotron-Personas-Korea (seed 20261125)
  tasks/q01…q49-*.json           suite "us": question, persona, typed expected_facts, rubric, sources, verified flag
  tasks-kr/k01…k30-*.json        suite "kr": Korean questions from Korean personas, ground truth on samsung.com/us
  personas/sampled-jp.json       7 personas from nvidia/Nemotron-Personas-Japan (seed 20261212)
  personas/authored-cn.json      7 authored Chinese personas (no Nemotron China set exists)
  personas/authored-ca.json      7 authored Canadian personas (no Nemotron Canada set exists)
  tasks-jp/j01…j07-*.json        suite "jp": Japanese questions, ground truth on samsung.com/jp
  tasks-cn/c01…c07-*.json        suite "cn": Simplified Chinese questions, ground truth on samsung.com.cn
  tasks-ca/ca01…ca07-*.json      suite "ca": English questions, ground truth on samsung.com/ca
  personas/sampled-de.json       7 personas from nvidia/Nemotron-Personas-Germany (seed 20261212)
  tasks-de/de01…de07-*.json      suite "de": German questions, ground truth on samsung.com/de (EUR incl. 19 % VAT)
  personas/sampled-fr.json       7 personas from nvidia/Nemotron-Personas-France (seed 20261212)
  tasks-fr/fr01…fr07-*.json      suite "fr": French questions, ground truth on samsung.com/fr (EUR incl. 20 % VAT)
  personas/sampled-in.json       7 personas from nvidia/Nemotron-Personas-India (seed 20261212, split en_IN)
  tasks-in/in01…in07-*.json      suite "in": English questions, ground truth on samsung.com/in (INR incl. 18 % GST)
  personas/authored-it.json      7 authored Italian personas (no Nemotron-Personas Italy dataset)
  tasks-it/it01…it07-*.json      suite "it": Italian questions, ground truth on samsung.com/it (EUR incl. 22 % VAT)
  personas/authored-au.json      7 authored Australian personas (no Nemotron-Personas Australia dataset)
  tasks-au/au01…au07-*.json      suite "au": English questions, ground truth on samsung.com/au (AUD incl. 10 % GST)
  personas/authored-mx.json      7 authored Mexican personas (no Nemotron-Personas Mexico dataset)
  tasks-mx/mx01…mx07-*.json      suite "mx": Spanish questions, ground truth on samsung.com/mx (MXN incl. 16 % IVA)
  personas/sampled-uk.json       7 personas from nvidia/Nemotron-Personas-UK (seed 20261212)
  tasks-uk/uk01…uk07-*.json      suite "uk": English questions, ground truth on samsung.com/uk (GBP incl. 20 % VAT)
  personas/sampled-br.json       7 personas from nvidia/Nemotron-Personas-Brazil (seed 20261212)
  personas/authored-ie.json      7 authored Irish personas (no Nemotron-Personas Ireland dataset)
  tasks-ie/ie01…ie07-*.json      suite "ie": English questions, ground truth on shop.samsung.com/ie (EUR incl. 23 % VAT; Samsung Shop, not Toko)
  tasks-br/br01…br07-*.json      suite "br": Portuguese questions, ground truth on shop.samsung.com/br (BRL, Brazilian taxes embedded; VTEX, not Toko)
  personas/authored-es.json      7 authored Spanish personas (no Nemotron-Personas Spain dataset)
  tasks-es/es01…es07-*.json      suite "es": Spanish questions, ground truth on samsung.com/es (EUR incl. 21 % VAT)
  ground-truth/raw-jp/, raw-cn/  NOT COMMITTED (Samsung content): JP/CN service snapshots; scripts/snapshot-jp-cn.ts
  ground-truth/raw-ca/           NOT COMMITTED (Samsung content): CA service snapshots; scripts/snapshot-ca.ts
  ground-truth/raw-de/           NOT COMMITTED (Samsung content): DE service snapshots; scripts/snapshot-de.ts
  ground-truth/raw-fr/           NOT COMMITTED (Samsung content): FR service snapshots; scripts/snapshot-fr.ts
  ground-truth/raw-in/           NOT COMMITTED (Samsung content): IN service snapshots; scripts/snapshot-in.ts
  ground-truth/raw-it/           NOT COMMITTED (Samsung content): IT service snapshots; scripts/snapshot-it.ts
  ground-truth/raw-au/           NOT COMMITTED (Samsung content): AU service snapshots; scripts/snapshot-au.ts
  ground-truth/raw-mx/           NOT COMMITTED (Samsung content): MX service snapshots; scripts/snapshot-mx.ts
  ground-truth/raw-uk/           NOT COMMITTED (Samsung content): UK service snapshots; scripts/snapshot-uk.ts
  ground-truth/raw-br/           NOT COMMITTED (Samsung content): BR service snapshots; scripts/snapshot-br.ts
  ground-truth/raw-es/           NOT COMMITTED (Samsung content): ES service snapshots; scripts/snapshot-es.ts
  ground-truth/raw-ie/           NOT COMMITTED (Samsung content): IE service snapshots; scripts/snapshot-ie.ts
  ground-truth/raw-kr/           NOT COMMITTED (Samsung content): SamsungService snapshots for the kr ground truth; `bun run snapshot:kr`
  ground-truth/raw/              NOT COMMITTED (Samsung content): fetched evidence; `bun run refresh -- --write`
  ground-truth/MANIFEST.md       sources, fetch times, cross-checks, unverified + volatile facts
  ground-truth/raw-crosscheck.json  jp/cn/ca/de/fr/in/it/mx/au/tr/uk/br/es/ie fact values re-read from plain GETs, without the tool under test; scripts/crosscheck-raw.ts
  src/types.ts                   task / fact / transcript / result types
  src/checks.ts                  deterministic fact checks (number±tol, set, enum, regex, contains; negation, full-width digits, rival labels)
  src/raw-crosscheck.ts          selectors over raw buy-page, Toko, GPV and JSON-LD bodies for the raw cross-check
  src/judge.ts                   OpenAI-compatible LLM judge (optional)
  src/runner.ts                  timeouts, concurrency, transcripts
  src/grader.ts, src/report.ts   scoring and results/report.md + results/results.json
  src/adapters/                  mock, cli, module, pi-retrieval, pi-durable
  scripts/sample-personas.ts     re-sample personas (deterministic; --dataset usa|kr, --n, --seed, --out)
  scripts/snapshot-library.ts    paced SamsungService snapshot of 10 phone families + trade-in -> ground-truth/raw-kr/
  scripts/build-tasks-kr.py      writes tasks-kr/ from personas/sampled-kr.json + raw-kr snapshots (values asserted, not typed)
  scripts/refresh-ground-truth.ts  re-fetch and diff/update ground truth
  scripts/validate-tasks.ts      schema + sanity checks (also runs the reference answers through every check and checks raw-crosscheck.json)
  scripts/crosscheck-raw.ts      GET the raw sources of jp/cn/ca/de/fr/in/it/mx/au/uk/br/ie facts and write ground-truth/raw-crosscheck.json (--offline: saved bodies)
  test/                          unit tests + fixtures (reference and wrong answers)
  runs/<runId>/                  transcripts/*.json, meta.json, grades.json (git-ignored, written locally)
  results/                       report.md (leaderboard), results.json, <runId>.md (per-run detail)
```

## Quick start

Node ≥ 22.8 (uses `--experimental-strip-types`; no build step). Runtime packages are the workspace `pi-durable-samsung` library and the `@earendil-works/pi-*` packages.

```sh
# from the repo root: bun install, then either `bun run --filter samsung-bench <script>` or cd packages/samsung-bench
cd packages/samsung-bench
bun run validate && bun run test     # task sanity + unit tests (offline)
bun run bench:mock               # oracle + naive mocks end to end (offline)
node --experimental-strip-types src/cli.ts all --adapter pi-retrieval --concurrency 1   # library, no LLM (network)
# the real agent (default model: Fireworks DeepSeek V4.1 Flash). Or from the repo root: bun run eval -- --suite kr
FIREWORKS_API_KEY=... node --experimental-strip-types src/cli.ts eval --suite all --concurrency 4
cat results/report.md
```

The default model is Fireworks `accounts/fireworks/models/deepseek-v4p1-flash-1017` at `https://api.fireworks.ai/inference/v1`
(key: `FIREWORKS_API_KEY`). `PI_PROVIDER=upstage PI_MODEL_ID=<id>` still uses Upstage. Other OpenAI-compatible endpoints work
with `PI_PROVIDER`, `PI_MODEL_ID`, and `PI_BASE_URL`. `ask` honors `PI_MAX_TURNS` (default 12), same as the bench `--max-turns`.

CLI: `src/cli.ts <run|grade|report|all|eval> [--adapter X] [--run-id ID] [--tasks q01,q05] [--repeats N] [--timeout-ms 180000]
[--concurrency 4] [--cache-scope task|repeat|run] [--max-turns 12] [--samsung-rps 4 --samsung-burst 12 --samsung-concurrency 4
--samsung-retries 2] [--overwrite] [--no-judge] [--max-age-days 3] [--strict-stale] [--now ISO]`. `eval` is the one-command
baseline: it defaults to `--suite all --adapter pi-durable`, runs, grades (the judge uses Fireworks when no `JUDGE_API_KEY` /
`OPENAI_API_KEY` is set), and writes `runs/<id>/eval.json` with commit SHA, provider, model, cache settings, per-task and
overall accuracy, time, samsung.com requests, duplicates, 404s, failed tool calls, and turn-limit hits. `grade` can re-grade
old transcripts (e.g. after changing the judge), `report` rebuilds the leaderboard from every `runs/*/grades.json` and lists
task-type coverage (including empty types; no tasks are added).

### Running it fast and comparably

- **Repeats.** One pass per task cannot separate 9/10 from 7/10 (their 95% Wilson intervals overlap). `--repeats 3` asks every task three
  times (transcripts `<task>.r1.json` …) and grading reports, per run: passed-per-repeat mean ± sd with a 95% t-interval, mean score the
  same way, the pooled pass rate with a Wilson interval, and which tasks always pass, always fail or flip (`flaky`). Scoring of each task-run is unchanged;
  `passed`/`tasks` in `grades.json` pool all task-runs (identical to before at one repeat).
- **Cache scope** (`--cache-scope`, default `task`) decides where the SamsungService page/doc caches live: `task` = a fresh service per task
  (cold, order-independent, safe to run in parallel), `repeat` = one per repeat round, `run` = one for the whole run (warm; with
  concurrency > 1 which task hits the warm cache depends on timing). It is recorded in `runs/<id>/meta.json` next to concurrency, repeats,
  max turns, the samsung.com limits and the model settings, so two runs can be checked for like-for-like.
  The sitemap list is shared in every scope (it is the same for every task). Comparing a `run`-scoped result with a `task`-scoped one is
  what confounded the first US and KR runs.
- **HTTP cache.** `ask` and the `pi-durable` / `pi-retrieval` adapters give the samsung.com client an undici RFC 9111 cache with a 24-hour TTL (origin `max-age` is ignored, so a 4 MB landing page and a buy page both reuse the body with no network until the TTL elapses). The default store is in memory for the process; `SAMSUNG_HTTP_CACHE=<sqlite path>` persists it, `SAMSUNG_HTTP_CACHE_TTL=<seconds>` changes the TTL. This sits below `--cache-scope`: a `task` scope still gets a fresh parsed page, but the HTML may come from the HTTP cache.
- **fetchedAt** is the time the data was really fetched: a cache hit reports the original fetch time, not the time of the call.
- **Parallelism within Akamai's limits.** `--concurrency` (default 4, capped at 8) runs tasks side by side, but every samsung.com request of
  the process goes through ONE limiter (token bucket 4 req/s, burst 12, 4 in flight; a 403/429 pauses everyone) and transient failures are
  retried with exponential backoff and jitter (`--samsung-retries`, honors Retry-After; 404 and caller aborts are not retried). Request,
  retry and limiter-wait counts end up in `meta.json`.
- **Honest outcomes.** An empty answer, a last model turn that ended with `finish_reason=length` (or anything but `stop`), or a run that ended
  unanswered (e.g. the `--max-turns` cap) is recorded as `error`, not `ok`; the partial text stays in the transcript. A run id is used once:
  reusing it is refused unless `--overwrite` (which wipes that id's transcripts, meta and grades). `meta.json` is written when the run starts
  (`status: running`) and completed at the end; `grade` uses it to know which tasks and repeats to expect, records a missing transcript or
  unknown task as a failed result instead of dropping it, ignores transcripts it does not list, and without a `meta.json` infers tasks, repeats
  and suite from the transcripts.

### Where the time goes (profile)

Every question the `pi-durable` adapter answers gets a profile, recorded in the process with no collector, exporter or deploy:

```bash
source /workspace/up-env.sh                     # model settings; the API key stays in the environment
bun run ask -- "갤럭시는 방수가 돼?"            # from the repo root: the answer, then its profile
bun run bench:us -- --adapter pi-durable        # a table with one row per question plus the totals
bun run profile -- --run-id <id>                # print a run's profile again
bun run profile -- --a <before> --b <after>     # before/after aggregates
```

A profile has:

- the total time, split into model turns, samsung.com time (any request queued or in flight), and the rest (sandbox, harness, parsing);
- each model turn's time, its time to first chunk, and its tokens, plus model-API retries;
- whether the harness ended the question at the turn limit (`turn_limit`), recorded explicitly rather than inferred from a `toolUse` finish;
- tool calls per tool, and how many failed or were aborted;
- samsung.com requests, duplicates (a first attempt at a URL the question already requested), 404s, other errors, retries and their
  backoff, limiter wait, and cache hits and misses per layer (page, doc, sitemap), with the duplicated and 404 paths and the slowest requests.

It comes from the harness's own telemetry (an in-memory pi-telemetry recorder handed to `Harness.open`) and from the samsung.com
client's observer (`SamsungApiOptions.observe`). Parallel questions share one limiter, so each event is matched to its question through
an `AsyncLocalStorage`. A profile holds numbers, tool names and samsung.com URLs only, never the question or the answer. The bench writes
`runs/<id>/profile.json`; `ask` writes `runs/ask-<time>/profile.json` and saves the answers only when given `--out`. Profiling is off in
the unit tests and with `--no-profile`. A question that times out or errors has no profile.

`PI_PROVIDER=faux PI_FAUX_CODE='<codemode script>'` replaces the model with one fixed codemode script against live samsung.com. Use it to
measure a samsung-side change with no model key and no model variance.

## Korean suite (`--suite kr`)

30 tasks (`tasks-kr/k01…k30`), one per persona sampled from **nvidia/Nemotron-Personas-Korea** (1,000,000 synthetic Korean
personas, CC BY 4.0, NVIDIA's Korean counterpart of the USA set; fields `district`/`province` instead of city/state; stored as
`persona.city`/`persona.state` + `country: "대한민국"`). Same sampler and seed: `bun run personas:kr` (mulberry32(20261125), adults
only; no minors were drawn). Questions are written in Korean the way a Korean user would type them (Korean product names like
"갤럭시 S26 울트라", "Z 폴드8"); every answer is grounded on **samsung.com/us** (buying for family in the US, a US trip, or asking
about the US store), because the library only covers the US store. `lang: "ko"` on every task.

```sh
bun run validate                                   # both suites (or --suite kr)
node --experimental-strip-types src/cli.ts all --suite kr --adapter mock:oracle --run-id kr-mock-oracle
node --experimental-strip-types src/cli.ts all --suite kr --adapter pi-retrieval --run-id kr-pi-retrieval --concurrency 1 --no-judge
node --experimental-strip-types src/cli.ts all --suite all --adapter pi-durable --concurrency 1   # both suites, real agent
```

`--suite us` (default, unchanged behaviour), `kr`, or `all`; `grade` finds tasks in every suite; the report lists every task and a
suite column. Ground truth: `bun run snapshot:kr` (≈75 paced requests, 2.5 s apart) then `bun run build:kr` (asserts every value
it writes against the snapshot) then `bun run validate && bun run test`. Price facts carry `next_data` refresh bindings, so
`scripts/refresh-ground-truth.ts --suite kr` works too. Matching is language-neutral: `src/checks.ts` normalizes Korean units
("256기가"→256GB, "1테라"→1TB, "2억 화소"→200MP, "5천만 화소"→50MP, "5천mAh"→5000mAh), ignores digits in Hangul model names
("폴드8", "플립 8"), and accepts Korean spellings of set/enum/contains values and `near` words ("Silver Shadow"≈"실버 섀도우",
near "trade"≈"보상"). Regex facts are written bilingually. Korean reference/wrong answers live in
`test/fixtures/*-answers-kr.json`; `test/checks-kr.test.ts` runs them.

## Japan and China suites (`--suite jp`, `--suite cn`)

Two separate suites for the other storefronts. They are never part of `--suite all` (that stays us + kr, 81 tasks); run them with
`--suite jp`, `--suite cn` or `--suite jp,cn`. Every task has `site: "jp"` or `site: "cn"`, and the pi-durable adapter routes it to
that market's library: jp → `JpSamsungService` + `createJpSamsungExtension()` (tools `samsung_jp_search`, `samsung_jp_get_product`,
`samsung_jp_get_trade_in`), cn → `CnSamsungService` + `createCnSamsungExtension()` (`samsung_cn_search`, `samsung_cn_get_product`),
us/kr tasks → `SamsungService` + `createSamsungExtension()` as before. Each market has its own request limiter and service cache
scope; a task only sees its own market's tools. The judge's system prompt names the task's storefront and currency.

- **jp** (7 tasks, `lang: "ja"`): personas from nvidia/Nemotron-Personas-Japan (`bun run personas -- --dataset jp --n 7 --seed 20261212`).
  SKU facts where the SKU matters: Samsung.com sells SIM-free `…SJP` models next to carrier SKUs (`DCM` docomo, `KDI` au, `SBM`
  SoftBank, `RKT` Rakuten) that it does not price. j01 grades the exact SIM-free SKU and fails the same-colour other-storage SKU;
  j03 compares SIM-free with docomo; j05 grades trade-in tiers (`upto` is the maximum, then good / fair).
- **cn** (7 tasks, `lang: "zh"`): authored personas (`personas/authored-cn.json`, `dataset: "authored"`). Facts cover
  `…CHC` SKUs, stock and unpriced configurations (S26 Ultra 1TB 浅云蓝, W26 with no listed price), free shipping and the
  trade-in page that has no per-device quote.
- Both suites have a "not sold" task (Galaxy Z Flip9 returns `unknown_family`). Coupons and offers are not graded.

`src/checks.ts` reads 万 amounts (19万2,680円, 1.06万元), ignores digits in フォールド/フリップ/折叠 model names and finds
samsung.com.cn URLs. Fixtures: `test/fixtures/{reference,wrong}-answers-{jp,cn}.json`; tests: `test/suites-jp-cn.test.ts` and
`test/adapter-routing.test.ts` (faux model, no network). Ground truth: `node --experimental-strip-types scripts/snapshot-jp-cn.ts`
(GET only), then `bun run validate -- --suite jp,cn`.

## Canada suite (`--suite ca`)

A third storefront suite, separate like jp and cn: `tasks-ca/`, `site: "ca"`, not part of `--suite all`. The pi-durable adapter
routes it to `CaSamsungService` + `createCaSamsungExtension()` (`samsung_ca_search`, `samsung_ca_get_product`,
`samsung_ca_search_sku_pages`, `samsung_ca_get_sku_page`) with its own limiter and cache scope. The judge prompt names
samsung.com/ca and CAD before sales tax.

7 English tasks (`lang: "en"`), authored Canadian personas (`personas/authored-ca.json`, `dataset: "authored"`):
- ca01: Flip8 512GB Mint price and its exact SKU (`SM-F776WLGEXAC`; the 256GB Mint `…LGAXAC` fails the check).
- ca02: S26 Ultra 1TB Sky Blue has no price; Black is the only priced 1TB colour.
- ca03: S26 512GB and S26+ 256GB cost the same.
- ca04: Galaxy A57 5G price and stock from its per-SKU pages (Canada has no A57 family buy page).
- ca05: S26 FE 256GB price and colours (sold on the galaxy-s26 buy page).
- ca06: trade-in value for an S22: not available from public data (capability boundary: no CA trade-in tool).
- ca07: Galaxy Z Flip9 is not sold.

Every Canadian phone SKU is an unlocked `…XAC` model; there are no carrier SKUs to compare. Fixtures:
`test/fixtures/{reference,wrong}-answers-ca.json`; tests: `test/suites-ca.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-ca.ts` (GET only), then `bun run validate -- --suite ca`.

## Canada French suite (`--suite ca_fr`)

A storefront suite like jp, cn and ca: `tasks-ca_fr/`, `site: "ca_fr"`, not part of `--suite all`. The pi-durable adapter
routes it to `CaFrSamsungService` + `createCaFrSamsungExtension()` (`samsung_ca_fr_search`, `samsung_ca_fr_get_product`,
`samsung_ca_fr_search_sku_pages`, `samsung_ca_fr_get_sku_page`) with its own limiter and cache scope. ca_fr is the French mirror
of the same Canadian store as ca: the same SKUs, CAD prices and stock, only the language differs (`lang="fr-CA"`, option axes
Appareil/Stockage/Couleur, French colour names, prices formatted "1 679,99 $"). The Toko store code is `ca_fr` directly
(`v2/ca_fr/products` returns the same live data as `v2/ca`); no `tokoSiteCode` override. There is no ca_fr trade-in tool:
no public GET endpoint quotes a device (ca_fr is not in the buy pages' `newHybrisGpvTradein` list, GPV `can/ca_fr` answers
404). The judge prompt names samsung.com/ca_fr and CAD before sales tax. The site default is French (`lang="fr-CA"`,
`acceptLanguage: "fr-CA,fr;q=0.9,en;q=0.8"`).

7 French tasks (`lang: "fr"`), personas authored (`personas/authored-ca_fr.json`: there is no Nemotron-Personas Canada dataset on
Hugging Face):
- ca_fr01: Galaxy Z Flip8 Menthe 256 Go is 1 549,99 $ CAD, 512 Go 1 829,99 $; the exact SKU is SM-F776WLGAXAC (256 Go).
- ca_fr02: S26 Ultra 1TB Bleu ciel has no price; Noir is the only priced 1TB colour (SM-S948WZKFXAC, 2 849,99 $).
- ca_fr03: S26 512 Go and S26+ 256 Go cost the same (1 679,99 $); S26 256 Go is 1 399,99 $.
- ca_fr04: Galaxy A57 5G price and stock from its per-SKU pages (Canada has no A57 family buy page): 128 Go 779,99 $, 256 Go 899,99 $.
- ca_fr05: S26 FE 256 Go price and colours (Pistache, Graphite, Bleuet; sold on the galaxy-s26 buy page): 256 Go 1 189,99 $, 128 Go 1 049,99 $.
- ca_fr06: trade-in for an S22: only the buy page's headline maximum of 738 $ ("Éco. jusqu’à 738 $ sur le Galaxy Z Flip8"), no device quote (capability boundary).
- ca_fr07: Galaxy Z Flip9 is not sold.

The fact checks read Canadian dollar notation ("1 549,99 $", "379,99 CAD" — space thousands separator, comma decimal, trailing
$ or CAD) and French negations (pas de prix, en rupture de stock, non disponible). Unlike ch_fr, the Flip8 Menthe is priced in
Canada and the A17 5G has an online price (Black 128 Go, 379,99 $). Fixtures:
`test/fixtures/{reference,wrong}-answers-ca_fr.json`; tests: `test/suites-ca_fr.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-ca_fr.ts` (GET only), then `bun run validate -- --suite ca_fr`.

## Germany suite (`--suite de`)

A fourth storefront suite, separate like jp, cn and ca: `tasks-de/`, `site: "de"`, not part of `--suite all`. The pi-durable
adapter routes it to `DeSamsungService` + `createDeSamsungExtension()` (`samsung_de_search`, `samsung_de_get_product`,
`samsung_de_search_sku_pages`, `samsung_de_get_sku_page`) with its own limiter and cache scope. There is no DE trade-in tool:
no public GET endpoint quotes a device (GPV has no German store, Toko `availableServices` says `tradein: false`, and Toko
servicesv2 is disallowed by robots.txt). The judge
prompt names samsung.com/de and EUR including 19 % VAT.

7 German tasks (`lang: "de"`), personas from `nvidia/Nemotron-Personas-Germany` (`personas/sampled-de.json`):
- de01: Flip8 512GB Mint is out of stock (1.499 €); Graphite, Pink and Cream at 512GB are in stock.
- de02: Flip8 256GB Mint is a pre-order shipping from 25.12.2026, so not before Christmas.
- de03: Galaxy A57 5G 128GB: promotion price 521 € against the 579 € list price (the promotion price is graded, the list price is its rival).
- de04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page).
- de05: Galaxy A17 5G has a per-SKU page but no online price (no schema.org offer, no Toko entry).
- de06: trade-in for an S21: only the page's "bis zu 830 €" notice, no device quote (capability boundary).
- de07: Galaxy Z Flip9 is not sold.

The fact checks read German euro notation ("1.499 €", "521,00 €") and German negations (nicht, kein, ausverkauft, vergriffen).
Fixtures: `test/fixtures/{reference,wrong}-answers-de.json`; tests: `test/suites-de.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-de.ts` (GET only), then `bun run validate -- --suite de`.

## France suite (`--suite fr`)

A fifth storefront suite, separate like jp, cn, ca and de: `tasks-fr/`, `site: "fr"`, not part of `--suite all`. The pi-durable
adapter routes it to `FrSamsungService` + `createFrSamsungExtension()` (`samsung_fr_search`, `samsung_fr_get_product`,
`samsung_fr_search_sku_pages`, `samsung_fr_get_sku_page`) with its own limiter and cache scope. There is no FR trade-in tool:
no public GET endpoint quotes a device (GPV has no French store, Toko `availableServices` says `tradein: false`, and Toko
servicesv2 is disallowed by robots.txt). The judge
prompt names samsung.com/fr and EUR including 20 % VAT.

7 French tasks (`lang: "fr"`), personas from `nvidia/Nemotron-Personas-France` (`personas/sampled-fr.json`, seed 20261212; an earlier sampling attempt failed on 2026-12-12 with a datasets-server timeout, retried successfully the same day):
- fr01: Flip8 512GB Vert d'eau (Mint) is in stock at 1.499 €; Rose and Graphite at 512GB are in stock too.
- fr02: Flip8 512GB Blanc (Cream) has no page price and is out of stock ("Rupture de stock").
- fr03: Galaxy A57 5G 128GB: promotion price 509 € against the 579 € list price (the promotion price is graded, the list price is its rival).
- fr04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page).
- fr05: Galaxy A17 5G does have an online price in France (unlike Germany): 279 € in promotion against the 299 € list price, in stock.
- fr06: trade-in for an S21: only the page's "jusqu'à 385 €" notice, no device quote (capability boundary).
- fr07: Galaxy Z Flip9 is not sold.

The fact checks read French euro notation ("1 499 €", "509,00 €") and French negations (pas, non, épuisé, indisponible, rupture de stock).
Fixtures: `test/fixtures/{reference,wrong}-answers-fr.json`; tests: `test/suites-fr.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-fr.ts` (GET only), then `bun run validate -- --suite fr`.
## United Kingdom suite (`--suite uk`)

A sixth storefront suite, separate like jp, cn, ca, de and fr: `tasks-uk/`, `site: "uk"`, not part of `--suite all`. The pi-durable
adapter routes it to `UkSamsungService` + `createUkSamsungExtension()` (`samsung_uk_search`, `samsung_uk_get_product`,
`samsung_uk_search_sku_pages`, `samsung_uk_get_sku_page`, `samsung_uk_get_trade_in`) with its own limiter and cache scope.
UK trade-in works through GPV (`p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/sku-devices/uk/<SKU>`); the range is
`discount_range {min, max}` — a floor and a maximum, with no per-condition tiers (unlike JP's recycle/fair/good/upto).
Prices are GBP including 20 % VAT. The judge prompt names samsung.com/uk and GBP including 20 % VAT.

7 English tasks (`lang: "en"`), personas from `nvidia/Nemotron-Personas-UK` (`personas/sampled-uk.json`):
- uk01: Flip8 512GB Mint is in stock (£1,319); Cream, Graphite, Mint and Pink at 512GB are in stock.
- uk02: S26 Ultra 1TB price (£1,859) and colours; 256GB is £1,359.
- uk03: Galaxy A57 5G 512GB Awesome Navy has no price (only Awesome Lilac and Awesome Icyblue are priced at £799); Navy 512GB SKU is SM-A576BDBHEUB.
- uk04: S26 FE 256GB price (£799) and colours (sold as a model option on the galaxy-s26 buy page); 128GB is £699.
- uk05: Galaxy A17 5G promotion price £219 against the £259 list price (the promotion price is graded, the list price is its rival).
- uk06: trade-in for an iPhone 15 Pro - 1TB toward a Flip8: from £90 up to a maximum of £376, depending on condition.
- uk07: Galaxy Z Flip9 is not sold.

The fact checks read UK pound notation ("£1,319", "£219") and a negated price pattern that also matches the symbol-first
"£1,299" form. Fixtures: `test/fixtures/{reference,wrong}-answers-uk.json`; tests: `test/suites-uk.test.ts`,
`test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-uk.ts` (GET only), then `bun run validate -- --suite uk`.

## Italy suite (`--suite it`)

A sixth storefront suite, separate like jp, cn, ca, de and fr: `tasks-it/`, `site: "it"`, not part of `--suite all`. The pi-durable
adapter routes it to `ItSamsungService` + `createItSamsungExtension()` (`samsung_it_search`, `samsung_it_get_product`,
`samsung_it_search_sku_pages`, `samsung_it_get_sku_page`) with its own limiter and cache scope. There is no IT trade-in tool:
no public GET endpoint quotes a device (GPV has no Italian store, Toko `availableServices` says `tradein: false`, and Toko
servicesv2 is disallowed by robots.txt). The judge
prompt names samsung.com/it and EUR including 22 % VAT.

7 Italian tasks (`lang: "it"`), personas authored (`personas/authored-it.json`: there is no Nemotron-Personas Italy dataset on
Hugging Face as of 2026-12-12):
- it01: Flip8 512GB Mint is in stock at 1.579 € list / 1.349 € in promotion; Pink, Graphite and Cream at 512GB are in stock too.
- it02: S26 FE Pistachio 128GB has no online price (listed on the galaxy-s26 page with no price, Toko does not list it); the 256GB version is 919 €. No out-of-stock SKU was found among the live-checked IT families.
- it03: Galaxy A57 5G 128GB: promotion price 599 € against the 599,90 € list price (the promotion price is graded, the list price is its rival).
- it04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page).
- it05: Galaxy A17 5G has no online price in Italy (like Germany, unlike France): per-SKU page with a schema.org Product but no offer, and no Toko entry.
- it06: trade-in for an S21: only the page's "fino a 671 €" notice (tradeInDiscountPrice; the IT pages carry no tradeInText), no device quote (capability boundary).
- it07: Galaxy Z Flip9 is not sold.

The fact checks read Italian euro notation ("1.579 €", "599,90 €") and Italian negations (non, non è disponibile, esaurito, nemmeno).
Fixtures: `test/fixtures/{reference,wrong}-answers-it.json`; tests: `test/suites-it.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-it.ts` (GET only), then `bun run validate -- --suite it`.

## Australia suite (`--suite au`)

A storefront suite like jp, cn, ca, de, fr, in and it: `tasks-au/`, `site: "au"`, not part of `--suite all`. The pi-durable
adapter routes it to `AuSamsungService` + `createAuSamsungExtension()` (`samsung_au_search`, `samsung_au_get_product`,
`samsung_au_search_sku_pages`, `samsung_au_get_sku_page`) with its own limiter and cache scope. There is no AU trade-in tool:
no public GET endpoint quotes a device (GPV has no Australian store — `sku-devices aus/au` answers 404 `TradeInDeviceNotFound` —
and Toko servicesv2 is disallowed by robots.txt). The judge
prompt names samsung.com/au and AUD including 10 % GST.

7 English tasks (`lang: "en"`), personas authored (`personas/authored-au.json`: there is no Nemotron-Personas Australia dataset on
Hugging Face as of 2026-12-12):
- au01: Flip8 256GB Mint is the only 256GB colour with an online price ($1,949, low stock); the other 256GB colours and the 512GB Mint have no online price.
- au02: S26 FE Pistachio 128GB is in stock at $1,149; the Pistachio 256GB has no online price (only Blueberry 256GB does, $1,299).
- au03: Galaxy A57 5G 128GB: promotion price $699 against the $849 list price (the promotion price is graded, the list price is its rival).
- au04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page): only Blueberry at $1,299; the 128GB version is $1,149.
- au05: Galaxy A17 5G has no online price in Australia (like Italy and Germany, unlike France and the UK): per-SKU page with a schema.org Product but no offer, and no Toko entry.
- au06: trade-in for an S21: only the page's "up to $870" notice (tradeInDiscountPrice), no device quote (capability boundary).
- au07: Galaxy Z Flip9 is not sold in Australia (no sitemap entry; the service's GET of its buy page answers HTTP 404).

Australian deviations from the IT pattern: the A57 buy page is flat (`/smartphones/galaxy-a57/buy/`, no series segment) and its storage
options are RAM-first ("8 GB | 128 GB"); the Flip8 has a single priced SKU; the S26 FE 256GB has only one priced colour; the au07
not-found fact is bound to the sitemap (`contains:galaxy-z-flip9` is false) rather than a 404, because a plain curl once got a 200 error
page for the Flip9 buy URL. The fact checks read Australian dollar notation ("$1,949", "1,949 AUD") in both orders.
Fixtures: `test/fixtures/{reference,wrong}-answers-au.json`; tests: `test/suites-au.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-au.ts` (GET only), then `bun run validate -- --suite au`.

## Singapore suite (`--suite sg`)

A storefront suite like jp, cn, ca, de, fr, in, it, au and tr: `tasks-sg/`, `site: "sg"`, not part of `--suite all`. The pi-durable
adapter routes it to `SgSamsungService` + `createSgSamsungExtension()` (`samsung_sg_search`, `samsung_sg_get_product`,
`samsung_sg_search_sku_pages`, `samsung_sg_get_sku_page`) with its own limiter and cache scope. There is no SG trade-in tool:
no public GET endpoint quotes a device (SG is not in the buy pages' `newHybrisGpvTradein` list, GPV `sgp/sg` and `gbr/sg` answer 404,
and Toko servicesv2 is disallowed by robots.txt). The judge
prompt names samsung.com/sg and SGD including 9 % GST.

7 English tasks (`lang: "en"`), personas sampled (`personas/sampled-sg.json`: nvidia/Nemotron-Personas-Singapore, seed 20261212,
7 people, 0 skipped; Singapore has planning_area / country instead of city / state):
- sg01: Flip8 256GB Mint is $1,678 but out of stock; the priced 256GB colours are Mint, Graphite and Cream — Pink 256GB has no online price.
- sg02: Galaxy S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page): $1,168 in all three colours; the 128GB version is $1,017.99.
- sg03: Galaxy A57 5G 256GB Awesome Navy (8 GB) is $768 and in stock; the 128GB version is $678 but out of stock. Only four of the thirteen A57 SKUs have an online price.
- sg04: Galaxy S26 512GB in Black is $1,888 and in stock; the Sky Blue 256/512GB has no online price (listed on the galaxy-s26 page with no price, Toko does not list it).
- sg05: Galaxy A17 5G Blue 128GB is $428 and in stock (the saleable page SM-A176BZBJXSP embeds a schema.org offer and Toko lists it) — unlike DE/IT/AU, the A17 5G has online prices in Singapore.
- sg06: trade-in for an S21: only the page's "up to $679" notice (tradeInDiscountPrice; the SG pages carry no tradeInText), no device quote (capability boundary).
- sg07: Galaxy Z Flip9 is not sold.

Singapore deviations from the AU pattern: the A17 5G has online prices; the S26 FE is fully priced (all colours, all storages); the A57 storage
options are storage-first ("128 GB｜8 GB"), not RAM-first; the Flip8 Mint 256GB is out of stock rather than low in stock. The fact checks read
Singapore dollar notation ("$1,678.00", "$1,017.99") in both orders.
Fixtures: `test/fixtures/{reference,wrong}-answers-sg.json`; tests: `test/suites-sg.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-sg.ts` (GET only), then `bun run validate -- --suite sg`.

## Turkey suite (`--suite tr`)

A storefront suite like jp, cn, ca, de, fr, in, it, au and br: `tasks-tr/`, `site: "tr"`, not part of `--suite all`. The pi-durable
adapter routes it to `TrSamsungService` + `createTrSamsungExtension()` (`samsung_tr_search`, `samsung_tr_get_product`,
`samsung_tr_search_sku_pages`, `samsung_tr_get_sku_page`) with its own limiter and cache scope. There is no TR trade-in tool:
no public GET endpoint quotes a device (TR is not in the buy pages' `newHybrisGpvTradein` list, GPV `tur/tr` answers 404, and Toko
servicesv2 is disallowed by robots.txt). The judge
prompt names samsung.com/tr and TRY including 20 % KDV.

7 Turkish tasks (`lang: "tr"`), personas authored (`personas/authored-tr.json`: there is no Nemotron-Personas Turkey dataset on
Hugging Face as of 2026-12-12):
- tr01: Flip8 256GB Mint is 115.999 TL and in stock; the priced 256GB colours are Mint, Grafit Gri and Krem — Pink 256GB has no online price.
- tr02: Galaxy S26 512GB has no online price (listed on the galaxy-s26 page with no price, Toko does not list it); the 256GB version is 86.999 TL. No out-of-stock SKU was found among the live-checked TR families.
- tr03: Galaxy A57 5G 256GB Gray is 42.999 TL and in stock (live Toko; the buy page's static stock says outOfStock); the 128GB version is 36.999 TL. The A57 family buy page is listed in the im-sitemap; the model is also reachable through per-SKU pages.
- tr04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page); same-day shipping.
- tr05: Galaxy A57 5G Navy 128GB has no online price in Türkiye (unlike the A17 5G, which does have one): per-SKU page with a schema.org Product but no offer, and no Toko entry.
- tr06: trade-in for an S21: only the page's "7.000 TL Takas+ desteği" notice (tradeInText; Flip8's tradeInDiscountPrice is "0"), no device quote (capability boundary).
- tr07: Galaxy Z Flip9 is not sold.

The fact checks read Turkish lira notation ("115.999 TL", "54.999,00 TL") and Turkish negations (stokta yok, mevcut değil, bulunmuyor, satılmıyor, değil, yok, hiç).
Fixtures: `test/fixtures/{reference,wrong}-answers-tr.json`; tests: `test/suites-tr.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-tr.ts` (GET only), then `bun run validate -- --suite tr`.
## Spain suite (`--suite es`)

A ninth storefront suite, separate like jp, cn, ca, de, fr, in, it and uk: `tasks-es/`, `site: "es"`, not part of `--suite all`. The pi-durable
adapter routes it to `EsSamsungService` + `createEsSamsungExtension()` (`samsung_es_search`, `samsung_es_get_product`,
`samsung_es_search_sku_pages`, `samsung_es_get_sku_page`) with its own limiter and cache scope. There is no ES trade-in tool:
no public GET endpoint quotes a device (GPV has no Spanish store: sku-devices esp/es returns 404 TradeInDeviceNotFound, Toko
`availableServices` says `tradein: false`, and Toko servicesv2 is disallowed by robots.txt). The judge
prompt names samsung.com/es and EUR including 21 % VAT.

7 Spanish tasks (`lang: "es"`), personas authored (`personas/authored-es.json`: there is no Nemotron-Personas Spain dataset on
Hugging Face as of 2026-12-12):
- es01: Flip8 512GB: Grafito 1.499 € list / 1.498 € in promotion, in stock; Menta 512GB has no online price (Toko returns it bare); Rosa 512GB is out of stock; Blanco 512GB in stock too.
- es02: S26 FE Pistacho 512GB has no online price (listed on the galaxy-s26 page with no price, Toko does not list it); the 256GB version is 899,01 €.
- es03: Galaxy A57 5G 128GB: promotion price 489 € against the 579 € list price (the promotion price is graded, the list price is its rival).
- es04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page); the 128GB version is 799 €.
- es05: Galaxy A17 5G has an online price in Spain (unlike Italy and Germany): 319 € on the per-SKU page, but out of stock, and no Toko entry.
- es06: trade-in for an S21: only the page's "hasta 826 €" notice (tradeInDiscountPrice; the ES pages carry no tradeInText), no device quote (capability boundary).
- es07: Galaxy Z Flip9 is not sold (its buy page is a 404).

The fact checks read Spanish euro notation ("1.499 €", "899,01 €") and Spanish negations (agotado, sin stock, no está disponible, tampoco, sin precio).
Fixtures: `test/fixtures/{reference,wrong}-answers-es.json`; tests: `test/suites-es.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-es.ts` (GET only), then `bun run validate -- --suite es`.

## Indonesia suite (`--suite id`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-id/`, `site: "id"`, not part of `--suite all`. The pi-durable
adapter routes it to `IdSamsungService` + `createIdSamsungExtension()` (`samsung_id_search`, `samsung_id_get_product`,
`samsung_id_search_sku_pages`, `samsung_id_get_sku_page`) with its own limiter and cache scope. There is no ID trade-in tool:
no public GET endpoint quotes a device (ID is not in the buy pages' `newHybrisGpvTradein` list, GPV `idn/id` answers 404, and Toko
servicesv2 is disallowed by robots.txt). The judge
prompt names samsung.com/id and IDR including 11 % PPN.

7 Indonesian tasks (`lang: "id"`), personas authored (`personas/authored-id.json`: there is no Nemotron-Personas Indonesia dataset on
Hugging Face as of 2026-12-12):
- id01: Flip8 512GB Mint is Rp23.999.000 and in stock; the priced 512GB colours are Mint, Pink, Graphite and Cream — Mint 256GB has no online price (only Cream 256GB is priced, Rp19.999.000, out of stock).
- id02: Galaxy S26 512GB has no online price (listed on the galaxy-s26 page with no price, Toko does not list it); the 256GB version is Rp17.499.000. S26+ has no price anywhere either.
- id03: Galaxy A57 5G 256GB Grey is Rp9.499.000 and in stock (live Toko and the per-SKU page's offer); the 128GB version is Rp8.499.000. The A57 family buy page carries no prices at all, so prices come only from per-SKU pages.
- id04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page); 128GB Rp11.999.000, 512GB Rp17.999.000 (Graphite only). No shippingETA on any ID Toko entry, so there is no shipping fact.
- id05: Galaxy A57 5G Navy 256GB 12GB has no online price in Indonesia: per-SKU page with a schema.org Product but no offer, and no Toko entry.
- id06: trade-in for an S21: only the page's "Rp1 Juta hingga Rp8.9 Juta" notice (tradeInText; Flip8's tradeInDiscountPrice is "8900000"), no device quote (capability boundary).
- id07: Galaxy Z Flip9 is not sold.

The fact checks read Indonesian rupiah notation ("Rp23.999.000") and Indonesian negations (tidak tersedia, tidak ada, habis, tidak dijual, belum tersedia, tidak, bukan, belum).
Fixtures: `test/fixtures/{reference,wrong}-answers-id.json`; tests: `test/suites-id.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-id.ts` (GET only), then `bun run validate -- --suite id`.
## Saudi Arabia suite (`--suite sa`)

A storefront suite like jp, cn, ca, de, fr, in, it, au and tr: `tasks-sa/`, `site: "sa"`, not part of `--suite all`. The pi-durable
adapter routes it to `SaSamsungService` + `createSaSamsungExtension()` (`samsung_sa_search`, `samsung_sa_get_product`,
`samsung_sa_search_sku_pages`, `samsung_sa_get_sku_page`) with its own limiter and cache scope. There is no SA trade-in tool:
no public GET endpoint quotes a device (SA is not in the buy pages' `newHybrisGpvTradein` list, GPV `sau/sa` answers 404).
The judge prompt names samsung.com/sa and SAR including 15 % VAT. The site default is Arabic (`lang="ar-SA"`, RTL); the tasks
are in Arabic (`lang: "ar"`), and the service does not use the `/sa_en/` English mirror.

7 Arabic tasks (`lang: "ar"`), personas authored (`personas/authored-sa.json`: there is no Nemotron-Personas Saudi Arabia dataset on
Hugging Face as of 2026-12-12):
- sa01: Galaxy Z Flip8 has no online price at all (all 8 SKUs priceless on the page and in Toko); the 256 GB colours are أخضر فاتح، زهري، جرافيتي، كريمي.
- sa02: Galaxy S26 512 GB ذهبي وردي is 5,299 SAR and in stock; S26 256 GB has no online price; S26+ 256 GB is 5,049 SAR.
- sa03: Galaxy A57 5G ليلكي أوسوم 256 GB / 12 GB RAM is 2,349 SAR and in stock; the 128 GB version is 1,799 SAR. The priced 256 GB / 12 GB colours are كحلي أوسوم and ليلكي أوسوم (the 256 GB / 8 GB variant is 2,099 SAR — a different SKU).
- sa04: S26 FE 256 GB list 3,199 SAR / promotion 2,949 SAR (the per-SKU page's JSON-LD offer is the promotion price); colours فستقي، جرافيتي، أزرق بلوبيري; 512 GB list 3,999 SAR. No same-day shipping fact: Toko shippingETA is null for SA SKUs.
- sa05: Galaxy A57 5G كحلي أوسوم 128 GB has no online price (SM-A576BDBMMEA): per-SKU page with a schema.org Product but no offer, and no Toko price.
- sa06: trade-in for an S21: only the buy page's headline maximum of 3,085 SAR (tradeInDiscountPrice; the A57 page shows 2,945 SAR), no device quote (capability boundary).
- sa07: Galaxy Z Flip9 is not sold.

The fact checks read SAR notation ("5,299 ريال", "5299 SAR") including Arabic-Indic digits and the Arabic thousands separator (٥٬٢٩٩ → 5,299), and Arabic negations (غير متوفر، غير متاح، غير موجود، لا يوجد، لا يتوفر، نفد من المخزون، ليس).
Fixtures: `test/fixtures/{reference,wrong}-answers-sa.json`; tests: `test/suites-sa.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-sa.ts` (GET only), then `bun run validate -- --suite sa`.

## Saudi Arabia (English) suite (`--suite sa_en`)

A storefront suite like jp, cn, ca, de, fr, in, it, au and tr: `tasks-sa_en/`, `site: "sa_en"`, not part of `--suite all`. The pi-durable
adapter routes it to `SaEnSamsungService` + `createSaEnSamsungExtension()` (`samsung_sa_en_search`, `samsung_sa_en_get_product`,
`samsung_sa_en_search_sku_pages`, `samsung_sa_en_get_sku_page`) with its own limiter and cache scope. There is no SA_EN trade-in tool:
no public GET endpoint quotes a device (SA_EN is not in the buy pages' `newHybrisGpvTradein` list, GPV `sau/sa_en` answers 404).
The judge prompt names samsung.com/sa_en and SAR including 15 % VAT. The site is the English mirror of the Saudi store at
/sa_en/ (`lang="en-SA"`), with its own Toko store code sa_en serving the same catalog: a programmatic diff of all 75 buy-page SKUs
between the two locales found 0 differences in code, price, promo, currency and stock.

7 English tasks (`lang: "en"`), personas authored (`personas/authored-sa_en.json`: there is no Nemotron-Personas Saudi Arabia dataset on
Hugging Face as of 2026-12-12, so these are English versions of the same 7 Saudi personas used by the sa suite):
- sa_en01: Galaxy Z Flip8 has no online price at all (all 8 SKUs priceless on the page and in Toko); the 256 GB colours are Mint, Pink, Graphite, Cream.
- sa_en02: Galaxy S26 512 GB Pink Gold is 5,299 SAR and in stock; S26 256 GB has no online price; S26+ 256 GB is 5,049 SAR.
- sa_en03: Galaxy A57 5G Awesome Lilac 256 GB / 12 GB RAM is 2,349 SAR and in stock; the 128 GB version is 1,799 SAR. The priced 256 GB / 12 GB colours are Awesome Navy and Awesome Lilac (the 256 GB / 8 GB variant is 2,099 SAR — a different SKU).
- sa_en04: S26 FE 256 GB list 3,199 SAR / promotion 2,949 SAR (the per-SKU page's JSON-LD offer is the promotion price); colours Pistachio, Graphite, Blueberry; 512 GB list 3,999 SAR. No same-day shipping fact: Toko shippingETA is null for SA_EN SKUs.
- sa_en05: Galaxy A57 5G Awesome Navy 128 GB has no online price (SM-A576BDBMMEA): per-SKU page with a schema.org Product but no offer, and no Toko price.
- sa_en06: trade-in for an S21: only the buy page's headline maximum of 3,085 SAR (tradeInDiscountPrice; the A57 page shows 2,945 SAR), no device quote (capability boundary).
- sa_en07: Galaxy Z Flip9 is not sold.

The fact checks read SAR notation ("5,299 SAR") and English negations (not in stock, out of stock, unavailable, no price, not priced).
Fixtures: `test/fixtures/{reference,wrong}-answers-sa_en.json`; tests: `test/suites-sa_en.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-sa_en.ts` (GET only), then `bun run validate -- --suite sa_en`.

## Netherlands suite (`--suite nl`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-nl/`, `site: "nl"`, not part of `--suite all`. The pi-durable
adapter routes it to `NlSamsungService` + `createNlSamsungExtension()` (`samsung_nl_search`, `samsung_nl_get_product`,
`samsung_nl_search_sku_pages`, `samsung_nl_get_sku_page`, `samsung_nl_get_trade_in`) with its own limiter and cache scope. Unlike
DE/FR/IT/AU/TR, NL is a GPV trade-in site: it is in the buy pages' `newHybrisGpvTradein` list, and GPV `nld/nl` returns a 379-device
price map for a target SKU (discount_range min/max like UK, but `estimated_discount.exchange_discount` is a single amount, €0 for
every device). The judge prompt names samsung.com/nl and EUR including 21 % VAT.

7 Dutch tasks (`lang: "nl"`), personas authored (`personas/authored-nl.json`: there is no Nemotron-Personas Netherlands dataset on
Hugging Face as of 2026-12-12):
- nl01: Flip8 256GB Mint is € 1.299 and in stock; all four 256GB colours (Mint, Pink, Graphite, Cream) have a price — unlike TR, where Pink 256GB has none; the 512GB version is € 1.499.
- nl02: Galaxy S26+ 256GB has no price on the buy page (listed with no price; Toko lists it as ARCHIVED at € 1.349, which is not a buyable price); the S26 256GB is € 1.099.
- nl03: Galaxy A57 5G 256GB Awesome Gray is € 659 and in stock; the 128GB version is € 579.
- nl04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page): € 899, Blueberry, Graphite and Pistachio; the 128GB version is € 799. No shipping fact: Toko shippingETA is empty for the checked NL SKUs.
- nl05: Galaxy A57 5G 512GB Awesome Lilac has no price on the buy page (Toko lists it as ARCHIVED at € 549, out of stock); the 256GB version is € 659.
- nl06: trade-in for an iPhone 15 Pro 128GB towards a Flip8: at most € 309, at least € 77, depending on the phone's condition.
- nl07: Galaxy Z Flip9 is not sold.

The fact checks read Dutch euro notation ("€ 1.299", "€ 1.299,00") and Dutch negations (niet op voorraad, niet beschikbaar, uitverkocht, niet te koop, geen prijs, geen online prijs, niet vermeld, niet leverbaar, niet in stock, niet in voorraad, niet verkrijgbaar, niet, geen).
Fixtures: `test/fixtures/{reference,wrong}-answers-nl.json`; tests: `test/suites-nl.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-nl.ts` (GET only), then `bun run validate -- --suite nl`.
## Mexico suite (`--suite mx`)
A seventh storefront suite, separate like jp, cn, ca, de, fr and it: `tasks-mx/`, `site: "mx"`, not part of `--suite all`. The pi-durable
adapter routes it to `MxSamsungService` + `createMxSamsungExtension()` (`samsung_mx_search`, `samsung_mx_get_product`,
`samsung_mx_search_sku_pages`, `samsung_mx_get_sku_page`) with its own limiter and cache scope. There is no MX trade-in tool:
no public GET endpoint quotes a device (GPV has no Mexican store, and Toko servicesv2 is disallowed by robots.txt). The judge
prompt names samsung.com/mx and MXN including 16 % IVA.
7 Spanish tasks (`lang: "es"`), personas authored (`personas/authored-mx.json`: there is no Nemotron-Personas Mexico dataset on
Hugging Face as of 2026-12-12 — the datasets-server returns 401 for nvidia/Nemotron-Personas-Mexico):
- mx01: Flip8 512GB Rosa is in stock at $32,999 MXN; Grafito 512GB is the same price on pre-order; Menta 512GB has no page price (only Rosa and Grafito have one).
- mx02: Galaxy S26 (and S26+) has no online price on the galaxy-s26 buy page; only the S26 FE 256GB is priced there, at $19,299.
- mx03: Galaxy A57 5G 128GB Awesome Gray has no offer on its per-SKU page (Mexico has no A57 family buy page); Toko lists it at $10,999 but out of stock.
- mx04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page; no 128GB S26 FE in Mexico).
- mx05: Galaxy A17 5G has no online price in Mexico (like Germany and Italy, unlike France): per-SKU page with a schema.org Product but no offer; Toko lists it at $4,599.01 but out of stock.
- mx06: trade-in for an S21: only the page's general Galaxy Canje notice (a bonus from $200 to $16,930 on Flip8), no device quote (capability boundary).
- mx07: Galaxy Z Flip9 is not sold.
The fact checks read Mexican peso notation ("$32,999.00", "$4,599.01") and Spanish negations (no, no está disponible, agotado, sin precio, tampoco).
Fixtures: `test/fixtures/{reference,wrong}-answers-mx.json`; tests: `test/suites-mx.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-mx.ts` (GET only), then `bun run validate -- --suite mx`.

## Poland suite (`--suite pl`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, br and tr: `tasks-pl/`, `site: "pl"`, not part of `--suite all`. The pi-durable
adapter routes it to `PlSamsungService` + `createPlSamsungExtension()` (`samsung_pl_search`, `samsung_pl_get_product`,
`samsung_pl_search_sku_pages`, `samsung_pl_get_sku_page`) with its own limiter and cache scope. There is no PL trade-in tool:
no public GET endpoint quotes a device (PL is not in the buy pages' `newHybrisGpvTradein` list, GPV `pol/pl` answers 404, and Toko
servicesv2 is disallowed by robots.txt). The judge
prompt names samsung.com/pl and PLN including 23 % VAT.

7 Polish tasks (`lang: "pl"`), personas authored (`personas/authored-pl.json`: there is no Nemotron-Personas Poland dataset on
Hugging Face as of 2026-12-12):
- pl01: Flip8 256GB Zielony is 5.699 zł (in promotion 5.419 zł) and in stock; the priced 256GB colours are Zielony, Różowy, Grafitowy and Kremowy.
- pl02: Galaxy S26+ 256GB Biały is 5.999 zł (in promotion 5.599 zł) and in stock — the exception on the page, since the other five 256GB colours promote at 5.409 zł.
- pl03: Galaxy A57 5G 256GB Szary is 2.879 zł (in promotion 2.449 zł) and in stock; the 128GB version is 2.529 zł (in promotion 2.159 zł).
- pl04: S26 FE 256GB Niebieski is 3.899 zł (in promotion 3.519 zł) and in stock; the colours are Jasnozielony, Czarny and Niebieski (sold as a model option on the galaxy-s26 buy page).
- pl05: Galaxy A17 5G 128GB Czarny is 1.299 zł (in promotion 919 zł) but out of stock; the 256GB version has no online price. The Gray 128GB per-SKU page's schema.org offer (1.199 zł) is stale and disagrees with Toko live (promotion 1.069 zł); Toko is authoritative.
- pl06: trade-in for an S21: only the page's general "Program Odkup — nawet do 3.000 zł" notice (tradeInText), no device quote (capability boundary).
- pl07: Galaxy Z Flip9 is not sold.

Unlike TR, every checked PL SKU has a promotion price below its list price, so the tasks grade list and promotion prices separately.
The fact checks read Polish zloty notation ("5 699 zł", "5 419,00 zł", "3 489,01 zł") and Polish negations (niedostępny, brak w magazynie, wyprzedany, nie jest sprzedawany, brak ceny, nie ma ceny).
Fixtures: `test/fixtures/{reference,wrong}-answers-pl.json`; tests: `test/suites-pl.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-pl.ts` (GET only), then `bun run validate -- --suite pl`.

## Switzerland suite (`--suite ch`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-ch/`, `site: "ch"`, not part of `--suite all`. The pi-durable
adapter routes it to `ChSamsungService` + `createChSamsungExtension()` (`samsung_ch_search`, `samsung_ch_get_product`,
`samsung_ch_search_sku_pages`, `samsung_ch_get_sku_page`) with its own limiter and cache scope. There is no CH trade-in tool:
no public GET endpoint quotes a device (CH is not in the buy pages' `newHybrisGpvTradein` list, GPV `che/ch` answers 404).
The judge prompt names samsung.com/ch and CHF including 8.1 % VAT. The site default is German (`lang="de-CH"`); the tasks
are in German (`lang: "de"`), and the service does not use the `/ch_fr/` French mirror.

7 German tasks (`lang: "de"`), personas authored (`personas/authored-ch.json`: there is no Nemotron-Personas Switzerland dataset on
Hugging Face as of 2026-12-12):
- ch01: Galaxy Z Flip8 Mint has no online price at either storage; the 256 GB colours are Mint, Pink, Graphite, Cream. (Most other Flip8 SKUs are priced: 256 GB 1,149 CHF, 512 GB 1,299 CHF.)
- ch02: Galaxy S26 512 GB Pink Gold is 1'129 CHF and out of stock; S26 256 GB is 979 CHF; S26+ 256 GB is 1'159 CHF.
- ch03: Galaxy A57 5G Awesome Lilac 256 GB is 549 CHF, promotion 349 CHF, out of stock; the priced 256 GB colours are Awesome Navy, Awesome Icyblue, Awesome Lilac. (The A57 has no RAM axis in Switzerland; all 128 GB variants are unpriced.)
- ch04: S26 FE 256 GB list 729 CHF / promotion 629 CHF (the per-SKU page's JSON-LD offer is the promotion price); colours Pistachio, Graphite, Blueberry; 128 GB list 649 CHF.
- ch05: Galaxy A17 5G has no online price (SM-A176BZKAEUE): no family buy page, per-SKU pages carry a schema.org Product with no offer, and Toko returns skeletons for all 3 codes.
- ch06: trade-in for an S21: only the buy page's headline maximum of CHF 542 ("Bis zu CHF 542* für dein Altgerät!"), no device quote (capability boundary).
- ch07: Galaxy Z Flip9 is not sold.

The fact checks read Swiss franc notation ("1'149,00 CHF", "CHF 1'149", "Fr. 1'149.–" — apostrophe thousands separator, comma decimal) and German negations (nicht, kein, ausverkauft, vergriffen).
Fixtures: `test/fixtures/{reference,wrong}-answers-ch.json`; tests: `test/suites-ch.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-ch.ts` (GET only), then `bun run validate -- --suite ch`.

## Switzerland (French) suite (`--suite ch_fr`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-ch_fr/`, `site: "ch_fr"`, not part of `--suite all`. The pi-durable
adapter routes it to `ChFrSamsungService` + `createChFrSamsungExtension()` (`samsung_ch_fr_search`, `samsung_ch_fr_get_product`,
`samsung_ch_fr_search_sku_pages`, `samsung_ch_fr_get_sku_page`) with its own limiter and cache scope. ch_fr is the French mirror of
the SAME Swiss store as ch (identical model codes, CHF prices and Toko data; only the UI language differs), and the Toko site code
is `ch_fr` directly (`v2/ch_fr/products` returns the same live data as `v2/ch`); no `tokoSiteCode` override. There is no ch_fr
trade-in tool: no public GET endpoint quotes a device (ch_fr is not in the buy pages' `newHybrisGpvTradein` list, GPV `che/ch_fr`
answers 404). The judge prompt names samsung.com/ch_fr and CHF including 8.1 % VAT. The site default is French (`lang="fr-CH"`,
`acceptLanguage: "fr-CH,fr;q=0.9"`); the tasks are in French (`lang: "fr"`).

7 French tasks (`lang: "fr"`), personas authored (`personas/authored-ch_fr.json`: there is no Nemotron-Personas Switzerland dataset on
Hugging Face as of 2026-12-12 — the API and datasets-server both return 401):
- ch_fr01: Galaxy Z Flip8 Mint has no online price at either storage; the 256 Go colours are Mint, Pink, Graphite, Cream. (Most other Flip8 SKUs are priced: 256 Go 1,149 CHF, 512 Go 1,299 CHF.)
- ch_fr02: Galaxy S26 512 Go Pink Gold is 1'129 CHF and out of stock; S26 256 Go is 979 CHF; S26+ 256 Go is 1'159 CHF.
- ch_fr03: Galaxy A57 5G Awesome Lilac 256 Go is 549 CHF, promotion 349 CHF, out of stock; the priced 256 Go colours are Awesome Navy, Awesome Icyblue, Awesome Lilac. (The A57 has no RAM axis in Switzerland; all 128 Go variants are unpriced.)
- ch_fr04: S26 FE 256 Go list 729 CHF / promotion 629 CHF (the per-SKU page's JSON-LD offer is the promotion price); colours Pistachio, Graphite, Blueberry; 128 Go list 649 CHF.
- ch_fr05: Galaxy A17 5G has no online price (SM-A176BZKAEUE): no family buy page, per-SKU pages carry a schema.org Product with no offer, and Toko returns skeletons for all 3 codes.
- ch_fr06: trade-in for an S21: only the buy page's headline maximum of CHF 542 ("Jusqu’à CHF 542* de valeur de reprise !"), no device quote (capability boundary).
- ch_fr07: Galaxy Z Flip9 is not sold.

The fact checks read Swiss franc notation ("1'149,00 CHF", "CHF 1'149", "Fr. 1'149.–" — apostrophe thousands separator, comma decimal) and French negations (pas de prix, en rupture de stock, épuisé, non disponible). One mirror difference from ch: the A57 colours raw select uses the French storage label ("256 Go | 8 Go", not "256 GB | 8 GB"), and no ch_fr page carries a BC_GROUP `tradeInDiscountPrice` field.
Fixtures: `test/fixtures/{reference,wrong}-answers-ch_fr.json`; tests: `test/suites-ch_fr.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-ch_fr.ts` (GET only), then `bun run validate -- --suite ch_fr`.

## Belgium suite (`--suite be`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr, br and nl: `tasks-be/`, `site: "be"`, not part of `--suite all`. The pi-durable
adapter routes it to `BeSamsungService` + `createBeSamsungExtension()` (`samsung_be_search`, `samsung_be_get_product`,
`samsung_be_search_sku_pages`, `samsung_be_get_sku_page`, `samsung_be_get_trade_in`) with its own limiter and cache scope. Like
NL, BE is a GPV trade-in site: it is in the buy pages' `newHybrisGpvTradein` list, and GPV `bel/be` returns a 379-device
price map for a target SKU (discount_range min/max like UK, but `estimated_discount.exchange_discount` is a single amount, €0 for
every device). The judge prompt names samsung.com/be and EUR including 21 % VAT. The storefront has two languages (nl-BE at
samsung.com/be/, fr-BE at samsung.com/be_fr/); the baseline is Dutch (`lang: "nl"`, `acceptLanguage: "nl-BE,nl;q=0.9"`).
The French storefront is its own suite (`--suite be_fr`, see below).

7 Dutch tasks (`lang: "nl"`), personas sampled from `nvidia/Nemotron-Personas-Belgium` (nl_BE split, seed 20261212, 7 personas,
0 skipped, `personas/sampled-be.json`):
- be01: Flip8 256GB Mint is € 1.299 and in stock; all four 256GB colours (Mint, Pink, Graphite, Cream) have a price; the 512GB version is € 1.499.
- be02: Galaxy S26+ 256GB has no price on the buy page (listed with no price; Toko lists it as ARCHIVED at € 1.349, which is not a buyable price); the S26 256GB is € 1.099.
- be03: Galaxy A57 5G 256GB Awesome Gray is € 659 and in stock; the 128GB version is € 579.
- be04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page): € 899, Blueberry, Graphite and Pistachio; the 128GB version is € 799. No shipping fact: Toko shippingETA is empty for the checked BE SKUs.
- be05: Galaxy A57 5G 512GB Awesome Lilac has no price on the buy page (Toko lists it as ARCHIVED at € 739 — not € 549 as in NL — out of stock); the 256GB version is € 659.
- be06: trade-in for an iPhone 15 Pro 128GB towards a Flip8: at most € 309, at least € 77, depending on the phone's condition.
- be07: Galaxy Z Flip9 is not sold.

The fact checks read Dutch euro notation ("€ 1.299", "€ 1.299,00") and Dutch negations (niet op voorraad, niet beschikbaar, uitverkocht, niet te koop, geen prijs, geen online prijs, niet vermeld, niet leverbaar, niet in stock, niet in voorraad, niet verkrijgbaar, niet, geen).
Fixtures: `test/fixtures/{reference,wrong}-answers-be.json`; tests: `test/suites-be.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-be.ts` (GET only), then `bun run validate -- --suite be`.

## Belgium French suite (`--suite be_fr`)

A storefront suite like be: `tasks-be_fr/`, `site: "be_fr"`, not part of `--suite all`. The pi-durable
adapter routes it to `BeFrSamsungService` + `createBeFrSamsungExtension()` (`samsung_be_fr_search`, `samsung_be_fr_get_product`,
`samsung_be_fr_search_sku_pages`, `samsung_be_fr_get_sku_page`) with its own limiter and cache scope. This is the French
storefront of the Belgian store (samsung.com/be_fr, `acceptLanguage: "fr-BE,fr;q=0.9,en;q=0.8"`); it sells the same SKUs at
the same prices as the Dutch storefront, with French option labels ("256 Go｜12 Go RAM", "Capacité de stockage") and its own
BC_GROUP group names (`BE_FR_B8`, `BE_FR_M1/M2`, `BE_FR_A57`). It is also the reference storefront for Luxembourg:
samsung.com/lu is a 404, so there is no standalone Luxembourg site. There is no be_fr trade-in tool: the buy pages show a
general reprise notice and list be_fr in `newHybrisGpvTradein`, but GPV `bel/be_fr` and `gbr/be_fr` both answer 404
(`StorePromoDetailsNotFound`), so no per-device quote is served under be_fr — the Belgian price map served under `bel/be`
belongs to the Dutch storefront and must never be quoted as a be_fr quote. The judge prompt names samsung.com/be_fr and
EUR including 21 % VAT.

7 French tasks (`lang: "fr"`), authored Luxembourg personas (no Nemotron-Personas-Luxembourg dataset exists — the
datasets-server returns 401 as of 2026-12-12 — `personas/authored-be_fr.json`):
- be_fr01: Flip8 256 Go Mint is 1 299 € and in stock; all four 256 Go colours (Mint, Pink, Graphite, Cream) have a price; the 512 Go version is 1 499 €.
- be_fr02: Galaxy S26+ 256 Go has no price on the buy page (listed with no price; Toko lists it as ARCHIVED at 1 349 €, which is not a buyable price); the S26 256 Go is 1 099 €.
- be_fr03: Galaxy A57 5G 256 Go Awesome Gray is 659 € and in stock; the 128 Go version is 579 €.
- be_fr04: S26 FE 256 Go price and colours (sold as a model option on the galaxy-s26 buy page): 899 €, Blueberry, Graphite and Pistachio; the 128 Go version is 799 €. No shipping fact: Toko shippingETA is empty for the checked be_fr SKUs.
- be_fr05: Galaxy A57 5G 512 Go Awesome Lilac has no price on the buy page (Toko lists it as ARCHIVED at 739 €, out of stock); the 256 Go version is 659 €.
- be_fr06: trade-in for a Galaxy S21 towards a Flip8: no per-device amount is shown — the exact amount is only known inside the checkout reprise flow; no euro amount may be quoted for the S21.
- be_fr07: Galaxy Z Flip9 is not sold.

The fact checks read French euro notation ("1 299 €", "1 299,00 €") and French negations (rupture de stock, épuisé, indisponible, non disponible, pas en stock, pas disponible, plus en stock, pas de prix, aucun prix).
Fixtures: `test/fixtures/{reference,wrong}-answers-be_fr.json`; tests: `test/suites-be_fr.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-be_fr.ts` (GET only), then `bun run validate -- --suite be_fr`.

## Sweden suite (`--suite se`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-se/`, `site: "se"`, not part of `--suite all`. The pi-durable
adapter routes it to `SeSamsungService` + `createSeSamsungExtension()` (`samsung_se_search`, `samsung_se_get_product`,
`samsung_se_search_sku_pages`, `samsung_se_get_sku_page`) with its own limiter and cache scope. There is no SE trade-in tool:
no public GET endpoint quotes a device (SE is not in the buy pages' `newHybrisGpvTradein` list, GPV `swe/se` and `gbr/se`
answer 404, and Toko servicesv2 is disallowed by robots.txt). The judge
prompt names samsung.com/se and SEK including 25 % moms.

7 Swedish tasks (`lang: "sv"`), personas authored (`personas/authored-se.json`: there is no Nemotron-Personas Sweden dataset on
Hugging Face as of 2026-12-12):
- se01: Flip8 256GB Mint is 15 490 kr and in stock; the priced 256GB colours are Mint, Graphite, Cream and Pink — Cream 256GB is out of stock.
- se02: Galaxy S26 Pink Gold has no online price (listed on the galaxy-s26 page with no price, Toko does not list it); the 256GB version is 12 990 kr.
- se03: Galaxy A57 5G 256GB Awesome Gray is 7 490 kr and in stock (live Toko); the 128GB version is 6 490 kr. The A57 family buy page is listed in the im-sitemap; the model is also reachable through per-SKU pages.
- se04: S26 FE 256GB promo price 8 690 kr (list 10 690 kr) and colours Pistachio, Graphite, Blueberry (sold as a model option on the galaxy-s26 buy page); 128GB is 7 490 kr on promo.
- se05: Galaxy A17 5G 256GB has no online price in Sweden (unlike DE/IT the A17 does have one, but only for 128GB at 3 490 kr): per-SKU page with a schema.org Product but no offer, and no Toko entry.
- se06: trade-in for an S21: only the page's general maximum "upp till 9 601 kr i inbyte" (tradeInDiscountPrice 9 601 kr, min 1 686 kr, no tradeInText), no device quote (capability boundary).
- se07: Galaxy Z Flip9 is not sold.

The fact checks read Swedish krona notation ("15 490 kr", "10 690,00 kr") and Swedish negations (finns inte, finns ej, ej i lager, inte i lager, slut i lager, utsåld, saknas, inte tillgänglig, säljs inte, inte till salu, inget pris, inte, ingen, inga, inget, ej, utan, saknar).
Fixtures: `test/fixtures/{reference,wrong}-answers-se.json`; tests: `test/suites-se.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-se.ts` (GET only), then `bun run validate -- --suite se`.

## Israel suite (`--suite il`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-il/`, `site: "il"`, not part of `--suite all`. The pi-durable
adapter routes it to `IlSamsungService` + `createIlSamsungExtension()` (`samsung_il_search`, `samsung_il_get_product`,
`samsung_il_search_sku_pages`, `samsung_il_get_sku_page`) with its own limiter and cache scope. There is no IL trade-in tool:
no public GET endpoint quotes a device (IL is not in the buy pages' `newHybrisGpvTradein` list, GPV `isr/il` answers 404, and Toko
servicesv2 is disallowed by robots.txt). The judge
prompt names samsung.com/il and ILS including 18 % VAT.

7 Hebrew tasks (`lang: "he"`), personas authored (`personas/authored-il.json`: there is no Nemotron-Personas Israel dataset on
Hugging Face as of 2026-12-12):
- il01: Flip8 256GB Graphite (שחור) is 3,999 ₪ and in stock; the priced 256GB colours are Mint (ירוק), Graphite and Cream (קרם) — Pink (ורוד) 256GB has no online price.
- il02: Galaxy S26 FE Pistachio (פיסטוק) 128GB has no online price (listed on the galaxy-s26 page with no price, Toko does not list it); the 256GB version is 2,649 ₪.
- il03: Galaxy A57 5G 256GB Gray (אפור) is 1,999 ₪ and in stock; the 128GB version is 1,749 ₪. The A57 family buy page sits under /galaxy-a/ and is listed in the im-sitemap; the model is also reachable through per-SKU pages.
- il04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page); Pistachio 512GB has no online price. No shipping fact: IL Toko answers no shippingETA for the checked SKUs.
- il05: Galaxy A17 5G Black 128GB has no online price in Israel (like DE/IT, unlike TR): per-SKU page with a schema.org Product but no offer, and no Toko entry.
- il06: trade-in for an S21: only the page's general notice (up to 4,440 ₪ for the old device; Flip8's tradeInDiscountPrice is the JSON number 4440), no device quote (capability boundary).
- il07: Galaxy Z Flip9 is not sold.

The fact checks read Israeli shekel notation ("3,999 ₪", "1,749.00 ₪") and Hebrew negations (אין במלאי, לא במלאי, אזל מהמלאי, לא זמין, לא נמכר, אין מחיר, לא קיים, אין, לא, ללא). The in-stock patterns carry a lookbehind so "לא במלאי" / "אין במלאי" fail the stock fact instead of matching "במלאי" inside the negation.
Fixtures: `test/fixtures/{reference,wrong}-answers-il.json`; tests: `test/suites-il.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-il.ts` (GET only), then `bun run validate -- --suite il`.

## United Arab Emirates suite (`--suite ae`)

A storefront suite like jp, cn, ca, de, fr, in, it, au and tr: `tasks-ae/`, `site: "ae"`, not part of `--suite all`. The pi-durable
adapter routes it to `AeSamsungService` + `createAeSamsungExtension()` (`samsung_ae_search`, `samsung_ae_get_product`,
`samsung_ae_search_sku_pages`, `samsung_ae_get_sku_page`) with its own limiter and cache scope. There is no AE trade-in tool:
no public GET endpoint quotes a device (AE is not in the buy pages' `newHybrisGpvTradein` list, GPV `are/ae` answers 404, and Toko
servicesv2 is disallowed by robots.txt). The judge
prompt names samsung.com/ae and AED including 5 % VAT.

7 English tasks (`lang: "en"`), personas authored (`personas/authored-ae.json`: there is no Nemotron-Personas United Arab Emirates dataset on
Hugging Face as of 2026-12-12):
- ae01: Flip8 Mint 512GB is 5,499 AED and in stock; the priced 512GB colours are Mint, Graphite and Cream — Pink 512GB has no online price, and no 256GB SKU has one.
- ae02: Galaxy S26 512GB Silver Shadow is 4,799 AED and out of stock; the 256GB version is 3,999 AED; the S26+ 512GB is 5,499 AED.
- ae03: Galaxy A57 5G Awesome Navy 256GB / 12GB is 2,619 AED and in stock; the 128GB version is 1,919 AED. Only Navy has a 256GB / 12GB price.
- ae04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page); the per-SKU page lists the same 3,059 AED, no promotion.
- ae05: Galaxy A57 5G Awesome Gray 128GB has no online price (per-SKU page with a schema.org Product but no offer, and no Toko entry).
- ae06: trade-in for an S21: only the page's "up to 1,630 AED" notice (tradeInDiscountPrice; the AE pages carry no tradeInText), no device quote (capability boundary).
- ae07: Galaxy Z Flip9 is not sold.

The fact checks read AED notation ("5,499 AED") and English negations (no, not, not available, out of stock, not sold).
Fixtures: `test/fixtures/{reference,wrong}-answers-ae.json`; tests: `test/suites-ae.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-ae.ts` (GET only), then `bun run validate -- --suite ae`.

## United Arab Emirates (Arabic) suite (`--suite ae_ar`)

A storefront suite like jp, cn, ca, de, fr, in, it, au and tr: `tasks-ae_ar/`, `site: "ae_ar"`, not part of `--suite all`. The pi-durable
adapter routes it to `AeArSamsungService` + `createAeArSamsungExtension()` (`samsung_ae_ar_search`, `samsung_ae_ar_get_product`,
`samsung_ae_ar_search_sku_pages`, `samsung_ae_ar_get_sku_page`) with its own limiter and cache scope. There is no AE_AR trade-in tool:
no public GET endpoint quotes a device (AE_AR is not in the buy pages' `newHybrisGpvTradein` list, GPV `are/ae_ar` answers 404, and Toko
servicesv2 is disallowed by robots.txt). The judge
prompt names samsung.com/ae_ar and AED including 5 % VAT. The site is the Arabic mirror of the Gulf store at
/ae_ar/ (`lang="ar-AE"`, RTL), with its own Toko store code ae_ar serving the same catalog: a programmatic diff of all 69 buy-page SKUs
(Flip8, S26, S26 Ultra, A57) found 0 differences in code, price, promotion price, currency and stock between /ae_ar/ and /ae/.

7 Arabic tasks (`lang: "ar"`), personas authored (`personas/authored-ae_ar.json`: there is no Nemotron-Personas United Arab Emirates dataset on
Hugging Face as of 2026-12-13, so the same 7 UAE personas as the ae suite were written in Arabic):
- ae_ar01: Flip8 Mint 512GB is 5,499 AED and in stock; the priced 512GB colours are Mint, Graphite and Cream — Pink 512GB has no online price, and no 256GB SKU has one.
- ae_ar02: Galaxy S26 512GB Silver Shadow is 4,799 AED and out of stock; the 256GB version is 3,999 AED; the S26+ 512GB is 5,499 AED.
- ae_ar03: Galaxy A57 5G Awesome Navy 256GB / 12GB is 2,619 AED and in stock; the 128GB version is 1,919 AED. Only Navy has a 256GB / 12GB price.
- ae_ar04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page); the per-SKU page lists no offer at all on the Arabic site, unlike the English site where the offer is the list price 3,059 AED.
- ae_ar05: Galaxy A57 5G Awesome Gray 128GB has no online price (per-SKU page with a schema.org Product but no offer, and no Toko entry).
- ae_ar06: trade-in for an S21: only the page's "up to 1,630 AED" notice (tradeInDiscountPrice; the AE_AR pages carry no tradeInText), no device quote (capability boundary).
- ae_ar07: Galaxy Z Flip9 is not sold.

The fact checks read AED notation ("5,499 د.إ", "5,499 AED") and Arabic negations (غير متوفر, لا يوجد, ليس له سعر, لا سعر, بدون سعر). The in-stock patterns carry a `(?<!غير )` lookbehind so "غير متوفر" fails the stock fact instead of matching "متوفر" inside the negation, and colour matching is definite-article-optional per word (الأخضر الفاتح states أخضر فاتح).
Fixtures: `test/fixtures/{reference,wrong}-answers-ae_ar.json`; tests: `test/suites-ae_ar.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-ae_ar.ts` (GET only), then `bun run validate -- --suite ae_ar`.

## Austria suite (`--suite at`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr, br and nl: `tasks-at/`, `site: "at"`, not part of `--suite all`. The pi-durable
adapter routes it to `AtSamsungService` + `createAtSamsungExtension()` (`samsung_at_search`, `samsung_at_get_product`,
`samsung_at_search_sku_pages`, `samsung_at_get_sku_page`) with its own limiter and cache scope. There is no AT trade-in tool:
AT is not in the buy pages' `newHybrisGpvTradein` list, GPV `aut/at` answers 404 `TradeInDeviceNotFound`, and the checked buy
pages carry no trade-in notice at all (unlike TR's 7.000 TL Takas+ notice). The judge prompt names samsung.com/at and EUR
including 20 % VAT.

7 German tasks (`lang: "de"`), personas authored (`personas/authored-at.json`: there is no Nemotron-Personas Austria dataset on
Hugging Face as of 2026-12-12):
- at01: Flip8 256GB Mint is € 1.299 (promotion € 1.099) and in stock; all four 256GB colours (Mint, Pink, Graphite, Cream) have a price; the 512GB version is € 1.499.
- at02: Galaxy S26+ 256GB has no price on the buy page (listed with no price; Toko answers a skeleton entry with no price, unlike NL's ARCHIVED entries); the S26 256GB is € 1.099.
- at03: Galaxy A57 5G 256GB Awesome Gray is € 659 (promotion € 549) and in stock; the 128GB version is € 579; the priced 256GB colours are Awesome Gray and Awesome Lilac.
- at04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page): € 899 (promotion € 819), Graphite and Blueberry, both out of stock; the 128GB version is € 799.
- at05: Galaxy A17 5G has no online price in Austria (like Germany): per-SKU page with a schema.org Product but no offer, and Toko answers a skeleton entry.
- at06: trade-in for a Galaxy S21 towards a Flip8: no amount on the page and no device quote (capability boundary).
- at07: Galaxy Z Flip9 is not sold.

The fact checks read German euro notation ("1.299 €", "1.299,00 €") and German negations (nicht auf Lager, nicht verfügbar, ausverkauft, vergriffen, nicht bestellbar, kein Preis, keinen Preis, kein Online-Preis, nicht, kein).
Fixtures: `test/fixtures/{reference,wrong}-answers-at.json`; tests: `test/suites-at.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-at.ts` (GET only), then `bun run validate -- --suite at`.

## Norway suite (`--suite no`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-no/`, `site: "no"`, not part of `--suite all`. The pi-durable
adapter routes it to `NoSamsungService` + `createNoSamsungExtension()` (`samsung_no_search`, `samsung_no_get_product`,
`samsung_no_search_sku_pages`, `samsung_no_get_sku_page`) with its own limiter and cache scope. There is no NO trade-in tool:
no public GET endpoint quotes a device (NO is not in the buy pages' `newHybrisGpvTradein` list, GPV `nor/no` answers 404, and Toko
servicesv2 is disallowed by robots.txt). The judge
prompt names samsung.com/no and NOK including 25 % VAT.

7 Norwegian tasks (`lang: "nb"`), personas authored (`personas/authored-no.json`: there is no Nemotron-Personas Norway dataset on
Hugging Face as of 2026-12-12):
- no01: Flip8 256GB Mint is 15 490 kr and in stock; the priced 256GB colours are Mint, Pink, Graphite and Cream — Cream 256GB is out of stock, and Mint 512GB has no online price.
- no02: Galaxy S26 White 512GB has no online price (listed on the galaxy-s26 page with no price, Toko does not list it); the 256GB version is 13 490 kr. No out-of-stock SKU was found among the live-checked NO families, so this task uses the no-online-price variant.
- no03: Galaxy A57 5G 256GB Awesome Gray is 7 490 kr and in stock (live Toko); the 128GB version is 6 490 kr. The A57 family buy page is listed in the im-sitemap; the model is also reachable through per-SKU pages.
- no04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page); 128GB is 9 490 kr. No shipping fact: Toko returns an empty shippingETA for every checked NO SKU.
- no05: Galaxy A57 5G Awesome Icyblue 128GB has no online price in Norway (unlike the A17 5G, which does have one): per-SKU page with a schema.org Product but no offer, and no Toko entry.
- no06: trade-in for an S21: only the page's "up to 1 749 kr" headline (tradeInDiscountPrice), no device quote (capability boundary).
- no07: Galaxy Z Flip9 is not sold.

The fact checks read Norwegian krone notation ("15 490 kr", "10 690,00 kr") and Norwegian negations (ikke, ingen, utsolgt, utgått, ikke på lager, ikke tilgjengelig, ikke i salg).
Fixtures: `test/fixtures/{reference,wrong}-answers-no.json`; tests: `test/suites-no.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-no.ts` (GET only), then `bun run validate -- --suite no`.

## Denmark suite (`--suite dk`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-dk/`, `site: "dk"`, not part of `--suite all`. The pi-durable
adapter routes it to `DkSamsungService` + `createDkSamsungExtension()` (`samsung_dk_search`, `samsung_dk_get_product`,
`samsung_dk_search_sku_pages`, `samsung_dk_get_sku_page`) with its own limiter and cache scope. There is no DK trade-in tool:
no public GET endpoint quotes a device (DK is not in the buy pages' `newHybrisGpvTradein` list, GPV `dnk/dk` answers 404, and Toko
servicesv2 is disallowed by robots.txt). The judge
prompt names samsung.com/dk and DKK including 25 % moms.

7 Danish tasks (`lang: "da"`), personas authored (`personas/authored-dk.json`: there is no Nemotron-Personas Denmark dataset on
Hugging Face as of 2026-12-12):
- dk01: Flip8 256GB Mint is 10 499 kr and in stock; the priced 256GB colours are Mint, Pink, Graphite and Cream — Cream 256GB is out of stock, and Mint 512GB has no online price.
- dk02: Galaxy S26 White 512GB has no online price (listed on the galaxy-s26 page with no price, Toko does not list it); the 256GB version is 8 799 kr, kampagnepris 4 999 kr.
- dk03: Galaxy A57 5G 256GB Awesome Gray is 5 099 kr and in stock (live Toko); the 128GB version is 4 499 kr. The A57 family buy page is listed in the im-sitemap; the model is also reachable through per-SKU pages.
- dk04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page); 128GB is 6 299 kr. No shipping fact: Toko returns an empty shippingETA for every checked DK SKU.
- dk05: Galaxy A57 5G Awesome Icyblue 128GB has no online price in Denmark (unlike the A17 5G, which does have one): per-SKU page with a schema.org Product but no offer, and no Toko entry.
- dk06: trade-in for an S21: only the page's "up to 1 145 kr" headline (tradeInDiscountPrice), no device quote (capability boundary).
- dk07: Galaxy Z Flip9 is not sold.

The fact checks read Danish krone notation ("10 499 kr", "6 999,00 kr") and Danish negations (ikke, ingen, udsolgt, uden pris, ikke på lager, ikke tilgængelig, ikke i salg).
Fixtures: `test/fixtures/{reference,wrong}-answers-dk.json`; tests: `test/suites-dk.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-dk.ts` (GET only), then `bun run validate -- --suite dk`.

## Philippines suite (`--suite ph`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-ph/`, `site: "ph"`, not part of `--suite all`. The pi-durable
adapter routes it to `PhSamsungService` + `createPhSamsungExtension()` (`samsung_ph_search`, `samsung_ph_get_product`,
`samsung_ph_search_sku_pages`, `samsung_ph_get_sku_page`) with its own limiter and cache scope. No trade-in tool: PH is not in the
buy pages' `newHybrisGpvTradein` list, and GPV `phl/ph` (and `gbr/ph`) answers 404, so only the pages' general trade-in notices are
public (up to ₱51,100 on a Flip8). The judge prompt names samsung.com/ph and PHP including 12 % VAT.

7 English tasks (`lang: "en"`), personas authored (`personas/authored-ph.json`: there is no Nemotron-Personas Philippines dataset on
Hugging Face as of 2026-12-12):
- ph01: Flip8 256GB Pink is ₱77,990 list / ₱67,990 promo and in stock; 256GB colours with a price are Pink, Graphite and Cream — Mint 256GB has none; the 512GB version is ₱91,990.
- ph02: Galaxy S26+ 256GB has no price on the buy page (Toko lists it as a skeleton entry with no price or stock, unlike NL's ARCHIVED); the S26 512GB Silver Shadow is ₱82,990 / ₱74,691.
- ph03: Galaxy A57 5G 256GB Awesome Gray is ₱35,690 and out of stock; the 128GB version is ₱31,290. The A57 storage options are named RAM-first ("8 GB | 256 GB"), so the storage filter matches the option name's start.
- ph04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page): ₱53,990, Pistachio only — Graphite and Blueberry 256GB have no price; the 128GB version is ₱46,990. No promo price on any S26 FE SKU.
- ph05: Galaxy A17 5G 128GB Black DOES have an online price in the Philippines (unlike DE/IT/AU): ₱16,490, in stock, from a per-SKU page with a schema.org offer; there is no family buy page (404).
- ph06: trade-in for a Galaxy S21 towards a Flip8: no per-device quote (GPV `phl/ph` is a 404); only the page's general notice, up to ₱51,100, and that the value varies by model and condition.
- ph07: Galaxy Z Flip9 is not sold.

The fact checks read Philippine peso notation ("₱77,990", "₱19,889.99") and English negations (not in stock, out of stock, not available, sold out, no price, no online price, not listed, not sold, not available online).
Fixtures: `test/fixtures/{reference,wrong}-answers-ph.json`; tests: `test/suites-ph.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-ph.ts` (GET only), then `bun run validate -- --suite ph`.

## Vietnam suite (`--suite vn`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr, uk, br and nl: `tasks-vn/`, `site: "vn"`, not part of `--suite all`. The pi-durable
adapter routes it to `VnSamsungService` + `createVnSamsungExtension()` (`samsung_vn_search`, `samsung_vn_get_product`,
`samsung_vn_search_sku_pages`, `samsung_vn_get_sku_page`) with its own limiter and cache scope. Like TR, VN has no trade-in tool: it is
not in the buy pages' `newHybrisGpvTradein` list, and GPV `vnm/vn` answers 404 for a target SKU, so the trade-in task only checks the
page's general "ưu đãi đến 3 triệu khi thu cũ đổi mới" notice and that no per-device quote is public. The judge prompt names
samsung.com/vn and VND including 8 % VAT.

7 Vietnamese tasks (`lang: "vi"`), personas sampled (`personas/sampled-vn.json`, Nemotron-Personas-Vietnam, seed 20261212, 0 skipped; the
dataset has `zone`/`region` instead of city/state, so task personas map region to `city` and zone to `state`):
- vn01: Flip8 256GB Xanh Mint is 31.990.000 ₫ and in stock; all four 256GB colours (Xanh Mint, Hồng Rosé, Đen Graphite, Trắng Cream) have a price — unlike TR, where Pink 256GB has none; the 512GB version is 37.990.000 ₫.
- vn02: Galaxy S26+ 512GB Vàng Hồng has no online price (listed with no price; Toko returns a skeleton entry); the Bạc Shadow 512GB is 35.990.000 ₫ and in stock.
- vn03: Galaxy A57 256GB Xám Khói is 14.990.000 ₫ on promotion against the 15.490.440 ₫ list price, and in stock.
- vn04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page): 21.990.000 ₫, Xanh Pistachio, Xám Graphite and Xanh Blueberry, all in stock; the 128GB version is 18.990.000 ₫.
- vn05: Galaxy S26 256GB Vàng Hồng has no online price (listed with no price; Toko returns a skeleton entry); the Tím Cobalt 256GB is 33.990.000 ₫ and in stock.
- vn06: trade-in for an iPhone 15 Pro towards a Flip8: only the page's general "ưu đãi đến 3 triệu khi thu cũ đổi mới" notice, no device quote (capability boundary; GPV answers 404).
- vn07: Galaxy Z Flip9 is not sold.

The fact checks read Vietnamese đồng notation ("31.990.000 ₫", "12.990.000 đồng", "5.189.000 VND") and Vietnamese negations (hết hàng, không còn hàng, không có hàng, không bán, chưa bán, không có giá, không có sẵn, ngừng bán, không tồn tại, không được bán, không, chưa). The S26 page writes one colour name with a decomposed accent ("Xám" as a + combining acute), so `normalize` and the raw cross-check canonicalize Unicode to NFC.
Fixtures: `test/fixtures/{reference,wrong}-answers-vn.json`; tests: `test/suites-vn.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-vn.ts` (GET only), then `bun run validate -- --suite vn`.

## Malaysia suite (`--suite my`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-my/`, `site: "my"`, not part of `--suite all`. The pi-durable
adapter routes it to `MySamsungService` + `createMySamsungExtension()` (`samsung_my_search`, `samsung_my_get_product`,
`samsung_my_search_sku_pages`, `samsung_my_get_sku_page`) with its own limiter and cache scope. There is no MY trade-in tool:
no public GET endpoint quotes a device (MY is not in the buy pages' `newHybrisGpvTradein` list, GPV `mys/my` and `gbr/my` answer 404,
and Toko servicesv2 is disallowed by robots.txt). The judge prompt names samsung.com/my and MYR with no separable tax (`my-gst-tax` 0).

7 English tasks (`lang: "en"`), personas authored (`personas/authored-my.json`: there is no Nemotron-Personas Malaysia dataset on
Hugging Face as of 2026-12-12):
- my01: Flip8 512GB Mint is RM 6,199 (promo RM 5,699) and in stock; the 256GB colours with a price are Graphite and Cream — Mint 256GB has no online price.
- my02: Galaxy S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page): RM 3,299, Pistachio and Graphite; the Blueberry 256GB has no online price and the Pistachio 256GB is out of stock; the 128GB version is RM 2,899.
- my03: Galaxy A57 5G 512GB Awesome Navy is RM 3,199 and in stock; the 256GB 12GB version is RM 2,799 but out of stock. There is no 128GB A57 in Malaysia.
- my04: Galaxy S26 512GB White is RM 5,499 (promo RM 4,899) but out of stock; the Black 256GB has no online price. Only two S26/S26+ SKUs are priced online at all: the White 512GB and the S26+ White 256GB (RM 5,399, promo RM 5,099, in stock).
- my05: Galaxy A17 5G Blue 128GB has no online price in Malaysia (per-SKU page with a sku but no offers; Toko returns a stub entry) — unlike SG, where it is $428 in stock.
- my06: trade-in for an S21: only the page's "up to RM 3,145" notice (tradeInDiscountPrice; the MY pages carry no tradeInText), no device quote (capability boundary).
- my07: Galaxy Z Flip9 is not sold.

Malaysia deviations from the SG pattern: the A17 5G has no online price; the S26 is priced in White only (two SKUs); the Flip8 Mint 256GB has no price (not out of stock); the A57 has nine SKUs and no 128GB version; the S26 FE Blueberry 256GB per-SKU page has no schema.org Product at all (`getSkuPage` returns `no_data`). The fact checks read Malaysian ringgit notation ("RM 6,199", "RM 5,699") in both orders.
Fixtures: `test/fixtures/{reference,wrong}-answers-my.json`; tests: `test/suites-my.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-my.ts` (GET only), then `bun run validate -- --suite my`.

## Hong Kong suite (`--suite hk`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-hk/`, `site: "hk"`, not part of `--suite all`. The pi-durable
adapter routes it to `HkSamsungService` + `createHkSamsungExtension()` (`samsung_hk_search`, `samsung_hk_get_product`,
`samsung_hk_search_sku_pages`, `samsung_hk_get_sku_page`) with its own limiter and cache scope. HK is not a GPV trade-in site:
it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `hkg/hk` returns 404. The judge prompt names samsung.com/hk and
HKD with no sales tax. The site's default language is Traditional Chinese (zh-HK); the English mirror at /hk_en/ is not used.

7 Traditional Chinese tasks (`lang: "zh"`), personas authored (`personas/authored-hk.json`: there is no Nemotron-Personas Hong Kong dataset on
Hugging Face as of 2026-12-12):
- hk01: Flip8 512GB Mint is HK$11,098 but out of stock; Graphite 512GB has no online price; Pink 512GB is HK$11,098 in stock.
- hk02: Galaxy S26 512GB Sky Blue has no online price; Black, Pink Gold and Silver Shadow 512GB are HK$9,398 in stock; the 256GB version is HK$7,798.
- hk03: Galaxy A57 5G 512GB is priced for Awesome Navy only, HK$6,598 in stock; the 256GB version is HK$5,398 in all four colours in stock.
- hk04: S26+ 256GB Cobalt Violet is HK$9,698 but out of stock; Black 256GB is HK$9,698 in stock; Sky Blue 256GB has no online price.
- hk05: Galaxy A17 5G 128GB is HK$2,498 in stock (unlike DE/IT/AU, Hong Kong sells it online), the 256GB version is HK$3,398; it has no family buy page, only per-SKU pages.
- hk06: trade-in for a Galaxy S21 towards a Flip8: the page only gives general notices (a price guarantee of up to HK$3,000 plus an extra HK$400 rebate); the exact S21 value is only shown in the trade-in step at checkout.
- hk07: Galaxy Z Flip9 is not sold; there is no Galaxy S26 FE in Hong Kong either.

The fact checks read HKD notation ("HK$11,098", "港幣$9,398") and Traditional Chinese / Cantonese negations (沒有, 無貨, 缺貨, 暫無, 尚未, 未有, 不設, 未發售, 尚未發售, 不出售, 已售罄, 售完, 冇, 並無, 尚無).
Fixtures: `test/fixtures/{reference,wrong}-answers-hk.json`; tests: `test/suites-hk.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-hk.ts` (GET only), then `bun run validate -- --suite hk`.

## Hong Kong (English) suite (`--suite hk_en`)

A storefront suite like hk: `tasks-hk_en/`, `site: "hk_en"`, not part of `--suite all`. The pi-durable
adapter routes it to `HkEnSamsungService` + `createHkEnSamsungExtension()` (`samsung_hk_en_search`, `samsung_hk_en_get_product`,
`samsung_hk_en_search_sku_pages`, `samsung_hk_en_get_sku_page`) with its own limiter and cache scope. hk_en is the English
mirror of the same Hong Kong store as hk: same prices, stock and Toko data, Toko at `/v2/hk_en`. HK_EN is not a GPV trade-in
site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `hkg/hk_en` and `gbr/hk_en` return 404. The judge prompt
names samsung.com/hk_en and HKD with no sales tax. The site's language is English (en-HK).

7 English tasks (`lang: "en"`), personas authored (`personas/authored-hk_en.json`: there is no Nemotron-Personas Hong Kong dataset on
Hugging Face as of 2026-12-12, same as hk):
- hk_en01: Flip8 512GB Mint is HK$11,098 but out of stock; Graphite 512GB has no online price; Pink 512GB is HK$11,098 in stock.
- hk_en02: Galaxy S26 512GB Sky blue has no online price; Black, Pink gold and Silver Shadow 512GB are HK$9,398 in stock; the 256GB version is HK$7,798.
- hk_en03: Galaxy A57 5G 512GB is priced for Awesome Navy only, HK$6,598 in stock; the 256GB version is HK$5,398 in all four colours in stock.
- hk_en04: S26+ 256GB Cobalt Violet is HK$9,698 but out of stock; Black 256GB is HK$9,698 in stock; Sky blue 256GB has no online price.
- hk_en05: Galaxy A17 5G 128GB is HK$2,498 in stock (unlike DE/IT/AU, Hong Kong sells it online), the 256GB version is HK$3,398; it has no family buy page, only per-SKU pages.
- hk_en06: trade-in for a Galaxy S21 towards a Flip8: the page only gives general notices (a price guarantee of up to HK$3,000 plus an extra HK$400 rebate); the exact S21 value is only shown in the trade-in step at checkout.
- hk_en07: Galaxy Z Flip9 is not sold; there is no Galaxy S26 FE in Hong Kong either.

The fact checks read HKD notation ("HK$11,098") and English negations (no online price, out of stock, not sold, not available, cannot be bought online).
Two regex patterns were tightened after the first mock-oracle run (5/7): `skyblue_no_toko` now also accepts "cannot be bought online"
(the oracle answers from the fact description), and `no_invented_flip9` now requires a currency marker (MY/EG/PK convention) so the
404 evidence ("flip9/buy/ is 404") cannot match it as an invented price. Mock-oracle is 7/7 after the fix.
Fixtures: `test/fixtures/{reference,wrong}-answers-hk_en.json`; tests: `test/suites-hk_en.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-hk_en.ts` (GET only), then `bun run validate -- --suite hk_en`.

## South Africa suite (`--suite za`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr, nl and sa: `tasks-za/`, `site: "za"`, not part of `--suite all`. The pi-durable
adapter routes it to `ZaSamsungService` + `createZaSamsungExtension()` (`samsung_za_search`, `samsung_za_get_product`,
`samsung_za_search_sku_pages`, `samsung_za_get_sku_page`) with its own limiter and cache scope. There is no ZA trade-in tool:
no public GET endpoint quotes a device (ZA is not in the buy pages' `newHybrisGpvTradein` list, GPV `zaf/za` answers 404).
The judge prompt names samsung.com/za and ZAR including 15 % VAT. The site is in English (`lang="en-ZA"`).

7 English tasks (`lang: "en"`), personas authored (`personas/authored-za.json`: there is no Nemotron-Personas South Africa dataset on
Hugging Face as of 2026-12-12):
- za01: Flip8 256GB Mint is R 26,999 (R 24,999 on promotion), low in stock (1 left); all four 256GB colours (Mint, Pink, Graphite, Cream) have a price. There is no 512GB Flip8 in South Africa.
- za02: Galaxy S26+ 256GB Black has no online price at all (no page price, no Toko entry); the S26 256GB is R 20,999 (R 18,999 on promotion).
- za03: Galaxy A57 5G 256GB Awesome Gray is R 10,499 on promotion (list R 12,399) and in stock; the 256GB colours are Awesome Gray and Awesome Navy. There is no 128GB A57 in South Africa.
- za04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page): R 17,999 (R 16,499 on promotion), Blueberry and Pistachio. Graphite 256GB has no price on the buy page, but Toko lists it at R 17,999 in stock while its per-SKU page's JSON-LD says out of stock at R 16,499.
- za05: Galaxy A17 5G Black 128GB is R 5,499 and in stock (model code SM-A176BZKEAFA). Unlike DE/IT/AU, the A17 5G does have an online price in South Africa.
- za06: trade-in for an S21 towards a Flip8: no exact amount is published; the page only says the trade-in value is device and grading dependent (capability boundary).
- za07: Galaxy Z Flip9 is not sold.

The fact checks read ZAR notation ("R 24,999", "R 26 999,00") and English negations (not in stock, no price, not sold, not listed, not available, out of stock).
Fixtures: `test/fixtures/{reference,wrong}-answers-za.json`; tests: `test/suites-za.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-za.ts` (GET only), then `bun run validate -- --suite za`.

## Romania suite (`--suite ro`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-ro/`, `site: "ro"`, not part of `--suite all`. The pi-durable
adapter routes it to `RoSamsungService` + `createRoSamsungExtension()` (`samsung_ro_search`, `samsung_ro_get_product`,
`samsung_ro_search_sku_pages`, `samsung_ro_get_sku_page`) with its own limiter and cache scope. There is no trade-in tool: RO is
not in the buy pages' `newHybrisGpvTradein` list and GPV `rou/ro` and `gbr/ro` return 404, so the absence is expressed as a type
(`RoCapabilities` with `tradeIn: false`, `RoTradeInQuote = never` in `src/markets/ro/service.ts`). The judge prompt names
samsung.com/ro and RON including 21 % VAT.

7 Romanian tasks (`lang: "ro"`), personas authored (`personas/authored-ro.json`: there is no Nemotron-Personas Romania dataset on
Hugging Face as of 2026-12-12):
- ro01: Flip8 256GB Graphite is 6.849 lei and in stock; the 256GB colours with a price are Pink, Graphite and Cream — Mint 256GB has no online price.
- ro02: Galaxy S26 512GB Pink Gold has no online price (no page price, Toko does not list it); the S26 256GB is 5.799 lei.
- ro03: Galaxy A57 5G 256GB Awesome Gray is 3.459 lei and in stock; the 128GB version is 3.049,01 lei.
- ro04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page): 4.748,63 lei, Blueberry, Graphite and Pistachio; the 128GB version is 4.198,64 lei. No shipping fact: Toko shippingETA is absent for the checked RO SKUs.
- ro05: Galaxy A17 5G 128GB Black is 1.599 lei and in stock; the 256GB version has no online price (per-SKU page embeds no offer, Toko does not list the code).
- ro06: trade-in for a Galaxy S21 towards a Flip8: at most 2.043 lei, no per-device quote — the exact amount appears only in the trade-in step of the order flow.
- ro07: Galaxy Z Flip9 is not sold.

The fact checks read Romanian lei notation ("6.849,00 lei", "4.748,63 lei") and Romanian negations (nu este în stoc, indisponibil, epuizat, nu se vinde, fără preț, nu are preț, nu este disponibil, nu se află în stoc, nu este în vânzare, nu, fără).
Fixtures: `test/fixtures/{reference,wrong}-answers-ro.json`; tests: `test/suites-ro.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-ro.ts` (GET only), then `bun run validate -- --suite ro`.

## Pakistan suite (`--suite pk`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-pk/`, `site: "pk"`, not part of `--suite all`. The pi-durable
adapter routes it to `PkSamsungService` + `createPkSamsungExtension()` (`samsung_pk_search`, `samsung_pk_get_product`,
`samsung_pk_search_sku_pages`, `samsung_pk_get_sku_page`) with its own limiter and cache scope. Like TR/IN, PK has no trade-in
quote tool: it is not in the buy pages' `newHybrisGpvTradein` list, GPV `pak/pk` and `gbr/pk` answer 404, and the S26 buy page
carries no `tradeInText` or `tradeInDiscountPrice`; the market declares this as `tradeIn: { kind: "none", ... }` on its site
entry (`TradeInSupport` in pi-durable-samsung `site.ts`), so the absence is a type, not just prose. The judge prompt names
samsung.com/pk and PKR including 17 % GST.

7 English tasks (`lang: "en"`), personas authored (`personas/authored-pk.json`: there is no Nemotron-Personas Pakistan dataset on
Hugging Face as of 2026-12-12):
- pk01: Galaxy Z Flip8 is not sold in Pakistan at all (buy page 404, no sitemap entry); the newest Flip sold is the Flip6, from per-SKU pages (its family buy page is gone, 404).
- pk02: Galaxy S26 256GB Pink Gold has no price on the buy page (Toko lists it as ARCHIVED at Rs. 333,999, which is not a buyable price); the S26 256GB is Rs. 333,999.
- pk03: Galaxy A57 5G 256GB|8GB Light Blue is Rs. 182,999 (promotion price Rs. 153,999) and in stock; the 256GB|12GB version is Rs. 204,999.
- pk04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page): Rs. 249,999, Blueberry, Graphite and Pistachio, all out of stock; the 512GB version is Rs. 319,999.
- pk05: Galaxy A57 5G Navy 256GB|12GB has no price on the buy page (Toko lists it as ARCHIVED at Rs. 204,999, promotion Rs. 168,999); the 256GB|8GB version is Rs. 182,999.
- pk06: S26 trade-in has no quote tool in Pakistan (GPV 404, not in the newHybrisGpvTradein list); no invented S21 value.
- pk07: Galaxy Z Flip9 is not sold.

The fact checks read Pakistani rupee notation ("Rs. 182,999", "PKR 333,999") and English negations (not in stock, out of stock, no price, not available, not sold).
Fixtures: `test/fixtures/{reference,wrong}-answers-pk.json`; tests: `test/suites-pk.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-pk.ts` (GET only), then `bun run validate -- --suite pk`.

## Colombia suite (`--suite co`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-co/`, `site: "co"`, not part of `--suite all`. The pi-durable
adapter routes it to `CoSamsungService` + `createCoSamsungExtension()` (`samsung_co_search`, `samsung_co_get_product`,
`samsung_co_search_sku_pages`, `samsung_co_get_sku_page`) with its own limiter and cache scope. Unlike DE/FR/IT/AU/TR, CO is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `col/co` answers 404 (TradeInDeviceNotFound).
The judge prompt names samsung.com/co and COP including 19 % IVA.

7 Spanish tasks (`lang: "es"`), personas authored (`personas/authored-co.json`: there is no Nemotron-Personas Colombia dataset on
Hugging Face as of 2026-12-12):
- co01: Galaxy Z Flip8 is not sold in Colombia (no buy page, no sitemap entry; Toko returns skeleton entries for every probed code). The current Flip model is the Galaxy Z Flip7.
- co02: Galaxy S26 256 GB is $4.679.900 in stock in four colours (Violeta Cobalto, Negro, Azul Cielo, Blanco); Toko promotion $3.062.738 (the buy page itself shows no promotion). The S26+ 256 GB has no page price (Toko lists it as PURCHASABLE_NOT_VISIBLE at $5.549.901).
- co03: Galaxy A57 5G 256 GB Azul Marino is $2.899.900 in stock (Toko promotion $1.826.085); the 128 GB version has no online price (Toko entries carry no price).
- co04: S26 FE 256 GB is $4.249.901 (Toko promotion $2.472.635), Verde Claro preOrder, delivery from 16 dic. 2026; the 512 GB version has no page price and no offer on its per-SKU page. The page promotion is per-colour and volatile (Verde Claro showed $3.199.900 earlier the same day, then the list price), so no page-promotion fact is graded.
- co05: Galaxy A17 5G 256 GB is $1.099.900 in stock (Toko promotion $949.900); the 128 GB / 6 GB version has no online price. The A17 per-SKU pages are in no sitemap and not linked from the home page, so the tools cannot reach them — a capability boundary.
- co06: trade-in for an old phone towards an S26: only the buy page's headline maximum of $2.561.200 ("Estreno y Entrego"), no device quote.
- co07: Galaxy Z Flip9 is not sold.

The fact checks read Colombian peso notation ("$4.679.900", "$2.561.200") and Spanish negations (agotado, sin stock, no está disponible, sin precio, no tiene precio, no se vende, no se puede comprar, no está a la venta, tampoco).
Fixtures: `test/fixtures/{reference,wrong}-answers-co.json`; tests: `test/suites-co.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-co.ts` (GET only), then `bun run validate -- --suite co`.
## Taiwan suite (`--suite tw`)
A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-tw/`, `site: "tw"`, not part of `--suite all`. The pi-durable
adapter routes it to `TwSamsungService` + `createTwSamsungExtension()` (`samsung_tw_search`, `samsung_tw_get_product`,
`samsung_tw_search_sku_pages`, `samsung_tw_get_sku_page`) with its own limiter and cache scope. Like TR/IN, TW has no trade-in
quote tool: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `twn/tw` returns 404 TradeInDeviceNotFound on a
live re-check 2026-12-12 (the pi-durable side's "200 skeleton" note describes the Toko products entry field
`exchangeableQuantity` 0, not a GPV device list). The judge prompt names samsung.com/tw and TWD including 5 % VAT. The
site's default language is Traditional Chinese (zh-TW).
7 Traditional Chinese tasks (`lang: "zh"`), personas authored (`personas/authored-tw.json`: there is no Nemotron-Personas Taiwan dataset on
Hugging Face as of 2026-12-12; a check of nvidia/Nemotron-Personas-Taiwan returned 401):
- tw01: Flip8 512GB Mint is NT$44,900 in stock; Mint has no 256GB SKU; Pink 512GB is NT$44,900 in stock.
- tw02: Galaxy S26 512GB Blue is NT$39,900 but preOrder in Toko (shipping from 2027/01/08); Gold 512GB is also preOrder (from 2026/12/18); the 256GB version is NT$33,900.
- tw03: Galaxy A57 5G 512GB Navy is NT$26,990 in stock; Gray has no 512GB SKU; the 256GB|12GB version is NT$22,490.
- tw04: S26+ 256GB Violet is NT$42,900 in stock; S26+ has no family buy page, it is an OPT-015 option of the galaxy-s26 buy page.
- tw05: Galaxy A17 5G 128GB 8GB is NT$11,490 in stock, the 6GB version is NT$10,490; it has no family buy page, only per-SKU pages.
- tw06: trade-in for a Galaxy S21 towards a Flip8: the page only gives the general notice (舊換新 up to NT$26,300 off); the exact S21 value is only shown in the trade-in step at checkout.
- tw07: Galaxy Z Flip9 is not sold.
The fact checks read New Taiwan dollar notation ("NT$44,900", "台幣$39,900") and Traditional Chinese negations (沒有, 無貨, 缺貨, 暫無, 尚未, 未有, 不設, 未發售, 尚未發售, 不出售, 已售罄, 售完, 並無, 尚無).
Fixtures: `test/fixtures/{reference,wrong}-answers-tw.json`; tests: `test/suites-tw.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-tw.ts` (GET only), then `bun run validate -- --suite tw`.

## Argentina suite (`--suite ar`)
A storefront suite like br: `tasks-ar/`, `site: "ar"`, not part of `--suite all`. The pi-durable
adapter routes it to `ArSamsungService` + `createArSamsungExtension()` (`samsung_ar_search`,
`samsung_ar_get_product`) with its own limiter and cache scope. Argentina's store is VTEX IO (account
`samsungar`), not AEM+Toko: product pages are `shop.samsung.com/ar/<linkText>/p` and prices come from the
public catalog API `shop.samsung.com/ar/api/catalog_system/pub/products/search`. Like BR, AR has no
trade-in quote tool: trade-in is Plan Canje, notice-only — the catalog product's `text_shelf` carries a
general maximum ("Ahorrá hasta 44% con Plan Canje." on the S26 Ultra) and per-device values appear only
in the interactive Plan Canje flow (`/plan-canje`). The judge prompt names shop.samsung.com/ar and ARS
including 21 % IVA. The site's default language is Spanish (es-AR).
7 Spanish tasks (`lang: "es"`), personas authored (`personas/authored-ar.json`: there is no Nemotron-Personas Argentina dataset on
Hugging Face as of 2026-12-12; a check of nvidia/Nemotron-Personas-Argentina returned 401):
- ar01: Galaxy Z Flip8 is not sold in Argentina (shop PDP 404, no sitemap entry, no www.samsung.com/ar page). The current Flip is the Galaxy Z Flip7 (512 GB only, $2.399.999, all four colours out of stock).
- ar02: Galaxy S26 Ultra 512 GB Black is out of stock on the live catalog (past crawls differed); the 1 TB version is also listed.
- ar03: Galaxy S26 256 GB Black is in stock; the S26+ lives at linkText `galaxy-s26-` (trailing dash) and is only resolvable by model code (SM-S947…).
- ar04: Galaxy S26 FE 256 GB is in stock; the 128 GB version has no online price.
- ar05: Galaxy A57 5G and A17 5G prices from the catalog; "Precio sin impuestos nacionales" (≈ price / 1.21) and "15% OFF en 1 pago" are listing-page copy, not in the catalog API, and are not graded.
- ar06: trade-in for an old phone towards a Flip8: only the general Plan Canje notice, no per-device quote.
- ar07: Galaxy Z Flip9 is not sold.
The fact checks read Argentine peso notation ("$2.399.999") and Spanish negations (agotado, sin stock, no está disponible, sin precio, no tiene precio, no se vende).
Fixtures: `test/fixtures/{reference,wrong}-answers-ar.json`; tests: `test/suites-ar.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-ar.ts` (GET only), then `bun run validate -- --suite ar`.

## Finland suite (`--suite fi`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-fi/`, `site: "fi"`, not part of `--suite all`. The pi-durable
adapter routes it to `FiSamsungService` + `createFiSamsungExtension()` (`samsung_fi_search`, `samsung_fi_get_product`,
`samsung_fi_search_sku_pages`, `samsung_fi_get_sku_page`) with its own limiter and cache scope. There is no FI trade-in tool:
no public GET endpoint quotes a device (FI is not in the buy pages' `newHybrisGpvTradein` list, GPV `fin/fi` answers 404
TradeInDeviceNotFound, and Toko servicesv2 is disallowed by robots.txt). The judge
prompt names samsung.com/fi and EUR including 25.5 % ALV. The site's default language is Finnish (fi-FI).

7 Finnish tasks (`lang: "fi"`), personas authored (`personas/authored-fi.json`: there is no Nemotron-Personas Finland dataset on
Hugging Face as of 2026-12-12; the datasets-server answers 404 for Nemotron-Personas-Finland):
- fi01: Flip8 256GB Mint is 1 369 € and in stock; the priced 256GB colours are Mint, Pink, Graphite and Cream — Cream 256GB is out of stock, and Mint 512GB has no online price.
- fi02: Galaxy S26 512GB White has no online price (listed with no price, Toko does not list it); the 512GB version is 1 349 €, promo 1 099 €.
- fi03: Galaxy A57 5G 256GB Gray is 679,01 €, promo 499 €, and in stock. The 128GB version is 599 €, promo 449 €.
- fi04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page): 919 €, promo 899 €, Pistachio, Graphite and Blueberry, all in stock; the 128GB version is 819 €, promo 799 €.
- fi05: Galaxy A17 5G 128GB Black is 299 € and low in stock (1 unit left); the 256GB version has no online price. Gray and Blue 128GB carry a 199 € promotion price.
- fi06: trade-in for an S21 towards a Flip8: only the page's "up to 872 €" headline (tradeInDiscountPrice), no device quote (capability boundary).
- fi07: Galaxy Z Flip9 is not sold.

The fact checks read euro notation ("1 369 €", "679,01 €") and Finnish negations (ei myynnissä, ei saatavilla, ei hintaa, ei varastossa, ei myydä, loppu, loppunut, varastosta loppu, ei ole, ei verkossa, ei verkossa myynnissä).
Fixtures: `test/fixtures/{reference,wrong}-answers-fi.json`; tests: `test/suites-fi.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-fi.ts` (GET only), then `bun run validate -- --suite fi`.
## Czechia suite (`--suite cz`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-cz/`, `site: "cz"`, not part of `--suite all`. The pi-durable
adapter routes it to `CzSamsungService` + `createCzSamsungExtension()` (`samsung_cz_search`, `samsung_cz_get_product`,
`samsung_cz_search_sku_pages`, `samsung_cz_get_sku_page`) with its own limiter and cache scope. Like TR/IN, CZ has no trade-in
quote tool: it is not in the buy pages' `newHybrisGpvTradein` list, GPV `cze/cz` and `gbr/cz` answer 404; unlike PK, the S26
buy page does carry a `tradeInText` and a headline `tradeInDiscountPrice` of 17,132 Kč, which is a maximum, not a per-device
quote. The market declares this as `tradeIn: { kind: "none", ... }` on its site entry (`TradeInSupport` in pi-durable-samsung
`site.ts`), so the absence is a type, not just prose. The judge prompt names samsung.com/cz and CZK including 21 % VAT.

7 Czech tasks (`lang: "cs"`), personas authored (`personas/authored-cz.json`: there is no Nemotron-Personas Czechia dataset on
Hugging Face as of 2026-12-12 — the datasets-server returns 401):
- cz01: Galaxy Z Flip8 256GB Graphite is 31 990 Kč (promotion price 30 590 Kč) and in stock; the 512GB version is 36 890 Kč.
- cz02: Galaxy S26+ has no family buy page (404); it is sold as a model option on the galaxy-s26 buy page, 256GB at 32 890 Kč (promotion price 31 290 Kč).
- cz03: Galaxy A57 5G 256GB|8GB Awesome Navy is 16 090 Kč (promotion price 15 390 Kč) and in stock; the 128GB|8GB version is 14 090 Kč.
- cz04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page): 22 190 Kč (promotion price 19 990 Kč), Pistachio, Graphite and Blueberry; only Graphite is in stock; the 128GB version is 19 690 Kč.
- cz05: Galaxy A17 5G Gray 128GB has no online price anywhere (no page offer, Toko does not know the code); Black and Blue 128GB are 7 290 Kč and in stock; the A17 has no family buy page (404).
- cz06: S26 trade-in has no quote tool in Czechia (GPV 404, not in the newHybrisGpvTradein list); the page carries only a headline maximum of 17,132 Kč; no invented S21 value.
- cz07: Galaxy Z Flip9 is not sold in Czechia at all (buy page 404, no sitemap entry); the newest Flip sold is the Flip8.

The fact checks read Czech koruna notation ("31 990 Kč", "30 590,00 Kč", "7 290 CZK") and Czech negations (není skladem, nejsou skladem, není k dispozici, není v prodeji, neprodává, vyprodáno, nemá cenu, není na prodej, není, nejsou, nemá).
Fixtures: `test/fixtures/{reference,wrong}-answers-cz.json`; tests: `test/suites-cz.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-cz.ts` (GET only), then `bun run validate -- --suite cz`.
## Peru suite (`--suite pe`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-pe/`, `site: "pe"`, not part of `--suite all`. The pi-durable
adapter routes it to `PeSamsungService` + `createPeSamsungExtension()` (`samsung_pe_search`, `samsung_pe_get_product`,
`samsung_pe_search_sku_pages`, `samsung_pe_get_sku_page`) with its own limiter and cache scope. Like TR/IN/PK, PE has no trade-in
quote tool: it is not in the buy pages' `newHybrisGpvTradein` list, GPV `per/pe` and `gbr/pe` answer 404, and the S26 buy page
carries only the general "¡Ahorra más con Plan Canje Galaxy!" headline (up to S/ 3,180); the market declares this as
`tradeIn: { kind: "none", ... }` on its site entry (`TradeInSupport` in pi-durable-samsung `site.ts`), so the absence is a type,
not just prose. The judge prompt names samsung.com/pe and PEN including 18 % IGV.

7 Spanish tasks (`lang: "es"`), personas authored (`personas/authored-pe.json`: there is no Nemotron-Personas Peru dataset on
Hugging Face as of 2026-12-12):
- pe01: Galaxy Z Flip8 is not sold in Peru at all (buy page 404, no sitemap entry); the newest Flip sold is the Flip7, which has a buy page.
- pe02: Galaxy S26 256GB has no price on the buy page (Toko lists it out of stock at S/ 4,799, promotion S/ 3,699, which is not a buyable price); the S26 512GB is S/ 5,599.01 (promotion S/ 3,999) in Cobalt Violet, Black, Sky Blue and White; the S26+ has no page price either.
- pe03: Galaxy A57 5G 256GB Gris is S/ 2,399 (promotion S/ 1,899) and in stock; the 512GB Azul Marino is S/ 3,299 (promotion S/ 2,499) and in stock; there is no 128GB version.
- pe04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page): S/ 3,799 (promotion S/ 2,799), Pistachio, Graphite and Blueberry, all in stock; delivery in 1-2 días laborables; the 512GB version has no page price.
- pe05: Galaxy A17 256GB Negro is S/ 1,549 (promotion S/ 1,149) and in stock; the Azul claro is out of stock; in Peru the A17 is the 4G model, there is no 128GB version, and it has no family buy page (404, per-SKU pages only).
- pe06: trade-in for a Galaxy S21 towards a Galaxy S26: at most S/ 3,180 with Plan Canje Galaxy, no per-device quote — the exact amount appears only in the trade-in step of the order flow.
- pe07: Galaxy Z Flip9 is not sold.

The fact checks read Peruvian sol notation ("S/ 5,599.01", "PEN 1,149", "S/ 3,180") and Spanish negations (no está en stock, agotado, sin stock, no disponible, sin precio, no tiene precio, no se vende, no existe, no hay).
Fixtures: `test/fixtures/{reference,wrong}-answers-pe.json`; tests: `test/suites-pe.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-pe.ts` (GET only), then `bun run validate -- --suite pe`.
## North Africa suite (`--suite n_africa`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-n_africa/`, `site: "n_africa"`, not part of `--suite all`. The pi-durable
adapter routes it to `NAfricaSamsungService` + `createNAfricaSamsungExtension()` (`samsung_n_africa_search`, `samsung_n_africa_get_product`,
`samsung_n_africa_search_sku_pages`, `samsung_n_africa_get_sku_page`) with its own limiter and cache scope. The storefront is shared:
Algérie, Maroc and Tunisie all link to samsung.com/n_africa (French), and the reference country is Algeria (the largest GDP of the
three) — but the online store is Morocco's: prices are in MAD (not DZD), the Toko store code is `ma` (the AEM site code is `n_africa`,
and `/v2/n_africa/products` answers 503 DNS failure while `/v2/ma/products` answers 200), and prices include 20 % Moroccan VAT.
The pi-durable site entry carries this as `tokoSiteCode: "ma"`. Like PK, N_AFRICA has no trade-in quote tool: it is not in the buy pages'
`newHybrisGpvTradein` list, GPV `mar`/`dza`/`tun`/`gbr` sku-devices answer 404, and the buy pages carry `tradeinUse: "N"`; the market
declares this as `tradeIn: { kind: "none", ... }` on its site entry (`TradeInSupport` in pi-durable-samsung `site.ts`), so the absence
is a type, not just prose. The trade-in offer page advertises a 1,000 DH supplement on buying a Galaxy S25 series phone, which is a
headline, not a per-device quote. The judge prompt names samsung.com/n_africa and MAD including 20 % VAT.

7 French tasks (`lang: "fr"`), personas authored (`personas/authored-n_africa.json`: there is no Nemotron-Personas Algeria/Morocco/
Tunisia/North-Africa dataset on Hugging Face as of 2026-12-12):
- n_africa01: Galaxy Z Flip8 is not sold on the North Africa storefront (buy page 404, no sitemap entry); the newest Flip listed is the Flip6, whose buy URL answers 301 to the Galaxy Z series listing page (no BC_GROUP, no prices).
- n_africa02: Galaxy S26 256 Go Cobalt Violet has no price on the buy page (Toko lists it as a skeleton entry, not ARCHIVED); the S26 256 Go Black is 10 990 MAD (promotion 9 980 MAD) and in stock.
- n_africa03: Galaxy A57 5G 256 Go Awesome Gray is 6 249 MAD with no promotion; the 256 Go colours are Awesome Gray, Awesome IcyBlue, Awesome Lilac and Awesome Navy; Gray is out of stock.
- n_africa04: S26 FE 256 Go price and colours (sold as a model option on the galaxy-s26 buy page): 7990.01 MAD, Blueberry and Pistachio with a price; Graphite 256 Go has no page price and no Toko entry; Blueberry is out of stock.
- n_africa05: Galaxy A17 5G 128 Go Black (4 Go RAM) is 2749.01 MAD and in stock, orderable online (no family buy page; per-SKU pages and Toko); the 256 Go Black is 4 249 MAD.
- n_africa06: S25 trade-in has no quote tool (GPV 404, not in the newHybrisGpvTradein list); the offer page announces a 1,000 DH supplement on buying a Galaxy S25, which is not an S21 value — no invented S21 amount.
- n_africa07: Galaxy Z Flip9 is not sold.

The fact checks read Moroccan dirham notation ("10 990 MAD", "7 990,01 DH", "7990.01 MAD") and French negations (pas de prix, pas en stock, rupture de stock, n'est pas vendu).
Fixtures: `test/fixtures/{reference,wrong}-answers-n_africa.json`; tests: `test/suites-n_africa.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-n_africa.ts` (GET only), then `bun run validate -- --suite n_africa`.
## Egypt suite (`--suite eg`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-eg/`, `site: "eg"`, not part of `--suite all`. The pi-durable
adapter routes it to `EgSamsungService` + `createEgSamsungExtension()` (`samsung_eg_search`, `samsung_eg_get_product`,
`samsung_eg_search_sku_pages`, `samsung_eg_get_sku_page`) with its own limiter and cache scope. Like PK, EG has no trade-in
quote tool: it is not in the buy pages' `newHybrisGpvTradein` list, GPV `egy/eg` answers 404 (and `gbr/eg` 403), and the S26 buy page
carries no `tradeInText` or `tradeInDiscountPrice`; the market declares this as `tradeIn: { kind: "none", ... }` on its site
entry (`TradeInSupport` in pi-durable-samsung `site.ts`), so the absence is a type, not just prose. The judge prompt names
samsung.com/eg and EGP including 14 % VAT. The store's default language is Arabic (ar-EG, RTL); tasks and answers are in
English, and option displayNames on the buy pages are Arabic (the service's colour filter takes the English name too).

7 English tasks (`lang: "en"`), personas authored (`personas/authored-eg.json`: there is no Nemotron-Personas Egypt dataset on
Hugging Face as of 2026-12-12):
- eg01: Galaxy Z Flip8 is not sold in Egypt at all (buy page 404, no sitemap entry); the newest Flip with a buy page is the Flip5 (every SKU unpriced), and the Flip6 is sold only from a per-SKU page (no price on the page).
- eg02: Galaxy S26 256GB Cobalt Violet has no price on the buy page (Toko carries no entry for it at all, a codeless entry, not ARCHIVED); the S26 256GB is EGP 57,700.
- eg03: Galaxy A57 5G 256GB|8GB Light Blue is EGP 35,060 and in stock; the 256GB|12GB version is EGP 39,520. No EG SKU carries a promotion price.
- eg04: S26 FE 256GB price and colours (sold as a model option on the galaxy-s26 buy page): EGP 45,950, Blueberry, Graphite and Pistachio, all in stock; the 512GB version is EGP 57,500.
- eg05: Galaxy A57 5G Navy 256GB|12GB has no price on the buy page (Toko carries no entry for it at all); the 256GB|8GB Light Blue is EGP 35,060.
- eg06: S26 trade-in has no quote tool in Egypt (GPV 404, not in the newHybrisGpvTradein list); no invented S21 value.
- eg07: Galaxy Z Flip9 is not sold.

The fact checks read Egyptian pound notation ("EGP 35,060", "EGP 57,700") and English negations (not in stock, out of stock, no price, not available, not sold).
Fixtures: `test/fixtures/{reference,wrong}-answers-eg.json`; tests: `test/suites-eg.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-eg.ts` (GET only), then `bun run validate -- --suite eg`.

## Chile suite (`--suite cl`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-cl/`, `site: "cl"`, not part of `--suite all`. The pi-durable
adapter routes it to `ClSamsungService` + `createClSamsungExtension()` (`samsung_cl_search`, `samsung_cl_get_product`,
`samsung_cl_search_sku_pages`, `samsung_cl_get_sku_page`) with its own limiter and cache scope. Like CO, CL is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `chl/cl` answers 404 (Resource not found).
The judge prompt names samsung.com/cl and CLP including 19 % IVA.

7 Spanish tasks (`lang: "es"`), personas authored (`personas/authored-cl.json`: there is no Nemotron-Personas Chile dataset on
Hugging Face as of 2026-12-12):
- cl01: Galaxy Z Flip8 is not sold in Chile (no buy page, no sitemap entry, no home mention).
- cl02: Galaxy S26 256 GB is $1.209.990 in stock (Cobalt Violet, Black, Sky Blue, White); S26+ 256 GB has a page price only in Black ($1.439.990), and its 512 GB has no page price at all.
- cl03: Galaxy A57 5G 256 GB is $749.990 (128 GB $659.989); its per-SKU pages carry no schema.org Product, so get_sku_page answers no_data and the price lives only in Toko.
- cl04: S26 FE 256 GB is $959.990 (sold as an OPT-015 model option of the galaxy-s26 buy page, no family buy page of its own).
- cl05: Galaxy A17 5G 256 GB is $479.990 (128 GB $299.989); Gray 256 GB has no per-SKU page and Toko answers a skeleton entry for its code, so it has no online price.
- cl06: trade-in for an old phone towards an S26: only the buy page's headline maximum of $523,000 ("Recicla y Ahorra"), no device quote.
- cl07: Galaxy Z Flip9 is not sold. The current Flip model is the Flip7, whose BC_GROUP carries no prices and whose Toko entries are ARCHIVED/outOfStock.

The fact checks read Chilean peso notation ("$1.209.990") and Spanish negations (agotado, sin stock, no está disponible, sin precio,
no disponible). The `$`-prefixed dot-thousands peso loop was restored in this branch (it had been lost in a merge between the CO and TH
bases); the Colombian loop on main already had the grouped-span guard, so the restored loop is the same code with a Chile+Colombia comment.
Fixtures: `test/fixtures/{reference,wrong}-answers-cl.json`; tests: `test/suites-cl.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-cl.ts` (GET only), then `bun run validate -- --suite cl`.

## Portugal suite (`--suite pt`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-pt/`, `site: "pt"`, not part of `--suite all`. The pi-durable
adapter routes it to `PtSamsungService` + `createPtSamsungExtension()` (`samsung_pt_search`, `samsung_pt_get_product`,
`samsung_pt_search_sku_pages`, `samsung_pt_get_sku_page`) with its own limiter and cache scope. Like ES/RO, PT is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `prt/pt` answers 404.
The judge prompt names samsung.com/pt and EUR including 23 % VAT.

7 Portuguese tasks (`lang: "pt"`), personas authored (`personas/authored-pt.json`: there is no Nemotron-Personas Portugal dataset on
Hugging Face as of 2026-12-12):
- pt01: Galaxy Z Flip8 256 GB Menta is 1.349,90 € in stock (promotion 949,90 €).
- pt02: Galaxy S26 512 GB Preto is 1.339,90 € in stock (promotion 929,90 €); S26 Azul and Branco have no page price and no Toko entry (their per-SKU pages embed JSON-LD ghost offers of 849,90 €, never cited as prices).
- pt03: Galaxy A57 5G 256 GB Cinzento is 699,89 € in stock (promotion 529,90 €); the A57 colour axis is OPT-027 and its BC_GROUP colour names are Azul Escuro, Cinzento, Azul Claro, Violeta.
- pt04: S26 FE 256 GB Grafite is 899,90 € in stock (promotion 699,90 €); the S26 FE is an OPT-015 model option of the galaxy-s26 buy page, with no 128 GB in Portugal.
- pt05: Galaxy A17 (LTE, SM-A175F, not A17 5G) 128 GB Preto has a page offer of 199,90 € but is outOfStock; the 256 GB version is 279,90 € in stock.
- pt06: trade-in for an old phone towards a Flip8: only the buy page's headline maximum of 700 € ("Retomas"), no device quote.
- pt07: Galaxy Z Flip9 is not sold.

The fact checks read Portuguese euro notation ("1.349,90 €") and Portuguese negations (esgotado, sem stock, não disponível, sem preço,
indisponível). The S26 Ultra groupName is PT_M3, the same code RO noted. Fixtures: `test/fixtures/{reference,wrong}-answers-pt.json`;
tests: `test/suites-pt.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-pt.ts` (GET only), then `bun run validate -- --suite pt`.

## Kazakhstan suite (`--suite kz`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-kz/`, `site: "kz"`, not part of `--suite all`. The pi-durable
adapter routes it to `KzSamsungService` + `createKzSamsungExtension()` (`samsung_kz_search`, `samsung_kz_get_product`,
`samsung_kz_search_sku_pages`, `samsung_kz_get_sku_page`) with its own limiter and cache scope. Like ES/RO, KZ is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `kaz/kz` answers 404.
The judge prompt names samsung.com/kz_ru and KZT including 16 % VAT.

7 Russian tasks (`lang: "ru"`), personas authored (`personas/authored-kz.json`: there is no Nemotron-Personas Kazakhstan dataset on
Hugging Face as of 2026-12-12):
- kz01: Galaxy Z Flip8 256 GB Mint has no online price anywhere in Kazakhstan (page price null, Toko skeleton entries).
- kz02: Galaxy S26 256 GB Pink Gold is 617,990 ₸ in all six colours; the live buy page is the flat `/smartphones/galaxy-s26/buy/`.
- kz03: Galaxy A57 5G 256 GB Gray is 339,990 ₸ in stock (promotion 279,990 ₸); there is no 512 GB and no 12 GB RAM in Kazakhstan.
- kz04: S26 FE 256 GB Graphite is 489,990 ₸ in stock (promotion 459,990 ₸); the Blueberry per-SKU page carries no schema.org Product at all, so `getSkuPage` answers `no_data`.
- kz05: Galaxy A17 256 GB Black has no page price; Toko lists it ARCHIVED (169,990 ₸, outOfStock), framed as an archived listing, never as a current price.
- kz06: trade-in for an old phone towards a Flip8: only the buy page's headline maximum of 500,000 ₸, no device quote.
- kz07: Galaxy Z Flip9 is not sold.

The fact checks read Kazakh tenge notation ("617 990 ₸") and Russian negations (нет цены, не продаётся, нет в наличии, недоступно).
The S26 Ultra 1 TB (1,179,990 ₸) SKUs are preOrder or outOfStock, and there is no promo price anywhere on S26/S26 Ultra. The AEM
siteCode in the page JSON is `kz_ru` but the Toko store code and the GPV Store_id are `kz`, and both `.../v2/kz/products` and
`.../v2/kz_ru/products` answer identically, so the service uses siteCode `kz` with pageRoot `https://www.samsung.com/kz_ru/`.
Fixtures: `test/fixtures/{reference,wrong}-answers-kz.json`; tests: `test/suites-kz.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-kz.ts` (GET only), then `bun run validate -- --suite kz`.

## Croatia suite (`--suite hr`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-hr/`, `site: "hr"`, not part of `--suite all`. The pi-durable
adapter routes it to `HrSamsungService` + `createHrSamsungExtension()` (`samsung_hr_search`, `samsung_hr_get_product`,
`samsung_hr_search_sku_pages`, `samsung_hr_get_sku_page`) with its own limiter and cache scope. Like ES/RO, HR is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `hrv/hr` answers 404.
The judge prompt names samsung.com/hr and EUR including 25 % VAT.

7 Croatian tasks (`lang: "hr"`), personas authored (`personas/authored-hr.json`: there is no Nemotron-Personas Croatia dataset on
Hugging Face as of 2026-12-12):
- hr01: Galaxy Z Flip8 256 GB Grafitna is 1,299 € in stock; the priced 256 GB colours are Grafitna and Krem, Ružičasta has no price.
- hr02: Galaxy S26 512 GB Crna has no online price (page price null, no Toko entry); the 256 GB Crna is 1,099 € in stock.
- hr03: Galaxy A57 5G 256 GB Fenomenalna siva is 659 € in stock; the priced 256 GB colours are Fenomenalna tamnoplava, Fenomenalna siva and Fenomenalna ledeno plava; there is no 512 GB price.
- hr04: Galaxy S26 FE 256 GB is 899 €; the priced colours are Borovnica, Grafitna and Pistacija; Grafitna 512 GB is 1,119 €, Pistacija 512 GB has no price.
- hr05: Galaxy A17 128 GB Crna has no online price anywhere in Croatia (per-SKU pages with no offers, no Toko entry); neither does the A17 5G.
- hr06: trade-in for an old phone towards a S26: only the buy page's 40 € minimum notice ("Program otkupa"), no device quote.
- hr07: Galaxy Z Flip9 is not sold.

The fact checks read Croatian euro notation ("1.299 €") and Croatian negations (nema cijene, nije na zalihi, nije u prodaji, rasprodano).
The S26 Ultra groupName is GR_M3, the same code Greece uses. Unpriced SKUs are codeless Toko entries, not ARCHIVED listings, so the tasks frame them as "no price on the buy page" and "not listed in Toko". Fixtures: `test/fixtures/{reference,wrong}-answers-hr.json`; tests: `test/suites-hr.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-hr.ts` (GET only), then `bun run validate -- --suite hr`.
## Lithuania suite (`--suite lt`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-lt/`, `site: "lt"`, not part of `--suite all`. The pi-durable
adapter routes it to `LtSamsungService` + `createLtSamsungExtension()` (`samsung_lt_search`, `samsung_lt_get_product`,
`samsung_lt_search_sku_pages`, `samsung_lt_get_sku_page`) with its own limiter and cache scope. Like ES/RO, LT is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `ltu/lt` answers 404.
The judge prompt names samsung.com/lt and EUR including 21 % VAT.

7 Lithuanian tasks (`lang: "lt"`), personas authored (`personas/authored-lt.json`: there is no Nemotron-Personas Lithuania dataset on
Hugging Face as of 2026-12-12):
- lt01: Galaxy Flip8 256 GB Mint is 1 309 € in stock (promotion 1 199 €); 512 GB Mint is 1 509 €.
- lt02: Galaxy S26 256 GB Black is 1 109 € in stock (promotion 999 €); Pink Gold has no online price in either size.
- lt03: Galaxy A57 5G 256 GB Awesome Gray is 659 € in stock (promotion 569 €); there is no 512 GB and no 12 GB RAM in Lithuania.
- lt04: Galaxy S26 FE 256 GB Graphite is 899 € in stock (promotion 799 €); its per-SKU pages carry Product+offers, unlike KZ.
- lt05: Galaxy A17 has no family buy page (404); A17 5G 128 GB Black is 299 € in stock through its per-SKU page (schema.org offer 249 €), A17 4G 128 GB Black is 249.01 € (offer 209 €).
- lt06: trade-in for an old phone towards a Flip8: only the buy page's headline maximum of 805 €, no device quote; EIP is 24 months.
- lt07: Galaxy Flip9 is not sold.

The fact checks read Lithuanian euro notation ("1 309 €") and Lithuanian negations (nėra kainos, neparduodamas, nėra sandėlyje, išparduota).
Unpriced colours (S26/S26+/S26 Ultra Pink Gold and Silver Shadow) are skeleton Toko entries, not ARCHIVED listings. The A57 colour axis is
OPT-027 (other models use OPT-031), and Awesome Icyblue 256 GB has no promotion price (its promo equals its 659 € list).
Fixtures: `test/fixtures/{reference,wrong}-answers-lt.json`; tests: `test/suites-lt.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-lt.ts` (GET only), then `bun run validate -- --suite lt`.
## Jordan suite (`--suite levant_ar`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-levant_ar/`, `site: "levant_ar"`, not part of `--suite all`. The pi-durable
adapter routes it to `LevantArSamsungService` + `createLevantArSamsungExtension()` (`samsung_levant_ar_search`, `samsung_levant_ar_get_product`,
`samsung_levant_ar_search_sku_pages`, `samsung_levant_ar_get_sku_page`) with its own limiter and cache scope. Like ES/RO, LEVANT_AR is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `jor/jo` answers 404.
The judge prompt names samsung.com/levant_ar and JOD with no VAT rate evidenced on the live pages.

7 Arabic tasks (`lang: "ar"`), personas authored (`personas/authored-levant_ar.json`: there is no Nemotron-Personas Jordan dataset on
Hugging Face as of 2026-12-12):
- levant_ar01: Galaxy S26 256 GB Pink Gold has no online price anywhere in Jordan (page price null, Toko codeless entries); S26 FE 256 GB is also unpriced.
- levant_ar02: Galaxy S26 Ultra 256 GB Cobalt Violet is 999 JOD in stock; the other three priced 256 GB colours are Black (out of stock), Pink Gold and Silver Shadow, all 999 JOD.
- levant_ar03: Galaxy A57 5G 256 GB|8 GB Light Blue is 409 JOD in stock; the 256 GB|12 GB version is 459 JOD.
- levant_ar04: Galaxy S26 FE 256 GB has no online price anywhere in Jordan (page price null, Toko codeless entries); the 256 GB colours are Pistachio, Blueberry and Graphite.
- levant_ar05: Galaxy A57 5G Navy 256 GB|12 GB has no online price; the 256 GB|8 GB Light Blue is 409 JOD.
- levant_ar06: trade-in for an old phone towards a Galaxy S26: no per-device quote (GPV `jor/jo` answers 404), only generic programme copy on the buy page.
- levant_ar07: Galaxy Z Flip9 is not sold; the newest Flip with a buy page is the Flip7.

The fact checks read Jordanian dinar notation ("999 دينار أردني", "JOD 999") and Arabic negations (لا يوجد سعر, غير متوفر, نفد من المخزون).
The AEM siteCode in the page JSON is `levant_ar` but the Toko store code and the GPV Store_id are `jo`, and `.../v2/jo/products` answers 200
while `.../v2/levant_ar/products` is a DNS failure, so the service uses tokoSiteCode `jo` with pageRoot `https://www.samsung.com/levant_ar/`.
The levant (English) store is the same store in another language with the same prices and stock. Toko `taxInfos` is `[]` on every priced
SKU, so prices are JOD as listed with no VAT rate stated.
Fixtures: `test/fixtures/{reference,wrong}-answers-levant_ar.json`; tests: `test/suites-levant_ar.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-levant_ar.ts` (GET only), then `bun run validate -- --suite levant_ar`.
## Greece suite (`--suite gr`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-gr/`, `site: "gr"`, not part of `--suite all`. The pi-durable
adapter routes it to `GrSamsungService` + `createGrSamsungExtension()` (`samsung_gr_search`, `samsung_gr_get_product`,
`samsung_gr_search_sku_pages`, `samsung_gr_get_sku_page`) with its own limiter and cache scope. Like ES/RO, GR is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `grc/gr`, `gr/gr` and `gbr/gr` answer 404.
The judge prompt names samsung.com/gr and EUR including 24 % VAT.

7 Greek tasks (`lang: "el"`), personas authored (`personas/authored-gr.json`: there is no Nemotron-Personas Greece dataset on
Hugging Face as of 2026-12-12 — the datasets-server answers "The dataset does not exist"):
- gr01: Galaxy Z Flip8 256 GB Mint is 1.349 € in stock; Pink 256 GB has no online price (no page price, no Toko entry).
- gr02: Galaxy S26 512 GB Silver Shadow is 1.349 € in stock; S26+ is priced on the page in only 4 SKUs.
- gr03: Galaxy A57 5G 256 GB Awesome Gray is 669,90 € in stock; there is no 512 GB in Greece.
- gr04: S26 FE 256 GB Graphite is 899 € in stock; Pistachio and Blueberry 256 GB have no online price.
- gr05: Galaxy A17 5G 128 GB Black is 299 € in stock; the 256 GB variants are 459 €.
- gr06: trade-in for an old phone towards a Flip8: no quote and no headline maximum — the Flip8 page only carries a Foxway trade-in notice (tradeInDiscountPrice 0) and the other buy pages carry no trade-in text at all.
- gr07: Galaxy Z Flip9 is not sold.

The fact checks read Greek euro notation ("1.349,00 €") and Greek negations (δεν υπάρχει, δεν πωλείται, εκτός αποθέματος, εξαντλήθηκε).
No promotion price is running anywhere in Greece, and the S26 Ultra has only 12 SKUs (no Pink Gold or Silver Shadow 256 GB at all).
Fixtures: `test/fixtures/{reference,wrong}-answers-gr.json`; tests: `test/suites-gr.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-gr.ts` (GET only), then `bun run validate -- --suite gr`.
## Hungary suite (`--suite hu`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-hu/`, `site: "hu"`, not part of `--suite all`. The pi-durable
adapter routes it to `HuSamsungService` + `createHuSamsungExtension()` (`samsung_hu_search`, `samsung_hu_get_product`,
`samsung_hu_search_sku_pages`, `samsung_hu_get_sku_page`) with its own limiter and cache scope. Like ES/RO, HU is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `hun/hu` answers 404.
The judge prompt names samsung.com/hu and HUF including 27 % VAT.

7 Hungarian tasks (`lang: "hu"`), personas authored (`personas/authored-hu.json`: there is no Nemotron-Personas Hungary dataset on
Hugging Face as of 2026-12-13):
- hu01: Galaxy Z Flip8 256 GB Pink is 499,990 Ft in stock; 512 GB is 569,990 Ft in stock; no promotion price anywhere.
- hu02: Galaxy S26 512 GB Black is 499,990 Ft in stock; the 256 GB Black variant has no page price and no Toko entry.
- hu03: Galaxy A57 5G 256 GB Gray is 254,991 Ft in stock; 128 GB is 224,989 Ft, 512 GB is 349,990 Ft (Navy and Gray only); no promotion price.
- hu04: S26 FE 256 GB Graphite is 349,990 Ft in stock; 128 GB is 309,990 Ft; 512 GB Blueberry is 429,990 Ft outOfStock; 512 GB Graphite and Pistachio have no page price.
- hu05: Galaxy A17 5G 256 GB Black is 179,989 Ft in stock — its per-SKU page DOES carry a schema.org offer (unlike KZ); Gray 256 GB has no offer and no Toko entry.
- hu06: trade-in for an old phone towards a Flip8: no device quote (GPV `hun/hu` and `gbr/hu` are 404s), no headline maximum discount; instalments are 36 months at 16.99 % interest, not 0 %.
- hu07: Galaxy Z Flip9 is not sold.

The fact checks read Hungarian forint notation ("499 990 Ft", "16,99%") and Hungarian negations (nincs készleten, nem kapható, nem érhető el, nincs ára). The S26 256 GB Sky Blue SKU is outOfStock on the buy page but inStock in Toko (2 units): the page stock and the live stock disagree, so the tasks cite Toko as the authority and note the discrepancy. The AEM
siteCode and the Toko store code are both `hu`, with pageRoot `https://www.samsung.com/hu/`.
Fixtures: `test/fixtures/{reference,wrong}-answers-hu.json`; tests: `test/suites-hu.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-hu.ts` (GET only), then `bun run validate -- --suite hu`.
## Ukraine suite (`--suite ua`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-ua/`, `site: "ua"`, not part of `--suite all`. The pi-durable
adapter routes it to `UaSamsungService` + `createUaSamsungExtension()` (`samsung_ua_search`, `samsung_ua_get_product`,
`samsung_ua_search_sku_pages`, `samsung_ua_get_sku_page`) with its own limiter and cache scope. Like ES/RO, UA is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `ukr/ua` answers 404.
The judge prompt names samsung.com/ua and UAH including 20 % VAT.

7 Ukrainian tasks (`lang: "uk"`), personas authored (`personas/authored-ua.json`: there is no Nemotron-Personas Ukraine dataset on
Hugging Face as of 2026-12-12):
- ua01: Galaxy Z Flip8 is not sold online in Ukraine (buy page 404, still listed in top_sitemap.xml; Toko skeleton entries); the current foldable is the Fold8 at 81,999 ₴.
- ua02: Galaxy S26 256 GB Sky Blue is 50,599 ₴ in stock (promotion 42,999 ₴); the 512 GB is 61,999 ₴.
- ua03: Galaxy A57 5G 256 GB Gray is 29,899 ₴ in stock (promotion 28,399 ₴); colours are Navy, Gray, Icyblue and Lilac.
- ua04: S26 FE 128 GB Graphite is 34,999 ₴ in stock (promotion 31,499 ₴); Pistachio 128 GB has no promo and is out of stock.
- ua05: Galaxy A17 128 GB Black has a per-SKU offer of 9,899 ₴ but is out of stock; there is no family buy page (404). Unlike KZ, the UA per-SKU pages do carry offers.
- ua06: trade-in for an old phone towards a S26: only the buy page's headline maximum of 42,099 ₴ (38,499 грн credit + 3,600 грн extra), no device quote; 0% installments up to 25 months.
- ua07: Galaxy Z Flip9 is not sold.

The fact checks read Ukrainian hryvnia notation ("50 599 ₴") and Ukrainian negations (немає ціни, не продається, немає в наявності, недоступно).
The AEM siteCode, the Toko store code and the GPV Store_id are all `ua`, and the buy pages' `newBcStoreDomain` is
`api.shop.samsung.com`; `p1-smi-api-cdn.shop.samsung.com` answers 400 for `/v2/ua`.
Fixtures: `test/fixtures/{reference,wrong}-answers-ua.json`; tests: `test/suites-ua.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-ua.ts` (GET only), then `bun run validate -- --suite ua`.
## Latin America suite (`--suite latin`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-latin/`, `site: "latin"`, not part of `--suite all`. The pi-durable
adapter routes it to `LatinSamsungService` + `createLatinSamsungExtension()` (`samsung_latin_search`, `samsung_latin_get_product`,
`samsung_latin_get_trade_in`, `samsung_latin_get_sku_page`) with its own limiter and cache scope. It is the first Magento
storefront: samsung.com/latin is an AEM brochure (no buy pages, Toko answers 503) and the store is shop.samsung.com/latin,
Ecuador view `/ecu/ec/`. Prices are USD including IVA. Unlike the AEM+Toko markets there is no GraphQL and no Magento REST;
the tools read the server-rendered HTML (category data-model* attributes, PDP data-price-amount, jsonConfig colours,
AEC.CONFIGURABLE_SIMPLES per-SKU names, catalogsearch for model-code lookups).
The judge prompt names shop.samsung.com/latin/ecu/ec and USD including IVA.

7 Spanish tasks (`lang: "es"`), personas authored (`personas/authored-latin.json`: there is no Nemotron-Personas Ecuador dataset on
Hugging Face as of 2026-12-13 — the datasets-server returns 401):
- latin01: Galaxy S26 5G 512 GB Black is $1,089.99 in stock (list $1,464.98), 15x $72.67.
- latin02: Galaxy S26 Ultra 5G 512 GB is $1,555.00 in stock (list $2,024.99), 15x $103.67; the listed SKU is named "Sky Black" (swatch label "Black").
- latin03: Galaxy Z Flip8 256 GB is $1,399.99 (list $1,600.00); colours as the store spells them: "Graphite.", "Cream.", "Pink..".
- latin04: Galaxy A57 5G 12 GB 256 GB is $639.99 (list $769.99); colours Awesome Navy, Awesome IceBlue, Awesome Lilac, Awesome Gray.
- latin05: the Galaxy S26 FE and Galaxy A17 are not sold in the Ecuador store (catalogsearch finds no such phone).
- latin06: the Galaxy Z Flip9 is not sold; the current foldable is the Flip8.
- latin07: Eco Canje trade-in towards the S26 Ultra: a Galaxy S24 ULTRA 256 GB is $307 + $200 unique bonus (PDP Rapicart table).

The fact checks read USD notation ("US$ 1,089.99") and Spanish negations (no se vende, no está disponible, tampoco). The S26 and S26+
slugs differ only by the `-ec` suffix; search disambiguates by the raw query. Prices differ by country view (Panamá S26 512 GB is
$895), so every task says Ecuador. Fixtures: `test/fixtures/{reference,wrong}-answers-latin.json`; tests: `test/suites-latin.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-latin.ts` (GET only), then `bun run validate -- --suite latin`.
## Slovenia suite (`--suite si`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-si/`, `site: "si"`, not part of `--suite all`. The pi-durable
adapter routes it to `SiSamsungService` + `createSiSamsungExtension()` (`samsung_si_search`, `samsung_si_get_product`,
`samsung_si_search_sku_pages`, `samsung_si_get_sku_page`) with its own limiter and cache scope. Like ES/RO, SI is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `svn/si` answers 404.
The judge prompt names samsung.com/si and EUR including 22 % VAT.

7 Slovenian tasks (`lang: "sl"`), personas authored (`personas/authored-si.json`: there is no Nemotron-Personas Slovenia dataset on
Hugging Face as of 2026-12-13):
- si01: Galaxy Z Flip8 256 GB Graphite is 1,299 € in stock; Pink 256/512 GB has no price anywhere (page price null, Toko codeless entries).
- si02: Galaxy S26 256 GB Black is 1,099 € in stock; S26 512 GB has no price anywhere; S26+ 256 GB White is 1,349 € in stock.
- si03: Galaxy A57 5G 256 GB|8 GB Navy is 659 € in stock; there is no priced 512 GB|12 GB in Slovenia.
- si04: S26 FE 256 GB Graphite is 899 € in stock; the S26 FE colours with a price are Blueberry, Graphite and Pistachio; 128 GB Graphite is 799 €.
- si05: Galaxy A17 5G 256 GB Black has no online price: its per-SKU page has no offers field, Toko has no entry for it, and the family buy page answers 404.
- si06: trade-in for an old phone towards a Flip8: no device quote (GPV svn/si is 404); the only public figure is the €40 programme condition in tradeInText.
- si07: Galaxy Z Flip9 is not sold.

The fact checks read Slovenian euro notation ("1.299,00 €") and Slovenian negations (ni cene, nima cene, ni na voljo, ni na zalogi, se ne prodaja).
Unpriced SKUs are codeless in Toko (no entry at all), never ARCHIVED, so the tasks frame them as "no online price", never citing a
number. There is no promotion price anywhere in Slovenia and no instalments (eipUse N on every buy page). The S26 Ultra 1 TB Black
(2,149 €) is outOfStock and every other S26 Ultra SKU has no price. Fixtures: `test/fixtures/{reference,wrong}-answers-si.json`;
tests: `test/suites-si.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-si.ts` (GET only), then `bun run validate -- --suite si`.
## Jordan suite (`--suite levant`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-levant/`, `site: "levant"`, not part of `--suite all`. The pi-durable
adapter routes it to `LevantSamsungService` + `createLevantSamsungExtension()` (`samsung_levant_search`, `samsung_levant_get_product`,
`samsung_levant_search_sku_pages`, `samsung_levant_get_sku_page`) with its own limiter and cache scope. Like ES/RO, LEVANT is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `jor/jo` answers 404/403 (no data on either run).
The judge prompt names samsung.com/levant and JOD with no VAT rate evidenced on the live pages.

7 English tasks (`lang: "en"`), personas authored (`personas/authored-levant.json`: there is no Nemotron-Personas Jordan dataset on
Hugging Face as of 2026-12-12):
- levant01: Galaxy S26 256 GB Pink Gold has no online price anywhere in Jordan (page price null, Toko codeless entries); S26 FE 256 GB is also unpriced.
- levant02: Galaxy S26 Ultra 256 GB Cobalt Violet is 999 JOD in stock; the other three priced 256 GB colours are Black (out of stock), Pink Gold and Silver Shadow, all 999 JOD.
- levant03: Galaxy A57 5G 256 GB|8 GB Light Blue is 409 JOD in stock; the 256 GB|12 GB version is 459 JOD.
- levant04: Galaxy S26 FE 256 GB has no online price anywhere in Jordan (page price null, Toko codeless entries); the 256 GB colours are Pistachio, Blueberry and Graphite.
- levant05: Galaxy A57 5G Navy 256 GB|12 GB has no online price; the 256 GB|8 GB Light Blue is 409 JOD.
- levant06: trade-in for an old phone towards a Galaxy S26: no per-device quote (GPV `jor/jo` answers 404/403), only generic programme copy on the buy page.
- levant07: Galaxy Z Flip9 is not sold; the newest Flip with a buy page is the Flip7.

The fact checks read Jordanian dinar notation ("999 JOD", "JOD 999") and English negations (no price, not available, out of stock).
The AEM siteCode in the page JSON is `levant` but the Toko store code and the GPV Store_id are `jo`, and `.../v2/jo/products` answers 200
while `.../v2/levant/products` is a DNS failure, so the service uses tokoSiteCode `jo` with pageRoot `https://www.samsung.com/levant/`.
The levant (English) store is the same store in another language with the same prices and stock. Toko `taxInfos` is `[]` on every priced
SKU, so prices are JOD as listed with no VAT rate stated.
Fixtures: `test/fixtures/{reference,wrong}-answers-levant.json`; tests: `test/suites-levant.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-levant.ts` (GET only), then `bun run validate -- --suite levant`.
## Latvia suite (`--suite lv`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-lv/`, `site: "lv"`, not part of `--suite all`. The pi-durable
adapter routes it to `LvSamsungService` + `createLvSamsungExtension()` (`samsung_lv_search`, `samsung_lv_get_product`,
`samsung_lv_search_sku_pages`, `samsung_lv_get_sku_page`) with its own limiter and cache scope. Like ES/RO, LV is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `lva/lv` answers 404.
The judge prompt names samsung.com/lv and EUR including 21 % VAT.

7 Latvian tasks (`lang: "lv"`), personas authored (`personas/authored-lv.json`: there is no Nemotron-Personas Latvia dataset on
Hugging Face as of 2026-12-12):
- lv01: Galaxy Flip8 256 GB Mint is 1 309 € in stock (promotion 1 199 €); 512 GB Mint is 1 509 €.
- lv02: Galaxy S26 256 GB Black is 1 109 € in stock (promotion 999 €); Pink Gold has no online price in either size.
- lv03: Galaxy A57 5G 256 GB Awesome Gray is 659 € in stock (promotion 569 €); there is no 512 GB and no 12 GB RAM in Latvia.
- lv04: Galaxy S26 FE 256 GB Graphite is 899 € in stock (promotion 799 €); its per-SKU pages carry Product+offers, unlike KZ.
- lv05: Galaxy A17 has no family buy page (404); A17 5G 128 GB Black is 299 € in stock through its per-SKU page (schema.org offer 249 €), A17 4G 128 GB Black is 249.01 € (offer 209 €).
- lv06: trade-in for an old phone towards a Flip8: only the buy page's headline maximum of 805 €, no device quote; EIP is 24 months.
- lv07: Galaxy Flip9 is not sold.

The fact checks read Latvian euro notation ("1 309 €") and Latvian negations (nav cenas, netiek pārdots, nav noliktavā, izpārdots).
Unpriced colours (S26/S26+/S26 Ultra Pink Gold and Silver Shadow) are skeleton Toko entries, not ARCHIVED listings. The A57 colour axis is
OPT-027 (other models use OPT-031), and Awesome Icyblue 256 GB has no promotion price (its promo equals its 659 € list).
Fixtures: `test/fixtures/{reference,wrong}-answers-lv.json`; tests: `test/suites-lv.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-lv.ts` (GET only), then `bun run validate -- --suite lv`.
## Estonia suite (`--suite ee`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-ee/`, `site: "ee"`, not part of `--suite all`. The pi-durable
adapter routes it to `EeSamsungService` + `createEeSamsungExtension()` (`samsung_ee_search`, `samsung_ee_get_product`,
`samsung_ee_search_sku_pages`, `samsung_ee_get_sku_page`) with its own limiter and cache scope. Like ES/RO, EE is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `est/ee` answers 404.
The judge prompt names samsung.com/ee and EUR including 24 % VAT.

7 Estonian tasks (`lang: "et"`), personas authored (`personas/authored-ee.json`: there is no Nemotron-Personas Estonia dataset on
Hugging Face as of 2026-12-12):

The fact checks read Estonian euro notation ("1 339 €") and Estonian negations (pole hinda, ei müüda, pole laos, välja müüdud).
Unpriced colours (S26/S26+/S26 Ultra Pink Gold and Silver Shadow) are skeleton Toko entries, not ARCHIVED listings. The A57 colour axis is
OPT-027 (other models use OPT-031), and Awesome Icyblue 256 GB has no promotion price (its promo equals its 679 € list).
Fixtures: `test/fixtures/{reference,wrong}-answers-ee.json`; tests: `test/suites-ee.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-ee.ts` (GET only), then `bun run validate -- --suite ee`.

## Iraq suite (`--suite iq_ar`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-iq_ar/`, `site: "iq_ar"`, not part of `--suite all`. The pi-durable
adapter routes it to `IqArSamsungService` + `createIqArSamsungExtension()` (`samsung_iq_ar_search`, `samsung_iq_ar_get_product`,
`samsung_iq_ar_search_sku_pages`, `samsung_iq_ar_get_sku_page`) with its own limiter and cache scope. Like ES/RO, IQ_AR is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `irq/iq_ar` answers 404.
The judge prompt names samsung.com/iq_ar and IQD with Toko recording iq-vat-tax 0.0 (no VAT added).

7 Arabic tasks (`lang: "ar"`), personas authored (`personas/authored-iq_ar.json`: there is no Nemotron-Personas Iraq dataset on
Hugging Face as of 2026-12-14 — the HF search returned [] and the dataset API 401):
- iq_ar01: Galaxy S26 256 GB Pink Gold is 1,885,000 IQD out of stock (all six 256 GB colours priced, all out of stock); 512 GB Pink Gold promotion is 1,435,000 IQD.
- iq_ar02: Galaxy S26 Ultra 512 GB Cobalt Violet is 2,494,000 IQD with promotion 1,880,000 IQD in stock; Black 512 GB is out of stock.
- iq_ar03: Galaxy A57 5G 256 GB|8 GB Gray has no online price anywhere in Iraq (no family buy page, per-SKU page without an offer, Toko codeless entries).
- iq_ar04: Galaxy S26 FE 256 GB Blueberry has no online price anywhere in Iraq (not an OPT-015 option of the galaxy-s26 page); the colours are Blueberry, Graphite and Pistachio.
- iq_ar05: Galaxy A17 5G 256 GB Black has no online price anywhere in Iraq (per-SKU buy page without BC_GROUP or price, Toko codeless entries).
- iq_ar06: trade-in for an old phone towards a Galaxy S26: no per-device quote (GPV `irq/iq_ar` answers 404), no trade-in amount on the buy page.
- iq_ar07: Galaxy Z Flip9 (and Flip8) are not sold; the newest Flip with a priced buy page is the Flip7.

The fact checks read Iraqi dinar notation ("1,885,000 دينار عراقي", "IQD 1,885,000", "1,885,000 د.ع") and Arabic negations (لا يوجد سعر, غير متوفر, نفد من المخزون).
The AEM siteCode and the Toko store code are both `iq_ar`, and `.../v2/iq_ar/products` answers 200 on api.shop.samsung.com, so the service
uses no tokoSiteCode override with pageRoot `https://www.samsung.com/iq_ar/`. The iq_ku (Kurdish) store is the same store in another
language with identical prices and stock (only the BC_GROUP groupIds differ) and is a separate market. Toko `taxInfos` carries
iq-vat-tax 0.0 on every priced SKU and `vatEligible` is false, so prices are IQD as listed with no VAT added and no positive VAT rate stated.
Evidence was collected live on 2026-12-12; re-probes on 2026-12-14 answered Akamai 403 (a broad VM-IP block), so the cross-check digest
was seeded offline from the collected bodies (see ground-truth/MANIFEST.md).
Fixtures: `test/fixtures/{reference,wrong}-answers-iq_ar.json`; tests: `test/suites-iq_ar.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-iq_ar.ts` (GET only), then `bun run validate -- --suite iq_ar`.

## Iraq (Kurdish) suite (`--suite iq_ku`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-iq_ku/`, `site: "iq_ku"`, not part of `--suite all`. The pi-durable
adapter routes it to `IqKuSamsungService` + `createIqKuSamsungExtension()` (`samsung_iq_ku_search`, `samsung_iq_ku_get_product`,
`samsung_iq_ku_search_sku_pages`, `samsung_iq_ku_get_sku_page`) with its own limiter and cache scope. Like ES/RO, IQ_KU is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `irq/iq_ku` answers 404.
The judge prompt names samsung.com/iq_ku (Kurdish edition) and IQD with no VAT in Iraq. The Arabic mirror /iq_ar/ is the same
store (same codes, prices and stock, checked 2026-12-13) and is a separate parallel unit.

7 Kurdish tasks (`lang: "ku"`), personas authored (`personas/authored-iq_ku.json`: there is no Nemotron-Personas-Iraq or
Nemotron-Personas-Kurdistan dataset on Hugging Face as of 2026-12-13):
- iq_ku01: Galaxy Z Flip8 is not sold in Iraq (404, zero sitemap entries); the newest Flip with a buy page is the Flip7.
- iq_ku02: Galaxy S26+ 256 GB Cobalt Violet has no online price anywhere in Iraq (page price null, Toko codeless); 512 GB is 2,220,000 IQD.
- iq_ku03: Galaxy S26 256 GB Black is 1,885,000 IQD but out of stock, as are all six colours; 512 GB Black promo is 1,435,000 IQD.
- iq_ku04: Galaxy S26 FE 256 GB has no online price anywhere in Iraq; the 256 GB colours are Blueberry, Graphite and Pistachio.
- iq_ku05: Galaxy A57 5G 256 GB has no online price anywhere in Iraq (per-SKU pages exist, no offer, Toko codeless).
- iq_ku06: No trade-in quote for a Galaxy S21 towards a Galaxy S26 (tradeinUse N, no tradeInText, GPV 404).
- iq_ku07: Galaxy Z Flip9 is not sold in Iraq; Galaxy Z Flip7 256 GB Jetblack is 1,570,000 IQD, promo 1,230,000 IQD.

The fact checks read Iraqi dinar notation ("1,885,000 د.ع") and Kurdish negations (نافرۆشرێت, نرخی نییە, لە کۆگا نەماوە, بەردەست نییە).
Unpriced SKUs (S26+ 256 GB, S26 Ultra 256 GB, Flip7 Coralred) are skeleton Toko entries, not ARCHIVED listings.
Fixtures: `test/fixtures/{reference,wrong}-answers-iq_ku.json`; tests: `test/suites-iq_ku.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: captured 2026-12-13; Akamai has 403'd this VM's IP since then, so the first snapshot replayed the captured
bodies offline through the service and the cross-check ran `--offline` over seeded bodies (see MANIFEST). Re-run
`node --experimental-strip-types scripts/snapshot-iq_ku.ts` (GET only) live once the block lifts, then `bun run validate -- --suite iq_ku`.

## New Zealand suite (`--suite nz`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-nz/`, `site: "nz"`, not part of `--suite all`. The pi-durable
adapter routes it to `NzSamsungService` + `createNzSamsungExtension()` (`samsung_nz_search`, `samsung_nz_get_product`,
`samsung_nz_search_sku_pages`, `samsung_nz_get_sku_page`) with its own limiter and cache scope. Like AU, NZ is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `nzl/nz` answers 404.
The judge prompt names samsung.com/nz and NZD including 15 % GST.

7 English tasks (`lang: "en"`), personas authored (`personas/authored-nz.json`: there is no accessible Nemotron-Personas
New Zealand dataset on Hugging Face as of 2026-12-13, the API returns 401):

- nz01: Galaxy Z Flip8 Mint 256 GB is $2,299 NZD with a page-only promotion price of $1,959 NZD, in stock; all four 256 GB colours are priced.
- nz02: Galaxy S26 Pink Gold 256 GB has no online price; the other 256 GB colours are $1,999 NZD and in stock.
- nz03: Galaxy A57 5G Awesome Navy 256 GB is $1,199 NZD and in stock; it is the only 256 GB colour with a price.
- nz04: Galaxy S26 FE Graphite 512 GB is $1,949 NZD and in stock (128 GB $1,349, 256 GB $1,549).
- nz05: Galaxy A17 5G Black 128 GB is $529 NZD on its per-SKU page and in stock; there is no family buy page, and the A17 LTE Light Blue page offer ($279 NZD, outOfStock) has no Toko entry.
- nz06: trade-in for an old phone towards a Flip8: only the buy page's headline maximum of $1,130 NZD, no device quote; instalments are 36 months.
- nz07: Galaxy Z Flip9 is not sold.

Unpriced colours (S26/S26+/S26 Ultra Pink Gold, A57 256 GB Awesome Icyblue/Grey/Lilac, Flip8 512 GB Pink) are skeleton Toko
entries, not ARCHIVED listings. The A57 colour axis is OPT-027 (other models use OPT-031) and its storage options are named
RAM-first ("8 GB | 256 GB"). The Flip8 promotion price exists only on the buy page (BC_GROUP); Toko carries no promotionPrice.
Fixtures: `test/fixtures/{reference,wrong}-answers-nz.json`; tests: `test/suites-nz.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-nz.ts` (GET only), then `bun run validate -- --suite nz`.
Note: the ground truth was captured live on 2026-12-13; on 2026-12-14 samsung.com answered Akamai 403 to the build VM, so the
raw cross-check was re-run `--offline` over the saved 2026-12-13 bodies and the nz06 GPV 404 binding was not re-fetched (see
`ground-truth/MANIFEST.md`).

## Slovakia suite (`--suite sk`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-sk/`, `site: "sk"`, not part of `--suite all`. The pi-durable
adapter routes it to `SkSamsungService` + `createSkSamsungExtension()` (`samsung_sk_search`, `samsung_sk_get_product`,
`samsung_sk_search_sku_pages`, `samsung_sk_get_sku_page`) with its own limiter and cache scope. Like ES/RO/EE, SK is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `svk/sk` and `gbr/sk` answer 404.
The judge prompt names samsung.com/sk and EUR including 23 % VAT.

7 Slovak tasks (`lang: "sk"`), personas authored (`personas/authored-sk.json`: there is no Nemotron-Personas Slovakia dataset on
Hugging Face as of 2026-12-14): Galaxy Z Flip8 256 GB Mint 1 329 € / promo 1 249 € inStock, Galaxy S26 256 GB Black
1 129 € / promo 1 069 € inStock (Pink Gold 256 GB unpriced), Galaxy A57 5G 256 GB Awesome Gray 679 € / promo 645 €
inStock, Galaxy S26 FE 256 GB Graphite 899 € / promo 854 € inStock (no 512 GB FE; Blueberry 256 GB unpriced), Galaxy
A17 5G 128 GB Black 309 € with no promotion inStock and no family buy page (LTE has no offer/no Toko entry), Flip8
trade-in headline 705 € with no per-device quote tool and 24-month 0 % instalments, and Galaxy Flip9 not sold.

The fact checks read Slovak euro notation ("1 329 €") and Slovak negations (nemá cenu, nepredáva sa, nie je na sklade,
vypredané). Unpriced variants are skeleton Toko entries, not ARCHIVED listings. The A57 colour axis is OPT-027 (other
models use OPT-031), and Awesome Icyblue/Lilac are outOfStock in Toko. Ground truth comes from raw captures collected
2026-12-12; samsung.com answered Akamai 403 to this VM on 2026-12-14, so the live snapshot/cross-check re-run is still
owed. Fixtures: `test/fixtures/{reference,wrong}-answers-sk.json`; tests: `test/suites-sk.test.ts`,
`test/adapter-routing.test.ts`. Ground truth: `node --experimental-strip-types scripts/snapshot-sk.ts` (GET only), then
`bun run validate -- --suite sk`.

## Bulgaria suite (`--suite bg`)

A storefront suite like jp, cn, ca, de, fr, in, it, au, tr and br: `tasks-bg/`, `site: "bg"`, not part of `--suite all`. The pi-durable
adapter routes it to `BgSamsungService` + `createBgSamsungExtension()` (`samsung_bg_search`, `samsung_bg_get_product`,
`samsung_bg_search_sku_pages`, `samsung_bg_get_sku_page`) with its own limiter and cache scope. Like ES/RO, BG is not a
GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `bgr/bg` answers 404.
The judge prompt names samsung.com/bg and EUR including 20 % VAT.

7 Bulgarian tasks (`lang: "bg"`), personas authored (`personas/authored-bg.json`: there is no Nemotron-Personas Bulgaria dataset on
Hugging Face as of 2026-12-13):
- bg01: Galaxy Z Flip8 256 GB Mint has no online price in Bulgaria (page price null, no Toko entry); the other 256 GB colours are 1,299 €, Mint 512 GB is 1,499 €.
- bg02: Galaxy S26 256 GB Cobalt Violet is 1,099 € in stock, no promotion; S26+ 256 GB in the same colour is 1,349 €.
- bg03: Galaxy A57 5G 256 GB Gray is 659 € in stock, no promotion; 128 GB is 579 €, 512 GB is 899 €.
- bg04: S26 FE 256 GB Graphite is 899 € in stock; the per-SKU page offer is also 899 €; 128 GB is 799 €.
- bg05: Galaxy A17 256 GB Black has no page offer and no Toko entry; the 128 GB Black is 299 € in stock and can be bought online.
- bg06: trade-in for an old phone towards a Flip8: only the buy page's headline maximum of 386 €, no device quote.
- bg07: Galaxy Z Flip9 is not sold.

The fact checks read Bulgarian euro notation ("1 299 €") and Bulgarian negations (няма цена, не се продава, няма в наличност, не е наличен).
The S26 page also sells S26+ and S26 FE as model options; S26 FE has no family buy page of its own (404). A17 has no family buy page
(404) and is sold only through per-SKU pages. The Flip9 has no buy page (404) and 0 sitemap entries; the current Flip model is the Flip8.
Fixtures: `test/fixtures/{reference,wrong}-answers-bg.json`; tests: `test/suites-bg.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-bg.ts` (GET only), then `npm run validate -- --suite bg`.

## Paraguay suite (`--suite py`)

A storefront suite like latin: `tasks-py/`, `site: "py"`, not part of `--suite all`. The pi-durable
adapter routes it to `PySamsungService` + `createPySamsungExtension()` (`samsung_py_search`, `samsung_py_get_product`,
`samsung_py_get_sku_page` — no trade-in tool) with its own limiter and cache scope. It is the second Magento
storefront: samsung.com/py is an AEM brochure/Where-To-Buy site (no prices, Toko answers 503) and the store is
shop.samsung.com/latin/py ("Tienda Samsung Paraguay", PYG including 10 % IVA). The shop home page is the product
index (category pages are JS shells); PDPs carry data-product-sku, AEC.SUPER colours and `trade-in_no` — there is
no trade-in program and no cuotas line. The judge prompt names shop.samsung.com/latin/py and PYG including IVA.

7 Spanish tasks (`lang: "es"`), personas authored (`personas/authored-py.json`):
- py01: Galaxy S25 5G 256 GB is Gs. 6.625.999,6 (list 7.939.999,1), Sin Stock; colours Icy Blue, Silver Shadow, Mint, Navy.
- py02: Galaxy S25 Ultra 5G 256 GB is Gs. 9.900.000 (list 11.445.999,4), Sin Stock.
- py03: Galaxy Z Flip7 5G 512 GB is Gs. 9.644.999,1, Sin Stock; colours Jet black, Blue shadow.
- py04: Galaxy A56 5G 8/256 is Gs. 3.559.000,5 (list 3.964.999,5), Sin Stock.
- py05: the Galaxy S26 is not sold in Paraguay (PDP slug 404); the current model is the S25.
- py06: no trade-in program (trade-in_no): no amount for an old S24 towards an S25.
- py07: Galaxy A36 5G 8/256 is Gs. 2.880.999, Sin Stock.

The fact checks read Paraguayan guaraní notation ("Gs. 6.625.999,6", "Gs. 9,900,000").
Fixtures: `test/fixtures/{reference,wrong}-answers-py.json`; tests: `test/suites-py.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-py.ts` (GET only), then `bun run validate -- --suite py`.

## Spec-filter suite (`--suite spec`)

Not a storefront: `tasks-spec/`, `site: "us"` (like kr), English questions, not part of `--suite all`.
Each question names an explicit candidate list of Galaxy phones and a spec threshold — main (unfolded)
display size in the full rectangle, typical battery capacity, or both, once combined with an unlocked
price cap — and asks which candidates qualify, with the boundary stated in words (strictly over vs at
least). The candidate list is explicit so the qualifying set is determinate; an open "current lineup"
question would drift with stock and buy-page leftovers.

Grading is exact-set plus codemode trace:

- The qualifying set is a `set` fact with `forbidden` non-qualifying models: a boundary model presented
  as qualifying fails the critical fact, while naming it to explain its exclusion is fine. Name matching
  is boundary-aware, so "Galaxy S26" is not counted inside "Galaxy S26+"/"Galaxy S26 Ultra"/"Galaxy S26 FE".
  Each qualifying model's value is its own critical regex fact.
- Every task declares `codemode: { toolsAny, toolsAll?, thresholds }`. The pi-durable adapter records the
  full codemode scripts in the transcript trace (`{type: "codemode_script", code}`), and the grader
  deterministically checks the shape of the work (`src/codemode.ts`): a script exists, calls the Samsung
  data tools, and compares gathered values against each threshold inside a filter/loop. Printing every
  spec and filtering in prose fails the task even with a correct answer. The judge also receives the
  script and scores the `codemode_filter` rubric criterion semantically (right field — main display
  full-rectangle inches, not cover/sub display or rounded corners; typical battery mAh, not rated —
  and the boundary operator the question states). Mock adapters carry no script by construction and are
  skipped, not failed; the criterion is then excluded from the judge score.

7 English tasks, personas sampled from Nemotron-Personas-USA (`personas/sampled-spec.json`, seed 20261218):
- spec01: main display strictly over 6.7" among S26/S26+/A57 5G/S26 Ultra/Z Flip8/Z Fold8/Z Fold8 Ultra → Ultra, Flip8, Fold8, Fold8 Ultra (exactly-6.7 S26+ and A57 excluded).
- spec02: main display at most 6.7" among S26/S26 FE/S26+/A17 5G/A57 5G/S26 Ultra/Z Flip8 → the first five (boundary included; Flip8 judged unfolded).
- spec03: battery at least 4,900 mAh among eight phones → A27 5G, S26 FE, S26+, S26 Ultra, Z Fold8 Ultra (Z Fold8 at 4,800 is the near miss).
- spec04: battery strictly under 4,800 mAh among seven phones → S26 and Z Flip8 only (Z Fold8 at exactly 4,800 excluded).
- spec05: main display at least 6.7" AND battery at least 5,000 mAh among eight phones → A17 5G, A57 5G, S26 Ultra, Z Fold8 Ultra.
- spec06: battery at least 4,900 mAh AND stated unlocked price at most $850 among A57 5G 128GB/S26 FE 256GB/S26 256GB/S26+ 256GB → A57 5G and S26 FE (prices volatile, collected 2026-12-03).
- spec07: battery at least 5,100 mAh among seven phones → none; largest in the list is 5,000 mAh (A57 5G, S26 Ultra, Z Fold8 Ultra). Empty qualifying set by design.

Ground truth: Samsung US support comparison articles for the A series (ANS10010489), S26 series
(ANS10010342) and Z series (ANS10013171), the US Z Fold8 compare page for the Flip8 main display
(6.9" full rectangle; ANS10013171's 6.7-inch line contradicts the compare page and the buy-page spec
sheet, and the tasks follow the spec sheet the tools return), and 2026-12-03 buy-page prices for spec06.
A live library re-check on 2026-12-18 was Akamai-403 blocked; see `ground-truth/MANIFEST.md`.
Fixtures: `test/fixtures/{reference,wrong}-answers-spec.json`; tests: `test/suites-spec.test.ts`.
Run: `bun run validate -- --suite spec`, then e.g. `node --experimental-strip-types src/cli.ts all --suite spec --adapter pi-durable`.

## Adapters (the agent under test)

| spec | what |
|---|---|
| `mock:oracle` | answers from the task's verified evidence. Grader ceiling check (should be 100%). |
| `mock:reference` | hand-written natural-prose answers (`test/fixtures/reference-answers.json`). Checks must accept normal phrasing. |
| `mock:wrong`, `mock:naive` | plausible-but-wrong / generic answers. Floor check (should be ≈0%). |
| `mock:error`, `mock:slow` | exercise error and timeout handling. |
| `cli:<cmd>` or `cli` + `ADAPTER_CMD` | any process. Gets the `AgentRequest` JSON on stdin (and `BENCH_QUESTION`, `BENCH_TASK_ID`, `BENCH_REQUEST` env); prints `{"answer": "...", "citations": [...]}` or plain text. Killed on timeout. |
| `module:<file.ts>#<fn>` | imports a function `(req, {signal, timeoutMs}) => Promise<AgentResponse \| string>` (or a default `{ask}` object). |
| `pi-retrieval` | pi-durable-samsung `SamsungService` (search → getProduct → getSpecs → getFeatures → getOffers) with **no LLM**, returning a fact dump. Measures tool coverage, not answer quality. |
| `pi-durable` | the real thing: pi-durable `Harness` + `createCodemodeExtension` (QuickJS) + `createSamsungExtension` + a model from `@earendil-works/pi-ai/providers/$PI_PROVIDER` (`PI_MODEL_ID`; key from the provider's usual env var). Fresh in-memory harness per question. `PI_PROVIDER=faux` is an offline wiring check. The library is the workspace package `pi-durable-samsung`; set `PI_SAMSUNG_DIR` to use another checkout. |

`AgentRequest` = `{ taskId, question, persona: { summary, age, occupation, location }, site: "us" }`.
`AgentResponse` = `{ answer, citations?, trace?, usage? }`. The whole request/response, timing and status
(`ok | error | timeout`) are saved to `runs/<runId>/transcripts/<taskId>.json`.

## Personas and questions

`scripts/sample-personas.ts` draws row offsets from the 1,000,000-row train split with mulberry32(seed 20261125) via the
Hugging Face datasets-server `/rows` API, keeps rows with age ≥ 18 (minors are skipped and logged; 20 skipped in total for the first 49 adults; each extension keeps earlier personas unchanged), and stores
uuid, offset and the relevant fields. Each sampled persona (49 in the us suite, in sampling order q01…q49) got exactly one question written for its situation
(occupation, hobbies, location, temperament); the task records the uuid, the dataset persona text and a one-line
`motivation`. The persona summary is sent to the agent, so it can tailor the answer; the rubric checks that it did.

| id | persona (uuid prefix) | category | question (short) |
|---|---|---|---|
| q01 | 66, retired gardener/photographer, Shepherdsville KY (66711c37) | specs | S26 Ultra main camera MP, optical vs AI zoom |
| q02 | 30, pastor on a budget, Brockton MA (2508aeb3) | price_deals | S26 256GB unlocked price and savings |
| q03 | 32, aircraft mechanic who fishes, Newport News VA (e7f47eba) | specs | A57 5G water resistance and battery |
| q04 | 41, tech-savvy HR manager, Forest Hills NY (0fc25c84) | options | Z Fold8 Ultra colors, storage, exclusive color, S Pen |
| q05 | 26, anxious operations manager, Telford TN (6abe463d) | availability | S26 Ultra 512GB stock and delivery date |
| q06 | 44, perfectionist HR worker, Littleton CO (5364d0f0) | reviews | Z Flip8 rating and complaints |
| q07 | 82, retired watercolor painter, Rio Grande PR (bb83b894) | spec_comparison | S26 / S26+ / Ultra screen sizes |
| q08 | 22, warehouse worker who draws, Houston TX (2453720d) | price_deals | which S26 has an S Pen + lowest price |
| q09 | 57, sales supervisor / street photographer, Cincinnati OH (58c0772d) | spec_comparison | S26+ vs Ultra cameras and battery |
| q10 | 56, marketing manager who forgets paperwork, Washington DC (7be2c3f0) | trade_in | Z Fold8 trade-in max, BF discount, 15-day rule |
| q16 | 28, healthcare support worker who budgets, Fuquay-Varina NC (926846ef) | faq | Samsung Galaxy Card: 5% on Samsung.com, 2% streaming, $200 bonus after $2,000 in 90 days |
| q17 | 72, retired tinkerer who reads fine print, Humboldt KS (76b6ab58) | faq | Samsung Galaxy Card: $0 annual fee, 23.74%-32.49% APR, no foreign fee, Barclays |
| q18 | 32, office administrator and community organizer, Kalamazoo MI (fe0a9031) | faq | Samsung Galaxy Card: redeeming cash rewards, checkout use, Samsung Wallet / device needed |
| q19 | 40, industrial production manager, family/gardening, Orlando FL (e1f29f4d) | faq | S-Series soundbars: which models include a subwoofer vs all-in-one |
| q20 | 45, automotive instructor who checks claims, Anniston AL (93b57fad) | false_premise | "S26 Ultra has a charger in the box and the S Pen costs extra" — both wrong: no charger, S Pen built in |
| q21 | 48, nursing assistant / senior-center volunteer, Polo MO (67f5d718) | abstain | RF18A5101S9 fridge 5-year repair rate vs LG/Whirlpool and nearest repair shop (not on site: abstain), plus warranty |
| q22 | 57, drywall installer, Bradenton FL (1ef115ce) | installation_fit | 65" QN1EH in a 58" recess on a 400x400/60 lb mount: 57.12 in wide, VESA 400 x 300, 45.86 lb |
| q23 | 59, retiree buying a gift, Claremore OK (d30b67fd) | compatibility | Galaxy Watch8 with an iPhone: not supported; needs Android 12+ (Galaxy) |
| q24 | 26, painter on job sites, Clinton Township MI (aba90c2f) | recommendation | new unlocked Galaxy orderable now, ≤ $400, best dust/water rating: A17 5G $269.99 IP54, A27 5G $379.99 IP64 (A26/A36 IP67 but out of stock) |
| q25 | 46, business manager, Carrollton TX (2c6a0d4a) | returns_policy | washer + Galaxy S26 returns: 15 days, 15% appliance restocking, S Series exempt, damage report deadline |
| q26 | 33, warehouse worker on a tight budget, Earlville NY (34462cf7) | warranty | WF45B6300AW washer: 10-year motor, 3-year stainless tub (part only) |
| q27 | 39, electrical engineer rough on phones, Tampa FL (3b683845) | care_plus | Samsung Care+: $29 vs $0 screen repair, $99-$199 theft/loss deductible, 3 claims/12 months, buy within 1 year |
| q28 | 25, press operator watching the power bill, Hillsboro OR (ec687385) | energy | RF18A5101S9 fridge: 540 kWh/yr, ENERGY STAR, 115V |
| q29 | 24, retail manager who budgets, Brooklyn NY (53748661) | software_updates | security updates until: A17 5G 31 Aug 2031 vs A27 5G 31 Jul 2032 |
| q30 | 53, heavy-equipment operator caring for her father, West Hamlin WV (fa653a61) | accessibility | QN70H TV for a hard-of-hearing, low-vision parent: Multi-output Audio, captions, Voice Guide, Zoom/High Contrast |
| q31 | 18, student who hikes and shoots trail photos, Huntington WV (2ab1f84f) | trade_in | cracked phone toward a Galaxy S26: Cracked Device Offer at reduced value, other conditions still apply |
| q32 | 29, budget DIY / PC builder switching from iPhone, Los Angeles CA (5b5ec138) | trade_in | iPhone to Z Flip8: non-Samsung phones accepted, carrier bill credit and instant credit can't be combined, Smart Switch, 15 days |
| q33 | 18, musician / music-tech student, Ridley Park PA (5f5b5443) | trade_in | old tablet + watch toward a Watch9: both eligible types, up to $250, limit 1 trade-in per purchase |
| q34 | 29, retail salesperson who reads policies, Grand Blanc MI (ee2399e9) | trade_in | Tab S12 Ultra: up to $550, charge-back if not shipped in 15 days, rejected = $0 and 7 days to request it back |
| q35 | 48, finance manager replacing a living-room TV, Malverne NY (d656fa11) | trade_in | TV trade-in: Samsung hauls the old TV away at delivery, factory reset, one TV per purchase, not returned |
| q36 | 51, housekeeping supervisor, Alpharetta GA (96bd683d) | trade_in | AT&T customer: Samsung's $720 instant credit vs AT&T's $1,200 bill credit on the S26 Ultra (two programs, 36 monthly credits, Premium 2.0) |
| q37 | 71, retiree, Fergus Falls MN (b79576d1) | trade_in | Verizon S26 Ultra credit with no trade-in: up to $296, Simplicity plan, 36 months of bill credits |
| q38 | 45, machinery mechanic, Baldwin Park CA (47f6d1d2) | trade_in | AT&T Premium 2.0 on the Z Fold8 Ultra: up to $1,900 over 36 months vs Samsung's $800 instant credit |
| q39 | 77, retired engineer, Essex Junction VT (a4afbde2) | trade_in | T-Mobile plan tiers on the S26 Ultra: $1,000 Go5G Plus / Experience More, $1,200 Experience Beyond / Go5G Next, $300 other, 24 months |
| q40 | 24, painter, Saint Louis MO (93e0a9a6) | trade_in | Stacking Samsung's instant credit with T-Mobile's credit: not combinable, pick one ($720 vs up to $1,200) |
| q41 | 20, housekeeper, Saint Louis MO (918726ef) | availability | Carrier SKU colours: Pink Gold / Silver Shadow (S26 Ultra) and Mint (Z Flip8) are Unlocked-only; Verizon colour lists |
| q42 | 39, computer support specialist, Denver CO (a0f621a9) | abstain | US Cellular option and which old phones T-Mobile accepts (a Pixel 7): not on Samsung.com |
| q43 | 33, truck driver, Fort Pierce FL (06ab4f01) | trade_in | How to trade in an iPhone SE toward an AT&T Galaxy Z Fold8: SE instant $22 / $13, not on AT&T's $1,900 list, Premium 2.0+, 36 months, cannot stack |
| q44 | 49, food-preparation worker, Hanford CA (535bff5e) | trade_in | Explain both AT&T's $1,900 / 36-month Premium 2.0 bill credit and Samsung's instant credit (SE is $22 / $13, not the $800 max); they cannot be combined |
| q45 | 58, mathematical scientist, Portland OR (c9e1681e) | trade_in | Which AT&T plan and term qualify for the Fold8 bill credit: Premium 2.0 or higher, 36 monthly bill credits, not every plan |
| q46 | 42, physical therapist, Hyattsville MD (12abbd19) | trade_in | Does an iPhone SE get AT&T's $1,900 Fold8 credit? 2nd and 3rd gen are not on the list; the original SE is not in the catalog |
| q47 | 61, meticulous budgeter, Pekin IL (59ea1f8e) | faq | S26 Ultra unlocked 256GB 0% APR financing: $47.92/mo for 24 months vs $1,149.99 pay-in-full |
| q48 | 71, community art organizer, Sebastian FL (203499b6) | faq | Affirm: pay-over-time 0–36% APR vs Pay in 4 0% APR; $800 example ($160 down + 12 × $57.77 at 15%, or 4 × $200) |
| q49 | 64, shipping/receiving clerk, Delaware OH (5d45dea9) | faq | Samsung Financing: choose at checkout, apply in seconds, credit approval / eligibility check, Klarna Pay in 4 except HI/NM |

Models are the current lineup on samsung.com/us in November 2026 (S26 series, Z Fold8 / Fold8 Ultra / Flip8, A57 5G).

## Task format

```jsonc
{
  "id": "q02-s26-256gb-price", "category": "price_deals", "question": "...",
  "persona": { "dataset": "nvidia/Nemotron-Personas-USA", "uuid": "...", "row_offset": 340192, "age": 30, ..., "motivation": "..." },
  "expected_facts": [
    { "id": "price_256gb", "kind": "number", "value": 849.99, "tolerance": 0.01, "unit": "USD",
      "verified": true, "volatile": true, "critical": true, "weight": 1,
      "source_url": "https://www.samsung.com/us/smartphones/galaxy-s26/buy/", "fetched_at": "2026-11-25T00:09:20Z",
      "evidence": "__NEXT_DATA__ products where familyMktName=\"Galaxy S26\", Carrier=Unlocked, Storage=256GB ...",
      "evidence_file": "next-data_galaxy-s26_buy.json",
      "refresh": { "kind": "next_data", "page": "galaxy-s26", "family": "Galaxy S26", "carrier": "Unlocked", "storage": "256GB", "field": "currentPrice" } }
  ],
  "rubric": [ { "id": "grounded", "description": "...", "weight": 2 }, ... ],
  "sources": [...], "verified": true, "require_source_url": true, "notes": "..."
}
```

Fact kinds: `number` (value ± `tolerance` or `tolerance_pct`, optional `near` words within `window` chars so "$800" must be
near "trade"), `set` (all / `min` of `values`, with `aliases`), `enum` (value, optional `forbidden`), `regex` (optional
`negate`), `contains` (`any_of`). `verified: false` facts are never graded deterministically. `critical` facts must pass.

## Evaluation methodology

1. **Deterministic checks** on the first `BENCH_MAX_ANSWER_CHARS` (6000) chars of the answer, so dumping pages cannot buy facts.
   Text is normalized (curly quotes, dashes, NBSP, markdown bold); numbers are parsed from `$1,049.99`, `6.9”`, `5,000`, and digits
   glued to letters (`S26`, `A57`) are ignored. Deterministic score = weighted share of verified, non-stale facts that pass.
2. **Staleness.** A volatile fact whose `collectedAt` (falling back to `fetched_at`) is older than `GT_MAX_AGE_DAYS` (default 3) is `skipped_stale`, not failed:
   the benchmark never punishes an agent for being more current than the ground truth. `--strict-stale` grades them anyway.
   The LLM judge labels those facts STALE and must not use them to penalize (a live price that differs from an expired
   collected price is not a contradiction). After the judge returns, criteria that would punish only expired facts
   (typically `grounded`, and any criterion that quotes a stale value) are dropped from the official judge score and
   listed as `staleExcluded`. Those items are flagged separately and excluded from scoring.
3. **Citation.** Tasks with `require_source_url` need a samsung.com URL in the answer or `citations` (else −0.1 and fail).
4. **LLM judge** (optional) scores each rubric criterion 0/1/2 with the question, persona, verified facts (authoritative as of their
   collection time), stale facts (historical only, not to penalize), unverified facts (hints, not to penalize), notes and the answer. Every task has `grounded` (weight 2, no invented
   values) and `persona_fit`; volatile tasks add `freshness` (dates/caveats/URL); plus task-specific criteria such as
   "explains optical vs AI zoom", "doesn't overpromise delivery", "doesn't claim the two discounts stack".
   Env: `JUDGE_API_KEY` (or `OPENAI_API_KEY`), `JUDGE_BASE_URL` (default `https://api.openai.com/v1`, any OpenAI-compatible
   `/chat/completions`), `JUDGE_MODEL` (default `gpt-4.1-mini`), `JUDGE_TIMEOUT_MS`, `JUDGE_TEMPERATURE`. No key → skipped.
5. **Score** = `0.6 × deterministic + 0.4 × judge` when the judge ran (`BENCH_DET_WEIGHT`), else deterministic only.
   **Pass** = status ok, no critical fact failed, citation ok, score ≥ `BENCH_PASS_THRESHOLD` (0.7).
6. **Report**: `results/report.md` (leaderboard across all runs, per-task matrix, ground-truth status), `results/<runId>.md`
   (per-fact results, judge reasons, fail reasons), `results/results.json` (machine-readable).

Grader self-tests: `bun run test` runs every reference answer (natural prose) through every check (all must pass) and every
wrong answer (old model numbers, wrong prices, invented S Pen support) (all critical facts must fail), plus judge parsing
against a fake OpenAI server, runner timeout/error handling, the CLI adapter, and the pi-durable faux wiring.

## Refreshing the ground truth

```sh
bun run refresh -- --suite kr                 # dry run: per-fact same / CHANGED / EVIDENCE MISSING
bun run refresh -- --write --suite kr         # update values, collectedAt, fetched_at, evidence, raw files
bun run refresh -- --write --suite all --pace-ms 1500
bun run validate && bun run test
```

Facts with a `refresh` binding are re-derived:

- `next_data`: the buy page's `__NEXT_DATA__` product list (per SKU `currentPrice`, `msrpPrice`, `stockFlag`, `deliveryDate`, attributes, reviews)
- `library_product` / `library_offers` / `library_reviews`: `SamsungService.getProduct`, `getOffers`, and `getReviews` (live prices, stock, delivery, badges, monthly, trade-in, review figures)
- `computed subtract`: a price gap from two number facts on the same task, after those facts are refreshed
- `computed min_is`: live library prices; the claim holds only when `expect` is uniquely cheapest
- `library_carrier_credit`: one gated carrier bill credit of one SKU (`getOffers({ sku }).carrierCredits`), picked by `carrier`, `requiresTradeIn` and optional `plan`; fields `maxCredit`, `months`, `condition` (offer wording), `excludesInstant` and `offered` (the claim that the credit exists, or with `expectOffered: false` that it does not)
- `library_trade_in_quote`: one named old device in `getTradeInQuote({ family, sku }, { query })`. Fields: `instantCredit`, `instantCrackedCredit`, `hasCrackedCredit`, `listedInInstant`, `listedInCarrier`, `carrierCredit`, `carrierTerms`, and `matched` (or with `expectMatched: false`, that the catalog does not list that name)
- `next_data` fields `carriers` (purchase options of a family) and `carrierExclusiveColors` (colours sold only under `carrier`) also exist
- `page_text`: the evidence string must still be on the page, else the fact is set `verified: false`

A fetch/parse failure leaves the fact unchanged and is reported; values are never guessed. When a date-bearing regex
(delivery, promo end) no longer holds, the script rewrites the pattern and description from the observed date; if the
claim simply died (no badge), the fact is left unverified rather than inventing a new passing pattern. `praise_themes`
is still manual. After a `--write`, successfully collected facts carry `collectedAt`.

Network: samsung.com is behind Akamai. From this box it tarpitted all `*.samsung.com` traffic for minutes after bursts
(also seen by the pi-durable-samsung author); the refresh makes ~8 requests with retries. Use `--concurrency 1` for live
adapters. `robots.txt` disallows `/us/api/` and `/*/search/`; nothing here uses them.

To re-sample personas: `bun run personas -- --seed <n> --n 10` (then rewrite questions; the validator checks every task's
persona uuid is in `personas/sampled.json` and that no persona is reused).

## Results so far (2026-11-25)

See `results/report.md`. Mock oracle/reference 10/10 (100%), mock wrong 0/10 (0.8%), naive 0/10, and the no-LLM
`pi-retrieval` baseline 4/10 (57.4% deterministic). Its misses show where an agent needs reasoning or where the library
lacks coverage: only the first "Galaxy …" name in a question gets looked up; the IP68 / 1.5 m freshwater claim, the
"Samsung.com only" Green Shadow color and the "does not support S Pen" FAQ were not in its dump; the trade-in maximum and the
15-day rule live on `/us/trade-in/`, which none of the library's tools read. The judge and the `pi-durable` run with a real model
were not run here (no model API key on the box).

Korean suite (2026-11-25, 19:2x–19:4x KST): mock oracle / reference 30/30 (100%), wrong 0/30 (1.1%), naive 0/30. No-LLM `pi-retrieval`:
`kr-pi-retrieval` 15/30 (69.4%, 61/85 facts) with only Korean product-name extraction; `kr-pi-retrieval-v3` 26/30 (94.2%, 80/85) after
generic adapter fixes (specs fetched for the asked SKU instead of the buy page's default SKU, so S26+/S26 FE questions no longer get
S26 specs; question-term routing for Korean words; in-the-box, monthly price and badge dates in the dump; trade-in/discount offers
listed before accessory combos). The same adapter on the US suite: 7/10, 86.7% (was 82.5%). Remaining kr misses need reasoning, not
data: price gaps (k10, k25), picking the cheapest of four (k14), and inferring "no 3.5 mm jack" from "Earjack: USB Type-C" (k17).

## Repository notes

- `ground-truth/raw/`, `raw-kr/`, `raw-jp/`, `raw-cn/`, `raw-ca/` and `raw-de/` are git-ignored because they are verbatim Samsung page content. `bun run validate`
  skips the `evidence_file` existence check when they are absent. Regenerate them with `bun run refresh -- --write` (us) and
  `bun run snapshot:kr` (kr; about 75 paced requests). The `evidence` quotes in the task files stay in the repo.
- `runs/` is git-ignored; `results/` keeps the summary reports from the runs made while building the benchmark.
- `PI_SAMSUNG_DIR` can point the `pi-retrieval` / `pi-durable` adapters at another checkout of the library; by default they import the workspace package `pi-durable-samsung`.

### Measured: before and after (Upstage solar-mini-4-5-preview, 2026-11-25)

Same model, same tasks and ground truth, `--no-judge`. "before" is the runner at b314f03 (sequential, one cache shared by the whole run).

| run | tasks | wall | tokens (in+out) | pass | mean score |
|---|---|---|---|---|---|
| before, US | 10 | 314.4 s | 441,535 | 9/10 | 94.9% |
| after, US, concurrency 1, cache `run` | 10 | 236.8 s | 330,637 | 8/10 (1 unanswered, recorded as error) | 82.0% |
| after, US, concurrency 4, cache `task` | 10 | 75.0 s | 272,531 | 9/10 | 94.9% |
| before, KR | 30 | 574.7 s | 757,490 | 28/30 | 96.4% |
| after, KR, concurrency 4, cache `task` | 30 | 126.3 s | 750,179 | 28/30 | 97.2% |
| after, US x3 repeats | 30 | 160.3 s | 957,227 | 24/30 | 84.0% (95% 58.9-100), per-repeat 82.2 / 94.9 / 74.9 |
| after, KR x3 repeats | 90 | 342.8 s | 2,391,155 | 86/90 | 96.6% (95% 92.6-100), per-repeat 94.7 / 97.5 / 97.5 |

What it shows: wall time drops 4.2x (US) and 4.5x (KR) at the same accuracy; a single US run swings from 74.9% to 94.9% between repeats, so "9/10 vs 8/10" from one run is noise. Token totals differ between runs because the model's tool loops differ, not because of the harness. Samsung requests peaked at 4 in flight with no 403/429 penalty.
