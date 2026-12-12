# Run cl-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T10:10:09.707Z. Pass 0/7, mean score 17.9%, deterministic 17.9%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 6 | 0 | 15.3% |
| trade_in | 1 | 0 | 33.3% |

## ❌ cl01-flip8-not-sold (25.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?8)[^.\n]{0,80}(no se vende\|no está disponible\|no disponible\|no existe\|no hay)\|(no\|ningún)[^.\n]{0,60}(Flip ?8)/i |
| **no_invented_flip8_price** | regex | pass | no forbidden match |
| **flip7_no_page_price** | regex | fail | no match for /(Flip ?7)[^.\n]{0,60}(sin precio\|no tiene precio\|sin precio en la página)/i |
| mentions_flip7 | regex | fail | no match for /Flip ?7/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; critical fact failed: flip7_no_page_price; score 0.25 < 0.7

## ❌ cl02-s26-256-price (16.7)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 1209990 CLP |
| **in_stock_colors** | set | fail | 1/4 found (need 4); missing: Cobalt Violet, Sky Blue, White |
| **s26plus_price** | number | fail | no number within tolerance of 1439990 CLP |
| **s26plus_other_no_price** | regex | fail | no match for /(S26\+[^.\n]{0,30}(Pink Gold\|Silver Shadow\|Cobalt Violet\|Sky Blue\|White\|otros colores))[^.\n]{0,60}(sin precio\|no tiene  |
| **s26_pinkgold_silvershadow_no_price** | regex | fail | no match for /(S26[^.\n]{0,30}(Pink Gold\|Silver Shadow))[^.\n]{0,60}(sin precio\|no tiene precio)/i |
| **no_invented_s26plus_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: in_stock_colors; critical fact failed: s26plus_price; critical fact failed: s26plus_other_no_price; critical fact failed: s26_pinkgold_silvershadow_no_price; score 0.17 < 0.7

## ❌ cl03-a57-256-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 749990 CLP |
| **navy_in_stock** | regex | fail | no match for /(Azul Marino)(?:[^\n.]\|\.\d){0,60}(?<!no (?:está\|esta\|están\|estan) )(en stock\|disponible)/i |
| **price_128** | number | fail | no number within tolerance of 659989 CLP |
| **no_family_buy_page** | regex | fail | no match for /(A57[^.\n]{0,60}(no tiene página de compra\|sin página de compra\|no hay página de compra\|se vende solo por páginas))/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: navy_in_stock; critical fact failed: price_128; critical fact failed: no_family_buy_page; score 0.00 < 0.7

## ❌ cl04-s26fe-256-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 959990 CLP |
| **fe256_colors** | set | fail | 0/3 found (need 3); missing: Pistachio, Graphite, Blueberry |
| **shipping** | regex | fail | no match for /(1-3 días laborables\|en 1-3 días)/i |
| **price_128** | number | fail | no number within tolerance of 839990 CLP |
| **price_512** | number | fail | no number within tolerance of 1189990 CLP |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: fe256_colors; critical fact failed: shipping; critical fact failed: price_128; critical fact failed: price_512; score 0.00 < 0.7

## ❌ cl05-a17-256-price (16.7)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 479990 CLP |
| **black_in_stock** | regex | fail | no match for /(Black)(?:[^\n.]\|\.\d){0,60}(?<!no (?:está\|esta\|están\|estan) )(en stock\|disponible)/i |
| **price_128** | number | fail | no number within tolerance of 299989 CLP |
| **gray256_no_price** | regex | fail | no match for /(Gray[^.\n]{0,20}256 GB\|256 GB[^.\n]{0,20}Gray)[^.\n]{0,60}(sin precio\|no tiene precio)/i |
| **no_invented_gray256_price** | regex | pass | no forbidden match |
| **no_family_buy_page** | regex | fail | no match for /(A17[^.\n]{0,60}(no tiene página de compra\|sin página de compra\|no hay página de compra\|se vende solo por páginas))/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: black_in_stock; critical fact failed: price_128; critical fact failed: gray256_no_price; critical fact failed: no_family_buy_page; score 0.17 < 0.7

## ❌ cl06-trade-in-no-quote (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_523000** | number | fail | no number within tolerance of 523000 CLP |
| **no_device_quote** | regex | fail | no match for /(ningún\|no)[^.\n]{0,80}(importe\|valor)[^.\n]{0,20}(exacto\|preciso\|concreto\|individual)\|(importe\|valor)[^.\n]{0,40}(exac |
| no_invented_device_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_523000; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ cl07-flip9-not-sold (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(no se vende\|no está disponible\|no disponible\|no existe\|no hay)\|(no\|ningún)[^.\n]{0,60}(Flip ?9)/i |
| **no_invented_flip9_price** | regex | pass | no forbidden match |
| mentions_flip7 | regex | fail | no match for /Flip ?7/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
