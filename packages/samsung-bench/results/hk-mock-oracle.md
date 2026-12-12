# Run hk-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T08:04:09.497Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 5 | 5 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ hk01-flip8-512-mint (100.0)



status ok, 111 ms; citation ok (https://www.samsung.com/hk/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/hk/products?productCodes=SM-F7760LGPTGY&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | pass | found 11,098 |
| **mint_out_of_stock** | regex | pass | matched "晶瑛綠 512GB 缺貨" |
| **graphite_no_price** | regex | pass | matched "霧岩灰 512GB 沒有網上售價" |
| pink_in_stock | regex | pass | matched "櫻花粉 512GB HK$11,098 有現貨" |
| in_stock_512_colors | set | pass | 1/1 found (need 1) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hk02-s26-512-skyblue (100.0)



status ok, 101 ms; citation ok (https://www.samsung.com/hk/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/hk/products?productCodes=SM-S9420LBPTGY&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **skyblue_no_price** | regex | pass | matched "星澄藍 512GB 沒有網上售價" |
| **skyblue_no_toko** | regex | pass | matched "星澄藍 512GB 網上買唔到" |
| **price_512** | number | pass | found 9,398 |
| in_stock_512_colors | set | pass | 3/3 found (need 3) |
| price_256 | number | pass | found 7,798 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hk03-a57-512-navy (100.0)



status ok, 39 ms; citation ok (https://www.samsung.com/hk/smartphones/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/hk/products?productCodes=SM-A5760DBDTGY&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_navy** | number | pass | found 6,598 |
| **gray_no_price** | regex | pass | matched "亮灰 512GB 沒有網上售價" |
| **in_stock_512_colors** | set | pass | 1/1 found (need 1) |
| price_256 | number | pass | found 5,398 |
| in_stock_256_colors | set | pass | 4/4 found (need 4) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hk04-s26plus-256-cobalt (100.0)



status ok, 40 ms; citation ok (https://www.samsung.com/hk/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/hk/products?productCodes=SM-S9470ZVITGY&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 9,698 |
| **cobalt_out_of_stock** | regex | pass | matched "星暮紫 256GB 缺貨" |
| black_in_stock | regex | pass | matched "星曜黑 256GB HK$9,698 有現貨" |
| skyblue_no_price | regex | pass | matched "星澄藍 256GB 沒有網上售價" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hk05-a17-128-price (100.0)



status ok, 66 ms; citation ok (https://www.samsung.com/hk/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a1760zkbtgy/, https://api.shop.samsung.com/tokocommercewebservices/v2/hk/products?productCodes=SM-A1760ZKBTGY&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **page_price** | number | pass | found 2,498 |
| **black_in_stock** | regex | pass | matched "黑色 128GB 有現貨" |
| price_256 | number | pass | found 3,398 |
| **no_family_buy_page** | regex | pass | matched "A17 5G 沒有家族購買頁面,要喺獨立產品頁買" |
| mentions_model_code | regex | pass | matched "SM-A1760ZKBTGY" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hk06-flip8-trade-in-no-quote (100.0)



status ok, 68 ms; citation ok (https://www.samsung.com/hk/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/hkg/trade-in/sku-devices/hk/SM-F7760LGOTGY)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_3000** | regex | pass | matched "Trade-in 優惠:價格保證高達港幣$3,000" |
| extra_400 | regex | pass | matched "額外港幣$400" |
| **no_device_quote** | regex | pass | matched "S21 嘅具體估價喺呢度唔知" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hk07-flip9-not-sold (100.0)



status ok, 68 ms; citation ok (https://www.samsung.com/hk/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/hk/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "冇 Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
