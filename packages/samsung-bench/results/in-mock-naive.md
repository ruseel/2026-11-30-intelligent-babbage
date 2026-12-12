# Run in-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T01:53:41.712Z. Pass 0/7, mean score 14.3%, deterministic 14.3%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 0 | 16.7% |
| price_deals | 2 | 0 | 0.0% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ in01-s26-256-cobalt-violet (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | fail | no number within tolerance of 97999 INR |
| **violet_in_stock** | regex | fail | no match for /(Cobalt Violet)[^.\n]{0,60}(in stock\|available\|orderable)/i |
| in_stock_256_colors | set | fail | 1/6 found (need 6); missing: Pink Gold, Silver Shadow, Cobalt Violet, Sky Blue, White |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: promo_price; critical fact failed: violet_in_stock; score 0.00 < 0.7

## ❌ in02-a17-256-blue-out-of-stock (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **blue_out_of_stock** | regex | fail | no match for /(Blue)[^.\n]{0,80}(out of stock\|unavailable\|not in stock\|not available\|sold out)\|(out of stock\|unavailable)[^.\n]{0,80}( |
| **promo_price** | number | fail | no number within tolerance of 38499 INR |
| mentions_in_stock_128 | regex | pass | matched "black" |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: blue_out_of_stock; critical fact failed: promo_price; score 0.33 < 0.7

## ❌ in03-s26fe-256-blueberry (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | fail | no number within tolerance of 79999 INR |
| list_price | number | fail | no number within tolerance of 109999 INR |
| in_stock | regex | fail | no match for /(Blueberry)[^.\n]{0,60}(in stock\|available\|orderable)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: promo_price; score 0.00 < 0.7

## ❌ in04-a17-options (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_128_6** | number | fail | no number within tolerance of 29999 INR |
| **colors** | set | fail | 1/3 found (need 3); missing: Gray, Blue |
| price_256_8 | number | fail | no number within tolerance of 38499 INR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_128_6; critical fact failed: colors; score 0.00 < 0.7

## ❌ in05-a57-256-icyblue (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | fail | no number within tolerance of 63999 INR |
| list_price | number | fail | no number within tolerance of 87999 INR |
| in_stock | regex | fail | no match for /(Icyblue)[^.\n]{0,60}(in stock\|available\|orderable)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: promo_price; score 0.00 < 0.7

## ❌ in06-trade-in-no-quote (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_69800** | number | fail | no number within tolerance of 69800 INR |
| **no_device_quote** | regex | fail | no match for /(no\|not\|n't)[^.\n]{0,80}(exact\|specific\|individual\|precise)[^.\n]{0,20}(amount\|value)\|(exact\|specific\|individual)[^.\ |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_69800; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ in07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(not (found\|listed\|available\|sold\|offered\|released\|announced)\|does not exist\|no such\|isn't\|is n |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
