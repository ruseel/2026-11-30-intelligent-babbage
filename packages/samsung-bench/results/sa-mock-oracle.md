# Run sa-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T06:00:22.621Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 3 | 100.0% |
| price | 3 | 3 | 100.0% |
| trade-in | 1 | 1 | 100.0% |

## ✅ sa01-flip8-no-price (100.0)



status ok, 16 ms; citation ok (https://www.samsung.com/sa/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/sa/products?productCodes=SM-F776BLGOMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **colors_256** | set | pass | 4/4 found (need 4) |
| **no_price_256** | regex | pass | matched "256 GB لا يوجد لها سعر" |
| **no_price_512** | regex | pass | matched "512 GB لا يوجد لها سعر" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sa02-s26-512-pinkgold (100.0)



status ok, 26 ms; citation ok (https://www.samsung.com/sa/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/sa/products?productCodes=SM-S942BZDPMEA&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/sa/products?productCodes=SM-S947BZDIMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_pinkgold** | number | pass | found 5,299 |
| **pinkgold_in_stock** | regex | pass | matched "ذهبي وردي 512 GB متوفر في المخزون" |
| **price_s26plus_256** | number | pass | found 5,049 |
| **s26_256_no_price** | regex | pass | matched "S26 256 GB لا يوجد له سعر" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sa03-a57-256-12-lilac (100.0)



status ok, 79 ms; citation ok (https://www.samsung.com/sa/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/sa/products?productCodes=SM-A576BZVVMEA&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/sa/products?productCodes=SM-A576BZVMMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_12_lilac** | number | pass | found 2,349 |
| **lilac_in_stock** | regex | pass | matched "ليلكي أوسوم 256 GB / 12 GB متوفر في المخزون" |
| **price_128** | number | pass | found 1,799 |
| **colors_256_12** | set | pass | 2/2 found (need 2) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sa04-s26fe-256-colors (100.0)



status ok, 73 ms; citation ok (https://www.samsung.com/sa/smartphones/galaxy-s26/buy/, https://www.samsung.com/sa/smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/, https://api.shop.samsung.com/tokocommercewebservices/v2/sa/products?productCodes=SM-S741BZVVMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_list** | number | pass | found 3,199 |
| **price_256_promo** | number | pass | found 2,949 |
| **colors_fe** | set | pass | 3/3 found (need 3) |
| **price_512_list** | number | pass | found 3,999 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sa05-a57-navy-128-no-price (100.0)



status ok, 7 ms; citation ok (https://www.samsung.com/sa/smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbmmea/, https://api.shop.samsung.com/tokocommercewebservices/v2/sa/products?productCodes=SM-A576BDBMMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | pass | matched "A57 5G كحلي أوسوم 128 GB لا يوجد له عرض سعر" |
| **no_toko_entry** | regex | pass | matched "Toko لا يدرج" |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | pass | matched "SM-A576BDBMMEA" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sa06-flip8-trade-in-no-quote (100.0)



status ok, 12 ms; citation ok (https://www.samsung.com/sa/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/sau/trade-in/sku-devices/sa/SM-F776BZKOMEA)

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_max** | number | pass | found 3,085 |
| **no_device_quote** | regex | pass | matched "قيمة S21 الدقيقة لا يمكن معرفتها من الصفحة؛ تظهر فقط في خطوة الاستبدال أثناء الط" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sa07-flip9-not-sold (100.0)



status ok, 12 ms; citation ok (https://www.samsung.com/sa/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/sa/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip9 غير موجود" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
