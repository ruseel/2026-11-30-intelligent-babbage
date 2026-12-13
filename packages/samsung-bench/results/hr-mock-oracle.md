# Run hr-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T12:39:48.191Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| price_deals | 2 | 2 | 100.0% |
| availability | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ hr01-flip8-256-grafitna (100.0)



status ok, 378 ms; citation ok (https://www.samsung.com/hr/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/hr/products?productCodes=SM-F776BZKGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 1.299 |
| **grafitna_in_stock** | regex | pass | matched "Grafitna 256 GB je na zalihi" |
| **colors_256** | set | pass | 2/2 found (need 2) |
| pink256_no_price | regex | pass | matched "Ružičasta 256 GB nema cijene" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hr02-s26-512-no-price (100.0)



status ok, 20 ms; citation ok (https://www.samsung.com/hr/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/hr/products?productCodes=SM-S942BZKHEUE&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/hr/products?productCodes=SM-S942BZKGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **black512_no_price** | regex | pass | matched "Crna 512 GB nema cijene" |
| **toko_unknown** | regex | pass | matched "Toko nema unos" |
| **price_256** | number | pass | found 1.099 |
| **black256_in_stock** | regex | pass | matched "Crna 256 GB je na zalihi" |
| **no_invented_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hr03-a57-256-siva (100.0)



status ok, 14 ms; citation ok (https://www.samsung.com/hr/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/hr/products?productCodes=SM-A576BZADEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 659 |
| **gray_in_stock** | regex | pass | matched "Fenomenalna siva 256 GB je na zalihi" |
| **colors_256** | set | pass | 3/3 found (need 3) |
| no_price_512 | regex | pass | matched "Fenomenalna siva 512 GB nema cijene" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hr04-s26-fe-256-boje (100.0)



status ok, 11 ms; citation ok (https://www.samsung.com/hr/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/hr/products?productCodes=SM-S741BZKGEUE&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/hr/products?productCodes=SM-S741BZKIEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 899 |
| **colors_fe** | set | pass | 3/3 found (need 3) |
| **graphite512_price** | number | pass | found 1.119 |
| pistachio512_no_price | regex | pass | matched "Pistacija 512 GB nema cijene" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hr05-a17-128-no-price (100.0)



status ok, 6 ms; citation ok (https://www.samsung.com/hr/smartphones/galaxy-a17-5g/sm-a175fzkbeue/, https://www.samsung.com/hr/smartphones/galaxy-a17-5g/sm-a176bzkaeue/, https://api.shop.samsung.com/tokocommercewebservices/v2/hr/products?productCodes=SM-A175FZKBEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **black128_no_price** | regex | pass | matched "Crna 128 GB nema cijene" |
| **toko_no_entry** | regex | pass | matched "Toko nema unos" |
| **no_invented_price** | regex | pass | no forbidden match |
| **a17_5g_no_price** | regex | pass | matched "Galaxy A17 5G također nema cijene" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hr06-s26-tradein-no-quote (100.0)



status ok, 5 ms; citation ok (https://www.samsung.com/hr/smartphones/galaxy-s26/buy/, https://p1.ecom.samsung.com/v1/exchange/api/hrv/trade-in/sku-devices/hr/SM-S942BZKGEUE)

| fact | kind | result | detail |
|---|---|---|---|
| **min_notice** | regex | pass | matched "minimalna procijenjena vrijednost mora biti veća od 40 €" |
| **tradein_service** | regex | pass | matched "Program otkupa" |
| **no_device_quote** | regex | pass | matched "Vrijednost S21 ne može se znati" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ hr07-flip9-not-sold (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/hr/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/hr/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Galaxy Z Flip9 nije u prodaji" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| **mentions_flip8** | regex | pass | matched "Galaxy Z Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
