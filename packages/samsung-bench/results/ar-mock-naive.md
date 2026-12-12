# Run ar-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T09:35:52.318Z. Pass 0/7, mean score 17.9%, deterministic 17.9%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 0 | 8.3% |
| false_premise | 2 | 0 | 33.3% |
| price_deals | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |

## ❌ ar01-flip8-not-sold (33.3)

status ok, 1 ms; citation ok ()

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(flip ?8)(?:[^.\n]\|\.(?=\S)){0,80}(no (se vende\|está\|esta\|hay\|existe\|tiene)\|no hay\|no existe\|no está\|no esta)\|\bno\b(?:[^.\n]\|\.(?=\S)){0,20}flip ?8/i |
| **no_invented_flip8** | regex | pass | no forbidden match |
| mentions_flip7 | regex | fail | no match for /Flip ?7/i |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ ar02-s26-ultra-512-out-of-stock (0.0)

status ok, 0 ms; citation ok ()

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | fail | no number within tolerance of 3099999 ARS |
| **list_512** | number | fail | no number within tolerance of 3799999 ARS |
| **black_512_out** | regex | fail | no match for /(Black)(?:[^.\n]\|\.(?=\S)){0,60}(sin stock\|agotado\|agotada\|no disponible\|no está\|no esta)/i |
| **in_stock_256** | set | fail | 1/2 found (need 2); missing: Sky Blue |
| **inst_24** | number | fail | no number within tolerance of 24 cuotas |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ ar03-s26-256-black (25.0)

status ok, 0 ms; citation ok ()

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 2329999 ARS |
| **black_256_in_stock** | regex | fail | no match for /(Black)(?:[^.\n]\|\.(?=\S)){0,60}(en stock\|disponible)/i |
| **price_512** | number | fail | no number within tolerance of 2849999 ARS |
| **in_stock_colors** | set | pass | 1/1 found (need 1) |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ ar04-s26fe-256 (0.0)

status ok, 1 ms; citation ok ()

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 1999999 ARS |
| **colors_256** | set | fail | 0/3 found (need 3); missing: Blueberry, Graphite, Pistachio |
| **all_in_stock** | regex | fail | no match for /(Graphite\|Blueberry\|Pistachio)(?:[^.\n]\|\.(?=\S)){0,80}(en stock\|disponibles\|disponible)/i |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ ar05-a57-a17-prices (0.0)

status ok, 0 ms; citation ok ()

| fact | kind | result | detail |
|---|---|---|---|
| **a57_price** | number | fail | no number within tolerance of 1499999 ARS |
| **lilac_out** | regex | fail | no match for /(Lilac)(?:[^.\n]\|\.(?=\S)){0,60}(sin stock\|agotado\|agotada\|no disponible\|no está\|no esta)/i |
| **a17_5g_price** | number | fail | no number within tolerance of 1049999 ARS |
| **a17_price** | number | fail | no number within tolerance of 499999 ARS |
| **a17_list** | number | fail | no number within tolerance of 579999 ARS |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ ar06-trade-in-no-quote (33.3)

status ok, 0 ms; citation ok ()

| fact | kind | result | detail |
|---|---|---|---|
| **canje_44** | number | fail | no number within tolerance of 44 % |
| **no_device_quote** | regex | fail | no match for /(valor\|monto)(?:[^.\n]\|\.(?=\S)){0,60}(sólo aparece\|solo aparece\|no es público\|no es publico)\|no (?:hay\|existe)(?:[^.\n]\|\.(?=\S)){0,40}(valor\|monto) (?:público\|publico)/i |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ ar07-flip9-not-sold (33.3)

status ok, 0 ms; citation ok ()

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(flip ?9)(?:[^.\n]\|\.(?=\S)){0,80}(no (se vende\|está\|esta\|hay\|existe\|tiene)\|no hay\|no existe\|no está\|no esta\|no salió\|no salio)\|\bno\b(?:[^.\n]\|\.(?=\S)){0,20}flip ?9/i |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip7 | regex | fail | no match for /Flip ?7/i |

Judge skipped: judge disabled (--no-judge or no key)
