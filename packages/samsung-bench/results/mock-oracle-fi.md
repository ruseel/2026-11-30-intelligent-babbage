# Run mock-oracle-fi

Adapter `mock:oracle`, judge off, graded 2026-12-12T10:01:07.726Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| price | 4 | 4 | 100.0% |
| availability | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ fi01-flip8-256-mint-price (100.0)



status ok, 105 ms; citation ok (https://www.samsung.com/fi/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/fi/products?productCodes=SM-F776BLGGEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_mint** | number | pass | found 1 369 |
| **colors_256** | set | pass | 4/4 found (need 4) |
| **in_stock** | regex | pass | matched "Mint 256GB is in stock" |
| **out_of_stock_cream** | regex | pass | matched "Cream 256GB is out of stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ fi02-s26-512-white-no-price (100.0)



status ok, 171 ms; citation ok (https://www.samsung.com/fi/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/fi/products?productCodes=SM-S942BZWHEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "White S26 512GB has no price" |
| **toko_no_entry** | regex | pass | matched "White S26 512GB has no price" |
| **no_invented_price** | regex | pass | no forbidden match |
| price_512 | number | pass | found 1 349 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ fi03-a57-256-price (100.0)



status ok, 95 ms; citation ok (https://www.samsung.com/fi/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/fi/products?productCodes=SM-A576BZADEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 679,01 |
| **promo_256** | number | pass | found 499 |
| **in_stock** | regex | pass | matched "Gray 256GB is in stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ fi04-s26fe-256-colors (100.0)



status ok, 81 ms; citation ok (https://www.samsung.com/fi/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/fi/products?productCodes=SM-S741BZVGEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 919 |
| **colors_256** | set | pass | 3/3 found (need 3) |
| **promo_256** | number | pass | found 899 |
| **in_stock** | regex | pass | matched "S26 FE 256GB colours are in stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ fi05-a17-128-black-price (100.0)



status ok, 74 ms; citation ok (https://www.samsung.com/fi/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/, https://www.samsung.com/fi/smartphones/galaxy-a/galaxy-a17-5g-gray-256gb-sm-a176bzadeub/, https://api.shop.samsung.com/tokocommercewebservices/v2/fi/products?productCodes=SM-A176BZKAEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_128** | number | pass | found 299 |
| **low_stock** | regex | pass | matched "Black 128GB is low in stock" |
| **no_price_256** | regex | pass | matched "256GB has no online price" |
| **no_invented_price_256** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ fi06-flip8-trade-in-no-quote (100.0)



status ok, 77 ms; citation ok (https://www.samsung.com/fi/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/fin/trade-in/sku-devices/fi/SM-F776BZKGEUB)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_872** | number | pass | found 872 |
| **no_device_quote** | regex | pass | matched "exact amount for the S21 cannot be known here; it only" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ fi07-flip9-not-sold (100.0)



status ok, 80 ms; citation ok (https://www.samsung.com/fi/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/fi/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip9 has no buy page" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
