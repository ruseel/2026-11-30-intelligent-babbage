# Run eg-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T10:01:50.892Z. Pass 0/7, mean score 21.4%, deterministic 21.4%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| false_premise | 2 | 0 | 33.3% |
| availability | 3 | 0 | 16.7% |
| price_deals | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |

## ❌ eg01-flip8-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /flip ?8(?:[^.\n]\|\.(?=\S)){0,80}(not (find\|found\|listed\|available\|sold\|on\|exist\|released\|out\|offered)\|no (buy page\ |
| **no_invented_flip8** | regex | pass | no forbidden match |
| mentions_flip6 | regex | fail | no match for /Flip ?6/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7

## ❌ eg02-s26-256-no-price (25.0)



status ok, 83 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Cobalt Violet\|S26 256 ?GB)[^.\n]{0,60}(no price\|not priced\|no online price\|price (not listed\|not shown\|missing))/i |
| **toko_unknown** | regex | fail | no match for /(Cobalt Violet\|S26 256 ?GB)[^.\n]{0,80}(?<!not \|n't )(not listed\|no entry\|not carried\|not (online )?orderable\|not buyabl |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256 | number | fail | no number within tolerance of 57700 EGP |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: toko_unknown; score 0.25 < 0.7

## ❌ eg03-a57-256-price (0.0)



status ok, 83 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_8** | number | fail | no number within tolerance of 35060 EGP |
| **in_stock** | regex | fail | no match for /(Light Blue\|Icyblue\|256GB)[^.\n]{0,80}(?<!not \|n't \|out of )(in stock\|available to (order\|buy)\|can be ordered\|ready to |
| price_256_12 | number | fail | no number within tolerance of 39520 EGP |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_8; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ eg04-s26fe-256-colors (0.0)



status ok, 83 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 45950 EGP |
| **colors_256** | set | fail | 0/3 found (need 3); missing: Blueberry, Graphite, Pistachio |
| **in_stock** | regex | fail | no match for /(S26 FE\|256 ?GB)[^.\n]{0,120}(?<!not \|n't )(in stock\|available to (order\|buy)\|can be ordered\|ready to order)/i |
| price_512 | number | fail | no number within tolerance of 57500 EGP |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors_256; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ eg05-a57-navy-256-12-no-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Navy\|256GB \\| 12GB\|A57 256 ?GB)[^.\n]{0,60}(no price\|not priced\|no online price\|price (not listed\|not shown\|missing)) |
| **toko_unknown** | regex | fail | no match for /(Navy\|256GB \\| 12GB\|A57 256 ?GB)[^.\n]{0,100}(?<!not \|n't )(not listed\|no entry\|not carried\|not (online )?orderable\|no |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256_8 | number | fail | no number within tolerance of 35060 EGP |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: toko_unknown; score 0.25 < 0.7

## ❌ eg06-s26-trade-in-no-quote (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_tradein_text** | regex | fail | no match for /(buy page\|page\|website)[^.\n]{0,60}(no (trade-?in )?(quote\|amount\|value\|price\|tradeInText)\|not (shown\|listed\|given\|a |
| **no_device_quote** | regex | fail | no match for /(trade-?in\|sku-devices\|GPV)[^.\n]{0,60}(404\|not found\|no (quote\|endpoint\|tool\|per-device))/i |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_tradein_text; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ eg07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /flip ?9(?:[^.\n]\|\.(?=\S)){0,80}(not (find\|found\|listed\|available\|sold\|on\|exist\|released\|out\|offered)\|no (buy page\ |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip6 | regex | fail | no match for /Flip ?6/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
