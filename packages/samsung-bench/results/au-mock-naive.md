# Run au-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T04:55:35.784Z. Pass 0/7, mean score 13.1%, deterministic 13.1%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 0 | 0.0% |
| price_deals | 2 | 0 | 12.5% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ au01-flip8-mint-256-low-stock (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_mint** | number | fail | no number within tolerance of 1949 AUD |
| **low_stock_mint** | regex | fail | no match for /(Mint)[^.\n]{0,60}(low (in )?stock\|running low)/ |
| **no_price_512_mint** | regex | fail | no match for /(Mint 512 ?GB\|512 ?GB Mint)[^.\n]{0,80}(has no (online )?price\|no online price\|isn'?t (sold\|listed) online\|not (sold\|lis |
| colors_256_priced | set | fail | 0/1 found (need 1); missing: Mint |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_mint; critical fact failed: low_stock_mint; critical fact failed: no_price_512_mint; score 0.00 < 0.7

## ❌ au02-s26fe-128-pistachio (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_128** | number | fail | no number within tolerance of 1149 AUD |
| **in_stock** | regex | fail | no match for /(Pistachio\|128 ?GB)[^.\n]{0,60}(in stock\|available to order\|can be ordered)/i |
| **no_price_256_pistachio** | regex | fail | no match for /(Pistachio 256 ?GB\|256 ?GB Pistachio)[^.\n]{0,80}(has no (online )?price\|no online price\|isn'?t (sold\|listed) online\|not  |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_128; critical fact failed: in_stock; critical fact failed: no_price_256_pistachio; score 0.00 < 0.7

## ❌ au03-a57-promo-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | fail | no number within tolerance of 699 AUD |
| list_price | number | fail | no number within tolerance of 849 AUD |
| in_stock | regex | fail | no match for /(available\|in stock)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: promo_price; score 0.00 < 0.7

## ❌ au04-s26fe-256 (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 1299 AUD |
| **colors** | set | fail | 0/1 found (need 1); missing: Blueberry |
| price_128 | number | fail | no number within tolerance of 1149 AUD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors; score 0.00 < 0.7

## ❌ au05-a17-no-online-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | fail | no match for /(A17 5G)[^.\n]{0,80}(has no (online )?price\|no online price\|without a price\|no price (listed\|shown\|indicated))/ |
| **no_toko_entry** | regex | fail | no match for /(Toko\|online store\|Samsung site)[^.\n]{0,60}(doesn'?t\|does not) (list\|sell) (it\|the A17 5G)/ |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | fail | no match for /SM-A176BZKCATS/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_offer; critical fact failed: no_toko_entry; score 0.25 < 0.7

## ❌ au06-trade-in-no-quote (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_870** | number | fail | no number within tolerance of 870 AUD |
| **no_device_quote** | regex | fail | no match for /(no\|not)[^.\n]{0,80}(exact\|specific\|individual)[^.\n]{0,20}(amount\|value\|quote)\|(exact\|specific\|individual)[^.\n]{0,40 |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_870; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ au07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(not (found\|listed\|available\|sold\|released\|announced)\|doesn'?t exist\|no (page\|listing\|product\|m |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
