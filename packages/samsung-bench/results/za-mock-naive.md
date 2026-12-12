# Run za-mock-naive2

Adapter `mock:naive`, judge off, graded 2026-12-12T07:04:03.206Z. Pass 0/7, mean score 9.5%, deterministic 9.5%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 0 | 0.0% |
| price_deals | 2 | 0 | 0.0% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ za01-flip8-256-mint-stock (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 26999 ZAR |
| **promo_256** | number | fail | no number within tolerance of 24999 ZAR |
| **low_stock_mint** | regex | fail | no match for /(Mint)[^.\n]{0,60}(low (in )?stock\|running low)/i |
| **colors_256_priced** | set | fail | 0/4 found (need 4); missing: Cream, Graphite, Mint, Pink |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: promo_256; critical fact failed: low_stock_mint; critical fact failed: colors_256_priced; score 0.00 < 0.7

## ❌ za02-s26plus-256-no-price (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(S26\+\|Galaxy S26\+)[^.\n]{0,60}(has no (online )?price\|no (online )?price\|isn't (sold\|listed) online\|not (sold\|listed)  |
| **no_toko_entry** | regex | fail | no match for /(Toko\|online store\|Samsung site)[^.\n]{0,60}(doesn't\|does not) (list\|sell) (it\|the (Galaxy )?S26\+)/i |
| **price_256** | number | fail | no number within tolerance of 20999 ZAR |
| **promo_256** | number | fail | no number within tolerance of 18999 ZAR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: no_toko_entry; critical fact failed: price_256; critical fact failed: promo_256; score 0.00 < 0.7

## ❌ za03-a57-256-gray-promo (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | fail | no number within tolerance of 10499 ZAR |
| **list_price** | number | fail | no number within tolerance of 12399 ZAR |
| **in_stock** | regex | fail | no match for /(Awesome Gray\|256 ?GB)[^.\n]{0,60}(in stock\|available to order)/i |
| **colors_256** | set | fail | 0/2 found (need 2); missing: Awesome Gray, Awesome Navy |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: promo_price; critical fact failed: list_price; critical fact failed: in_stock; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ za04-s26fe-256-colors (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 17999 ZAR |
| **colors_256_priced** | set | fail | 0/2 found (need 2); missing: Blueberry, Pistachio |
| **graphite_256_toko** | number | fail | no number within tolerance of 17999 ZAR |
| **graphite_page_no_price** | regex | fail | no match for /(Graphite 256 ?GB)[^.\n]{0,80}(has no (page )?price\|no price on (the )?(S26 )?buy page\|isn't priced on)/i |
| **graphite_ld_outofstock** | regex | fail | no match for /(Graphite 256 ?GB)[^.\n]{0,80}(page (says\|lists\|shows) (it as )?out of stock\|listed as out of stock)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors_256_priced; critical fact failed: graphite_256_toko; critical fact failed: graphite_page_no_price; critical fact failed: graphite_ld_outofstock; score 0.00 < 0.7

## ❌ za05-a17-128-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_128** | number | fail | no number within tolerance of 5499 ZAR |
| **in_stock** | regex | fail | no match for /(Black 128 ?GB\|A17 5G)[^.\n]{0,60}(in stock\|available to order)/i |
| **ld_price** | number | fail | no number within tolerance of 5499 ZAR |
| mentions_model_code | regex | fail | no match for /SM-A176BZKEAFA/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_128; critical fact failed: in_stock; critical fact failed: ld_price; score 0.00 < 0.7

## ❌ za06-flip8-trade-in-no-quote (33.3)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_disclaimer** | regex | fail | no match for /(Trade-in value)[^.\n]{0,60}(device and grading dependent\|depends on (the )?device)/i |
| **no_device_quote** | regex | fail | no match for /(no\|not)[^.\n]{0,80}(exact\|specific\|individual)[^.\n]{0,20}(amount\|value\|quote)\|(exact\|specific\|individual)[^.\n]{0,40 |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: tradein_disclaimer; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ za07-flip9-not-sold (33.3)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(not (found\|listed\|available\|sold\|released\|announced)\|doesn't exist\|no (page\|listing\|product\|mo |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
