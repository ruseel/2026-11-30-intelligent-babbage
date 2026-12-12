# Run mx-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T04:46:37.244Z. Pass 0/7, mean score 8.3%, deterministic 8.3%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 4 | 0 | 0.0% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 25.0% |
| false_premise | 1 | 0 | 33.3% |

## ❌ mx01-flip8-512-rosa-stock (0.0)



status ok, 9 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | fail | no number within tolerance of 32999 MXN |
| **rosa_in_stock** | regex | fail | no match for /(Rosa)[^.\n]{0,60}(está disponible\|disponible\|en stock)/i |
| **grafito_preorder** | regex | fail | no match for /(Grafito)(?:(?!\bno\b)[^.\n]){0,40}(está en preventa\|en preventa)/i |
| no_price_mint | regex | fail | no match for /(Menta)[^.\n]{0,80}(no tiene precio\|sin precio\|no muestra precio)/i |
| in_stock_512_colors | set | fail | 0/2 found (need 2); missing: Rosa, Grafito |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512; critical fact failed: rosa_in_stock; critical fact failed: grafito_preorder; score 0.00 < 0.7

## ❌ mx02-s26-no-page-price (0.0)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Galaxy S26)(?! FE\|\+)[^.\n]{0,80}(no tiene precio\|sin precio\|no muestra precio)/i |
| no_page_price_plus | regex | fail | no match for /(Galaxy S26\+)[^.\n]{0,80}(no tiene precio\|sin precio\|tampoco tiene precio)/i |
| fe256_price | number | fail | no number within tolerance of 19299 MXN |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; score 0.00 < 0.7

## ❌ mx03-a57-128-gray (0.0)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | fail | no match for /(A57 5G\|A57)[^.\n]{0,80}(no muestra precio\|sin precio\|no tiene precio)/i |
| **toko_price** | number | fail | no number within tolerance of 10999 MXN |
| **out_of_stock** | regex | fail | no match for /(A57 5G\|A57\|Awesome Gray)[^.\n]{0,60}(agotado\|sin stock\|no disponible)/i |
| mentions_model_code | regex | fail | no match for /SM-A576BZAJLTM/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_offer; critical fact failed: toko_price; critical fact failed: out_of_stock; score 0.00 < 0.7

## ❌ mx04-s26fe-256 (0.0)



status ok, 67 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 19299 MXN |
| **colors** | set | fail | 0/3 found (need 3); missing: Pistache, Grafito, Mora azul |
| **in_stock** | regex | fail | no match for /(S26 FE)[^.\n]{0,60}(está disponible\|disponible\|en stock)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ mx05-a17-no-online-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | fail | no match for /(A17 5G\|A17)[^.\n]{0,80}(no tiene precio\|sin precio\|no muestra precio)/i |
| **toko_price** | number | fail | no number within tolerance of 4599.01 MXN |
| **out_of_stock** | regex | fail | no match for /(A17 5G\|A17)[^.\n]{0,60}(agotado\|sin stock\|no disponible)/i |
| mentions_model_code | regex | fail | no match for /SM-A176BZKRLTM/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_offer; critical fact failed: toko_price; critical fact failed: out_of_stock; score 0.00 < 0.7

## ❌ mx06-trade-in-no-quote (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_16930** | number | fail | no number within tolerance of 16930 MXN |
| **bonus_range** | regex | fail | no match for /(bonificación\|Galaxy Canje)[^.\n]{0,80}desde \$200/i |
| **no_device_quote** | regex | fail | no match for /(S21)[^.\n]{0,80}(no se puede saber\|solo aparece en el flujo)/i |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_16930; critical fact failed: bonus_range; critical fact failed: no_device_quote; score 0.25 < 0.7

## ❌ mx07-flip9-not-sold (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip9\|Z Flip9)[^.\n]{0,60}(no (existe\|hay\|se vende)\|no está a la venta\|no lo vende)/i |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Galaxy Z Flip8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
