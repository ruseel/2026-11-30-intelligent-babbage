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
                        _get_device_facts, _get_footnotes, _get_trade_in, _get_galaxy_card, _compare). Scripts call `await tools.samsung_*(...)`.
    src/                api client + endpoint builders, types modeled from real responses, service (merge/normalize), extension
    test/               offline tests against trimmed fixtures in test/fixtures
    research/           ANALYSIS.md (endpoints and UI mapping), FILTERING.md (the page's own filters), codemode-declarations.md
  samsung-bench/        the benchmark: us suite (46 tasks), kr suite (35 Korean-persona tasks), spec suite (7 spec-threshold filtering tasks, exact-set + codemode-trace grading), checks, grader, LLM judge, adapters
```

## Quickstart

Node >= 22.8 (TypeScript runs through `--experimental-strip-types`; no build step) and Bun 1.4.4
(`packageManager` in the root `package.json`) for installs and scripts.

```sh
bun install
bun run verify         # typecheck (all workspaces, including core adapters) + offline tests + task validation
bun run typecheck      # tsc only
bun run test           # offline unit tests only
bun run validate       # benchmark task sanity checks (offline)
bun run build          # alias of typecheck (nothing is emitted)
```

Live check of the library (3 requests to samsung.com; run sparingly):

```sh
bun run live
```

## Running the benchmark

```sh
bun run bench:mock                              # offline mock adapters, us + kr, end to end
bun run bench:us -- --adapter pi-retrieval --concurrency 1   # library only, no LLM (network)
bun run bench:kr -- --adapter pi-retrieval --concurrency 1 --no-judge
cp .env.example .env                             # then export the variables for a real agent run:
PI_PROVIDER=openai PI_MODEL_ID=<model> OPENAI_API_KEY=... \
  bun run --filter samsung-bench bench -- --suite all --adapter pi-durable --concurrency 1
cat packages/samsung-bench/results/report.md
```

See `packages/samsung-bench/README.md` for the task format, grading, adapters and the Korean suite. Price, stock and delivery
facts are volatile (the grader skips ones older than `GT_MAX_AGE_DAYS`); refresh them with `bun run refresh -- --write`.

## Not in this repo (regenerate locally)

- Raw Samsung captures: `packages/pi-durable-samsung/research/{live,samples,raw,filtering,bundles*}` and
  `packages/samsung-bench/ground-truth/{raw,raw-kr}`. `bun run validate` and the tests do not need them.
  Regenerate ground truth with `bun run refresh -- --write` (us) or `bun run --filter samsung-bench snapshot:kr` (kr).
- Benchmark `runs/` outputs (transcripts); `results/` keeps summary reports.

## Data attribution

Personas come from NVIDIA's [Nemotron-Personas-USA](https://huggingface.co/datasets/nvidia/Nemotron-Personas-USA) and
[Nemotron-Personas-Korea](https://huggingface.co/datasets/nvidia/Nemotron-Personas-Korea) datasets, licensed
**CC BY 4.0** (c) NVIDIA. The persona fields in `personas/*.json` are excerpts of those datasets; questions were written by us for each sampled persona.
