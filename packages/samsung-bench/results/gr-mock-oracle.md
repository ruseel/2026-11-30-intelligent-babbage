# Run gr-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-13T00:44:47.048Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 6 | 6 | 100.0% |
| trade_in | 1 | 1 | 100.0% |

## ✅ gr01-flip8-256-mint (100.0)



status ok, 290 ms; citation ok (https://www.samsung.com/gr/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/gr/products?productCodes=SM-F776BLGGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 1.349 |
| **mint_in_stock** | regex | pass | matched "Mint 256 GB σε απόθεμα" |
| **pink256_no_price** | regex | pass | matched "Pink 256 GB δεν έχει τιμή" |
| **colors_256** | set | pass | 3/3 found (need 3) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ gr02-s26-512-silver-shadow (100.0)



status ok, 215 ms; citation ok (https://www.samsung.com/gr/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/gr/products?productCodes=SM-S942BZSHEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | pass | found 1.349 |
| **silver_in_stock** | regex | pass | matched "Silver Shadow 512 GB σε απόθεμα" |
| **s26plus_priced_codes** | set | pass | 4/4 found (need 4) |
| **s26plus256white_no_price** | regex | pass | matched "256 GB White δεν έχει τιμή" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ gr03-a57-256-gray (100.0)



status ok, 186 ms; citation ok (https://www.samsung.com/gr/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/gr/products?productCodes=SM-A576BZADEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 669,90 |
| **gray_in_stock** | regex | pass | matched "Awesome Gray 256 GB σε απόθεμα" |
| **navy_out_of_stock** | regex | pass | matched "Awesome Navy 256 GB εκτός αποθέματος" |
| **colors_256** | set | pass | 4/4 found (need 4) |
| **no_512** | regex | pass | matched "Δεν υπάρχει έκδοση 512 GB" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ gr04-s26fe-256-graphite (100.0)



status ok, 99 ms; citation ok (https://www.samsung.com/gr/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/gr/products?productCodes=SM-S741BZKGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 899 |
| **graphite_in_stock** | regex | pass | matched "Graphite 256 GB σε απόθεμα" |
| **colors_256_unpriced** | set | pass | 2/2 found (need 2) |
| **price_128** | number | pass | found 798,99 |
| **price_512** | number | pass | found 1.099 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ gr05-a17-128-black (100.0)



status ok, 93 ms; citation ok (https://www.samsung.com/gr/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/, https://www.samsung.com/gr/smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeue/, https://api.shop.samsung.com/tokocommercewebservices/v2/gr/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_128_list** | number | pass | found 299 |
| **black128_in_stock** | regex | pass | matched "Black 128 GB σε απόθεμα" |
| **price_256** | number | pass | found 459 |
| **offer_128** | regex | pass | matched "προσφορά JSON-LD της σελίδας per-SKU είναι 299 EUR" |
| **colors_128** | set | pass | 3/3 found (need 3) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ gr06-flip8-tradein (100.0)



status ok, 118 ms; citation ok (https://www.samsung.com/gr/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/sku-devices/gr/SM-F776BZKGEUE)

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_notice** | regex | pass | matched "Trade-In (Foxway), χωρίς ποσό" |
| **no_device_quote** | regex | pass | matched "GPV sku-devices απαντά 404" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ gr07-flip9-not-sold (100.0)



status ok, 34 ms; citation ok (https://www.samsung.com/gr/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/gr/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Galaxy Z Flip9 δεν πωλείται" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| **mentions_flip8** | regex | pass | matched "Galaxy Z Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
