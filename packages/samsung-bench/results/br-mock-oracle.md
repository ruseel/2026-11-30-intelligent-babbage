# Run br-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T05:04:11.857Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 2 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ br01-flip8-512-rosa-stock (100.0)



status ok, 2 ms; citation ok (https://shop.samsung.com/br/galaxy-z-flip8-512gb/p, https://shop.samsung.com/br/api/catalog_system/pub/products/search?fq=productId:12614)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | pass | found R$ 10.799,00 |
| **rosa_in_stock** | regex | pass | matched "Rosa está em estoque" |
| in_stock_512_colors | set | pass | 2/2 found (need 2) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ br02-flip8-256-out-of-stock (100.0)



status ok, 1 ms; citation ok (https://shop.samsung.com/br/galaxy-z-flip8/p, https://shop.samsung.com/br/api/catalog_system/pub/products/search?fq=productId:12616)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found R$ 9.199,00 |
| **all_out_of_stock** | regex | pass | matched "256 GB está esgotado" |
| no_in_stock_color | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ br03-s26-512-promo-price (100.0)



status ok, 1 ms; citation ok (https://shop.samsung.com/br/galaxy-s26-512gb/p, https://shop.samsung.com/br/api/catalog_system/pub/products/search?fq=productId:11145)

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | pass | found R$ 6.998,89 |
| list_price | number | pass | found R$ 9.399,00 |
| pix_price | number | pass | found R$ 6.299,00 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ br04-s26fe-256 (100.0)



status ok, 2 ms; citation ok (https://shop.samsung.com/br/galaxy-s26-fe-256gb/p, https://shop.samsung.com/br/galaxy-s26-fe/p, https://shop.samsung.com/br/api/catalog_system/pub/products/search?fq=productId:13321)

| fact | kind | result | detail |
|---|---|---|---|
| **price_fe_256** | number | pass | found R$ 6.299,00 |
| **price_fe_128** | number | pass | found R$ 5.499,00 |
| fe_colors_in_stock | set | pass | 3/3 found (need 3) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ br05-a17-online-price (100.0)



status ok, 46 ms; citation ok (https://shop.samsung.com/br/galaxy-a17-5g/p, https://shop.samsung.com/br/galaxy-a17-5g-256gb/p, https://shop.samsung.com/br/api/catalog_system/pub/products/search?fq=productId:9723)

| fact | kind | result | detail |
|---|---|---|---|
| **price_a17_5g_128** | number | pass | found R$ 1.999,00 |
| **price_a17_5g_256** | number | pass | found R$ 2.749,00 |
| a17_5g_in_stock | regex | pass | matched "A17 5G está em estoque" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ br06-trade-in-no-quote (100.0)



status ok, 46 ms; citation ok (https://shop.samsung.com/br/galaxy-z-flip8-512gb/p)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_4000** | number | pass | found R$ 4.000,00 |
| **no_device_quote** | regex | pass | matched "não pode ser consultado" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ br07-flip9-not-sold (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/br/smartphones/galaxy-z-flip9/, https://shop.samsung.com/br/galaxy-z-flip8/p, https://shop.samsung.com/br/sitemap/product-1.xml)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "não vende o Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
