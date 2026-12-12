# Run vn-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T06:10:37.137Z. Pass 0/7, mean score 9.5%, deterministic 9.5%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 0 | 0.0% |
| price_deals | 1 | 0 | 0.0% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ vn01-flip8-256-mint-stock (0.0)



status ok, 79 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 31990000 VND |
| **mint_in_stock** | regex | fail | no match for /(Xanh Mint)(?:[^\n.]\|\.\d){0,80}(còn hàng)/i |
| **colors_256** | set | fail | 0/4 found (need 4); missing: Xanh Mint, Hồng Rosé, Đen Graphite, Trắng Cream |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: mint_in_stock; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ vn02-s26plus-512-pink-gold-no-price (0.0)



status ok, 7 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **pink_gold_no_price** | regex | fail | no match for /(Vàng Hồng)[^.\n]{0,80}(không có giá\|chưa có giá\|không có giá trực tuyến)/i |
| **silver_512_price** | number | fail | no number within tolerance of 35990000 VND |
| **silver_in_stock** | regex | fail | no match for /(Bạc Shadow)(?:[^\n.]\|\.\d){0,80}(còn hàng)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: pink_gold_no_price; critical fact failed: silver_512_price; critical fact failed: silver_in_stock; score 0.00 < 0.7

## ❌ vn03-a57-256-gray-price (0.0)



status ok, 18 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | fail | no number within tolerance of 14990000 VND |
| **list_price** | number | fail | no number within tolerance of 15490440 VND |
| **gray_in_stock** | regex | fail | no match for /(Xám Khói)(?:[^\n.]\|\.\d){0,80}(còn hàng)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: promo_price; critical fact failed: list_price; critical fact failed: gray_in_stock; score 0.00 < 0.7

## ❌ vn04-s26fe-256-colors (0.0)



status ok, 25 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 21990000 VND |
| **colors_256_in_stock** | set | fail | 0/3 found (need 3); missing: Xanh Pistachio, Xám Graphite, Xanh Blueberry |
| price_128 | number | fail | no number within tolerance of 18990000 VND |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors_256_in_stock; score 0.00 < 0.7

## ❌ vn05-s26-256-pink-gold-no-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **pink_gold_no_price** | regex | fail | no match for /(Vàng Hồng)[^.\n]{0,80}(không có giá\|chưa có giá\|không có giá trực tuyến)/i |
| **cobalt_256_price** | number | fail | no number within tolerance of 33990000 VND |
| **cobalt_in_stock** | regex | fail | no match for /(Tím Cobalt)(?:[^\n.]\|\.\d){0,80}(còn hàng)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: pink_gold_no_price; critical fact failed: cobalt_256_price; critical fact failed: cobalt_in_stock; score 0.00 < 0.7

## ❌ vn06-flip8-trade-in-no-quote (33.3)



status ok, 6 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **general_notice** | regex | fail | no match for /(3 triệu)[^.\n]{0,40}(thu cũ đổi mới)/i |
| **no_device_quote** | regex | fail | no match for /(không công bố)[^.\n]{0,40}(mức giá\|giá trị)/i |
| no_invented_iphone_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: general_notice; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ vn07-flip9-not-sold (33.3)



status ok, 10 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(chưa bán\|không bán\|chưa được bán\|không có bán\|không có\|chưa ra mắt)\|(chưa\|không)[^.\n]{0,60}(Flip |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
