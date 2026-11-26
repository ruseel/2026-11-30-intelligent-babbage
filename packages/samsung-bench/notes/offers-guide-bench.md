# OfferGuide bench (2026-11-26 KST)

TED's `getOfferGuide` applied on top of `e51b008`, plus a bench-adapter retry for transient Upstage HTML 403/429/5xx (those blips were ending tasks as empty/`unanswered` and measuring provider availability instead of the agent). Live model: `solar-mini-4-5-preview`, codemode. Judge off. Cache scope `task`.

## Scores and tokens

| run | suite | pass | mean score | input tok | output tok | wall | notes |
|---|---|---:|---:|---:|---:|---:|---|
| fast-after-us-c4 | us ×1 | 9/10 | 94.9% | 260,204 | 12,327 | 75 s | previous baseline (no model retry, no guide) |
| offers3-us | us ×1 | 9/10 | 94.9% | 341,444 | 12,206 | 58 s | final guide wording; same fail (q05 delivery date drift) |
| offers2-us | us ×1 | 9/10 | 94.9% | 326,428 | 12,094 | 71 s | earlier guide wording, same score |
| fast-rep-us | us ×3 | 24/30 | 84.0% (CI 58.9–100) | 922,049 | 35,178 | 160 s | previous; 3 errors; q05 always fail |
| offers3-rep-us | us ×3 | 26/30 | 91.1% (CI 75–100) | 967,626 | 30,230 | 163 s | 1 error; q05 always fail; q06 flaky |
| offers2-rep-us | us ×3 | 27/30 | 94.6% (CI 93.1–96.0) | 805,655 | 33,742 | 140 s | 0 errors; only q05 failed |
| fast-after-kr-c4 | kr ×1 | 28/30 | 97.2% | 719,824 | 30,355 | 126 s | previous baseline |
| offers2-kr | kr ×1 | 28/30 | 96.4% | 729,184 | 27,100 | 116 s | first clean guide run; not distinguishable from baseline |
| offers3-kr / offers4-kr | kr ×1 | 24/30, 23/30 | 87.2%, 81.9% | — | — | — | later the same day; model 403s, one timeout, turn-limit / direct-tool misuse. Not a fair quality comparison. |
| fast-rep-kr | kr ×3 | 86/90 | 96.6% (CI 92.6–100) | 2,300,624 | 90,531 | 343 s | previous |
| offers4-rep-kr | kr ×2 | 49/60 | 86.2% | 1,647,418 | 50,680 | 177 s | guide + retry, later in the day |
| base-ab-rep-kr | kr ×2 | 44/60 | 80.0% | 1,585,294 | 52,223 | 524 s | same retry adapter, library frozen at `e51b008` (no guide), same later window |

Paired bootstrap (95%):

- us ×1 `fast-after-us-c4` vs `offers3-us`: 0.0 pts, noise.
- kr ×1 `fast-after-kr-c4` vs `offers2-kr`: 0.8 pts, noise.
- us ×3 `fast-rep-us` vs `offers3-rep-us`: −7.1 pts score (differs; pass-rate interval includes 0). Confounded with the new model-API retry (the old ×3 run had 3 empty-answer errors).
- kr ×2, same retry, later window: `base-ab-rep-kr` vs `offers4-rep-kr`: −6.3 pts, noise.

Input tokens on a clean us ×1 run went up (~260k → 326–341k). The OfferGuide output schema is larger than the old offer list, so every question pays more in the tool declarations, not only benefit questions. `research/codemode-declarations.md` grew from 12,127 to 15,048 bytes.

## S26 benefit question

`scripts/ask.ts "갤럭시 S26 지금 혜택 뭐야?" --n 3` (final wording, ~09:30 KST). All three answers finished. Dates and amounts traced to `get_product` / `get_offers` (list prices $999.99 / $1,199.99 come from the product variants; add-on figures from the guide). All three:

- put the $150 no-trade-in discount on 2026-11-26 (US Eastern), not the UTC 11/27 date
- treated trade-in (up to $570) and the $150 cut as choose-one
- priced Buds4 Pro as $175 vs $179.99 standalone (save $4.99), not $74.99 vs list
- put the $200 HHPLAG / $20 FTOapp offers in a conditional group and said they are not added on top of the public offers
- mentioned S26 FE and S26+ as separate models

Residual wording nits (not amount inventions): one answer said the 11/26 cutoff was “tomorrow”; another labeled the already-discounted $849.99 as a Black Friday price (a badge on the product, not an extra $150). The watch-bundle total still does not equal the sum of its parts; the guide tells the model not to add the parts up, and the answers used the bundle totals.
