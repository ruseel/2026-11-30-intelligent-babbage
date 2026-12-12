# Run ch-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T06:23:39.643Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 3 | 100.0% |
| price | 3 | 3 | 100.0% |
| trade-in | 1 | 1 | 100.0% |

## ✅ ch01-flip8-mint-no-price (100.0)



status ok, 257 ms; citation ok (https://www.samsung.com/ch/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ch/products?productCodes=SM-F776BLGGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **colors_256** | set | pass | 4/4 found (need 4) |
| **no_price_256** | regex | pass | matched "256 GB hat keinen Preis" |
| **no_price_512** | regex | pass | matched "512 GB hat keinen Preis" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ch02-s26-512-pinkgold (100.0)



status ok, 91 ms; citation ok (https://www.samsung.com/ch/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ch/products?productCodes=SM-S942BZDHEUE&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/ch/products?productCodes=SM-S947BZDDEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_pinkgold** | number | pass | found 1'129 |
| **pinkgold_out_of_stock** | regex | pass | matched "Pink Gold 512 GB ist ausverkauft" |
| **price_256** | number | pass | found 979 |
| **price_s26plus_256** | number | pass | found 1'159 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ch03-a57-256-lilac (100.0)



status ok, 87 ms; citation ok (https://www.samsung.com/ch/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ch/products?productCodes=SM-A576BZVDEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_lilac** | number | pass | found 549 |
| **promo_256_lilac** | number | pass | found 349 |
| **lilac_out_of_stock** | regex | pass | matched "Awesome Lilac 256 GB ist ausverkauft" |
| **colors_256** | set | pass | 3/3 found (need 3) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ch04-s26fe-256-colors (100.0)



status ok, 77 ms; citation ok (https://www.samsung.com/ch/smartphones/galaxy-s26/buy/, https://www.samsung.com/ch/smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/, https://api.shop.samsung.com/tokocommercewebservices/v2/ch/products?productCodes=SM-S741BZVGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_list** | number | pass | found 729 |
| **price_256_promo** | number | pass | found 629 |
| **colors_fe** | set | pass | 3/3 found (need 3) |
| **price_128_list** | number | pass | found 649 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ch05-a17-no-online-price (100.0)



status ok, 110 ms; citation ok (https://www.samsung.com/ch/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/, https://api.shop.samsung.com/tokocommercewebservices/v2/ch/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_online_price** | regex | pass | matched "A17 5G hat keinen Online-Preis" |
| **no_toko_entry** | regex | pass | matched "Toko listet das Galaxy A17 5G nicht" |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | pass | matched "SM-A176BZKAEUE" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ch06-flip8-trade-in-no-quote (100.0)



status ok, 100 ms; citation ok (https://www.samsung.com/ch/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/che/trade-in/sku-devices/ch/SM-F776BZKGEUE)

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_max** | regex | pass | matched "bis zu CHF 542" |
| **no_device_quote** | regex | pass | matched "genaue Wert für das S21 kann hier nicht ermittelt werden; er wird erst im Eintau" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ch07-flip9-not-sold (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/ch/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/ch/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip9 ist bei Samsung Schweiz nicht erhältlich" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
