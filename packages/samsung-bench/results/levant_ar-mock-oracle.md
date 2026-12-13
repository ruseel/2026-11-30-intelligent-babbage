# Run levant_ar-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T12:54:19.749Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 3 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ levant_ar01-s26-256-no-price (100.0)



status ok, 9 ms; citation ok (https://www.samsung.com/levant_ar/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-S942BZDOMEA&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-S741BZVVMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Galaxy S26 256 GB باللون الذهبي الوردي (SM-S942BZDOMEA): لا يوجد له سعر" |
| **toko_unknown** | regex | pass | matched "لا يحمل أي إدخال لهاتف Galaxy S26 256 GB" |
| **no_invented_price** | regex | pass | no forbidden match |
| fe256_no_price | regex | pass | matched "S26 FE بذاكرة 256 GB (SM-S741BZVVMEA): لا يوجد له سعر" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ levant_ar02-s26ultra-256-cobalt-violet (100.0)



status ok, 5 ms; citation ok (https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-S948BZVIMEA&fields=SIMPLE_INFO, https://www.samsung.com/levant_ar/smartphones/galaxy-s26-ultra/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-S948BZKIMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 999 |
| **in_stock** | regex | pass | matched "بنفسجي الغامق 256 GB متوفر في المخزون" |
| **colours_256_priced** | set | pass | 4/4 found (need 4) |
| black_out_of_stock | regex | pass | matched "أسود 256 GB (SM-S948BZKIMEA) غير متوفر" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ levant_ar03-a57-256-8-light-blue (100.0)



status ok, 5 ms; citation ok (https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-A576BLBPMEA&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-A576BLBVMEA&fields=SIMPLE_INFO, https://www.samsung.com/levant_ar/smartphones/galaxy-a/galaxy-a57-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_8** | number | pass | found 409 |
| **in_stock** | regex | pass | matched "أزرق الثلجي أوسوم 256 GB / 8 GB رام متوفر في المخزون" |
| price_256_12 | number | pass | found 459 |
| **colours_256_8** | set | pass | 4/4 found (need 4) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ levant_ar04-s26fe-256-no-price (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/levant_ar/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-S741BZVVMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "S26 FE 256 GB (SM-S741BZVVMEA): لا يوجد له سعر" |
| **toko_unknown** | regex | pass | matched "لا يحمل أي إدخال لهاتف Galaxy S26 FE 256 GB" |
| **no_invented_price** | regex | pass | no forbidden match |
| **colours_256** | set | pass | 3/3 found (need 3) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ levant_ar05-a57-navy-256-12-no-price (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/levant_ar/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-A576BDBVMEA&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-A576BLBPMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "كحلي أوسوم 256 GB / 12 GB رام (SM-A576BDBVMEA): لا يوجد له سعر" |
| **toko_unknown** | regex | pass | matched "لا يحمل أي إدخال لهاتف Galaxy A57 5G باللون الكحلي أوسوم 256 GB" |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256_8 | number | pass | found 409 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ levant_ar06-s26-trade-in-no-quote (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/levant_ar/smartphones/galaxy-s26/buy/, https://p1.ecom.samsung.com/v1/exchange/api/jor/trade-in/sku-devices/jo/SM-S948BZVIMEA)

| fact | kind | result | detail |
|---|---|---|---|
| **no_tradein_text** | regex | pass | matched "صفحة شراء Galaxy S26 لا تحمل أي مبلغ للاستبدال ولا توجد أداة" |
| **no_device_quote** | regex | pass | matched "GPV للأجهزة ترد برمز 404" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ levant_ar07-flip9-not-sold (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/levant_ar/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/levant_ar/smartphones/galaxy-z-flip7/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip9 غير متوفر في الأردن إطلاقاً: لا توجد له صفحة" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip7 | regex | pass | matched "Flip7" |

Judge skipped: judge disabled (--no-judge or no key)
