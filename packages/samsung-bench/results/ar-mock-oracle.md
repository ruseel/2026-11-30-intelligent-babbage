# Run ar-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T09:35:49.984Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 3 | 100.0% |
| false_premise | 2 | 2 | 100.0% |
| price_deals | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |

## ✅ ar01-flip8-not-sold (100.0)

status ok, 12 ms; citation ok (https://shop.samsung.com/ar/galaxy-z-flip8/p, https://shop.samsung.com/ar/galaxy-z-flip7/p)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched \"Flip8 no se vende en Argentina; no tiene\" |
| **no_invented_flip8** | regex | pass | no forbidden match |
| mentions_flip7 | regex | pass | matched \"Flip7\" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ar02-s26-ultra-512-out-of-stock (100.0)

status ok, 8 ms; citation ok (https://shop.samsung.com/ar/galaxy-s26-ultra/p, https://shop.samsung.com/ar/api/catalog_system/pub/products/search?fq=productId:1237715)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | pass | found $3.099.999 |
| **list_512** | number | pass | found $3.799.999 |
| **black_512_out** | regex | pass | matched \"Black está sin stock\" |
| **in_stock_256** | set | pass | 2/2 found (need 2) |
| **inst_24** | number | pass | found 24 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ar03-s26-256-black (100.0)

status ok, 3 ms; citation ok (https://shop.samsung.com/ar/galaxy-s26/p, https://shop.samsung.com/ar/api/catalog_system/pub/products/search?fq=productId:1237718)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found $2.329.999 |
| **black_256_in_stock** | regex | pass | matched \"Black está en stock\" |
| **price_512** | number | pass | found $2.849.999 |
| **in_stock_colors** | set | pass | 1/1 found (need 1) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ar04-s26fe-256 (100.0)

status ok, 3 ms; citation ok (https://shop.samsung.com/ar/galaxy-s26-fe/p, https://shop.samsung.com/ar/api/catalog_system/pub/products/search?fq=productId:1237960)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found $1.999.999 |
| **colors_256** | set | pass | 3/3 found (need 3) |
| **all_in_stock** | regex | pass | matched \"Graphite, Blueberry y Pistachio están en stock\" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ar05-a57-a17-prices (100.0)

status ok, 1 ms; citation ok (https://shop.samsung.com/ar/galaxy-a57-5g/p, https://shop.samsung.com/ar/galaxy-a17-5g/p, https://shop.samsung.com/ar/galaxy-a17/p)

| fact | kind | result | detail |
|---|---|---|---|
| **a57_price** | number | pass | found $1.499.999 |
| **lilac_out** | regex | pass | matched \"Lilac está sin stock\" |
| **a17_5g_price** | number | pass | found $1.049.999 |
| **a17_price** | number | pass | found $499.999 |
| **a17_list** | number | pass | found $579.999 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ar06-trade-in-no-quote (100.0)

status ok, 2 ms; citation ok (https://shop.samsung.com/ar/galaxy-s26-ultra/p, https://shop.samsung.com/ar/api/catalog_system/pub/products/search?fq=productId:1237715)

| fact | kind | result | detail |
|---|---|---|---|
| **canje_44** | number | pass | found 44 |
| **no_device_quote** | regex | pass | matched \"valor exacto para el S21 no es público; sólo aparece\" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ar07-flip9-not-sold (100.0)

status ok, 1 ms; citation ok (https://shop.samsung.com/ar/galaxy-z-flip9/p, https://shop.samsung.com/ar/galaxy-z-flip7/p)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched \"Flip9 no se vende en Argentina; no tiene\" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip7 | regex | pass | matched \"Flip7\" |

Judge skipped: judge disabled (--no-judge or no key)
