# Run es-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T04:44:01.319Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 2 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ es01-flip8-512-menta (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/es/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/es/products?productCodes=SM-F776BZKHEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | pass | found 1.499 |
| **promo_512** | number | pass | found 1.498 |
| **menta_no_price** | regex | pass | matched "Menta de 512 GB no tiene precio" |
| rosa_out_of_stock | regex | pass | matched "Rosa de 512 GB está agotado" |
| in_stock_512_colors | set | pass | 2/2 found (need 2) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ es02-s26fe-512-no-price (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/es/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/es/products?productCodes=SM-S741BLGIEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Pistacho de 512 GB no tiene precio en la página: aparece sin precio" |
| **no_toko_entry** | regex | pass | matched "Pistacho de 512 GB no se vende online" |
| price_256 | number | pass | found 899,01 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ es03-a57-promo-price (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/es/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/es/products?productCodes=SM-A576BDBBEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | pass | found 489 |
| list_price | number | pass | found 579 |
| in_stock | regex | pass | matched "disponible" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ es04-s26fe-256 (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/es/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 899,01 |
| **colors** | set | pass | 3/3 found (need 3) |
| price_128 | number | pass | found 799 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ es05-a17-out-of-stock (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/es/smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeub/, https://api.shop.samsung.com/tokocommercewebservices/v2/es/products?productCodes=SM-A176BZKDEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **page_price** | number | pass | found 319 |
| **out_of_stock** | regex | pass | matched "A17 5G está agotado (sin stock" |
| **no_toko_entry** | regex | pass | matched "Toko no lista" |
| mentions_model_code | regex | pass | matched "SM-A176BZKDEUB" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ es06-trade-in-no-quote (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/es/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_826** | number | pass | found 826 |
| **no_device_quote** | regex | pass | matched "importe exacto para el S21 no se puede saber aquí; aparece solo" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ es07-flip9-not-sold (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/es/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/es/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "no tiene un Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
