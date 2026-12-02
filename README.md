# pi-durable-samsung

A [pi-durable](https://www.npmjs.com/package/@earendil-works/pi-durable) **codemode library** that lets an agent answer questions about
Samsung products sold on **samsung.com/us** (focus: Galaxy phones, buy pages), plus **samsung-bench**, a persona-grounded QA
benchmark for such agents.

> Not affiliated with, endorsed by, or sponsored by Samsung. The samsung.com endpoints used here are **undocumented** and can
> change or be rate-limited (Akamai) without notice. All Samsung content (prices, specs, copy, images) belongs to Samsung.
> This repo does not redistribute raw Samsung page captures, only small trimmed test fixtures.

## Layout

```
packages/
  pi-durable-samsung/   the library: a pi-durable Extension with 11 tools in the `samsung` namespace
                        (samsung_search, _get_product, _get_specs, _get_features, _get_offers, _get_reviews, _get_faq,
                        _get_device_facts, _get_footnotes, _get_trade_in, _compare). Scripts call `await tools.samsung_*(...)`.
    src/                api client + endpoint builders, types modeled from real responses, service (merge/normalize), extension
    test/               offline tests against trimmed fixtures in test/fixtures
    research/           ANALYSIS.md (endpoints and UI mapping), FILTERING.md (the page's own filters), codemode-declarations.md
  samsung-bench/        the benchmark: us suite (10 tasks), kr suite (30 Korean-persona tasks), checks, grader, LLM judge, adapters
```

`bb/` holds a Clojure (babashka) runner for the eval suite through `pi --mode rpc`: `bb eval --suite kr`, `bb ask --task k01`,
`bb test`. See [bb/README.md](bb/README.md).

## Quickstart

Node >= 22.6 (TypeScript runs through `--experimental-strip-types`; no build step).

```sh
npm install
npm run verify         # typecheck (all workspaces, including core adapters) + offline tests + task validation
npm run typecheck      # tsc only
npm test               # offline unit tests only
npm run validate       # benchmark task sanity checks (offline)
npm run build          # alias of typecheck (nothing is emitted)
```

Live check of the library (3 requests to samsung.com; run sparingly):

```sh
npm run live
```

## Running the benchmark

```sh
npm run bench:mock                              # offline mock adapters, us + kr, end to end
npm run bench:us -- --adapter pi-retrieval --concurrency 1   # library only, no LLM (network)
npm run bench:kr -- --adapter pi-retrieval --concurrency 1 --no-judge
cp .env.example .env                             # then export the variables for a real agent run:
PI_PROVIDER=openai PI_MODEL_ID=<model> OPENAI_API_KEY=... \
  npm run bench -w samsung-bench -- --suite all --adapter pi-durable --concurrency 1
cat packages/samsung-bench/results/report.md
```

See `packages/samsung-bench/README.md` for the task format, grading, adapters and the Korean suite. Price, stock and delivery
facts are volatile (the grader skips ones older than `GT_MAX_AGE_DAYS`); refresh them with `npm run refresh -- --write`.

## Not in this repo (regenerate locally)

- Raw Samsung captures: `packages/pi-durable-samsung/research/{live,samples,raw,filtering,bundles*}` and
  `packages/samsung-bench/ground-truth/{raw,raw-kr}`. `npm run validate` and the tests do not need them.
  Regenerate ground truth with `npm run refresh -- --write` (us) or `npm run snapshot:kr -w samsung-bench` (kr).
- Benchmark `runs/` outputs (transcripts); `results/` keeps summary reports.

## Data attribution

Personas come from NVIDIA's [Nemotron-Personas-USA](https://huggingface.co/datasets/nvidia/Nemotron-Personas-USA) and
[Nemotron-Personas-Korea](https://huggingface.co/datasets/nvidia/Nemotron-Personas-Korea) datasets, licensed
**CC BY 4.0** (c) NVIDIA. The persona fields in `personas/*.json` are excerpts of those datasets; questions were written by us for each sampled persona.
