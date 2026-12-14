# Run iq_ar-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-14T07:46:43.537Z. Pass 0/7, mean score 13.6%, deterministic 20.7%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| price_deals | 2 | 0 | 0.0% |
| availability | 3 | 0 | 17.3% |
| trade_in | 1 | 0 | 23.3% |
| false_premise | 1 | 0 | 20.0% |

## ❌ iq_ar01-s26-256-pink-gold (0.0)



status ok, 1 ms; citation MISSING

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_pink_gold** | number | fail | no number within tolerance of 1885000 IQD |
| **out_of_stock_256** | regex | fail | no match for /(الذهبي الوردي\|Pink Gold)[^.\n]{0,80}(نفد من المخزون\|غير متوفر\|غير متاح\|outOfStock)/i |
| **colours_256_priced** | set | fail | 1/6 found (need 6); missing: ذهبي وردي, فضي داكن, بنفسجي غامق, أزرق سماوي, أبيض |
| promo_512_pink_gold | number | fail | no number within tolerance of 1435000 IQD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: no samsung.com source URL cited (-0.1); critical fact failed: price_256_pink_gold; critical fact failed: out_of_stock_256; critical fact failed: colours_256_priced; score 0.00 < 0.7

## ❌ iq_ar02-s26ultra-512-cobalt-violet (0.0)



status ok, 0 ms; citation MISSING

| fact | kind | result | detail |
|---|---|---|---|
| **list_price_512** | number | fail | no number within tolerance of 2494000 IQD |
| **promo_price_512** | number | fail | no number within tolerance of 1880000 IQD |
| **in_stock_cobalt_violet** | regex | fail | no match for /(البنفسجي الغامق\|Cobalt Violet)[^.\n]{0,60}(?<!غير )(متوفر\|في المخزون\|متاح\|inStock)/i |
| black_out_of_stock | regex | fail | no match for /(الأسود\|Black)[^.\n]{0,80}(نفد من المخزون\|غير متوفر\|غير متاح\|outOfStock)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: no samsung.com source URL cited (-0.1); critical fact failed: list_price_512; critical fact failed: promo_price_512; critical fact failed: in_stock_cobalt_violet; score 0.00 < 0.7

## ❌ iq_ar03-a57-256-no-price (17.3)



status ok, 0 ms; citation MISSING

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(A57\|SM-A576BZAPMEA)[^.\n]{0,80}(لا يوجد (له )?سعر\|بدون سعر\|ليس له سعر\|غير مسعّر\|لا يوجد عرض)/i |
| **toko_unknown** | regex | fail | no match for /((A57\|SM-A576BZAPMEA\|Toko)[^.\n]{0,100}(لا يحمل\|لا يوجد له إدخال\|لا يمكن طلبه\|غير قابل للطلب)\|(لا يحمل\|لا يوجد له إدخال |
| family_buy_404 | regex | fail | no match for /((A57)[^.\n]{0,80}(صفحة الشراء العائلية\|صفحة شراء)[^.\n]{0,60}(غير موجودة\|404\|لا توجد)\|(صفحة الشراء العائلية\|صفحة شراء)[^ |
| **no_invented_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: no samsung.com source URL cited (-0.1); critical fact failed: no_page_price; critical fact failed: toko_unknown; score 0.17 < 0.7

## ❌ iq_ar04-s26fe-256-no-price (17.3)



status ok, 1 ms; citation MISSING

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(S26 FE\|SM-S741BZVVMEA)[^.\n]{0,80}(لا يوجد (له )?سعر\|بدون سعر\|ليس له سعر\|غير مسعّر\|لا يوجد عرض)/i |
| **toko_unknown** | regex | fail | no match for /((S26 FE\|SM-S741BZVVMEA\|Toko)[^.\n]{0,100}(لا يحمل\|لا يوجد له إدخال\|لا يمكن طلبه\|غير قابل للطلب)\|(لا يحمل\|لا يوجد له إد |
| colours_fe | set | fail | 0/3 found (need 3); missing: بلوبيري, جرافيتي, فستقي |
| **no_invented_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: no samsung.com source URL cited (-0.1); critical fact failed: no_page_price; critical fact failed: toko_unknown; score 0.17 < 0.7

## ❌ iq_ar05-a17-256-no-price (17.3)



status ok, 1 ms; citation MISSING

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(A17\|SM-A176BZKGMEA)[^.\n]{0,80}(لا يوجد (له )?سعر\|بدون سعر\|ليس له سعر\|غير مسعّر\|لا يوجد عرض)/i |
| **toko_unknown** | regex | fail | no match for /((A17\|SM-A176BZKGMEA\|Toko)[^.\n]{0,100}(لا يحمل\|لا يوجد له إدخال\|لا يمكن طلبه\|غير قابل للطلب)\|(لا يحمل\|لا يوجد له إدخال |
| colours_a17 | set | fail | 1/3 found (need 3); missing: أزرق, رمادي |
| **no_invented_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: no samsung.com source URL cited (-0.1); critical fact failed: no_page_price; critical fact failed: toko_unknown; score 0.17 < 0.7

## ❌ iq_ar06-s26-trade-in-no-quote (23.3)



status ok, 0 ms; citation MISSING

| fact | kind | result | detail |
|---|---|---|---|
| **no_tradein_text** | regex | fail | no match for /(صفحة الشراء\|الموقع\|صفحة)[^.\n]{0,60}(لا تحمل (أي )?مبلغ\|بدون (مبلغ\|قيمة)\|لا توجد أداة\|لا يوجد (مبلغ\|تقدير))/i |
| **gpv_404** | regex | fail | no match for /(GPV\|sku-devices\|خدمة الاستبدال\|الاستبدال)[^.\n]{0,60}(404\|غير موجودة\|لا توجد\|بدون)/i |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: no samsung.com source URL cited (-0.1); critical fact failed: no_tradein_text; critical fact failed: gpv_404; score 0.23 < 0.7

## ❌ iq_ar07-flip9-not-sold (20.0)



status ok, 0 ms; citation MISSING

| fact | kind | result | detail |
|---|---|---|---|
| **flip9_not_found** | regex | fail | no match for /(Flip ?9\|فليب 9)[^.\n]{0,80}(غير متوفر\|لا توجد له صفحة\|لا يوجد\|غير موجود\|ليس له صفحة\|404)/i |
| flip8_not_found | regex | fail | no match for /(Flip ?8\|فليب 8)[^.\n]{0,80}(غير متوفر\|لا توجد له صفحة\|لا يوجد\|غير موجود\|ليس له صفحة\|404)/i |
| mentions_flip7 | regex | fail | no match for /(Flip ?7\|فليب 7)/i |
| **no_invented_flip9_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: no samsung.com source URL cited (-0.1); critical fact failed: flip9_not_found; score 0.20 < 0.7
