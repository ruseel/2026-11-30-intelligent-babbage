# Run cl-mock-oracle3

Adapter `mock:oracle`, judge off, graded 2026-12-12T10:09:49.300Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 6 | 6 | 100.0% |
| trade_in | 1 | 1 | 100.0% |

## ✅ cl01-flip8-not-sold (100.0)



status ok, 279 ms; citation ok (https://www.samsung.com/cl/smartphones/galaxy-z-flip8/buy/, https://www.samsung.com/cl/smartphones/galaxy-z-flip7/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "no hay Galaxy Z Flip8" |
| **no_invented_flip8_price** | regex | pass | no forbidden match |
| **flip7_no_page_price** | regex | pass | matched "Flip7 actual no tiene precio en su página de compra (BC_GROUP sin precio" |
| mentions_flip7 | regex | pass | matched "Flip7" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ cl02-s26-256-price (100.0)



status ok, 118 ms; citation ok (https://www.samsung.com/cl/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/cl/products?productCodes=SM-S942BZVKLTL&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/cl/products?productCodes=SM-S947BZKJLTL&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found $1.209.990 |
| **in_stock_colors** | set | pass | 4/4 found (need 4) |
| **s26plus_price** | number | pass | found $1.439.990 |
| **s26plus_other_no_price** | regex | pass | matched "S26+ de 256 GB en otros colores no tiene precio" |
| **s26_pinkgold_silvershadow_no_price** | regex | pass | matched "S26 de 256 GB en Pink Gold y Silver Shadow no tiene precio" |
| **no_invented_s26plus_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ cl03-a57-256-price (100.0)



status ok, 168 ms; citation ok (https://www.samsung.com/cl/smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbfltl/, https://www.samsung.com/cl/smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbeltl/, https://www.samsung.com/cl/smartphones/galaxy-a57-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found $749.990 |
| **navy_in_stock** | regex | pass | matched "Azul Marino 256 GB está en stock" |
| **price_128** | number | pass | found $659.989 |
| **no_family_buy_page** | regex | pass | matched "A57 5G no tiene página de compra de familia: se vende solo por páginas" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ cl04-s26fe-256-price (100.0)



status ok, 169 ms; citation ok (https://www.samsung.com/cl/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/cl/products?productCodes=SM-S741BLGKLTL&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/cl/products?productCodes=SM-S741BLGJLTL&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found $959.990 |
| **fe256_colors** | set | pass | 3/3 found (need 3) |
| **shipping** | regex | pass | matched "en 1-3 días" |
| **price_128** | number | pass | found $839.990 |
| **price_512** | number | pass | found $1.189.990 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ cl05-a17-256-price (100.0)



status ok, 29 ms; citation ok (https://www.samsung.com/cl/smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkqltl/, https://www.samsung.com/cl/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkoltl/, https://www.samsung.com/cl/smartphones/galaxy-a17-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found $479.990 |
| **black_in_stock** | regex | pass | matched "Black 256 GB está en stock" |
| **price_128** | number | pass | found $299.989 |
| **gray256_no_price** | regex | pass | matched "Gray de 256 GB no tiene precio" |
| **no_invented_gray256_price** | regex | pass | no forbidden match |
| **no_family_buy_page** | regex | pass | matched "A17 5G no tiene página de compra de familia: se vende solo por páginas" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ cl06-trade-in-no-quote (100.0)



status ok, 93 ms; citation ok (https://www.samsung.com/cl/smartphones/galaxy-s26/buy/, https://p1.ecom.samsung.com/v1/exchange/api/chl/trade-in/sku-devices/cl/SM-S942BZVKLTL)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_523000** | number | pass | found $523.000 |
| **no_device_quote** | regex | pass | matched "importe exacto para el teléfono antiguo no se puede saber aquí; aparece solo" |
| no_invented_device_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ cl07-flip9-not-sold (100.0)



status ok, 96 ms; citation ok (https://www.samsung.com/cl/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/cl/smartphones/galaxy-z-flip7/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "no hay Galaxy Z Flip9" |
| **no_invented_flip9_price** | regex | pass | no forbidden match |
| mentions_flip7 | regex | pass | matched "Flip7" |

Judge skipped: judge disabled (--no-judge or no key)
