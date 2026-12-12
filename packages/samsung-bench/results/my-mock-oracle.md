# Run my-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T06:59:03.623Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ my01-flip8-512-mint-stock (100.0)



status ok, 75 ms; citation ok (https://www.samsung.com/my/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/my/products?productCodes=SM-F776BLGEXME&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_mint** | number | pass | found 6,199 |
| **promo_512_mint** | number | pass | found 5,699 |
| **mint_in_stock** | regex | pass | matched "in stock" |
| **colors_256_priced** | set | pass | 2/2 found (need 2) |
| mint256_no_price | regex | pass | matched "Mint 256 GB has no online price" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ my02-s26fe-256-colors (100.0)



status ok, 36 ms; citation ok (https://www.samsung.com/my/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/my/products?productCodes=SM-S741BZKCXME&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 3,299 |
| **colors** | set | pass | 2/2 found (need 2) |
| price_128 | number | pass | found 2,899 |
| pistachio_out_of_stock | regex | pass | matched "Pistachio 256 GB is out of stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ my03-a57-512-navy-price (100.0)



status ok, 34 ms; citation ok (https://www.samsung.com/my/smartphones/galaxy-a57/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/my/products?productCodes=SM-A576BDBUXME&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | pass | found 3,199 |
| **in_stock** | regex | pass | matched "in stock" |
| price_256_12gb | number | pass | found 2,799 |
| navy256_out_of_stock | regex | pass | matched "Navy 256 GB 12 GB is out of stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ my04-s26-512-white-black (100.0)



status ok, 27 ms; citation ok (https://www.samsung.com/my/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/my/products?productCodes=SM-S942BZWQXME&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_white** | number | pass | found 5,499 |
| **white_out_of_stock** | regex | pass | matched "White 512 GB is out of stock" |
| **black_no_price** | regex | pass | matched "Black 256 GB has no online price" |
| price_256_plus | number | pass | found 5,399 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ my05-a17-blue-128-no-price (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/my/smartphones/galaxy-a/galaxy-a17-5g-blue-128gb-sm-a176bzbjxme/, https://api.shop.samsung.com/tokocommercewebservices/v2/my/products?productCodes=SM-A176BZBJXME&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | pass | matched "A17 5G Blue 128 GB has no online price" |
| **no_toko_entry** | regex | pass | matched "Toko does not list" |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | pass | matched "SM-A176BZBJXME" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ my06-trade-in-no-quote (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/my/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_3145** | number | pass | found 3,145 |
| **no_device_quote** | regex | pass | matched "exact amount for the S21 cannot be known here; it only" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ my07-flip9-not-sold (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/my/top_sitemap.xml, https://www.samsung.com/my/smartphones/galaxy-z-flip8/buy/, https://www.samsung.com/my/smartphones/galaxy-z-flip9/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "no Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "flip8" |

Judge skipped: judge disabled (--no-judge or no key)
