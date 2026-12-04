# Ground truth manifest

> The `raw/` and `raw-kr/` files this manifest lists are verbatim Samsung content and are **not committed** to the repository (git-ignored).
> Regenerate with `npm run refresh -- --write` (us) and `npm run snapshot:kr` (kr). The task files keep the `evidence` quotes.

All values come from live samsung.com/us pages. The first capture was 2026-11-24/25 (UTC; 08:48–09:10 KST on 2026-11-25).
Volatile prices, delivery dates, review counts and offers were re-collected on 2026-12-03T03:09Z with `npm run refresh -- --write --suite all` (Cyber Week sale prices had ended; most phones are back at list). Each fact keeps its own `collectedAt`.
Nothing is invented: every verified fact in `tasks/*.json` has `source_url`, `fetched_at` (UTC), a verbatim `evidence`
string and an `evidence_file` in `raw/`.

## Sources and how they were read

| file in raw/ | source | method | fetched (UTC) |
|---|---|---|---|
| `next-data_galaxy-s26_buy.json` | /us/smartphones/galaxy-s26/buy/ (sells S26 FE, S26, S26+) | Node fetch, `__NEXT_DATA__` product list | 2026-11-25T00:09Z |
| `next-data_galaxy-s26-ultra_buy.json` | /us/smartphones/galaxy-s26-ultra/buy/ | same | 2026-11-25T00:09Z |
| `next-data_galaxy-z-fold8-ultra_buy.json` | /us/smartphones/galaxy-z-fold8-ultra/buy/ | same | 2026-11-25T00:09Z |
| `next-data_galaxy-z-flip8_buy.json` | /us/smartphones/galaxy-z-flip8/buy/ | same | 2026-11-25T00:09Z |
| `page-text_smartphones_galaxy-s26-ultra.txt` | /us/smartphones/galaxy-s26-ultra/ (S26 / S26+ / Ultra lineup specs) | Node fetch, tags stripped | 2026-11-25T00:09Z |
| `page-text_smartphones_galaxy-a57-5g.txt` | /us/smartphones/galaxy-a57-5g/ | same | 2026-11-25T00:09Z |
| `page-text_smartphones_galaxy-z-fold8-ultra.txt` | /us/smartphones/galaxy-z-fold8-ultra/ (FAQ: exclusive color, S Pen) | same | 2026-11-25T00:09Z |
| `page-text_trade-in.txt` | /us/trade-in/ (credit, promo footnotes, 15-day rule) | same | 2026-11-25T00:09Z |
| `page-text_audio-devices_soundbar_s-series-soundbars.txt` | /us/audio-devices/soundbar/s-series-soundbars/ (S-Series FAQ + ItemList; q19) | Node fetch, tags stripped | 2026-12-04T01:41Z |
| `page-text_samsung-card.txt` | /us/samsung-card/ (Galaxy Card fees, APR, issuer; q17) | Node fetch, tags stripped | 2026-12-03T03:03Z |
| `page-text_support_answer_ANS10013111.txt` | /us/support/answer/ANS10013111/ (Galaxy Card rewards, bonus, redemption; q16, q18) | same | 2026-12-03T03:03Z |
| `page-text_support_answer_ANS10013094.txt` | /us/support/answer/ANS10013094/ (Galaxy Card application, Samsung device; q18) | same | 2026-12-03T03:03Z |
| `webfetch_*` | the same pages, first pass | WebFetch (rendered markdown) while the box could not reach samsung.com | 2026-11-24T23:54–23:56Z |
| `next-data_galaxy-s26-ultra_buy_subset.json` | S26 Ultra buy page | copied read-only from `the library's local research/raw/ capture` (Sunny's capture) | 2026-11-24T23:48Z |

## Cross-checks and disagreements found

- **Z Fold8 Ultra storage.** The rendered page (WebFetch) showed only 256GB and 512GB tiles, but `__NEXT_DATA__` lists 1TB SKUs in
  all four colors with `stockFlag: "Y"` ($2,349.99, was $2,699.99). The structured data was used: storage = 256GB / 512GB / 1TB.
- **Z Flip8 reviews.** Rendered page and pi-durable-samsung (`initialReviewsData`): 4.8 / 802; JSON-LD and `__NEXT_DATA__` products[].reviews: 4.8465 / 775. Tolerances (±0.06, ±15%) accept both.
- **S26 Ultra reviews.** Rendered 19,518 vs `__NEXT_DATA__` 18,917 (different aggregation). Not graded.
- Prices from `__NEXT_DATA__` (SSR) matched the rendered prices and pi-durable-samsung's `ecom-data` prices for every graded SKU.

## Unverified (excluded from deterministic grading; shown to the judge as hints)

- q08 `others_no_spen`: that S26 / S26+ lack S Pen support. The pages fetched only show the S Pen with the Ultra; no explicit statement.
- q10 `not_combinable`: whether the $800 trade-in credit and the $350 Black Friday discount stack. The Fold8 Ultra landing says
  "up to $800 instant trade-in credit or $350 off without trade-in" (alternatives), but the Fold8 wording was not confirmed.

## Volatile facts (16)

Prices, list prices, savings, stock, the "Get it by Nov. 27" delivery estimate, ratings/review counts/recommend %, review
themes, the $800 trade-in maximum, the $350 promo and its 11/16/26–11/26/26 window. The Black Friday badge window on the buy pages
is 2026-11-16 to 2026-11-29. The grader skips volatile facts older than `GT_MAX_AGE_DAYS` (default 3): refresh first.

## Korean suite (tasks-kr/) — raw-kr/

Fetched 2026-11-25 10:17–10:22 UTC (19:17–19:22 KST) through pi-durable-samsung's `SamsungService` (the same code the agent's tools
run), sequentially with 2.5 s pacing (`scripts/snapshot-library.ts`), no Akamai blocks. One file per family × view
(`lib_<family>_<product|specs|features|offers|deviceFacts|faq|footnotes|reviews>.json`) for galaxy-s26 (also sells S26 FE and
S26+), s26-ultra, z-fold8, z-fold8-ultra, z-flip8, a57-5g, a37-5g, a27-5g, a17-5g, plus `trade-in.json` and SKU-specific specs
`lib_galaxy-s26-plus_specs.json` (SM-S947ULBAXAA) and `lib_galaxy-s26-fe-256_specs.json` (SM-S741ULGEXAA).
`scripts/build-tasks-kr.py` reads these and asserts each value; 85 facts, all verified, 34 volatile (prices, savings, monthly,
stock/delivery, ratings, trade-in credits, Black Friday dates). Source URLs: buy pages (product/offers/reviews/features), SKU
pages (specs), landing pages (FAQ JSON-LD), /us/trade-in/, and the buy pages' Compare data on
asset.ecom.samsung.com/public/configurator-pdp/ (validator allows that host).

Disagreements seen and avoided as graded facts:
- S26 / S26+ processor: landing FAQ says Exynos 2600, Compare JSON says Snapdragon 8 Elite Gen 5.
- S26 fast charge: FAQ "up to 55% in 30 min", Compare "up to 50%".
- Z Flip8 trade-in: Offer API max credit $630 and no-trade-in discount $200; /us/trade-in/ says "up to $400 … or $250 without trade-in".
- A37 5G video playback: Specs "up to 29 h", Compare "up to 25 h". The A37 buy-page footnote text names "Galaxy A57 5G … IP68".
- S26 Ultra / Fold8 Ultra Offer API also holds gated (non-public) duplicates with other amounts ($400); only public offers are used.
Volatile windows: Black Friday badge on buy pages to 2026-11-29 23:59 (S26+/A37: 11-30 00:00); no-trade-in instant
discounts end 2026-11-26 12:00 UTC (A27: 11-27). After that, expect k01, k03, k08–k10, k14, k15, k19, k25, k28, k30 to change.
Cross-check: `scripts/refresh-ground-truth.ts --suite kr` (dry run, 2026-11-25 10:40 UTC) re-read all 20 price bindings from the buy
pages' `__NEXT_DATA__` independently of the library: 20/20 "same". Those page captures are kept as `raw-kr/crosscheck_next-data_*.json`
(the refresh script writes raw/ even on a dry run; the US evidence files in raw/ were restored to their 00:09 UTC versions).
