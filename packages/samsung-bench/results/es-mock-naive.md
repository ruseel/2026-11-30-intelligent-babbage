# Run es-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T04:44:02.562Z. Pass 0/7, mean score 9.5%, deterministic 9.5%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 0 | 0.0% |
| price_deals | 2 | 0 | 0.0% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ es01-flip8-512-menta (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | fail | no number within tolerance of 1499 EUR |
| **promo_512** | number | fail | no number within tolerance of 1498 EUR |
| **menta_no_price** | regex | fail | no match for /(Menta)[^.\n]{0,60}(no tiene (un )?precio\|sin precio\|precio no (indicado\|disponible))/ |
| rosa_out_of_stock | regex | fail | no match for /(Rosa)[^.\n]{0,60}(agotado\|agotada\|sin stock\|no (?:está\|esta) disponible)/ |
| in_stock_512_colors | set | fail | 0/2 found (need 2); missing: Grafito, Blanco |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512; critical fact failed: promo_512; critical fact failed: menta_no_price; score 0.00 < 0.7

## ❌ es02-s26fe-512-no-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Pistacho)[^.\n]{0,60}(no tiene (un )?precio\|sin precio\|precio no (indicado\|disponible))/ |
| **no_toko_entry** | regex | fail | no match for /(Pistacho\|512 GB)[^.\n]{0,80}(no (está\|esta) a la venta online\|no se vende online\|no se puede comprar online)/ |
| price_256 | number | fail | no number within tolerance of 899.01 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: no_toko_entry; score 0.00 < 0.7

## ❌ es03-a57-promo-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | fail | no number within tolerance of 489 EUR |
| list_price | number | fail | no number within tolerance of 579 EUR |
| in_stock | regex | fail | no match for /(disponible\|en stock)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: promo_price; score 0.00 < 0.7

## ❌ es04-s26fe-256 (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 899.01 EUR |
| **colors** | set | fail | 0/3 found (need 3); missing: Pistacho, Grafito, Arándano |
| price_128 | number | fail | found $799 but not labelled by any of [€, EUR, Euro] |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors; score 0.00 < 0.7

## ❌ es05-a17-out-of-stock (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **page_price** | number | fail | no number within tolerance of 319 EUR |
| **out_of_stock** | regex | fail | no match for /(A17 5G)[^.\n]{0,80}(agotado\|agotada\|sin stock\|no (?:está\|esta) disponible)/ |
| **no_toko_entry** | regex | fail | no match for /(Toko\|tienda online\|web de Samsung)[^.\n]{0,60}(no (lo )?lista\|no (lo )?vende)/ |
| mentions_model_code | regex | fail | no match for /SM-A176BZKDEUB/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: page_price; critical fact failed: out_of_stock; critical fact failed: no_toko_entry; score 0.00 < 0.7

## ❌ es06-trade-in-no-quote (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_826** | number | fail | no number within tolerance of 826 EUR |
| **no_device_quote** | regex | fail | no match for /(ningún\|no)[^.\n]{0,80}(importe\|valor)[^.\n]{0,20}(exacto\|preciso\|concreto\|individual)\|(importe\|valor)[^.\n]{0,40}(exac |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_826; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ es07-flip9-not-sold (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(no (encontrado\|listado\|disponible\|vendido\|propuesto\|comercializado\|lanzado\|anunciado)\|no existe\ |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
