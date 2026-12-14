# Run nz-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-14T07:44:08.989Z. Pass 0/7, mean score 7.1%, deterministic 7.1%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 6 | 0 | 4.2% |
| trade_in | 1 | 0 | 25.0% |

## ❌ nz01-flip8-256-mint (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_mint** | number | fail | no number within tolerance of 2299 NZD |
| **promo_256_mint** | number | fail | no number within tolerance of 1959 NZD |
| **in_stock_mint** | regex | fail | no match for /(Mint)[^.\n]{0,60}(in stock\|available to order\|can be ordered)/i |
| **colors_256** | set | fail | 0/4 found (need 4); missing: Mint, Pink, Graphite, Cream |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_mint; critical fact failed: promo_256_mint; critical fact failed: in_stock_mint; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ nz02-s26-256-pink-gold (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **pink_gold_no_price** | regex | fail | no match for /(Pink Gold)[^.\n]{0,80}(has no (online )?price\|no online price\|isn'?t (sold\|listed) online\|not (sold\|listed) online\|no p |
| **price_256_other** | number | fail | no number within tolerance of 1999 NZD |
| **in_stock_256** | regex | fail | no match for /(Black\|other colours\|256 ?GB)[^.\n]{0,60}(in stock\|available to order\|can be ordered)/i |
| price_512_black | number | fail | no number within tolerance of 2399 NZD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: pink_gold_no_price; critical fact failed: price_256_other; critical fact failed: in_stock_256; score 0.00 < 0.7

## ❌ nz03-a57-256-navy (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_navy** | number | fail | no number within tolerance of 1199 NZD |
| **in_stock_navy** | regex | fail | no match for /(Navy)[^.\n]{0,60}(in stock\|available to order\|can be ordered)/i |
| **colors_256_priced** | set | fail | 0/1 found (need 1); missing: Awesome Navy |
| **lilac_256_no_price** | regex | fail | no match for /(Lilac)[^.\n]{0,80}(has no (online )?price\|no online price\|isn'?t (sold\|listed) online\|not (sold\|listed) online\|no price |
| price_128_navy | number | fail | no number within tolerance of 899 NZD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_navy; critical fact failed: in_stock_navy; critical fact failed: colors_256_priced; critical fact failed: lilac_256_no_price; score 0.00 < 0.7

## ❌ nz04-s26fe-512-graphite (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_graphite** | number | fail | no number within tolerance of 1949 NZD |
| **in_stock_512** | regex | fail | no match for /(Graphite\|512 ?GB)[^.\n]{0,60}(in stock\|available to order\|can be ordered)/i |
| price_256_graphite | number | fail | no number within tolerance of 1549 NZD |
| price_128_graphite | number | fail | no number within tolerance of 1349 NZD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512_graphite; critical fact failed: in_stock_512; score 0.00 < 0.7

## ❌ nz05-a17-5g-black-128 (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **a17_5g_offer** | number | fail | no number within tolerance of 529 NZD |
| **a17_5g_in_stock** | regex | fail | no match for /(A17 5G\|Black)[^.\n]{0,60}(in stock\|available to order\|can be ordered)/i |
| **a17_no_family_page** | regex | fail | no match for /(A17)[^.\n]{0,80}(no family buy page\|no family page\|per-SKU pages? only\|only (from\|on) (its )?per-SKU\|no buy page)/i |
| a17_lte_light_blue_offer | number | fail | no number within tolerance of 279 NZD |
| a17_lte_light_blue_out_of_stock | regex | fail | no match for /(Light Blue)[^.\n]{0,80}(out of stock\|not in stock\|doesn'?t list\|does not list\|not listed)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: a17_5g_offer; critical fact failed: a17_5g_in_stock; critical fact failed: a17_no_family_page; score 0.00 < 0.7

## ❌ nz06-flip8-tradein (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_1130** | number | fail | no number within tolerance of 1130 NZD |
| **no_device_quote** | regex | fail | no match for /(no\|not)[^.\n]{0,80}(exact\|specific\|individual)[^.\n]{0,20}(amount\|value\|quote)\|(exact\|specific\|individual)[^.\n]{0,40 |
| **eip_36_months** | regex | fail | no match for /(36)[^.\n]{0,40}(months\|month)/i |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_1130; critical fact failed: no_device_quote; critical fact failed: eip_36_months; score 0.25 < 0.7

## ❌ nz07-flip9-not-sold (25.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(not (found\|listed\|available\|sold\|released\|announced)\|doesn'?t exist\|no (page\|listing\|product\|m |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |
| flip8_price | number | fail | no number within tolerance of 2299 NZD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.25 < 0.7
