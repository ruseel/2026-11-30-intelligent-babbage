# Run tr-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T04:58:47.440Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 2 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ tr01-flip8-256-mint-stock (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/tr/smartphones/galaxy-z-flip8/buy/, https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/tr/products?productCodes=SM-F776BLGGTUR&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 115.999 |
| **mint_in_stock** | regex | pass | matched "Mint 256 GB stokta" |
| **colors_256** | set | pass | 3/3 found (need 3) |
| pink_no_price | regex | pass | matched "Pembe 256 GB'nin çevrimiçi fiyatı yok" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ tr02-s26-512-no-price (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/tr/smartphones/galaxy-s26/buy/, https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/tr/products?productCodes=SM-S942BZKHTUR&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Siyah 512 GB'nin sayfada fiyatı yok: fiyatsız" |
| **no_toko_entry** | regex | pass | matched "Siyah 512 GB çevrimiçi satılmıyor (Toko listelemiyor" |
| price_256 | number | pass | found 86.999 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ tr03-a57-256-gray-price (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/tr/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzadtur/, https://www.samsung.com/tr/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzabtur/, https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/tr/products?productCodes=SM-A576BZADTUR&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 42.999 |
| **in_stock** | regex | pass | matched "Gri 256 GB stokta" |
| price_128 | number | pass | found 36.999 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ tr04-s26fe-256-colors (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/tr/smartphones/galaxy-s26/buy/, https://www.samsung.com/tr/smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgtur/, https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/tr/products?productCodes=SM-S741BZVGTUR&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 54.999 |
| **colors** | set | pass | 3/3 found (need 3) |
| price_512 | number | pass | found 71.999 |
| ship_same_day | regex | pass | matched "aynı gün gönder" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ tr05-a57-navy-128-no-price (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/tr/smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbbtur/, https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/tr/products?productCodes=SM-A576BDBBTUR&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | pass | matched "A57 5G Lacivert 128 GB'nin çevrimiçi fiyatı yok" |
| **no_toko_entry** | regex | pass | matched "Toko Lacivert 128 GB'yi listelemiyor" |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | pass | matched "SM-A576BDBBTUR" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ tr06-flip8-trade-in-no-quote (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/tr/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/tur/trade-in/sku-devices/tr/SM-F776BZKGTUR)

| fact | kind | result | detail |
|---|---|---|---|
| **takas_7000** | regex | pass | matched "7.000 TL Takas+" |
| **no_device_quote** | regex | pass | matched "tutar burada bilinemez; yalnızca sipariş sırasındaki takas" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ tr07-flip9-not-sold (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/tr/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/tr/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip9 yok (satın alma sayfası yok" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
