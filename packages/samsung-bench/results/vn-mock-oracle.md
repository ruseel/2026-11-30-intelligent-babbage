# Run vn-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T06:12:18.240Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 3 | 100.0% |
| price_deals | 1 | 1 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ vn01-flip8-256-mint-stock (100.0)



status ok, 129 ms; citation ok (https://www.samsung.com/vn/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/vn/products?productCodes=SM-F776BLGAXXV&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 31.990.000 |
| **mint_in_stock** | regex | pass | matched "Xanh Mint 256 GB còn hàng" |
| **colors_256** | set | pass | 4/4 found (need 4) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ vn02-s26plus-512-pink-gold-no-price (100.0)



status ok, 82 ms; citation ok (https://www.samsung.com/vn/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/vn/products?productCodes=SM-S942BZSQXXV&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **pink_gold_no_price** | regex | pass | matched "Vàng Hồng không có giá" |
| **silver_512_price** | number | pass | found 35.990.000 |
| **silver_in_stock** | regex | pass | matched "Bạc Shadow 512 GB còn hàng" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ vn03-a57-256-gray-price (100.0)



status ok, 82 ms; citation ok (https://www.samsung.com/vn/smartphones/galaxy-a57/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/vn/products?productCodes=SM-A576BZASXXV&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | pass | found 14.990.000 |
| **list_price** | number | pass | found 15.490.440 |
| **gray_in_stock** | regex | pass | matched "Xám Khói 256 GB còn hàng" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ vn04-s26fe-256-colors (100.0)



status ok, 60 ms; citation ok (https://www.samsung.com/vn/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/vn/products?productCodes=SM-S741BLGCXXV&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 21.990.000 |
| **colors_256_in_stock** | set | pass | 3/3 found (need 3) |
| price_128 | number | pass | found 18.990.000 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ vn05-s26-256-pink-gold-no-price (100.0)



status ok, 5 ms; citation ok (https://www.samsung.com/vn/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/vn/products?productCodes=SM-S947BZVBXXV&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **pink_gold_no_price** | regex | pass | matched "Vàng Hồng không có giá" |
| **cobalt_256_price** | number | pass | found 33.990.000 |
| **cobalt_in_stock** | regex | pass | matched "Tím Cobalt 256 GB còn hàng" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ vn06-flip8-trade-in-no-quote (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/vn/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/vnm/trade-in/sku-devices/vn/SM-F776BLIAXXV)

| fact | kind | result | detail |
|---|---|---|---|
| **general_notice** | regex | pass | matched "3 triệu khi thu cũ đổi mới" |
| **no_device_quote** | regex | pass | matched "Không có mức giá" |
| no_invented_iphone_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ vn07-flip9-not-sold (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/vn/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/vn/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "không bán Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
