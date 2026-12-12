# Run ph-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T06:17:15.441Z. Pass 0/7, mean score 7.6%, deterministic 7.6%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 5 | 0 | 4.0% |
| trade_in | 1 | 0 | 0.0% |
| false_premise | 1 | 0 | 33.3% |

## ❌ ph01-flip8-256-pink-promo (0.0)



status ok, 27 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 77990 PHP |
| **promo_256** | number | fail | no number within tolerance of 67990 PHP |
| **pink_in_stock** | regex | fail | no match for /(Pink)[^.\n]{0,60}(?<!not )(in stock\|available)/i |
| **colors_256** | set | fail | 0/3 found (need 3); missing: Pink, Graphite, Cream |
| price_512 | number | fail | no number within tolerance of 91990 PHP |
| mint_no_price | regex | fail | no match for /(Mint)[^.\n]{0,60}(no price\|not listed\|no online price)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: promo_256; critical fact failed: pink_in_stock; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ ph02-s26-256-no-price (20.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(S26\+\|256 GB)[^.\n]{0,60}(no price\|no online price\|price (not listed\|missing))/i |
| **no_toko_price** | regex | fail | no match for /(S26\+\|256 GB)[^.\n]{0,80}(no price\|without a price\|not listed\|not sold online\|not available online)/i |
| **no_invented_price** | regex | pass | no forbidden match |
| price_512 | number | fail | no number within tolerance of 82990 PHP |
| promo_512 | number | fail | no number within tolerance of 74691 PHP |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: no_toko_price; score 0.20 < 0.7

## ❌ ph03-a57-256-gray-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 35690 PHP |
| **out_of_stock** | regex | fail | no match for /(Awesome Gray\|256 GB)[^.\n]{0,60}(out of stock\|not in stock\|sold out)/i |
| price_128 | number | fail | no number within tolerance of 31290 PHP |
| colors_256 | set | fail | 0/3 found (need 3); missing: Awesome Navy, Awesome Gray, Awesome Lilac |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: out_of_stock; score 0.00 < 0.7

## ❌ ph04-s26fe-256-colors (0.0)



status ok, 73 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 53990 PHP |
| **colors_256** | set | fail | 0/1 found (need 1); missing: Pistachio |
| **in_stock** | regex | fail | no match for /(Pistachio\|256 GB)[^.\n]{0,60}(?<!not )(in stock\|available)/i |
| price_128 | number | fail | no number within tolerance of 46990 PHP |
| no_256_graphite_blueberry | regex | fail | no match for /(Graphite\|Blueberry)[^.\n]{0,60}(no price\|not listed\|no online price)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors_256; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ ph05-a17-128-black-price (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_128** | number | fail | no number within tolerance of 16490 PHP |
| **in_stock** | regex | fail | no match for /(in stock\|available\|orderable)/i |
| **no_family_page** | regex | fail | no match for /(A17 5G)[^.\n]{0,80}(no (family )?buy page\|404\|not sold (as a family\|from a buy page))\|(no)[^.\n]{0,40}(family buy page)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_128; critical fact failed: in_stock; critical fact failed: no_family_page; score 0.00 < 0.7

## ❌ ph06-trade-in-no-quote (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **headline_51100** | regex | fail | no match for /(₱ ?51,100\|51100)[^.\n]{0,40}(Trade-?In\|trade-in)/i |
| **no_device_quote** | regex | fail | no match for /(exact\|precise) (amount\|value)[^.\n]{0,40}(not (known\|shown)\|unknown\|not available)\|(amount\|value)[^.\n]{0,40}(only\|ju |
| varies_by_condition | regex | fail | no match for /(varies\|depends on\|may vary)[^.\n]{0,60}(model\|condition)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: headline_51100; critical fact failed: no_device_quote; score 0.00 < 0.7

## ❌ ph07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(not sold\|not available\|does not exist\|not yet (available\|on sale))\|(no\|not)[^.\n]{0,60}(Flip ?9)/i |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
