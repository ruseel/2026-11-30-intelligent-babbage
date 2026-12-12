# Run be-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T06:13:57.028Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 2 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ be01-flip8-256-mint-stock (100.0)



status ok, 179 ms; citation ok (https://www.samsung.com/be/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/be/products?productCodes=SM-F776BLGGEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found € 1.299 |
| **mint_in_stock** | regex | pass | matched "Mint 256 GB is op voorraad" |
| **colors_256** | set | pass | 4/4 found (need 4) |
| price_512 | number | pass | found € 1.499 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ be02-s26plus-256-no-price (100.0)



status ok, 83 ms; citation ok (https://www.samsung.com/be/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/be/products?productCodes=SM-S947BZKDEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "S26+ 256 GB heeft geen prijs" |
| **toko_archived** | regex | pass | matched "S26+ 256 GB als ARCHIVED" |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256 | number | pass | found € 1.099 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ be03-a57-256-gray-price (100.0)



status ok, 85 ms; citation ok (https://www.samsung.com/be/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/be/products?productCodes=SM-A576BZADEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found € 659 |
| **in_stock** | regex | pass | matched "Awesome Gray 256 GB is op voorraad" |
| price_128 | number | pass | found € 579 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ be04-s26fe-256-colors (100.0)



status ok, 88 ms; citation ok (https://www.samsung.com/be/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found € 899 |
| **colors** | set | pass | 3/3 found (need 3) |
| price_128 | number | pass | found € 799 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ be05-a57-512-lilac-no-price (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/be/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/be/products?productCodes=SM-A576BZVHEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Awesome Lilac 512 GB heeft geen prijs" |
| **toko_archived** | regex | pass | matched "Toko vermeldt de 512 GB Awesome Lilac als ARCHIVED" |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256 | number | pass | found € 659 |
| mentions_model_code | regex | pass | matched "SM-A576BZVHEUB" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ be06-trade-in-iphone15pro-flip8 (100.0)



status ok, 10 ms; citation ok (https://p1.ecom.samsung.com/v1/exchange/api/bel/trade-in/sku-devices/be/SM-F776BZKGEUB, https://www.samsung.com/be/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **max_credit** | number | pass | found 309 |
| min_credit | number | pass | found 77 |
| range_varies | regex | pass | matched "afhangt van de staat" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ be07-flip9-not-sold (100.0)



status ok, 9 ms; citation ok (https://www.samsung.com/be/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/be/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "geen Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
