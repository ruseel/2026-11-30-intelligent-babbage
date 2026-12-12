# Run tw-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T09:48:08.325Z. Pass 0/7, mean score 9.5%, deterministic 9.5%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 5 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ tw01-flip8-512-mint (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | fail | no number within tolerance of 44900 TWD |
| **mint_in_stock** | regex | fail | no match for /(薄荷綠)[^.\n]{0,60}(有現貨\|有貨\|現貨)/ |
| **mint_no_256** | regex | fail | no match for /(薄荷綠)[^.\n]{0,60}(沒有 ?256 ?GB\|沒有這個容量\|不設 ?256 ?GB\|未有 ?256 ?GB)/ |
| pink_in_stock | regex | fail | no match for /(櫻花粉)[^.\n]{0,60}(有現貨\|有貨\|現貨)/ |
| **in_stock_512_colors** | set | fail | 0/4 found (need 4); missing: 奶油白, 櫻花粉, 石墨灰, 薄荷綠 |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512; critical fact failed: mint_in_stock; critical fact failed: mint_no_256; critical fact failed: in_stock_512_colors; score 0.00 < 0.7

## ❌ tw02-s26-512-blue (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_blue** | number | fail | no number within tolerance of 39900 TWD |
| **blue_preorder** | regex | fail | no match for /(漫遊藍)[^.\n]{0,60}(預購\|預訂\|2027/01/08)/ |
| **gold_preorder** | regex | fail | no match for /(漫遊金)[^.\n]{0,60}(預購\|預訂\|2026/12/18)/ |
| price_256 | number | fail | no number within tolerance of 33900 TWD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512_blue; critical fact failed: blue_preorder; critical fact failed: gold_preorder; score 0.00 < 0.7

## ❌ tw03-a57-512-navy (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_navy** | number | fail | no number within tolerance of 26990 TWD |
| **navy_in_stock** | regex | fail | no match for /(雅痞藍)[^.\n]{0,60}(有現貨\|有貨\|現貨)/ |
| **gray_no_512** | regex | fail | no match for /(工裝灰)[^.\n]{0,60}(沒有 ?512 ?GB\|沒有這個容量\|不設 ?512 ?GB\|未有 ?512 ?GB)/ |
| price_256_12 | number | fail | no number within tolerance of 22490 TWD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512_navy; critical fact failed: navy_in_stock; critical fact failed: gray_no_512; score 0.00 < 0.7

## ❌ tw04-s26plus-256-violet (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 42900 TWD |
| **violet_in_stock** | regex | fail | no match for /(漫遊紫)[^.\n]{0,60}(有現貨\|有貨\|現貨)/ |
| **no_family_buy_page** | regex | fail | no match for /(S26\+)[^.\n]{0,80}(沒有自己的(家族)?購買頁(面)?\|沒有(家族)?購買頁(面)?\|是 galaxy-s26 購買頁的選項)/ |
| s26plus_option | regex | fail | no match for /(S26\+)[^.\n]{0,60}(Galaxy S26\|galaxy-s26)/ |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: violet_in_stock; critical fact failed: no_family_buy_page; score 0.00 < 0.7

## ❌ tw05-a17-128-price (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **page_price** | number | fail | no number within tolerance of 11490 TWD |
| **black_in_stock** | regex | fail | no match for /(逆襲黑\|Black)[^.\n]{0,60}(有現貨\|有貨\|現貨)/ |
| price_6gb | number | fail | no number within tolerance of 10490 TWD |
| **no_family_buy_page** | regex | fail | no match for /(A17 5G)[^.\n]{0,80}((沒有)(家族)?購買頁(面)?\|只有獨立產品頁\|只能在獨立產品頁購買\|要在獨立產品頁購買)/ |
| mentions_model_code | regex | fail | no match for /SM-A1760ZKCBRI/ |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: page_price; critical fact failed: black_in_stock; critical fact failed: no_family_buy_page; score 0.00 < 0.7

## ❌ tw06-flip8-trade-in-no-quote (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_26300** | regex | fail | no match for /(舊換新\|Trade-in)[^.\n]{0,40}(26,?300)/ |
| **no_device_quote** | regex | fail | no match for /(S21)[^.\n]{0,80}(不知道\|未知\|無法得知\|要到訂購流程才知道)/ |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_26300; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ tw07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(未(有)?發售\|未推出\|沒有發售\|未上市\|不存在\|沒有這款\|未有\|沒有販售\|尚未發售)\|(沒有\|未有\|no)[^.\n]{0,60}(Flip ?9)/ |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/ |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
