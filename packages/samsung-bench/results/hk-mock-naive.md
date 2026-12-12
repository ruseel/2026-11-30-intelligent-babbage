# Run hk-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T08:04:13.992Z. Pass 0/7, mean score 8.3%, deterministic 8.3%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 5 | 0 | 0.0% |
| trade_in | 1 | 0 | 25.0% |
| false_premise | 1 | 0 | 33.3% |

## ❌ hk01-flip8-512-mint (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | fail | no number within tolerance of 11098 HKD |
| **mint_out_of_stock** | regex | fail | no match for /(晶瑛綠)[^.\n]{0,60}(缺貨\|無貨\|售罄\|已售罄\|暫無現貨\|沒有現貨)/ |
| **graphite_no_price** | regex | fail | no match for /(霧岩灰)[^.\n]{0,60}(沒有(網上)?(售價\|價格)\|無售價\|沒有發售\|未有售價)/ |
| pink_in_stock | regex | fail | no match for /(櫻花粉)[^.\n]{0,60}(有現貨\|有貨\|現貨)/ |
| in_stock_512_colors | set | fail | 0/1 found (need 1); missing: 櫻花粉 |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512; critical fact failed: mint_out_of_stock; critical fact failed: graphite_no_price; score 0.00 < 0.7

## ❌ hk02-s26-512-skyblue (0.0)



status ok, 70 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **skyblue_no_price** | regex | fail | no match for /(星澄藍)[^.\n]{0,60}(沒有(網上)?(售價\|價格)\|無售價\|沒有發售\|未有售價)/ |
| **skyblue_no_toko** | regex | fail | no match for /(星澄藍\|512GB)[^.\n]{0,80}(網上冇得買\|唔可以喺網上買\|未有喺網上發售\|網上買唔到\|冇得喺網上訂購)/ |
| **price_512** | number | fail | no number within tolerance of 9398 HKD |
| in_stock_512_colors | set | fail | 0/3 found (need 3); missing: 星曜黑, 星月銀, 星瑰金 |
| price_256 | number | fail | no number within tolerance of 7798 HKD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: skyblue_no_price; critical fact failed: skyblue_no_toko; critical fact failed: price_512; score 0.00 < 0.7

## ❌ hk03-a57-512-navy (0.0)



status ok, 71 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_navy** | number | fail | no number within tolerance of 6598 HKD |
| **gray_no_price** | regex | fail | no match for /(亮灰)[^.\n]{0,60}(沒有(網上)?(售價\|價格)\|無售價\|沒有發售\|未有售價)/ |
| **in_stock_512_colors** | set | fail | 0/1 found (need 1); missing: 軍藍 |
| price_256 | number | fail | no number within tolerance of 5398 HKD |
| in_stock_256_colors | set | fail | 0/4 found (need 4); missing: 亮灰, 冰藍, 軍藍, 霧紫 |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512_navy; critical fact failed: gray_no_price; critical fact failed: in_stock_512_colors; score 0.00 < 0.7

## ❌ hk04-s26plus-256-cobalt (0.0)



status ok, 71 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 9698 HKD |
| **cobalt_out_of_stock** | regex | fail | no match for /(星暮紫)[^.\n]{0,60}(缺貨\|無貨\|售罄\|已售罄\|暫無現貨\|沒有現貨)/ |
| black_in_stock | regex | fail | no match for /(星曜黑)[^.\n]{0,60}(有現貨\|有貨\|現貨)/ |
| skyblue_no_price | regex | fail | no match for /(星澄藍)[^.\n]{0,60}(沒有(網上)?(售價\|價格)\|無售價\|沒有發售\|未有售價)/ |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: cobalt_out_of_stock; score 0.00 < 0.7

## ❌ hk05-a17-128-price (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **page_price** | number | fail | no number within tolerance of 2498 HKD |
| **black_in_stock** | regex | fail | no match for /(黑色\|Black)[^.\n]{0,60}(有現貨\|有貨\|現貨)/ |
| price_256 | number | fail | no number within tolerance of 3398 HKD |
| **no_family_buy_page** | regex | fail | no match for /(A17 5G)[^.\n]{0,80}((沒有\|冇)(家族)?購買頁(面)?\|只有獨立產品頁\|只可以喺獨立產品頁\|要喺獨立產品頁買)/ |
| mentions_model_code | regex | fail | no match for /SM-A1760ZKBTGY/ |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: page_price; critical fact failed: black_in_stock; critical fact failed: no_family_buy_page; score 0.00 < 0.7

## ❌ hk06-flip8-trade-in-no-quote (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_3000** | regex | fail | no match for /(價格保證\|Trade-in)[^.\n]{0,40}(3,?000)/ |
| extra_400 | regex | fail | no match for /(額外)[^.\n]{0,20}(400\|四百)/ |
| **no_device_quote** | regex | fail | no match for /(S21)[^.\n]{0,80}(唔知\|未知\|唔能夠知道\|無法得知)/ |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_3000; critical fact failed: no_device_quote; score 0.25 < 0.7

## ❌ hk07-flip9-not-sold (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(未(有)?發售\|未推出\|冇得賣\|未上市\|唔存在\|冇呢款\|未有\|冇發售\|未有售賣)\|(冇\|沒有\|未有\|no)[^.\n]{0,60}(Flip ?9)/ |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/ |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
