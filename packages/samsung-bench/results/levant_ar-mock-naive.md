# Run levant_ar-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T12:54:22.261Z. Pass 0/7, mean score 20.2%, deterministic 20.2%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 0 | 25.0% |
| price_deals | 2 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ levant_ar01-s26-256-no-price (25.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(ذهبي وردي\|الذهبي الوردي\|Galaxy S26 256 ?GB)[^.\n]{0,60}(لا يوجد (له )?سعر\|بدون سعر\|ليس له سعر\|غير مسعّر)/i |
| **toko_unknown** | regex | fail | no match for /((ذهبي وردي\|256 ?GB)[^.\n]{0,100}(لا يحمل\|لا يوجد له إدخال\|لا يمكن طلبه\|غير قابل للطلب)\|(لا يحمل\|لا يوجد له إدخال)[^.\n] |
| **no_invented_price** | regex | pass | no forbidden match |
| fe256_no_price | regex | fail | no match for /(S26 FE\|بلوبيري)[^.\n]{0,80}(لا يوجد (له )?سعر\|بدون سعر\|ليس له سعر)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: toko_unknown; score 0.25 < 0.7

## ❌ levant_ar02-s26ultra-256-cobalt-violet (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 999 JOD |
| **in_stock** | regex | fail | no match for /(بنفسجي (ال)?غامق)[^.\n]{0,60}(?<!غير )(متوفر\|في المخزون\|متاح\|موجود)/i |
| **colours_256_priced** | set | fail | 1/4 found (need 4); missing: بنفسجي غامق, ذهبي وردي, فضي داكن |
| black_out_of_stock | regex | fail | no match for /(أسود)[^.\n]{0,80}(نفد من المخزون\|غير متوفر\|غير متاح)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: in_stock; critical fact failed: colours_256_priced; score 0.00 < 0.7

## ❌ levant_ar03-a57-256-8-light-blue (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_8** | number | fail | no number within tolerance of 409 JOD |
| **in_stock** | regex | fail | no match for /(أزرق (ال)?ثلجي أوسوم)[^.\n]{0,60}(?<!غير )(متوفر\|في المخزون\|متاح\|موجود)/i |
| price_256_12 | number | fail | no number within tolerance of 459 JOD |
| **colours_256_8** | set | fail | 0/4 found (need 4); missing: كحلي أوسوم, أزرق ثلجي أوسوم, رمادي أوسوم, ليلكي أوسوم |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_8; critical fact failed: in_stock; critical fact failed: colours_256_8; score 0.00 < 0.7

## ❌ levant_ar04-s26fe-256-no-price (25.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(بلوبيري\|S26 FE)[^.\n]{0,80}(لا يوجد (له )?سعر\|بدون سعر\|ليس له سعر)/i |
| **toko_unknown** | regex | fail | no match for /((بلوبيري\|S26 FE\|256 ?GB)[^.\n]{0,100}(لا يحمل\|لا يوجد له إدخال\|لا يمكن طلبه\|غير قابل للطلب)\|(لا يحمل\|لا يوجد له إدخال) |
| **no_invented_price** | regex | pass | no forbidden match |
| **colours_256** | set | fail | 0/3 found (need 3); missing: فستقي, بلوبيري, جرافيتي |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: toko_unknown; critical fact failed: colours_256; score 0.25 < 0.7

## ❌ levant_ar05-a57-navy-256-12-no-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(كحلي أوسوم\|256 ?GB)[^.\n]{0,60}(لا يوجد (له )?سعر\|بدون سعر\|ليس له سعر)/i |
| **toko_unknown** | regex | fail | no match for /((كحلي أوسوم\|256 ?GB)[^.\n]{0,100}(لا يحمل\|لا يوجد له إدخال\|لا يمكن طلبه\|غير قابل للطلب)\|(لا يحمل\|لا يوجد له إدخال)[^.\n |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256_8 | number | fail | no number within tolerance of 409 JOD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: toko_unknown; score 0.25 < 0.7

## ❌ levant_ar06-s26-trade-in-no-quote (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_tradein_text** | regex | fail | no match for /(صفحة الشراء\|الموقع\|صفحة)[^.\n]{0,60}(لا تحمل (أي )?مبلغ\|بدون (مبلغ\|قيمة)\|لا توجد أداة\|لا يوجد (مبلغ\|تقدير))/i |
| **no_device_quote** | regex | fail | no match for /(GPV\|sku-devices\|الاستبدال)[^.\n]{0,60}(404\|غير موجود\|لا توجد\|بدون)/i |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_tradein_text; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ levant_ar07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9\|فليب 9)[^.\n]{0,80}(غير متوفر\|لا توجد له صفحة\|لا يوجد\|غير موجود\|ليس له صفحة)/i |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip7 | regex | fail | no match for /Flip ?7/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
