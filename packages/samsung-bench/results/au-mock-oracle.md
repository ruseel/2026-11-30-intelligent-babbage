# Run au-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T04:59:59.742Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 2 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ au01-flip8-mint-256-low-stock (100.0)



status ok, 4 ms; citation ok (https://www.samsung.com/au/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/au/products?productCodes=SM-F776BLGAATS&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_mint** | number | pass | found $1,949 |
| **low_stock_mint** | regex | pass | matched "Mint 256 GB is low in stock" |
| **no_price_512_mint** | regex | pass | matched "Mint 512 GB has no online price" |
| colors_256_priced | set | pass | 1/1 found (need 1) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ au02-s26fe-128-pistachio (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/au/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/au/products?productCodes=SM-S741BLGAATS&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_128** | number | pass | found $1,149 |
| **in_stock** | regex | pass | matched "Pistachio 128 GB is in stock" |
| **no_price_256_pistachio** | regex | pass | matched "Pistachio 256 GB has no online price" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ au03-a57-promo-price (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/au/smartphones/galaxy-a57/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/au/products?productCodes=SM-A576BDBOATS&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | pass | found $699 |
| list_price | number | pass | found $849 |
| in_stock | regex | pass | matched "in stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ au04-s26fe-256 (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/au/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found $1,299 |
| **colors** | set | pass | 1/1 found (need 1) |
| price_128 | number | pass | found $1,149 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ au05-a17-no-online-price (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/au/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkcats/, https://api.shop.samsung.com/tokocommercewebservices/v2/au/products?productCodes=SM-A176BZKCATS&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | pass | matched "A17 5G has no online price" |
| **no_toko_entry** | regex | pass | matched "Toko does not list the A17 5G" |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | pass | matched "SM-A176BZKCATS" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ au06-trade-in-no-quote (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/au/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/aus/trade-in/sku-devices/au/SM-F776BLGAATS)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_870** | number | pass | found $870 |
| **no_device_quote** | regex | pass | matched "exact amount for the S21 cannot be known here; it only" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ au07-flip9-not-sold (100.0)



status ok, 5 ms; citation ok (https://www.samsung.com/au/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/au/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "no Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "flip8" |

Judge skipped: judge disabled (--no-judge or no key)
