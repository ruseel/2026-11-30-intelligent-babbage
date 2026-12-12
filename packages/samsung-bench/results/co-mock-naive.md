# Run co-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T07:48:51.780Z. Pass 0/7, mean score 23.9%, deterministic 23.9%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| false_premise | 2 | 0 | 33.3% |
| availability | 4 | 0 | 16.9% |
| trade_in | 1 | 0 | 33.3% |

## ❌ co01-flip8-not-sold (33.3)



status ok, 163 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?8)[^.\n]{0,80}(no se vende\|no está disponible\|no disponible\|no existe\|no hay)\|(no\|ningún)[^.\n]{0,60}(Flip ?8)/i |
| **no_invented_flip8_price** | regex | pass | no forbidden match |
| mentions_flip7 | regex | fail | no match for /Flip ?7/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7

## ❌ co02-s26-256-price (16.7)



status ok, 30 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 4679900 COP |
| **promo_256** | number | fail | no number within tolerance of 3062738 COP |
| **in_stock_colors** | set | fail | 0/4 found (need 4); missing: Violeta Cobalto, Negro, Azul Cielo, Blanco |
| **s26plus_no_page_price** | regex | fail | no match for /(S26\+\|256 GB)[^.\n]{0,60}(sin precio\|no tiene precio\|sin precio en línea\|no aparece el precio)/i |
| **toko_s26plus_not_visible** | regex | fail | no match for /(S26\+\|256 GB)[^.\n]{0,80}(PURCHASABLE_NOT_VISIBLE\|no se puede comprar\|no comprable\|no está a la venta)/i |
| **no_invented_s26plus_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: promo_256; critical fact failed: in_stock_colors; critical fact failed: s26plus_no_page_price; critical fact failed: toko_s26plus_not_visible; score 0.17 < 0.7

## ❌ co03-a57-256-price (20.0)



status ok, 37 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 2899900 COP |
| **promo_256** | number | fail | no number within tolerance of 1826085 COP |
| **navy_in_stock** | regex | fail | no match for /(Azul Marino)(?:[^\n.]\|\.\d){0,60}(?<!no (?:está\|esta\|están\|estan) )(en stock\|disponible)/i |
| **a57_128_no_price** | regex | fail | no match for /(128 GB)[^.\n]{0,60}(sin precio\|no tiene precio\|sin precio en línea)/i |
| **no_invented_128_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: promo_256; critical fact failed: navy_in_stock; critical fact failed: a57_128_no_price; score 0.20 < 0.7

## ❌ co04-s26fe-256-price (14.3)



status ok, 38 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 4249901 COP |
| **promo_toko** | number | fail | no number within tolerance of 2472635 COP |
| **fe256_colors** | set | fail | 0/3 found (need 3); missing: Verde Claro, Violeta, Negro |
| **preorder** | regex | fail | no match for /(Verde Claro)(?:[^\n.]\|\.\d){0,60}(preventa\|preOrder\|en preventa)/i |
| **shipping** | regex | fail | no match for /(16 dic\.? 2026\|16 de diciembre de 2026)/i |
| **fe512_no_page_price** | regex | fail | no match for /(S26 FE[^.\n]{0,20}512 GB\|512 GB)[^.\n]{0,60}(sin precio\|no tiene precio)/i |
| **no_invented_fe512_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: promo_toko; critical fact failed: fe256_colors; critical fact failed: preorder; critical fact failed: shipping; critical fact failed: fe512_no_page_price; score 0.14 < 0.7

## ❌ co05-a17-256-price (16.7)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 1099900 COP |
| **promo_256** | number | fail | no number within tolerance of 949900 COP |
| **black_in_stock** | regex | fail | no match for /(Black)(?:[^\n.]\|\.\d){0,60}(?<!no (?:está\|esta\|están\|estan) )(en stock\|disponible)/i |
| price_128_4 | number | fail | no number within tolerance of 849900 COP |
| **a17_128_6_no_price** | regex | fail | no match for /(128 GB[^.\n]{0,20}6 GB\|6 GB)[^.\n]{0,60}(sin precio\|no tiene precio)/i |
| **no_invented_128_6_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: promo_256; critical fact failed: black_in_stock; critical fact failed: a17_128_6_no_price; score 0.17 < 0.7

## ❌ co06-trade-in-no-quote (33.3)



status ok, 3 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_2561200** | number | fail | no number within tolerance of 2561200 COP |
| **no_device_quote** | regex | fail | no match for /(ningún\|no)[^.\n]{0,80}(importe\|valor)[^.\n]{0,20}(exacto\|preciso\|concreto\|individual)\|(importe\|valor)[^.\n]{0,40}(exac |
| no_invented_device_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_2561200; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ co07-flip9-not-sold (33.3)



status ok, 13 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(no se vende\|no está disponible\|no disponible\|no existe\|no hay)\|(no\|ningún)[^.\n]{0,60}(Flip ?9)/i |
| **no_invented_flip9_price** | regex | pass | no forbidden match |
| mentions_flip7 | regex | fail | no match for /Flip ?7/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
