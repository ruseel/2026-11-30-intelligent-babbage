# Run hk_en-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T12:34:11.762Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 5 | 5 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ hk_en01-flip8-512-mint (100.0)



status ok, 18 ms; citation ok (https://www.samsung.com/hk_en/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/hk_en/products?productCodes=SM-F7760LGPTGY&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | pass | found 11,098 |
| **mint_out_of_stock** | regex | pass | matched "Mint 512GB is out of stock" |
| **graphite_no_price** | regex | pass | matched "Graphite 512GB has no online price" |
| pink_in_stock | regex | pass | matched "Pink 512GB is HK$11,098 and in stock" |
| in_stock_512_colors | set | pass | 1/1 found (need 1) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hk_en02-s26-512-skyblue (100.0)



status ok, 14 ms; citation ok (https://www.samsung.com/hk_en/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/hk_en/products?productCodes=SM-S9420LBPTGY&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **skyblue_no_price** | regex | pass | matched "Sky blue 512GB has no online price" |
| **skyblue_no_toko** | regex | pass | matched "Sky blue 512GB cannot be bought online" |
| **price_512** | number | pass | found 9,398 |
| in_stock_512_colors | set | pass | 3/3 found (need 3) |
| price_256 | number | pass | found 7,798 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hk_en03-a57-512-navy (100.0)



status ok, 5 ms; citation ok (https://www.samsung.com/hk_en/smartphones/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/hk_en/products?productCodes=SM-A5760DBDTGY&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_navy** | number | pass | found 6,598 |
| **gray_no_price** | regex | pass | matched "Awesome Gray 512GB has no online price" |
| **in_stock_512_colors** | set | pass | 1/1 found (need 1) |
| price_256 | number | pass | found 5,398 |
| in_stock_256_colors | set | pass | 4/4 found (need 4) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hk_en04-s26plus-256-cobalt (100.0)



status ok, 4 ms; citation ok (https://www.samsung.com/hk_en/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/hk_en/products?productCodes=SM-S9470ZVITGY&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 9,698 |
| **cobalt_out_of_stock** | regex | pass | matched "Cobalt Violet 256GB is out of stock" |
| black_in_stock | regex | pass | matched "Black 256GB is HK$9,698 and in stock" |
| skyblue_no_price | regex | pass | matched "Sky blue 256GB has no online price" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hk_en05-a17-128-price (100.0)



status ok, 10 ms; citation ok (https://www.samsung.com/hk_en/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a1760zkbtgy/, https://api.shop.samsung.com/tokocommercewebservices/v2/hk_en/products?productCodes=SM-A1760ZKBTGY&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **page_price** | number | pass | found 2,498 |
| **black_in_stock** | regex | pass | matched "Black 128GB is in stock" |
| price_256 | number | pass | found 3,398 |
| **no_family_buy_page** | regex | pass | matched "A17 5G has no family buy page" |
| mentions_model_code | regex | pass | matched "SM-A1760ZKBTGY" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hk_en06-flip8-trade-in-no-quote (100.0)



status ok, 7 ms; citation ok (https://www.samsung.com/hk_en/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/hkg/trade-in/sku-devices/hk_en/SM-F7760LGOTGY)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_3000** | regex | pass | matched "trade-in offer: a price guarantee of up to HK$3,000" |
| extra_400 | regex | pass | matched "extra HK$400" |
| **no_device_quote** | regex | pass | matched "S21's exact quote is not known here; it only appears in the trade-in step of the" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hk_en07-flip9-not-sold (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/hk_en/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/hk_en/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "not sell the Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
