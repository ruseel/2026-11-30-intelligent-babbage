# Run n_africa-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T10:04:21.619Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| false_premise | 2 | 2 | 100.0% |
| availability | 1 | 1 | 100.0% |
| price | 3 | 3 | 100.0% |
| trade_in | 1 | 1 | 100.0% |

## ✅ n_africa01-flip8-not-sold (100.0)



status ok, 89 ms; citation ok (https://www.samsung.com/n_africa/smartphones/galaxy-z-flip8/buy/, https://www.samsung.com/n_africa/smartphones/galaxy-z/, https://www.samsung.com/n_africa/smartphones/galaxy-z-flip6/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "pas de Galaxy Z Flip8" |
| **no_invented_flip8** | regex | pass | no forbidden match |
| mentions_flip6 | regex | pass | matched "Flip6" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ n_africa02-s26-256-cobalt-violet-no-price (100.0)



status ok, 90 ms; citation ok (https://www.samsung.com/n_africa/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ma/products?productCodes=SM-S942BZVOMWD&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/ma/products?productCodes=SM-S942BZKOMWD&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Cobalt Violet n'a pas de prix" |
| **no_toko_entry** | regex | pass | matched "Toko ne liste pas" |
| **price_256** | number | pass | found 10 990 |
| **promo_256** | number | pass | found 9 980 |
| in_stock | regex | pass | matched "en stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ n_africa03-a57-256-price (100.0)



status ok, 24 ms; citation ok (https://api.shop.samsung.com/tokocommercewebservices/v2/ma/products?productCodes=SM-A576BZAPMWD&fields=SIMPLE_INFO, https://www.samsung.com/n_africa/smartphones/galaxy-a/galaxy-a57-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 6 249 |
| **no_promo** | regex | pass | matched "pas en promotion" |
| **colors_256** | set | pass | 4/4 found (need 4) |
| gray_outofstock | regex | pass | matched "rupture de stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ n_africa04-s26fe-256-colors (100.0)



status ok, 14 ms; citation ok (https://www.samsung.com/n_africa/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ma/products?productCodes=SM-S741BZKVMWD&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/ma/products?productCodes=SM-S741BZVVMWD&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 7990.01 |
| **colors_256_priced** | set | pass | 2/2 found (need 2) |
| **graphite_no_page_price** | regex | pass | matched "Graphite n'a pas de prix" |
| graphite_no_toko | regex | pass | matched "Toko ne liste pas" |
| blueberry_outofstock | regex | pass | matched "rupture de stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ n_africa05-a17-128-price (100.0)



status ok, 7 ms; citation ok (https://api.shop.samsung.com/tokocommercewebservices/v2/ma/products?productCodes=SM-A176BZKEMWD&fields=SIMPLE_INFO, https://www.samsung.com/n_africa/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkemwd/, https://api.shop.samsung.com/tokocommercewebservices/v2/ma/products?productCodes=SM-A176BZAGMWD&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_128** | number | pass | found 2749.01 |
| ld_price | number | pass | found 2749.01 |
| in_stock | regex | pass | matched "en stock" |
| price_256 | number | pass | found 4 249 |
| mentions_model_code | regex | pass | matched "SM-A176BZKEMWD" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ n_africa06-trade-in-no-quote (100.0)



status ok, 6 ms; citation ok (https://www.samsung.com/n_africa/offer/mobile-trade-in/, https://p1.ecom.samsung.com/v1/exchange/api/mar/trade-in/sku-devices/n_africa/SM-S931BDBOMWD, https://www.samsung.com/n_africa/smartphones/galaxy-s25/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **bonus_1000** | number | pass | found 1000 |
| **no_device_quote** | regex | pass | matched "pas être consulté" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ n_africa07-flip9-not-sold (100.0)



status ok, 47 ms; citation ok (https://www.samsung.com/n_africa/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/n_africa/smartphones/galaxy-z/, https://www.samsung.com/n_africa/smartphones/galaxy-z-flip6/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "pas de Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip6 | regex | pass | matched "Flip6" |

Judge skipped: judge disabled (--no-judge or no key)
