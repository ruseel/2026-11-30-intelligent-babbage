# Run ae_ar-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-13T01:03:43.163Z. Pass 0/7, mean score 13.1%, deterministic 13.1%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 0 | 19.4% |
| price | 3 | 0 | 0.0% |
| trade-in | 1 | 0 | 33.3% |

## ❌ ae_ar01-flip8-512-mint (0.0)



status ok, 4 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_mint** | number | fail | no number within tolerance of 5499 AED |
| **mint_512_in_stock** | regex | fail | no match for /((ال)?أخضر (ال)?فاتح)[^.\n]{0,90}(?<!غير )(متوفر\|في المخزون\|متاح\|موجود)\|(?<!غير )(متوفر\|في المخزون\|متاح\|موجود)[^.\n]{0, |
| **no_price_256** | regex | fail | no match for /(256 ?GB)[^.\n]{0,80}(لا يوجد (لها\|له) سعر\|ليس (لها\|له) سعر\|لا سعر\|بدون سعر)\|(لا يوجد (لها\|له) سعر\|ليس (لها\|له) سعر)[ |
| colors_512_priced | set | fail | 0/3 found (need 3); missing: كريمي, جرافيتي, أخضر فاتح |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512_mint; critical fact failed: mint_512_in_stock; critical fact failed: no_price_256; score 0.00 < 0.7

## ❌ ae_ar02-s26-512-silver (0.0)



status ok, 5 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_silver** | number | fail | no number within tolerance of 4799 AED |
| **silver_512_out_of_stock** | regex | fail | no match for /((ال)?فضي (ال)?داكن)[^.\n]{0,90}(نفد من المخزون\|غير متوفر\|غير متاح\|غير موجود)\|(نفد من المخزون\|غير متوفر\|غير متاح\|غير مو |
| **price_256** | number | fail | no number within tolerance of 3999 AED |
| **price_s26plus_512** | number | fail | no number within tolerance of 5499 AED |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512_silver; critical fact failed: silver_512_out_of_stock; critical fact failed: price_256; critical fact failed: price_s26plus_512; score 0.00 < 0.7

## ❌ ae_ar03-a57-256-12-navy (0.0)



status ok, 3 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_12_navy** | number | fail | no number within tolerance of 2619 AED |
| **navy_in_stock** | regex | fail | no match for /((ال)?كحلي (ال)?أوسوم)[^.\n]{0,90}(?<!غير )(متوفر\|في المخزون\|متاح\|موجود)\|(?<!غير )(متوفر\|في المخزون\|متاح\|موجود)[^.\n]{0 |
| **price_128** | number | fail | no number within tolerance of 1919 AED |
| colors_256_12 | set | fail | 0/1 found (need 1); missing: كحلي أوسوم |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_12_navy; critical fact failed: navy_in_stock; critical fact failed: price_128; score 0.00 < 0.7

## ❌ ae_ar04-s26fe-256-colors (0.0)



status ok, 4 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 3059 AED |
| colors_fe | set | fail | 0/3 found (need 3); missing: أزرق بلوبيري, جرافيتي, فستقي |
| **blueberry_in_stock** | regex | fail | no match for /((ال)?أزرق (ال)?بلوبيري)[^.\n]{0,90}(?<!غير )(متوفر\|في المخزون\|متاح\|موجود)\|(?<!غير )(متوفر\|في المخزون\|متاح\|موجود)[^.\n] |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: blueberry_in_stock; score 0.00 < 0.7

## ❌ ae_ar05-a57-gray-128-no-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | fail | no match for /(A57 5G\|جالاكسي A57)[^.\n]{0,80}(لا يوجد (له\|لها) سعر\|ليس (له\|لها) سعر\|لا سعر\|بدون سعر)/i |
| **no_toko_entry** | regex | fail | no match for /(Toko\|المتجر الإلكتروني\|متجر سامسونج\|موقع سامسونج)[^.\n]{0,60}(لا يعرض\|لا يحمل\|لا يبيع\|لا يوجد لديه)\|(لا يعرض\|لا يحمل) |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | fail | no match for /SM-A576BZAMMEA/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_offer; critical fact failed: no_toko_entry; score 0.25 < 0.7

## ❌ ae_ar06-flip8-trade-in-no-quote (33.3)



status ok, 59 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_max** | number | fail | no number within tolerance of 1630 AED |
| **no_device_quote** | regex | fail | no match for /(القيمة\|المبلغ)[^.\n]{0,40}(الدقيقة\|المحددة)[^.\n]{0,80}(فقط\|خلال\|في خطوة\|أثناء\|لا يمكن)\|(لا\|ليس)[^.\n]{0,40}(قيمة\|مب |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: tradein_max; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ ae_ar07-flip9-not-sold (33.3)



status ok, 61 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9\|فليب 9)[^.\n]{0,80}(غير متوفر\|لا توجد له صفحة\|لا يوجد\|غير موجود\|ليس له صفحة)\|(غير متوفر\|لا يوجد)[^.\n]{0,60}(F |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
