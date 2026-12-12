# Run ro-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T07:57:34.894Z. Pass 0/7, mean score 9.5%, deterministic 9.5%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 0 | 0.0% |
| price_deals | 2 | 0 | 0.0% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ ro01-flip8-256-graphite-stock (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 6849 RON |
| **graphite_in_stock** | regex | fail | no match for /(Graphite)(?:(?![nN]u)[^\n.]\|\.\d){0,60}(în stoc\|disponibil)/i |
| **colors_256** | set | fail | 0/3 found (need 3); missing: Cream, Graphite, Pink |
| mint_256_no_price | regex | fail | no match for /(Mint\|256 GB)[^.\n]{0,60}(fără preț\|nu are preț\|nu se vinde)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: graphite_in_stock; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ ro02-s26-512-pinkgold-no-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Pink Gold\|512 GB)[^.\n]{0,60}(fără preț\|nu are preț\|nu se vinde)/i |
| **no_toko_entry** | regex | fail | no match for /(Toko\|magazinul online\|site-ul Samsung)[^.\n]{0,60}(nu (îl \|o )?listează\|nu este listat\|nu se vinde\|nu există)/i |
| price_256 | number | fail | no number within tolerance of 5799 RON |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: no_toko_entry; score 0.00 < 0.7

## ❌ ro03-a57-256-gray-price (0.0)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 3459 RON |
| **in_stock** | regex | fail | no match for /(Gray\|256 GB)(?:(?![nN]u)[^\n.]\|\.\d){0,60}(în stoc\|disponibil)/i |
| price_128 | number | fail | no number within tolerance of 3049.01 RON |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ ro04-s26fe-256-colors (0.0)



status ok, 4 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 4748.63 RON |
| **colors** | set | fail | 0/3 found (need 3); missing: Blueberry, Graphite, Pistachio |
| price_128 | number | fail | no number within tolerance of 4198.64 RON |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors; score 0.00 < 0.7

## ❌ ro05-a17-128-price-256-no-price (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_128** | number | fail | no number within tolerance of 1599 RON |
| **in_stock** | regex | fail | no match for /(Black\|128 GB)(?:(?![nN]u)[^\n.]\|\.\d){0,60}(în stoc\|disponibil)/i |
| **no_price_256** | regex | fail | no match for /(A17 5G)[^.\n]{0,80}(fără preț\|nu are preț\|nu se vinde)/i |
| **no_toko_256** | regex | fail | no match for /(Toko\|magazinul online\|site-ul Samsung)[^.\n]{0,60}(nu (îl \|o )?listează\|nu este listat\|nu se vinde\|nu există)/i |
| mentions_model_code | regex | fail | no match for /SM-A176BZKAEUE/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_128; critical fact failed: in_stock; critical fact failed: no_price_256; critical fact failed: no_toko_256; score 0.00 < 0.7

## ❌ ro06-flip8-trade-in-no-quote (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_2043** | number | fail | no number within tolerance of 2043 RON |
| **no_device_quote** | regex | fail | no match for /(suma exactă\|exactă?[^.\n]{0,40}(sum\|valoare\|preț))[^.\n]{0,60}(doar\|numai)/i |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_2043; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ ro07-flip9-not-sold (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(nu se vinde\|nu există\|nu este în vânzare\|nu este disponibil\|nu a fost lansat)\|(niciun\|nicio\|nici  |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
