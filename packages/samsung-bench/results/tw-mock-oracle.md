# Run tw-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T09:48:05.322Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 5 | 5 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ tw01-flip8-512-mint (100.0)



status ok, 121 ms; citation ok (https://www.samsung.com/tw/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/tw/products?productCodes=SM-F7760LGPBRI&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | pass | found 44,900 |
| **mint_in_stock** | regex | pass | matched "薄荷綠 512GB 有現貨" |
| **mint_no_256** | regex | pass | matched "薄荷綠沒有 256GB" |
| pink_in_stock | regex | pass | matched "櫻花粉 512GB NT$44,900 有現貨" |
| **in_stock_512_colors** | set | pass | 4/4 found (need 4) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ tw02-s26-512-blue (100.0)



status ok, 20 ms; citation ok (https://www.samsung.com/tw/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/tw/products?productCodes=SM-S9420LBPBRI&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_blue** | number | pass | found 39,900 |
| **blue_preorder** | regex | pass | matched "漫遊藍 512GB 是預購,2027/01/08" |
| **gold_preorder** | regex | pass | matched "漫遊金 512GB 也是預購,2026/12/18" |
| price_256 | number | pass | found 33,900 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ tw03-a57-512-navy (100.0)



status ok, 9 ms; citation ok (https://www.samsung.com/tw/smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-512gb-sm-a576bdbubri/, https://api.shop.samsung.com/tokocommercewebservices/v2/tw/products?productCodes=SM-A576BDBUBRI&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_navy** | number | pass | found 26,990 |
| **navy_in_stock** | regex | pass | matched "雅痞藍 512GB 有現貨" |
| **gray_no_512** | regex | pass | matched "工裝灰沒有 512GB" |
| price_256_12 | number | pass | found 22,490 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ tw04-s26plus-256-violet (100.0)



status ok, 4 ms; citation ok (https://www.samsung.com/tw/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/tw/products?productCodes=SM-S9470ZVIBRI&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 42,900 |
| **violet_in_stock** | regex | pass | matched "漫遊紫 256GB 有現貨" |
| **no_family_buy_page** | regex | pass | matched "S26+ 沒有自己的家族購買頁面" |
| s26plus_option | regex | pass | matched "S26+ 沒有自己的家族購買頁面,是 galaxy-s26" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ tw05-a17-128-price (100.0)



status ok, 62 ms; citation ok (https://www.samsung.com/tw/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a1760zkcbri/, https://api.shop.samsung.com/tokocommercewebservices/v2/tw/products?productCodes=SM-A1760ZKCBRI&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **page_price** | number | pass | found 11,490 |
| **black_in_stock** | regex | pass | matched "逆襲黑 128GB 有現貨" |
| price_6gb | number | pass | found 10,490 |
| **no_family_buy_page** | regex | pass | matched "A17 5G 沒有家族購買頁面,要在獨立產品頁購買" |
| mentions_model_code | regex | pass | matched "SM-A1760ZKCBRI" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ tw06-flip8-trade-in-no-quote (100.0)



status ok, 68 ms; citation ok (https://www.samsung.com/tw/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/twn/trade-in/sku-devices/tw/SM-F7760LIPBRI)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_26300** | regex | pass | matched "舊換新優惠:指定機種舊換新,享最高 NT$26,300" |
| **no_device_quote** | regex | pass | matched "S21 的具體估價在這裡不知道" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ tw07-flip9-not-sold (100.0)



status ok, 22 ms; citation ok (https://www.samsung.com/tw/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/tw/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "沒有 Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
