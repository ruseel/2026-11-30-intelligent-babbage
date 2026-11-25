# samsung-bench results

Generated 2026-11-25T10:41:01.096Z (UTC). 40 tasks. Per-run detail: `results/<runId>.md`; raw grades: `runs/<runId>/grades.json`.

| run | suite | adapter | judge | pass | mean score | deterministic | judge score | facts | stale skipped | errors/timeouts | median latency |
|---|---|---|---|---|---|---|---|---|---|---|---|
| all-mock-reference | all | `mock:reference` | off | 40/40 | 100.0% | 100.0% | n/a | 129/129 | 0 | 0/0 | 0 ms |
| kr-mock-oracle | kr | `mock:oracle` | off | 30/30 | 100.0% | 100.0% | n/a | 85/85 | 0 | 0/0 | 0 ms |
| kr-mock-reference | kr | `mock:reference` | off | 30/30 | 100.0% | 100.0% | n/a | 85/85 | 0 | 0/0 | 0 ms |
| mock-oracle | us | `mock:oracle` | off | 10/10 | 100.0% | 100.0% | n/a | 44/44 | 0 | 0/0 | 1 ms |
| mock-reference | us | `mock:reference` | off | 10/10 | 100.0% | 100.0% | n/a | 44/44 | 0 | 0/0 | 0 ms |
| kr-pi-retrieval-v3 | kr | `pi-retrieval` | off | 26/30 | 94.2% | 94.2% | n/a | 80/85 | 0 | 0/0 | 1957 ms |
| pi-retrieval-ko-adapter | us | `pi-retrieval` | off | 7/10 | 86.7% | 86.7% | n/a | 39/44 | 0 | 0/0 | 2360 ms |
| pi-retrieval-filters | us | `pi-retrieval` | off | 7/10 | 82.5% | 82.5% | n/a | 37/44 | 0 | 0/0 | 2501 ms |
| kr-pi-retrieval | kr | `pi-retrieval` | off | 15/30 | 69.4% | 69.4% | n/a | 61/85 | 0 | 0/0 | 2575 ms |
| pi-retrieval-diag-extraction | us | `module:/tmp/pi-retrieval-diag.ts` | off | 1/3 | 68.9% | 68.9% | n/a | 11/15 | 0 | 0/0 | 13414 ms |
| pi-retrieval | us | `pi-retrieval` | off | 4/10 | 57.4% | 57.4% | n/a | 23/44 | 0 | 0/0 | 2797 ms |
| kr-mock-wrong | kr | `mock:wrong` | off | 0/30 | 1.1% | 1.1% | n/a | 1/85 | 0 | 0/0 | 0 ms |
| mock-wrong | us | `mock:wrong` | off | 0/10 | 0.8% | 0.8% | n/a | 1/44 | 0 | 0/0 | 0 ms |
| kr-mock-naive | kr | `mock:naive` | off | 0/30 | 0.0% | 0.0% | n/a | 0/85 | 0 | 0/0 | 0 ms |
| mock-naive | us | `mock:naive` | off | 0/10 | 0.0% | 0.0% | n/a | 0/44 | 0 | 0/0 | 0 ms |

## Per-task scores

| task | category | all-mock-reference | kr-mock-naive | kr-mock-oracle | kr-mock-reference | kr-mock-wrong | kr-pi-retrieval | kr-pi-retrieval-v3 | mock-naive | mock-oracle | mock-reference | mock-wrong | pi-retrieval | pi-retrieval-diag-extraction | pi-retrieval-filters | pi-retrieval-ko-adapter |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| q01-s26-ultra-camera-zoom | specs | ✅ 100 | - | - | - | - | - | - | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 100 | - | ✅ 100 | ✅ 100 |
| q02-s26-256gb-price | price_deals | ✅ 100 | - | - | - | - | - | - | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 80 | - | ✅ 100 | ✅ 100 |
| q03-a57-water-battery | specs | ✅ 100 | - | - | - | - | - | - | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 29 | - | ✅ 100 | ✅ 100 |
| q04-fold8-ultra-options-spen | options | ✅ 100 | - | - | - | - | - | - | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 50 | - | ✅ 100 | ✅ 100 |
| q05-s26-ultra-512-availability | availability | ✅ 100 | - | - | - | - | - | - | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 100 | - | ❌ 60 | ❌ 60 |
| q06-flip8-reviews | reviews | ✅ 100 | - | - | - | - | - | - | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 100 | - | ✅ 100 | ✅ 100 |
| q07-s26-series-screen-sizes | spec_comparison | ✅ 100 | - | - | - | - | - | - | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 33 | ❌ 67 | ❌ 33 | ❌ 67 |
| q08-s-pen-cheapest | price_deals | ✅ 100 | - | - | - | - | - | - | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 40 | ❌ 40 | ❌ 40 | ❌ 40 |
| q09-s26plus-vs-ultra-camera-battery | spec_comparison | ✅ 100 | - | - | - | - | - | - | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 8 | ❌ 42 | ✅ 100 | ✅ 92 | ✅ 100 |
| q10-fold8-trade-in | trade_in | ✅ 100 | - | - | - | - | - | - | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 0 | - | ✅ 100 | ✅ 100 |
| k01-s26-512-price-bf | price_deals | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 75 | ✅ 100 | - | - | - | - | - | - | - | - |
| k02-a57-screen-weight | accessibility | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | - | - | - | - | - | - | - | - |
| k03-a37-price-trade-in | trade_in | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | - | - | - | - | - | - | - | - |
| k04-s26fe-camera | specs | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 67 | ✅ 100 | - | - | - | - | - | - | - | - |
| k05-flip8-water | water_resistance | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | - | - | - | - | - | - | - | - |
| k06-s26-security-updates | specs | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 0 | ✅ 100 | - | - | - | - | - | - | - | - |
| k07-s26u-video | specs | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | - | - | - | - | - | - | - | - |
| k08-a27-ip-price | water_resistance | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | - | - | - | - | - | - | - | - |
| k09-fold8u-1tb-price | price_deals | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | - | - | - | - | - | - | - | - |
| k10-s26plus-vs-ultra-price | price_deals | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 67 | ❌ 67 | - | - | - | - | - | - | - | - |
| k11-fold8-screen-battery | specs | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | - | - | - | - | - | - | - | - |
| k12-s26u-privacy-display | faq | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 0 | ✅ 100 | - | - | - | - | - | - | - | - |
| k13-fold8u-camera | specs | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | - | - | - | - | - | - | - | - |
| k14-cheapest-a-series | price_deals | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 50 | ❌ 50 | - | - | - | - | - | - | - | - |
| k15-s26u-trade-in | trade_in | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 67 | ✅ 100 | - | - | - | - | - | - | - | - |
| k16-flip8-colors | options | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | - | - | - | - | - | - | - | - |
| k17-s26plus-earjack-bt | specs | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 0 | ❌ 67 | - | - | - | - | - | - | - | - |
| k18-fold8-reviews | reviews | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | - | - | - | - | - | - | - | - |
| k19-s26-vs-fe | spec_comparison | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 83 | ✅ 100 | - | - | - | - | - | - | - | - |
| k20-s26-ios-transfer | faq | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 0 | ✅ 100 | - | - | - | - | - | - | - | - |
| k21-fold8-in-box | faq | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 0 | ✅ 100 | - | - | - | - | - | - | - | - |
| k22-a37-vs-a57-durability | spec_comparison | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 25 | ✅ 75 | - | - | - | - | - | - | - | - |
| k23-flip8-cameras | specs | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | - | - | - | - | - | - | - | - |
| k24-s26-weight-size | accessibility | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 50 | ✅ 100 | - | - | - | - | - | - | - | - |
| k25-fold8-vs-ultra-price | price_deals | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 67 | ❌ 67 | - | - | - | - | - | - | - | - |
| k26-fold8u-screens-thickness | specs | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 67 | ✅ 100 | - | - | - | - | - | - | - | - |
| k27-flip8-stock-delivery | availability | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | - | - | - | - | - | - | - | - |
| k28-a57-bf-price | price_deals | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | - | - | - | - | - | - | - | - |
| k29-s26u-storage-ram | options | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 33 | ✅ 100 | ✅ 100 | - | - | - | - | - | - | - | - |
| k30-s26fe-colors-monthly | options | ✅ 100 | ❌ 0 | ✅ 100 | ✅ 100 | ❌ 0 | ❌ 67 | ✅ 100 | - | - | - | - | - | - | - | - |

## Ground truth status

| task | verified facts | unverified | volatile | fetched (UTC) |
|---|---|---|---|---|
| q01-s26-ultra-camera-zoom | 5 | 0 | 0 | 2026-11-25T00:09:19Z |
| q02-s26-256gb-price | 3 | 0 | 3 | 2026-11-25T00:09:20Z |
| q03-a57-water-battery | 4 | 0 | 0 | 2026-11-25T00:09:21Z |
| q04-fold8-ultra-options-spen | 4 | 0 | 0 | 2026-11-25T00:09:22Z … 2026-11-25T00:09:24Z |
| q05-s26-ultra-512-availability | 3 | 0 | 3 | 2026-11-25T00:09:25Z |
| q06-flip8-reviews | 4 | 0 | 4 | 2026-11-24T23:54:00Z … 2026-11-25T00:09:26Z |
| q07-s26-series-screen-sizes | 5 | 0 | 0 | 2026-11-24T23:56:19Z … 2026-11-25T00:09:19Z |
| q08-s-pen-cheapest | 3 | others_no_spen | 2 | 2026-11-24T23:56:19Z … 2026-11-25T00:09:25Z |
| q09-s26plus-vs-ultra-camera-battery | 7 | 0 | 0 | 2026-11-25T00:09:19Z |
| q10-fold8-trade-in | 6 | not_combinable | 4 | 2026-11-24T23:56:00Z … 2026-11-25T00:09:27Z |
| k01-s26-512-price-bf | 4 | 0 | 4 | 2026-11-25T10:17:39Z |
| k02-a57-screen-weight | 2 | 0 | 0 | 2026-11-25T10:20:37.383Z |
| k03-a37-price-trade-in | 3 | 0 | 3 | 2026-11-25T10:21:02Z … 2026-11-25T10:21:12.007Z |
| k04-s26fe-camera | 3 | 0 | 0 | 2026-11-25T10:23:01.182Z |
| k05-flip8-water | 2 | 0 | 0 | 2026-11-25T10:20:18.432Z … 2026-11-25T10:20:22.997Z |
| k06-s26-security-updates | 1 | 0 | 0 | 2026-11-25T10:17:43.340Z |
| k07-s26u-video | 3 | 0 | 0 | 2026-11-25T10:18:42.377Z |
| k08-a27-ip-price | 2 | 0 | 1 | 2026-11-25T10:21:30Z … 2026-11-25T10:21:42.756Z |
| k09-fold8u-1tb-price | 3 | 0 | 3 | 2026-11-25T10:19:35Z |
| k10-s26plus-vs-ultra-price | 3 | 0 | 3 | 2026-11-25T10:17:39Z … 2026-11-25T10:18:39Z |
| k11-fold8-screen-battery | 3 | 0 | 0 | 2026-11-25T10:19:11.099Z |
| k12-s26u-privacy-display | 2 | 0 | 0 | 2026-11-25T10:18:57.266Z |
| k13-fold8u-camera | 4 | 0 | 0 | 2026-11-25T10:19:38.615Z |
| k14-cheapest-a-series | 2 | 0 | 2 | 2026-11-25T10:21:57Z |
| k15-s26u-trade-in | 3 | 0 | 3 | 2026-11-25T10:18:49.285Z |
| k16-flip8-colors | 2 | 0 | 0 | 2026-11-25T10:20:05Z … 2026-11-25T10:20:22.997Z |
| k17-s26plus-earjack-bt | 3 | 0 | 0 | 2026-11-25T10:22:54.617Z |
| k18-fold8-reviews | 3 | 0 | 3 | 2026-11-25T10:19:29.343Z |
| k19-s26-vs-fe | 6 | 0 | 2 | 2026-11-25T10:17:39Z … 2026-11-25T10:23:01.182Z |
| k20-s26-ios-transfer | 3 | 0 | 0 | 2026-11-25T10:17:59.609Z |
| k21-fold8-in-box | 2 | 0 | 0 | 2026-11-25T10:19:14.151Z |
| k22-a37-vs-a57-durability | 4 | 0 | 0 | 2026-11-25T10:20:46.236Z … 2026-11-25T10:21:14.509Z |
| k23-flip8-cameras | 3 | 0 | 0 | 2026-11-25T10:20:09.210Z |
| k24-s26-weight-size | 2 | 0 | 0 | 2026-11-25T10:17:43.340Z |
| k25-fold8-vs-ultra-price | 3 | 0 | 3 | 2026-11-25T10:19:08Z … 2026-11-25T10:19:35Z |
| k26-fold8u-screens-thickness | 3 | 0 | 0 | 2026-11-25T10:19:38.615Z |
| k27-flip8-stock-delivery | 2 | 0 | 2 | 2026-11-25T10:20:05Z |
| k28-a57-bf-price | 3 | 0 | 3 | 2026-11-25T10:20:34Z |
| k29-s26u-storage-ram | 3 | 0 | 0 | 2026-11-25T10:18:39Z … 2026-11-25T10:18:57.266Z |
| k30-s26fe-colors-monthly | 3 | 0 | 2 | 2026-11-25T10:17:39Z … 2026-11-25T10:18:27.438Z |
