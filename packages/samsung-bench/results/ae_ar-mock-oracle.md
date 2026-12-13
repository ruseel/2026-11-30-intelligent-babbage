# Run ae_ar-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-13T01:03:33.480Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 3 | 100.0% |
| price | 3 | 3 | 100.0% |
| trade-in | 1 | 1 | 100.0% |

## ✅ ae_ar01-flip8-512-mint (100.0)



status ok, 197 ms; citation ok (https://www.samsung.com/ae_ar/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ae_ar/products?productCodes=SM-F776B&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_mint** | number | pass | found 5,499 |
| **mint_512_in_stock** | regex | pass | matched "الأخضر الفاتح سعة 512 GB متوفر في المخزون" |
| **no_price_256** | regex | pass | matched "256 GB لا يوجد لها سعر" |
| colors_512_priced | set | pass | 3/3 found (need 3) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ae_ar02-s26-512-silver (100.0)



status ok, 82 ms; citation ok (https://www.samsung.com/ae_ar/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ae_ar/products?productCodes=SM-S942B,SM-S947B,SM-S741B&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_silver** | number | pass | found 4,799 |
| **silver_512_out_of_stock** | regex | pass | matched "الفضي الداكن سعة 512 GB غير متوفر" |
| **price_256** | number | pass | found 3,999 |
| **price_s26plus_512** | number | pass | found 5,499 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ae_ar03-a57-256-12-navy (100.0)



status ok, 76 ms; citation ok (https://www.samsung.com/ae_ar/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ae_ar/products?productCodes=SM-A576B&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_12_navy** | number | pass | found 2,619 |
| **navy_in_stock** | regex | pass | matched "الكحلي أوسوم سعة 256 GB ورام 12 GB متوفر في المخزون" |
| **price_128** | number | pass | found 1,919 |
| colors_256_12 | set | pass | 1/1 found (need 1) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ae_ar04-s26fe-256-colors (100.0)



status ok, 81 ms; citation ok (https://www.samsung.com/ae_ar/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ae_ar/products?productCodes=SM-S942B,SM-S947B,SM-S741B&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 3,059 |
| colors_fe | set | pass | 3/3 found (need 3) |
| **blueberry_in_stock** | regex | pass | matched "الأزرق بلوبيري سعة 256 GB متوفر في المخزون" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ae_ar05-a57-gray-128-no-price (100.0)



status ok, 27 ms; citation ok (https://www.samsung.com/ae_ar/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzammea/, https://www.samsung.com/ae_ar/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ae_ar/products?productCodes=SM-A576B&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | pass | matched "A57 5G باللون الرمادي سعة 128 GB لا يوجد له سعر" |
| **no_toko_entry** | regex | pass | matched "Toko لا يعرض" |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | pass | matched "sm-a576bzammea" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ae_ar06-flip8-trade-in-no-quote (100.0)



status ok, 91 ms; citation ok (https://www.samsung.com/ae_ar/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/are/trade-in/sku-devices/ae_ar/SM-F776BZKOMEA)

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_max** | number | pass | found 1,630 |
| **no_device_quote** | regex | pass | matched "القيمة الدقيقة لهاتف S21 لا يمكن معرفتها هنا؛ فهي تظهر فقط في خطوات الاستبدال أث" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ae_ar07-flip9-not-sold (100.0)



status ok, 70 ms; citation ok (https://www.samsung.com/ae_ar/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/ae_ar/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip9 غير متوفر" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
