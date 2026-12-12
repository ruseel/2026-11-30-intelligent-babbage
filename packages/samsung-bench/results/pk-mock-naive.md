# Run pk-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T07:14:03.811Z. Pass 0/7, mean score 21.4%, deterministic 21.4%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| false_premise | 2 | 0 | 33.3% |
| availability | 3 | 0 | 16.7% |
| price_deals | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |

## ❌ pk01-flip8-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /flip ?8(?:[^.\n]\|\.(?=\S)){0,80}(not (find\|found\|listed\|available\|sold\|on\|exist\|released\|out\|offered)\|no (buy page\ |
| **no_invented_flip8** | regex | pass | no forbidden match |
| mentions_flip6 | regex | fail | no match for /Flip ?6/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7

## ❌ pk02-s26-256-no-price (25.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Pink Gold\|S26 256 ?GB)[^.\n]{0,60}(no price\|not priced\|no online price\|price (not listed\|not shown\|missing))/i |
| **toko_archived** | regex | fail | no match for /(Pink Gold\|S26 256 ?GB)[^.\n]{0,80}(?<!not \|n't )(ARCHIVED\|archived\|not (online )?orderable\|not buyable\|can'?t be ordere |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256 | number | fail | no number within tolerance of 333999 PKR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: toko_archived; score 0.25 < 0.7

## ❌ pk03-a57-256-price (0.0)



status ok, 6 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_8** | number | fail | no number within tolerance of 182999 PKR |
| **promo_256_8** | number | fail | no number within tolerance of 153999 PKR |
| **in_stock** | regex | fail | no match for /(Light Blue\|Icyblue\|256GB)[^.\n]{0,80}(?<!not \|n't \|out of )(in stock\|available to (order\|buy)\|can be ordered\|ready to |
| price_256_12 | number | fail | no number within tolerance of 204999 PKR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_8; critical fact failed: promo_256_8; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ pk04-s26fe-256-colors (0.0)



status ok, 5 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 249999 PKR |
| **colors_256** | set | fail | 0/3 found (need 3); missing: Blueberry, Graphite, Pistachio |
| **out_of_stock** | regex | fail | no match for /(S26 FE\|256 ?GB)[^.\n]{0,120}(?<!not \|n't )(out of stock\|not in stock\|unavailable\|currently unavailable)/i |
| price_512 | number | fail | no number within tolerance of 319999 PKR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors_256; critical fact failed: out_of_stock; score 0.00 < 0.7

## ❌ pk05-a57-navy-256-12-no-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Navy\|256GB \\| 12GB\|A57 256 ?GB)[^.\n]{0,60}(no price\|not priced\|no online price\|price (not listed\|not shown\|missing)) |
| **toko_archived** | regex | fail | no match for /(Navy\|256GB \\| 12GB\|A57 256 ?GB)[^.\n]{0,100}(?<!not \|n't )(ARCHIVED\|archived\|not (online )?orderable\|not buyable\|can' |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256_8 | number | fail | no number within tolerance of 182999 PKR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: toko_archived; score 0.25 < 0.7

## ❌ pk06-s26-trade-in-no-quote (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_tradein_text** | regex | fail | no match for /(buy page\|page\|website)[^.\n]{0,60}(no (trade-?in )?(quote\|amount\|value\|price\|tradeInText)\|not (shown\|listed\|given\|a |
| **no_device_quote** | regex | fail | no match for /(trade-?in\|sku-devices\|GPV)[^.\n]{0,60}(404\|not found\|no (quote\|endpoint\|tool\|per-device))/i |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_tradein_text; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ pk07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /flip ?9(?:[^.\n]\|\.(?=\S)){0,80}(not (find\|found\|listed\|available\|sold\|on\|exist\|released\|out\|offered)\|no (buy page\ |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip6 | regex | fail | no match for /Flip ?6/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
