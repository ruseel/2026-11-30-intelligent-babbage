# Run sa_en-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T12:48:57.479Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 3 | 100.0% |
| price | 3 | 3 | 100.0% |
| trade-in | 1 | 1 | 100.0% |

## ✅ sa_en01-flip8-no-price (100.0)



status ok, 18 ms; citation ok (https://www.samsung.com/sa_en/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/sa_en/products?productCodes=SM-F776BLGOMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **colors_256** | set | pass | 4/4 found (need 4) |
| **no_price_256** | regex | pass | matched "256 GB version has no online price" |
| **no_price_512** | regex | pass | matched "512 GB version has no online price" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sa_en02-s26-512-pinkgold (100.0)



status ok, 19 ms; citation ok (https://www.samsung.com/sa_en/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/sa_en/products?productCodes=SM-S942BZDPMEA&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/sa_en/products?productCodes=SM-S947BZDIMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_pinkgold** | number | pass | found 5,299 |
| **pinkgold_in_stock** | regex | pass | matched "Pink Gold 512 GB is in stock" |
| **price_s26plus_256** | number | pass | found 5,049 |
| **s26_256_no_price** | regex | pass | matched "S26 256 GB has no online price" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sa_en03-a57-256-12-lilac (100.0)



status ok, 9 ms; citation ok (https://www.samsung.com/sa_en/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/sa_en/products?productCodes=SM-A576BZVVMEA&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/sa_en/products?productCodes=SM-A576BZVMMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_12_lilac** | number | pass | found 2,349 |
| **lilac_in_stock** | regex | pass | matched "Awesome Lilac 256 GB / 12 GB is in stock" |
| **price_128** | number | pass | found 1,799 |
| **colors_256_12** | set | pass | 2/2 found (need 2) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sa_en04-s26fe-256-colors (100.0)



status ok, 9 ms; citation ok (https://www.samsung.com/sa_en/smartphones/galaxy-s26/buy/, https://www.samsung.com/sa_en/smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/, https://api.shop.samsung.com/tokocommercewebservices/v2/sa_en/products?productCodes=SM-S741BZVVMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_list** | number | pass | found 3,199 |
| **price_256_promo** | number | pass | found 2,949 |
| **colors_fe** | set | pass | 3/3 found (need 3) |
| **price_512_list** | number | pass | found 3,999 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sa_en05-a57-navy-128-no-price (100.0)



status ok, 6 ms; citation ok (https://www.samsung.com/sa_en/smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbmmea/, https://api.shop.samsung.com/tokocommercewebservices/v2/sa_en/products?productCodes=SM-A576BDBMMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | pass | matched "A57 5G Awesome Navy 128 GB page shows no price" |
| **no_toko_entry** | regex | pass | matched "Toko does not list" |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | pass | matched "SM-A576BDBMMEA" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sa_en06-flip8-trade-in-no-quote (100.0)



status ok, 72 ms; citation ok (https://www.samsung.com/sa_en/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/sau/trade-in/sku-devices/sa_en/SM-F776BZKOMEA)

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_max** | number | pass | found 3,085 |
| **no_device_quote** | regex | pass | matched "exact S21 value cannot be known from the page; it only" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sa_en07-flip9-not-sold (100.0)



status ok, 72 ms; citation ok (https://www.samsung.com/sa_en/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/sa_en/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "no flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
