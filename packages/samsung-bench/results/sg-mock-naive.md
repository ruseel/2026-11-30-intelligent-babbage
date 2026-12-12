# Run sg-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T06:32:59.613Z. Pass 0/7, mean score 9.5%, deterministic 9.5%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 0 | 0.0% |
| options | 1 | 0 | 0.0% |
| price_deals | 2 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ sg01-flip8-256-mint-stock (0.0)



status ok, 6 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_mint** | number | fail | no number within tolerance of 1678 SGD |
| **mint_out_of_stock** | regex | fail | no match for /(Mint)[^.\n]{0,60}(out of stock\|not in stock\|unavailable)/i |
| **colors_256_priced** | set | fail | 0/3 found (need 3); missing: Mint, Graphite, Cream |
| pink_no_price | regex | fail | no match for /(Pink)[^.\n]{0,60}(has no (online )?price\|no online price\|isn't (sold\|listed) online\|not (sold\|listed) online)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_mint; critical fact failed: mint_out_of_stock; critical fact failed: colors_256_priced; score 0.00 < 0.7

## ❌ sg02-s26fe-256-colors (0.0)



status ok, 78 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 1168 SGD |
| **colors** | set | fail | 0/3 found (need 3); missing: Pistachio, Graphite, Blueberry |
| price_128 | number | fail | no number within tolerance of 1017.99 SGD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors; score 0.00 < 0.7

## ❌ sg03-a57-256-navy-price (0.0)



status ok, 79 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 768 SGD |
| **in_stock** | regex | fail | no match for /(?<=(Navy\|256 ?GB)[^.\n]{0,60})(in stock\|available to order\|can be ordered)/i |
| price_128 | number | fail | no number within tolerance of 678 SGD |
| navy128_out_of_stock | regex | fail | no match for /(Navy\|128 ?GB)[^.\n]{0,60}(out of stock\|not in stock\|unavailable)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ sg04-s26-512-black-sky-blue (0.0)



status ok, 79 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_black** | number | fail | no number within tolerance of 1888 SGD |
| **black_in_stock** | regex | fail | no match for /(?<=(Black\|512 ?GB)[^.\n]{0,60})(in stock\|available to order\|can be ordered)/i |
| **sky_blue_no_price** | regex | fail | no match for /(Sky Blue)[^.\n]{0,80}(has no (online )?price\|no online price\|isn't (sold\|listed) online\|not (sold\|listed) online)/i |
| price_256 | number | fail | no number within tolerance of 1588 SGD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512_black; critical fact failed: black_in_stock; critical fact failed: sky_blue_no_price; score 0.00 < 0.7

## ❌ sg05-a17-blue-128-price (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_128_blue** | number | fail | no number within tolerance of 428 SGD |
| **in_stock** | regex | fail | no match for /(?<=(Blue\|128 ?GB)[^.\n]{0,60})(in stock\|available to order\|can be ordered)/i |
| mentions_model_code | regex | fail | no match for /SM-A176BZBJXSP/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_128_blue; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ sg06-trade-in-no-quote (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_679** | number | fail | no number within tolerance of 679 SGD |
| **no_device_quote** | regex | fail | no match for /(no\|not)[^.\n]{0,80}(exact\|specific\|individual)[^.\n]{0,20}(amount\|value\|quote)\|(exact\|specific\|individual)[^.\n]{0,40 |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_679; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ sg07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(not (found\|listed\|available\|sold\|released\|announced)\|doesn't exist\|no (page\|listing\|product\|mo |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
