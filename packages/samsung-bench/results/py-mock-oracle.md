# Run py-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-14T23:08:54.486Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 7 | 7 | 100.0% |

## ✅ py01 (100.0)



status ok, 3 ms; citation ok (https://shop.samsung.com/latin/py/galaxy-s25-5g-256gb-py.html, https://shop.samsung.com/latin/py/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_s25_256** | number | pass | found Gs. 6.625.999,6 |
| **list_s25_256** | number | pass | found Gs. 7.939.999,1 |
| **sin_stock_s25** | regex | pass | matched "Sin Stock" |
| **colors_s25** | set | pass | 4/4 found (need 4) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ py02 (100.0)



status ok, 3 ms; citation ok (https://shop.samsung.com/latin/py/galaxy-s25-ultra-5g-256gb-py.html)

| fact | kind | result | detail |
|---|---|---|---|
| **price_ultra_256** | number | pass | found Gs. 9.900.000 |
| **list_ultra_256** | number | pass | found Gs. 11.445.999,4 |
| **sin_stock_ultra** | regex | pass | matched "Sin Stock" |
| **colors_ultra** | set | pass | 4/4 found (need 4) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ py03 (100.0)



status ok, 2 ms; citation ok (https://shop.samsung.com/latin/py/galaxy-z-flip7-5g-512gb-py.html)

| fact | kind | result | detail |
|---|---|---|---|
| **price_flip7_512** | number | pass | found Gs. 9.644.999,1 |
| **sin_stock_flip7** | regex | pass | matched "Sin Stock" |
| **colors_flip7** | set | pass | 2/2 found (need 2) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ py04 (100.0)



status ok, 1 ms; citation ok (https://shop.samsung.com/latin/py/galaxy-a56-5g-8gb-256gb-py.html)

| fact | kind | result | detail |
|---|---|---|---|
| **price_a56** | number | pass | found Gs. 3.559.000,5 |
| **list_a56** | number | pass | found Gs. 3.964.999,5 |
| **sin_stock_a56** | regex | pass | matched "Sin Stock" |
| **colors_a56** | set | pass | 4/4 found (need 4) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ py05 (100.0)



status ok, 1 ms; citation ok (https://shop.samsung.com/latin/py/galaxy-s26-5g-256gb-py.html, https://shop.samsung.com/latin/py/galaxy-s25-5g-256gb-py.html)

| fact | kind | result | detail |
|---|---|---|---|
| **s26_not_sold** | regex | pass | matched "no se vende" |
| **price_s25_current** | number | pass | found Gs. 6.625.999,6 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ py06 (100.0)



status ok, 1 ms; citation ok (https://shop.samsung.com/latin/py/galaxy-s25-5g-256gb-py.html)

| fact | kind | result | detail |
|---|---|---|---|
| **no_tradein** | regex | pass | matched "No hay" |
| **price_s25_tradein** | number | pass | found Gs. 6.625.999,6 |
| **sin_stock_s25_tradein** | regex | pass | matched "Sin Stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ py07 (100.0)



status ok, 1 ms; citation ok (https://shop.samsung.com/latin/py/galaxy-a36-5g-8gb-256gb.html)

| fact | kind | result | detail |
|---|---|---|---|
| **price_a36** | number | pass | found Gs. 2.880.999 |
| **sin_stock_a36** | regex | pass | matched "Sin Stock" |
| **colors_a36** | set | pass | 4/4 found (need 4) |

Judge skipped: judge disabled (--no-judge or no key)
