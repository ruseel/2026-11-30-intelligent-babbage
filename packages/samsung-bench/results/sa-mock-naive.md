# Run sa-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T05:32:55.054Z. Pass 0/7, mean score 13.1%, deterministic 13.1%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 0 | 19.4% |
| price | 3 | 0 | 0.0% |
| trade-in | 1 | 0 | 33.3% |

## ❌ sa01-flip8-no-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **colors_256** | set | fail | 0/4 found (need 4); missing: أخضر فاتح, زهري, جرافيتي, كريمي |
| **no_price_256** | regex | fail | no match for /(256 ?GB)[^.\n]{0,60}(لا يوجد (?:له \|لها )?سعر\|سعر غير متاح\|لا يتوفر سعر\|ليس له سعر\|لا سعر له)/i |
| **no_price_512** | regex | fail | no match for /(512 ?GB)[^.\n]{0,60}(لا يوجد (?:له \|لها )?سعر\|سعر غير متاح\|لا يتوفر سعر\|ليس له سعر\|لا سعر له)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: colors_256; critical fact failed: no_price_256; critical fact failed: no_price_512; score 0.00 < 0.7

## ❌ sa02-s26-512-pinkgold (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_pinkgold** | number | fail | no number within tolerance of 5299 SAR |
| **pinkgold_in_stock** | regex | fail | no match for /((?:ال)?ذهبي (?:ال)?وردي)[^.\n]{0,60}(?<!غير )(متوفر\|في المخزون\|متاح\|موجود)/i |
| **price_s26plus_256** | number | fail | no number within tolerance of 5049 SAR |
| **s26_256_no_price** | regex | fail | no match for /(S26 256\|256 ?GB)[^.\n]{0,60}(لا يوجد (?:له \|لها )?سعر\|سعر غير متاح\|لا يتوفر سعر\|ليس له سعر\|لا سعر له)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512_pinkgold; critical fact failed: pinkgold_in_stock; critical fact failed: price_s26plus_256; critical fact failed: s26_256_no_price; score 0.00 < 0.7

## ❌ sa03-a57-256-12-lilac (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_12_lilac** | number | fail | no number within tolerance of 2349 SAR |
| **lilac_in_stock** | regex | fail | no match for /(ليلكي أوسوم)[^.\n]{0,60}(?<!غير )(متوفر\|في المخزون\|متاح\|موجود)/i |
| **price_128** | number | fail | no number within tolerance of 1799 SAR |
| **colors_256_12** | set | fail | 0/2 found (need 2); missing: كحلي أوسوم, ليلكي أوسوم |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_12_lilac; critical fact failed: lilac_in_stock; critical fact failed: price_128; critical fact failed: colors_256_12; score 0.00 < 0.7

## ❌ sa04-s26fe-256-colors (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_list** | number | fail | no number within tolerance of 3199 SAR |
| **price_256_promo** | number | fail | no number within tolerance of 2949 SAR |
| **colors_fe** | set | fail | 0/3 found (need 3); missing: فستقي, جرافيتي, أزرق بلوبيري |
| **price_512_list** | number | fail | no number within tolerance of 3999 SAR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_list; critical fact failed: price_256_promo; critical fact failed: colors_fe; critical fact failed: price_512_list; score 0.00 < 0.7

## ❌ sa05-a57-navy-128-no-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | fail | no match for /(A57 5G)[^.\n]{0,80}(لا يوجد (?:له \|لها )?(?:عرض )?سعر\|سعر غير متاح\|لا يتوفر سعر\|السعر غير معروض\|لا سعر له)/i |
| **no_toko_entry** | regex | fail | no match for /(Toko\|المتجر الإلكتروني\|موقع سامسونج)[^.\n]{0,60}(لا يدرج\|لا يعرض\|غير مدرج\|لا يدرجه)/i |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | fail | no match for /SM-A576BDBMMEA/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_offer; critical fact failed: no_toko_entry; score 0.25 < 0.7

## ❌ sa06-flip8-trade-in-no-quote (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_max** | number | fail | no number within tolerance of 3085 SAR |
| **no_device_quote** | regex | fail | no match for /(قيمة\|مبلغ\|سعر الاستبدال)[^.\n]{0,60}(غير معروف(?:ة)?\|لا يمكن معرفته\|لا يظهر هنا\|[تي]ظهر فقط)[^.\n]{0,60}(الطلب\|الاستبدا |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: tradein_max; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ sa07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(غير متوفر\|غير موجود\|لا يُباع\|لم يُطرح\|غير مباع\|غير مطروح)\|(لم\|لا)[^.\n]{0,60}(Flip ?9)/i |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
