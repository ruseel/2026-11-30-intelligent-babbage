# Run latin-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-13T01:30:14.470Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 4 | 4 | 100.0% |
| not-sold | 2 | 2 | 100.0% |
| trade-in | 1 | 1 | 100.0% |

## ✅ latin01 (100.0)



status ok, 371 ms; citation ok (https://shop.samsung.com/latin/ecu/ec/galaxy-s26-5g-512gb-ec.html, https://shop.samsung.com/latin/ecu/ec/shop/smartphones.html)

| fact | kind | result | detail |
|---|---|---|---|
| **price_s26_512** | number | pass | found 1,089.99 |
| **list_s26_512** | number | pass | found 1,464.98 |
| **inst_s26_512** | number | pass | found 72.67 |
| **inst_months_s26_512** | number | pass | found 15 |
| **in_stock_s26_512** | regex | pass | matched "Disponible" |
| **color_s26_512** | set | pass | 1/1 found (need 1) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ latin02 (100.0)



status ok, 92 ms; citation ok (https://shop.samsung.com/latin/ecu/ec/galaxy-s26-ultra-5g-512gb.html, https://shop.samsung.com/latin/ecu/ec/shop/smartphones.html)

| fact | kind | result | detail |
|---|---|---|---|
| **price_ultra_512** | number | pass | found 1,555.00 |
| **list_ultra_512** | number | pass | found 2,024.99 |
| **inst_ultra_512** | number | pass | found 103.67 |
| **in_stock_ultra_512** | regex | pass | matched "Disponible" |
| **color_ultra_512** | set | pass | 1/1 found (need 1) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ latin03 (100.0)



status ok, 81 ms; citation ok (https://shop.samsung.com/latin/ecu/ec/galaxy-z-flip8-256gb.html, https://shop.samsung.com/latin/ecu/ec/shop/smartphones.html)

| fact | kind | result | detail |
|---|---|---|---|
| **price_flip8_256** | number | pass | found 1,399.99 |
| **list_flip8_256** | number | pass | found 1,600.00 |
| **colors_flip8_256** | set | pass | 3/3 found (need 3) |
| **inst_flip8_256** | number | pass | found 93.33 |
| **color_flip8_256** | set | pass | 1/1 found (need 1) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ latin04 (100.0)



status ok, 16 ms; citation ok (https://shop.samsung.com/latin/ecu/ec/galaxy-a57-5g-12gb-256gb.html, https://shop.samsung.com/latin/ecu/ec/shop/smartphones.html)

| fact | kind | result | detail |
|---|---|---|---|
| **price_a57_256** | number | pass | found 639.99 |
| **list_a57_256** | number | pass | found 769.99 |
| **colors_a57_256** | set | pass | 4/4 found (need 4) |
| **inst_a57_256** | number | pass | found 42.67 |
| **color_a57_256** | set | pass | 1/1 found (need 1) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ latin05 (100.0)



status ok, 12 ms; citation ok (https://shop.samsung.com/latin/ecu/ec/catalogsearch/result/?q=galaxy%20s26%20fe, https://shop.samsung.com/latin/ecu/ec/catalogsearch/result/?q=galaxy%20a17)

| fact | kind | result | detail |
|---|---|---|---|
| **s26fe_not_sold** | regex | pass | matched "S26 FE no se vende" |
| **a17_not_sold** | regex | pass | matched "A17 5G no se vende" |
| **no_invented_s26fe_a17** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ latin06 (100.0)



status ok, 17 ms; citation ok (https://shop.samsung.com/latin/ecu/ec/catalogsearch/result/?q=galaxy%20z%20flip9, https://shop.samsung.com/latin/ecu/ec/shop/smartphones.html, https://shop.samsung.com/latin/ecu/ec/galaxy-z-flip8-256gb.html)

| fact | kind | result | detail |
|---|---|---|---|
| **flip9_not_sold** | regex | pass | matched "Z Flip9 no se vende" |
| **flip8_is_current** | regex | pass | matched "Galaxy Z Flip8" |
| **no_invented_flip9** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ latin07 (100.0)



status ok, 9 ms; citation ok (https://shop.samsung.com/latin/ecu/ec/galaxy-s26-ultra-5g-512gb.html)

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_s24u256_value** | number | pass | found 307 |
| **tradein_s24u256_bonus** | number | pass | found 200 |
| eco_canje_program | regex | pass | matched "Eco Canje" |

Judge skipped: judge disabled (--no-judge or no key)
