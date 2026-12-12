# Run id-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T06:14:52.322Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 2 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ id01-flip8-512-mint-stock (100.0)



status ok, 146 ms; citation ok (https://www.samsung.com/id/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/id/products?productCodes=SM-F776BLGEXID&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | pass | found Rp23.999.000 |
| **mint_in_stock** | regex | pass | matched "Mint 512 GB tersedia" |
| **colors_512** | set | pass | 4/4 found (need 4) |
| mint256_no_price | regex | pass | matched "Mint 256 GB tidak memiliki harga" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ id02-s26-512-no-price (100.0)



status ok, 111 ms; citation ok (https://www.samsung.com/id/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/id/products?productCodes=SM-S942BZKQXID&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Hitam 512 GB tidak ada harga" |
| **no_toko_entry** | regex | pass | matched "Hitam 512 GB tidak dijual online (Toko tidak mencantumkan" |
| price_256 | number | pass | found Rp17.499.000 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ id03-a57-256-gray-price (100.0)



status ok, 23 ms; citation ok (https://www.samsung.com/id/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-sm-sm-a576bzasxid/, https://api.shop.samsung.com/tokocommercewebservices/v2/id/products?productCodes=SM-A576BZASXID&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found Rp9.499.000 |
| **in_stock** | regex | pass | matched "Abu-abu 256 GB tersedia" |
| price_128 | number | pass | found Rp8.499.000 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ id04-s26fe-256-colors (100.0)



status ok, 24 ms; citation ok (https://www.samsung.com/id/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found Rp13.999.000 |
| **colors** | set | pass | 3/3 found (need 3) |
| price_128 | number | pass | found Rp11.999.000 |
| price_512 | number | pass | found Rp17.999.000 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ id05-a57-navy-12gb-no-price (100.0)



status ok, 30 ms; citation ok (https://www.samsung.com/id/smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-sm-sm-a576bdbtxid/, https://api.shop.samsung.com/tokocommercewebservices/v2/id/products?productCodes=SM-A576BDBTXID&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | pass | matched "A57 5G Navy 256 GB 12 GB tidak ada harga" |
| **no_toko_entry** | regex | pass | matched "Toko tidak mencantumkan" |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | pass | matched "SM-A576BDBTXID" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ id06-flip8-trade-in-no-quote (100.0)



status ok, 84 ms; citation ok (https://www.samsung.com/id/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/idn/trade-in/sku-devices/id/SM-F776BLGEXID)

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_range** | regex | pass | matched "Rp1 Juta hingga Rp8.9 Juta untuk Galaxy Flip8" |
| **no_device_quote** | regex | pass | matched "Nilai pasti untuk S21 tidak diketahui" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ id07-flip9-not-sold (100.0)



status ok, 66 ms; citation ok (https://www.samsung.com/id/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/id/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Tidak ada Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
