# Run za-mock-oracle2

Adapter `mock:oracle`, judge off, graded 2026-12-12T07:03:59.611Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 2 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ za01-flip8-256-mint-stock (100.0)



status ok, 164 ms; citation ok (https://www.samsung.com/za/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/za/products?productCodes=SM-F776BLGOAFA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found R 26,999 |
| **promo_256** | number | pass | found R 24,999 |
| **low_stock_mint** | regex | pass | matched "Mint 256 GB is low in stock" |
| **colors_256_priced** | set | pass | 4/4 found (need 4) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ za02-s26plus-256-no-price (100.0)



status ok, 88 ms; citation ok (https://www.samsung.com/za/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/za/products?productCodes=SM-S947BZKIAFA&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/za/products?productCodes=SM-S942BZKOAFA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Galaxy S26+ 256 GB Black has no price" |
| **no_toko_entry** | regex | pass | matched "Toko does not list the Galaxy S26+" |
| **price_256** | number | pass | found R 20,999 |
| **promo_256** | number | pass | found R 18,999 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ za03-a57-256-gray-promo (100.0)



status ok, 87 ms; citation ok (https://www.samsung.com/za/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/za/products?productCodes=SM-A576BZAPAFA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | pass | found R 10,499 |
| **list_price** | number | pass | found R 12,399 |
| **in_stock** | regex | pass | matched "Awesome Gray 256 GB is in stock" |
| **colors_256** | set | pass | 2/2 found (need 2) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ za04-s26fe-256-colors (100.0)



status ok, 84 ms; citation ok (https://www.samsung.com/za/smartphones/galaxy-s26/buy/, https://www.samsung.com/za/smartphones/galaxy-s/galaxy-s26-fe-graphite-256gb-sm-s741bzkvafa/, https://api.shop.samsung.com/tokocommercewebservices/v2/za/products?productCodes=SM-S741BZVVAFA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found R 17,999 |
| **colors_256_priced** | set | pass | 2/2 found (need 2) |
| **graphite_256_toko** | number | pass | found R 17,999 |
| **graphite_page_no_price** | regex | pass | matched "Graphite 256 GB has no price on the S26 buy page" |
| **graphite_ld_outofstock** | regex | pass | matched "Graphite 256 GB per-SKU page lists it as out of stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ za05-a17-128-price (100.0)



status ok, 18 ms; citation ok (https://www.samsung.com/za/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkeafa/, https://api.shop.samsung.com/tokocommercewebservices/v2/za/products?productCodes=SM-A176BZKEAFA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_128** | number | pass | found 5,499 |
| **in_stock** | regex | pass | matched "Black 128 GB is in stock" |
| **ld_price** | number | pass | found 5,499 |
| mentions_model_code | regex | pass | matched "SM-A176BZKEAFA" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ za06-flip8-trade-in-no-quote (100.0)



status ok, 71 ms; citation ok (https://www.samsung.com/za/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/zaf/trade-in/sku-devices/za/SM-F776BLGOAFA)

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_disclaimer** | regex | pass | matched "trade-in value is device and grading dependent" |
| **no_device_quote** | regex | pass | matched "No exact trade-in amount" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ za07-flip9-not-sold (100.0)



status ok, 71 ms; citation ok (https://www.samsung.com/za/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/za/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip9 is not sold" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
