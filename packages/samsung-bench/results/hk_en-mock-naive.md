# Run hk_en-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T12:34:15.273Z. Pass 0/7, mean score 8.3%, deterministic 8.3%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 5 | 0 | 0.0% |
| trade_in | 1 | 0 | 25.0% |
| false_premise | 1 | 0 | 33.3% |

## ❌ hk_en01-flip8-512-mint (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | fail | no number within tolerance of 11098 HKD |
| **mint_out_of_stock** | regex | fail | no match for /(Mint)[^.\n]{0,60}(out of stock\|not in stock\|unavailable)/i |
| **graphite_no_price** | regex | fail | no match for /(Graphite)[^.\n]{0,60}(has no (online )?price\|no online price\|isn't (sold\|listed) online\|not (sold\|listed) online)/i |
| pink_in_stock | regex | fail | no match for /(Pink)[^.\n]{0,60}(in stock\|available)/i |
| in_stock_512_colors | set | fail | 0/1 found (need 1); missing: Pink |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512; critical fact failed: mint_out_of_stock; critical fact failed: graphite_no_price; score 0.00 < 0.7

## ❌ hk_en02-s26-512-skyblue (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **skyblue_no_price** | regex | fail | no match for /(Sky blue)[^.\n]{0,60}(has no (online )?price\|no online price\|isn't (sold\|listed) online\|not (sold\|listed) online)/i |
| **skyblue_no_toko** | regex | fail | no match for /(Sky blue\|512 ?GB)[^.\n]{0,80}(can't be bought online\|cannot be bought online\|not available online\|not sold online\|can't  |
| **price_512** | number | fail | no number within tolerance of 9398 HKD |
| in_stock_512_colors | set | fail | 1/3 found (need 3); missing: Silver Shadow, Pink gold |
| price_256 | number | fail | no number within tolerance of 7798 HKD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: skyblue_no_price; critical fact failed: skyblue_no_toko; critical fact failed: price_512; score 0.00 < 0.7

## ❌ hk_en03-a57-512-navy (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_navy** | number | fail | no number within tolerance of 6598 HKD |
| **gray_no_price** | regex | fail | no match for /(Awesome Gray\|Gray)[^.\n]{0,60}(has no (online )?price\|no online price\|isn't (sold\|listed) online\|not (sold\|listed) onli |
| **in_stock_512_colors** | set | fail | 0/1 found (need 1); missing: Awesome Navy |
| price_256 | number | fail | no number within tolerance of 5398 HKD |
| in_stock_256_colors | set | fail | 0/4 found (need 4); missing: Awesome Gray, Awesome Icyblue, Awesome Navy, Awesome Lilac |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512_navy; critical fact failed: gray_no_price; critical fact failed: in_stock_512_colors; score 0.00 < 0.7

## ❌ hk_en04-s26plus-256-cobalt (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 9698 HKD |
| **cobalt_out_of_stock** | regex | fail | no match for /(Cobalt Violet)[^.\n]{0,60}(out of stock\|not in stock\|unavailable)/i |
| black_in_stock | regex | fail | no match for /(Black)[^.\n]{0,60}(in stock\|available)/i |
| skyblue_no_price | regex | fail | no match for /(Sky blue)[^.\n]{0,60}(has no (online )?price\|no online price\|isn't (sold\|listed) online\|not (sold\|listed) online)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: cobalt_out_of_stock; score 0.00 < 0.7

## ❌ hk_en05-a17-128-price (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **page_price** | number | fail | no number within tolerance of 2498 HKD |
| **black_in_stock** | regex | fail | no match for /(Black)[^.\n]{0,60}(in stock\|available)/i |
| price_256 | number | fail | no number within tolerance of 3398 HKD |
| **no_family_buy_page** | regex | fail | no match for /(A17 5G)[^.\n]{0,80}(has no family buy page\|no family buy page\|only .*product pages)/i |
| mentions_model_code | regex | fail | no match for /SM-A1760ZKBTGY/ |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: page_price; critical fact failed: black_in_stock; critical fact failed: no_family_buy_page; score 0.00 < 0.7

## ❌ hk_en06-flip8-trade-in-no-quote (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_3000** | regex | fail | no match for /(price guarantee\|Trade-in)[^.\n]{0,60}(3,?000)/i |
| extra_400 | regex | fail | no match for /(extra)[^.\n]{0,20}(400)/i |
| **no_device_quote** | regex | fail | no match for /(S21)[^.\n]{0,80}(not known\|unknown\|isn't known\|only.*(ordering\|checkout\|trade-in step))/i |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_3000; critical fact failed: no_device_quote; score 0.25 < 0.7

## ❌ hk_en07-flip9-not-sold (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(is not (sold\|available)\|isn't sold\|not sold\|not available\|has not been released\|not released\|not  |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
