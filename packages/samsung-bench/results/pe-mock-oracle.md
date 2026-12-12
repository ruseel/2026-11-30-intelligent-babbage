# Run pe-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T09:54:19.911Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| false_premise | 2 | 2 | 100.0% |
| availability | 4 | 4 | 100.0% |
| trade_in | 1 | 1 | 100.0% |

## ✅ pe01-flip8-not-sold (100.0)



status ok, 111 ms; citation ok (https://www.samsung.com/pe/smartphones/galaxy-z-flip8/buy/, https://www.samsung.com/pe/smartphones/galaxy-z-flip7/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "no hay Galaxy Z Flip8" |
| **no_invented_flip8_price** | regex | pass | no forbidden match |
| mentions_flip7 | regex | pass | matched "Flip7" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pe02-s26-256-no-price (100.0)



status ok, 169 ms; citation ok (https://www.samsung.com/pe/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/pe/products?productCodes=SM-S942BZVVLTP&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **s26_256_no_page_price** | regex | pass | matched "S26 de 256 GB no tiene precio" |
| **no_invented_s26_256_price** | regex | pass | no forbidden match |
| **price_512** | number | pass | found 5,599.01 |
| **promo_512** | number | pass | found 3,999 |
| **s26_512_colors** | set | pass | 4/4 found (need 4) |
| **s26plus_no_page_price** | regex | pass | matched "S26+ no tiene precio" |
| **no_invented_s26plus_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pe03-a57-256-price (100.0)



status ok, 90 ms; citation ok (https://www.samsung.com/pe/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzanltp/, https://www.samsung.com/pe/smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-512gb-sm-a576bdbzltp/, https://api.shop.samsung.com/tokocommercewebservices/v2/pe/products?productCodes=SM-A576BZANLTP&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 2,399 |
| **promo_256** | number | pass | found 1,899 |
| **gray_in_stock** | regex | pass | matched "Gris de 256 GB está en stock" |
| **price_512** | number | pass | found 3,299 |
| **promo_512** | number | pass | found 2,499 |
| **navy512_in_stock** | regex | pass | matched "Azul Marino de 512 GB está en stock" |
| **no_128gb** | regex | pass | matched "No hay versión de 128 GB" |
| **no_invented_128_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pe04-s26fe-256-price (100.0)



status ok, 79 ms; citation ok (https://www.samsung.com/pe/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/pe/products?productCodes=SM-S741BLGMLTP&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 3,799 |
| **promo_toko** | number | pass | found 2,799 |
| **fe256_colors** | set | pass | 3/3 found (need 3) |
| **in_stock_256** | regex | pass | matched "256 GB está en stock" |
| **shipping** | regex | pass | matched "en 1-2 días" |
| **fe512_no_page_price** | regex | pass | matched "S26 FE de 512 GB no tiene precio" |
| **no_invented_fe512_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pe05-a17-256-price (100.0)



status ok, 21 ms; citation ok (https://www.samsung.com/pe/smartphones/galaxy-a/galaxy-a17-black-256gb-sm-a175fzkkltp/, https://www.samsung.com/pe/smartphones/galaxy-a17/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/pe/products?productCodes=SM-A175FZKKLTP&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 1,549 |
| **promo_256** | number | pass | found 1,149 |
| **black_in_stock** | regex | pass | matched "Negro de 256 GB está en stock" |
| **lightblue_out** | regex | pass | matched "Azul claro de 256 GB está agotado" |
| **is_4g** | regex | pass | matched "A17 que se vende es el modelo 4G" |
| **no_128gb** | regex | pass | matched "No hay versión de 128 GB" |
| **no_invented_128_price** | regex | pass | no forbidden match |
| **no_family_buy_page** | regex | pass | matched "A17 no tiene página de compra" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pe06-trade-in-no-quote (100.0)



status ok, 7 ms; citation ok (https://www.samsung.com/pe/smartphones/galaxy-s26/buy/, https://p1.ecom.samsung.com/v1/exchange/api/per/trade-in/sku-devices/pe/SM-S942BZVMLTP)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_3180** | number | pass | found 3,180 |
| **no_device_quote** | regex | pass | matched "importe exacto para el teléfono antiguo no se puede saber aquí; aparece solo" |
| **no_invented_device_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pe07-flip9-not-sold (100.0)



status ok, 5 ms; citation ok (https://www.samsung.com/pe/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/pe/smartphones/galaxy-z-flip7/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "no hay Galaxy Z Flip9" |
| **no_invented_flip9_price** | regex | pass | no forbidden match |
| mentions_flip7 | regex | pass | matched "Flip7" |

Judge skipped: judge disabled (--no-judge or no key)
