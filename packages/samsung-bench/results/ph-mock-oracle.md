# Run ph-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T06:16:34.022Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 5 | 5 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ ph01-flip8-256-pink-promo (100.0)



status ok, 113 ms; citation ok (https://www.samsung.com/ph/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ph/products?productCodes=SM-F776BLIAPHL&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 77,990 |
| **promo_256** | number | pass | found 67,990 |
| **pink_in_stock** | regex | pass | matched "Pink 256 GB is in stock" |
| **colors_256** | set | pass | 3/3 found (need 3) |
| price_512 | number | pass | found 91,990 |
| mint_no_price | regex | pass | matched "Mint 256 GB SM-F776BLGAPHL has no price" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ph02-s26-256-no-price (100.0)



status ok, 32 ms; citation ok (https://www.samsung.com/ph/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ph/products?productCodes=SM-S947BZKBPHL&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "S26+ 256 GB has no price" |
| **no_toko_price** | regex | pass | matched "S26+ 256 GB has no price on the page: it is listed without a price" |
| **no_invented_price** | regex | pass | no forbidden match |
| price_512 | number | pass | found 82,990 |
| promo_512 | number | pass | found 74691 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ph03-a57-256-gray-price (100.0)



status ok, 32 ms; citation ok (https://www.samsung.com/ph/smartphones/galaxy-a57/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ph/products?productCodes=SM-A576BZASPHL&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 35,690 |
| **out_of_stock** | regex | pass | matched "Awesome Gray 256 GB is out of stock" |
| price_128 | number | pass | found 31,290 |
| colors_256 | set | pass | 3/3 found (need 3) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ph04-s26fe-256-colors (100.0)



status ok, 31 ms; citation ok (https://www.samsung.com/ph/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ph/products?productCodes=SM-S741BLGCPHL&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 53,990 |
| **colors_256** | set | pass | 1/1 found (need 1) |
| **in_stock** | regex | pass | matched "Pistachio 256 GB is in stock" |
| price_128 | number | pass | found 46,990 |
| no_256_graphite_blueberry | regex | pass | matched "Graphite SM-S741BZKCPHL and Blueberry SM-S741BZVCPHL have no price" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ph05-a17-128-black-price (100.0)



status ok, 71 ms; citation ok (https://www.samsung.com/ph/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkhphl/, https://www.samsung.com/ph/smartphones/galaxy-a/galaxy-a17-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ph/products?productCodes=SM-A176BZKHPHL&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_128** | number | pass | found 16,490 |
| **in_stock** | regex | pass | matched "in stock" |
| **no_family_page** | regex | pass | matched "no family buy page" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ph06-trade-in-no-quote (100.0)



status ok, 6 ms; citation ok (https://www.samsung.com/ph/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/phl/trade-in/sku-devices/ph/SM-F776BLIAPHL)

| fact | kind | result | detail |
|---|---|---|---|
| **headline_51100** | regex | pass | matched "₱51,100 with Trade-In" |
| **no_device_quote** | regex | pass | matched "amount for an S21 can be known here; it only appears in the trade-in step" |
| varies_by_condition | regex | pass | matched "depends on the device model and condition" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ph07-flip9-not-sold (100.0)



status ok, 9 ms; citation ok (https://www.samsung.com/ph/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/ph/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "no Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
