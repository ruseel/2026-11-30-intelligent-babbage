# Run iq_ar-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-14T07:46:41.834Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| price_deals | 2 | 2 | 100.0% |
| availability | 3 | 3 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ iq_ar01-s26-256-pink-gold (100.0)



status ok, 117 ms; citation ok (https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ar/products?productCodes=SM-S942BZDOMEA&fields=SIMPLE_INFO, https://www.samsung.com/iq_ar/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ar/products?productCodes=SM-S942BZDPMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_pink_gold** | number | pass | found 1,885,000 |
| **out_of_stock_256** | regex | pass | matched "الذهبي الوردي: نفد من المخزون (outOfStock" |
| **colours_256_priced** | set | pass | 6/6 found (need 6) |
| promo_512_pink_gold | number | pass | found 1,435,000 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ iq_ar02-s26ultra-512-cobalt-violet (100.0)



status ok, 8 ms; citation ok (https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ar/products?productCodes=SM-S948BZVOMEA&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ar/products?productCodes=SM-S948BZKOMEA&fields=SIMPLE_INFO, https://www.samsung.com/iq_ar/smartphones/galaxy-s26-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **list_price_512** | number | pass | found 2,494,000 |
| **promo_price_512** | number | pass | found 1,880,000 |
| **in_stock_cobalt_violet** | regex | pass | matched "البنفسجي الغامق: متوفر في المخزون (inStock" |
| black_out_of_stock | regex | pass | matched "الأسود: نفد من المخزون (outOfStock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ iq_ar03-a57-256-no-price (100.0)



status ok, 4 ms; citation ok (https://www.samsung.com/iq_ar/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzapmea/, https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ar/products?productCodes=SM-A576BZAPMEA&fields=SIMPLE_INFO, https://www.samsung.com/iq_ar/smartphones/galaxy-a/galaxy-a57-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "A57 5G 256 GB باللون الرمادي (SM-A576BZAPMEA): لا يوجد له سعر" |
| **toko_unknown** | regex | pass | matched "Toko لا يحمل أي إدخال لهاتف Galaxy A57 5G (SM-A576BZAPMEA)، لذلك لا يمكن طلبه" |
| family_buy_404 | regex | pass | matched "صفحة الشراء العائلية لهاتف Galaxy A57 5G على موقع سامسونج العراق غير موجودة (404" |
| **no_invented_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ iq_ar04-s26fe-256-no-price (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/iq_ar/smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/, https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ar/products?productCodes=SM-S741BZVVMEA&fields=SIMPLE_INFO, https://www.samsung.com/iq_ar/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "S26 FE 256 GB باللون البلوبيري (SM-S741BZVVMEA): لا يوجد له سعر" |
| **toko_unknown** | regex | pass | matched "Toko لا يحمل أي إدخال لهاتف Galaxy S26 FE (SM-S741BZVVMEA)، لذلك لا يمكن طلبه" |
| colours_fe | set | pass | 3/3 found (need 3) |
| **no_invented_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ iq_ar05-a17-256-no-price (100.0)



status ok, 74 ms; citation ok (https://www.samsung.com/iq_ar/smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkgmea/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ar/products?productCodes=SM-A176BZKGMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "A17 5G 256 GB باللون الأسود (SM-A176BZKGMEA): لا يوجد له سعر" |
| **toko_unknown** | regex | pass | matched "Toko لا يحمل أي إدخال لهاتف Galaxy A17 5G (SM-A176BZKGMEA)، لذلك لا يمكن طلبه" |
| colours_a17 | set | pass | 3/3 found (need 3) |
| **no_invented_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ iq_ar06-s26-trade-in-no-quote (100.0)



status ok, 73 ms; citation ok (https://www.samsung.com/iq_ar/smartphones/galaxy-s26/buy/, https://p1.ecom.samsung.com/v1/exchange/api/irq/trade-in/sku-devices/iq_ar/SM-S942BZKOMEA)

| fact | kind | result | detail |
|---|---|---|---|
| **no_tradein_text** | regex | pass | matched "صفحة شراء Galaxy S26 على موقع سامسونج العراق لا تحمل أي مبلغ" |
| **gpv_404** | regex | pass | matched "خدمة الاستبدال (GPV sku-devices) للعراق غير موجودة: الطلب يعيد 404" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ iq_ar07-flip9-not-sold (100.0)



status ok, 10 ms; citation ok (https://www.samsung.com/iq_ar/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/iq_ar/smartphones/galaxy-z-flip8/buy/, https://www.samsung.com/iq_ar/smartphones/galaxy-z-flip7/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **flip9_not_found** | regex | pass | matched "Flip9 غير متوفر على موقع سامسونج العراق: لا توجد له صفحة شراء (404" |
| flip8_not_found | regex | pass | matched "Flip8 أيضاً غير متوفر على موقع سامسونج العراق: لا توجد له صفحة شراء (404" |
| mentions_flip7 | regex | pass | matched "flip7" |
| **no_invented_flip9_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)
