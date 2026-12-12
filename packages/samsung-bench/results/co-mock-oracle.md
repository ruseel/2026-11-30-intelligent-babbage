# Run co-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T07:48:43.916Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| false_premise | 2 | 2 | 100.0% |
| availability | 4 | 4 | 100.0% |
| trade_in | 1 | 1 | 100.0% |

## ✅ co01-flip8-not-sold (100.0)



status ok, 500 ms; citation ok (https://www.samsung.com/co/smartphones/galaxy-z-flip8/buy/, https://www.samsung.com/co/smartphones/galaxy-z-flip7/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "no hay Galaxy Z Flip8" |
| **no_invented_flip8_price** | regex | pass | no forbidden match |
| mentions_flip7 | regex | pass | matched "Flip7" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ co02-s26-256-price (100.0)



status ok, 279 ms; citation ok (https://www.samsung.com/co/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/co/products?productCodes=SM-S942BZVKLTC&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/co/products?productCodes=SM-S947BZVJLTC&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found $4.679.900 |
| **promo_256** | number | pass | found $3.062.738 |
| **in_stock_colors** | set | pass | 4/4 found (need 4) |
| **s26plus_no_page_price** | regex | pass | matched "S26+ de 256 GB no tiene precio en la página: aparece sin precio" |
| **toko_s26plus_not_visible** | regex | pass | matched "S26+ 256 GB como PURCHASABLE_NOT_VISIBLE: no se puede comprar" |
| **no_invented_s26plus_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ co03-a57-256-price (100.0)



status ok, 198 ms; citation ok (https://www.samsung.com/co/smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbfltc/, https://api.shop.samsung.com/tokocommercewebservices/v2/co/products?productCodes=SM-A576BDBFLTC&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/co/products?productCodes=SM-A576BZAELTC&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found $2.899.900 |
| **promo_256** | number | pass | found $1.826.085 |
| **navy_in_stock** | regex | pass | matched "Azul Marino 256 GB está en stock" |
| **a57_128_no_price** | regex | pass | matched "128 GB no tiene precio" |
| **no_invented_128_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ co04-s26fe-256-price (100.0)



status ok, 197 ms; citation ok (https://www.samsung.com/co/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/co/products?productCodes=SM-S741BLGKLTC&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found $4.249.901 |
| **promo_toko** | number | pass | found $2.472.635 |
| **fe256_colors** | set | pass | 3/3 found (need 3) |
| **preorder** | regex | pass | matched "Verde Claro 256 GB está en preventa" |
| **shipping** | regex | pass | matched "16 dic. 2026" |
| **fe512_no_page_price** | regex | pass | matched "S26 FE de 512 GB no tiene precio" |
| **no_invented_fe512_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ co05-a17-256-price (100.0)



status ok, 11 ms; citation ok (https://www.samsung.com/co/smartphones/galaxy-a/galaxy-a17-black-256gb-sm-a175fzkhltc/, https://api.shop.samsung.com/tokocommercewebservices/v2/co/products?productCodes=SM-A175FZKHLTC&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/co/products?productCodes=SM-A175FZKGLTC&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found $1.099.900 |
| **promo_256** | number | pass | found $949.900 |
| **black_in_stock** | regex | pass | matched "Black 256 GB está en stock" |
| price_128_4 | number | pass | found $849.900 |
| **a17_128_6_no_price** | regex | pass | matched "128 GB con 6 GB de RAM no tiene precio" |
| **no_invented_128_6_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ co06-trade-in-no-quote (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/co/smartphones/galaxy-s26/buy/, https://p1.ecom.samsung.com/v1/exchange/api/col/trade-in/sku-devices/co/SM-S942BZVKLTC)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_2561200** | number | pass | found $2.561.200 |
| **no_device_quote** | regex | pass | matched "importe exacto para el teléfono antiguo no se puede saber aquí; aparece solo" |
| no_invented_device_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ co07-flip9-not-sold (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/co/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/co/smartphones/galaxy-z-flip7/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "no hay Galaxy Z Flip9" |
| **no_invented_flip9_price** | regex | pass | no forbidden match |
| mentions_flip7 | regex | pass | matched "Flip7" |

Judge skipped: judge disabled (--no-judge or no key)
