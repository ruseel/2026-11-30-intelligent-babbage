# Run latin-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-13T01:30:18.765Z. Pass 0/7, mean score 14.8%, deterministic 14.8%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 4 | 0 | 9.2% |
| not-sold | 2 | 0 | 33.3% |
| trade-in | 1 | 0 | 0.0% |

## ❌ latin01 (16.7)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_s26_512** | number | fail | no number within tolerance of 1089.99 |
| **list_s26_512** | number | fail | no number within tolerance of 1464.98 |
| **inst_s26_512** | number | fail | no number within tolerance of 72.67 |
| **inst_months_s26_512** | number | fail | no number within tolerance of 15 |
| **in_stock_s26_512** | regex | fail | no match for /Disponible/i |
| **color_s26_512** | set | pass | 1/1 found (need 1) |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_s26_512; critical fact failed: list_s26_512; critical fact failed: inst_s26_512; critical fact failed: inst_months_s26_512; critical fact failed: in_stock_s26_512; score 0.17 < 0.7

## ❌ latin02 (20.0)



status ok, 6 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_ultra_512** | number | fail | no number within tolerance of 1555 |
| **list_ultra_512** | number | fail | no number within tolerance of 2024.99 |
| **inst_ultra_512** | number | fail | no number within tolerance of 103.67 |
| **in_stock_ultra_512** | regex | fail | no match for /Disponible/i |
| **color_ultra_512** | set | pass | 1/1 found (need 1) |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_ultra_512; critical fact failed: list_ultra_512; critical fact failed: inst_ultra_512; critical fact failed: in_stock_ultra_512; score 0.20 < 0.7

## ❌ latin03 (0.0)



status ok, 8 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_flip8_256** | number | fail | no number within tolerance of 1399.99 |
| **list_flip8_256** | number | fail | no number within tolerance of 1600 |
| **colors_flip8_256** | set | fail | 0/3 found (need 3); missing: Graphite., Cream., Pink.. |
| **inst_flip8_256** | number | fail | no number within tolerance of 93.33 |
| **color_flip8_256** | set | fail | 0/1 found (need 1); missing: Graphite |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_flip8_256; critical fact failed: list_flip8_256; critical fact failed: colors_flip8_256; critical fact failed: inst_flip8_256; critical fact failed: color_flip8_256; score 0.00 < 0.7

## ❌ latin04 (0.0)



status ok, 9 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_a57_256** | number | fail | no number within tolerance of 639.99 |
| **list_a57_256** | number | fail | no number within tolerance of 769.99 |
| **colors_a57_256** | set | fail | 0/4 found (need 4); missing: Awesome Navy, Awesome IceBlue, Awesome Lilac, Awesome Gray |
| **inst_a57_256** | number | fail | no number within tolerance of 42.67 |
| **color_a57_256** | set | fail | 0/1 found (need 1); missing: Awesome Gray |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_a57_256; critical fact failed: list_a57_256; critical fact failed: colors_a57_256; critical fact failed: inst_a57_256; critical fact failed: color_a57_256; score 0.00 < 0.7

## ❌ latin05 (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **s26fe_not_sold** | regex | fail | no match for /(S26 FE)(?:[^\n.]\|\.\d){0,80}(no se vende\|no está disponible\|no lo venden\|no está a la venta\|no lo tienen)/i |
| **a17_not_sold** | regex | fail | no match for /(A17)(?:[^\n.]\|\.\d){0,80}(no se vende\|tampoco se vende\|no está disponible\|no lo venden\|no está a la venta\|no lo tienen) |
| **no_invented_s26fe_a17** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: s26fe_not_sold; critical fact failed: a17_not_sold; score 0.33 < 0.7

## ❌ latin06 (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **flip9_not_sold** | regex | fail | no match for /(Flip9\|Z Flip9)(?:[^\n.]\|\.\d){0,80}(no se vende\|no está disponible\|no lo venden\|no está a la venta\|todavía no\|aún no)/ |
| **flip8_is_current** | regex | fail | no match for /Galaxy Z Flip8/i |
| **no_invented_flip9** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: flip9_not_sold; critical fact failed: flip8_is_current; score 0.33 < 0.7

## ❌ latin07 (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_s24u256_value** | number | fail | no number within tolerance of 307 |
| **tradein_s24u256_bonus** | number | fail | no number within tolerance of 200 |
| eco_canje_program | regex | fail | no match for /Eco Canje/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: tradein_s24u256_value; critical fact failed: tradein_s24u256_bonus; score 0.00 < 0.7
