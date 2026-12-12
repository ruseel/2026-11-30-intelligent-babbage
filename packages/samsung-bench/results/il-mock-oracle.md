# Run il-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T06:10:57.823Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 2 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ il01-flip8-256-graphite-stock (100.0)



status ok, 30 ms; citation ok (https://www.samsung.com/il/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/il/products?productCodes=SM-F776BZKGMEC&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 3,999 |
| **graphite_in_stock** | regex | pass | matched "שחור 256 GB במלאי" |
| **colors_256** | set | pass | 3/3 found (need 3) |
| pink_no_price | regex | pass | matched "ורוד 256 GB אין מחיר" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ il02-s26fe-pistachio-128-no-price (100.0)



status ok, 29 ms; citation ok (https://www.samsung.com/il/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/il/products?productCodes=SM-S741BLGDMEC&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "פיסטוק 128 GB אין מחיר" |
| **no_toko_entry** | regex | pass | matched "Toko לא רשמה" |
| **price_256** | number | pass | found 2,649 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ il03-a57-256-gray-price (100.0)



status ok, 29 ms; citation ok (https://www.samsung.com/il/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/il/products?productCodes=SM-A576BZAPMEC&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 1,999 |
| **in_stock** | regex | pass | matched "אפור 256 GB במלאי" |
| **price_128** | number | pass | found 1,749 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ il04-s26fe-256-colors (100.0)



status ok, 13 ms; citation ok (https://www.samsung.com/il/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/il/products?productCodes=SM-S741BLGGMEC&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 2,649 |
| **colors** | set | pass | 3/3 found (need 3) |
| **price_512** | number | pass | found 3,299 |
| pistachio_512_no_price | regex | pass | matched "פיסטוק 512 GB אין מחיר" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ il05-a17-black-128-no-price (100.0)



status ok, 312 ms; citation ok (https://www.samsung.com/il/smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzknmec/, https://api.shop.samsung.com/tokocommercewebservices/v2/il/products?productCodes=SM-A175FZKNMEC&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | pass | matched "A17 שחור 128 GB אין מחיר" |
| **no_toko_entry** | regex | pass | matched "Toko לא רשמה" |
| no_invented_price | regex | pass | no forbidden match |
| mentions_model_code | regex | pass | matched "SM-A175FZKNMEC" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ il06-flip8-trade-in-no-quote (100.0)



status ok, 192 ms; citation ok (https://www.samsung.com/il/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/isr/trade-in/sku-devices/il/SM-F776BZKGMEC)

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_4440** | regex | pass | matched "4,440 ש״ח" |
| **no_device_quote** | regex | pass | matched "סכום המדויק ל-S21 ידוע רק" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ il07-flip9-not-sold (100.0)



status ok, 47 ms; citation ok (https://www.samsung.com/il/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/il/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "אין Galaxy Z Flip9" |
| no_invented_flip9 | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
