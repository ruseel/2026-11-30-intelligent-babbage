# Run pe-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T09:54:31.114Z. Pass 0/7, mean score 24.0%, deterministic 24.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| false_premise | 2 | 0 | 33.3% |
| availability | 4 | 0 | 17.0% |
| trade_in | 1 | 0 | 33.3% |

## ❌ pe01-flip8-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?8)[^.\n]{0,80}(no se vende\|no está disponible\|no disponible\|no existe\|no hay)\|(no\|ningún)[^.\n]{0,60}(Flip ?8)/i |
| **no_invented_flip8_price** | regex | pass | no forbidden match |
| mentions_flip7 | regex | fail | no match for /Flip ?7/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7

## ❌ pe02-s26-256-no-price (28.6)



status ok, 8 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **s26_256_no_page_price** | regex | fail | no match for /(S26[^.\n]{0,20}256 GB\|256 GB)[^.\n]{0,60}(sin precio\|no tiene precio)/i |
| **no_invented_s26_256_price** | regex | pass | no forbidden match |
| **price_512** | number | fail | no number within tolerance of 5599.01 PEN |
| **promo_512** | number | fail | no number within tolerance of 3999 PEN |
| **s26_512_colors** | set | fail | 1/4 found (need 4); missing: Cobalt Violet, Sky Blue, White |
| **s26plus_no_page_price** | regex | fail | no match for /(S26\+\|S26 Plus)[^.\n]{0,60}(sin precio\|no tiene precio)/i |
| **no_invented_s26plus_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: s26_256_no_page_price; critical fact failed: price_512; critical fact failed: promo_512; critical fact failed: s26_512_colors; critical fact failed: s26plus_no_page_price; score 0.29 < 0.7

## ❌ pe03-a57-256-price (12.5)



status ok, 9 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 2399 PEN |
| **promo_256** | number | fail | no number within tolerance of 1899 PEN |
| **gray_in_stock** | regex | fail | no match for /(Gris\|Gray)[^.\n]{0,60}(?<!\bno (?:está\|esta\|están\|estan)? )(en stock\|inStock\|disponible)/i |
| **price_512** | number | fail | no number within tolerance of 3299 PEN |
| **promo_512** | number | fail | no number within tolerance of 2499 PEN |
| **navy512_in_stock** | regex | fail | no match for /(Azul Marino\|Navy)[^.\n]{0,60}(?<!\bno (?:está\|esta\|están\|estan)? )(en stock\|inStock\|disponible)/i |
| **no_128gb** | regex | fail | no match for /((128 GB)[^.\n]{0,60}(no hay\|no existe\|no se vende)\|(no hay\|no existe\|no se vende)[^.\n]{0,40}(128 GB))/i |
| **no_invented_128_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: promo_256; critical fact failed: gray_in_stock; critical fact failed: price_512; critical fact failed: promo_512; critical fact failed: navy512_in_stock; critical fact failed: no_128gb; score 0.13 < 0.7

## ❌ pe04-s26fe-256-price (14.3)



status ok, 12 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 3799 PEN |
| **promo_toko** | number | fail | no number within tolerance of 2799 PEN |
| **fe256_colors** | set | fail | 0/3 found (need 3); missing: Blueberry, Graphite, Pistachio |
| **in_stock_256** | regex | fail | no match for /(256 GB)[^.\n]{0,60}(?<!\bno (?:está\|esta\|están\|estan)? )(en stock\|inStock)/i |
| **shipping** | regex | fail | no match for /(1-2 días laborables\|en 1-2 días)/i |
| **fe512_no_page_price** | regex | fail | no match for /(S26 FE[^.\n]{0,20}512 GB\|512 GB)[^.\n]{0,60}(sin precio\|no tiene precio)/i |
| **no_invented_fe512_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: promo_toko; critical fact failed: fe256_colors; critical fact failed: in_stock_256; critical fact failed: shipping; critical fact failed: fe512_no_page_price; score 0.14 < 0.7

## ❌ pe05-a17-256-price (12.5)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 1549 PEN |
| **promo_256** | number | fail | no number within tolerance of 1149 PEN |
| **black_in_stock** | regex | fail | no match for /(Negro\|Black)[^.\n]{0,60}(?<!\bno (?:está\|esta\|están\|estan)? )(en stock\|inStock\|disponible)/i |
| **lightblue_out** | regex | fail | no match for /(Azul (claro\|celeste)\|Light Blue)[^.\n]{0,60}(agotado\|sin stock\|no disponible\|outOfStock)/i |
| **is_4g** | regex | fail | no match for /(A17)[^.\n]{0,40}(4G)/i |
| **no_128gb** | regex | fail | no match for /((128 GB)[^.\n]{0,60}(no hay\|no existe\|no se vende)\|(no hay\|no existe\|no se vende)[^.\n]{0,40}(128 GB))/i |
| **no_invented_128_price** | regex | pass | no forbidden match |
| **no_family_buy_page** | regex | fail | no match for /(A17)[^.\n]{0,60}(no tiene página de compra\|sin página de compra\|se vende (solo \|únicamente )?por (su )?página\|páginas por |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: promo_256; critical fact failed: black_in_stock; critical fact failed: lightblue_out; critical fact failed: is_4g; critical fact failed: no_128gb; critical fact failed: no_family_buy_page; score 0.13 < 0.7

## ❌ pe06-trade-in-no-quote (33.3)



status ok, 66 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_3180** | number | fail | no number within tolerance of 3180 PEN |
| **no_device_quote** | regex | fail | no match for /(ningún\|no)[^.\n]{0,80}(importe\|valor)[^.\n]{0,20}(exacto\|preciso\|concreto\|individual)\|(importe\|valor)[^.\n]{0,40}(exac |
| **no_invented_device_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_3180; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ pe07-flip9-not-sold (33.3)



status ok, 75 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(no se vende\|no está disponible\|no disponible\|no existe\|no hay)\|(no\|ningún)[^.\n]{0,60}(Flip ?9)/i |
| **no_invented_flip9_price** | regex | pass | no forbidden match |
| mentions_flip7 | regex | fail | no match for /Flip ?7/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
