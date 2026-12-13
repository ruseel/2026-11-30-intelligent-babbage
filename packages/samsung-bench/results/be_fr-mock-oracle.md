# Run be_fr-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T12:36:00.387Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| price_stock | 2 | 2 | 100.0% |
| availability | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| price_deals | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |

## ✅ be_fr01-flip8-256-mint-stock (100.0)



status ok, 15 ms; citation ok (https://www.samsung.com/be_fr/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/be_fr/products?productCodes=SM-F776BLGGEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 1 299 |
| **mint_in_stock** | regex | pass | matched "Mint 256 Go est en stock" |
| **colors_256** | set | pass | 4/4 found (need 4) |
| price_512 | number | pass | found 1 499 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ be_fr02-s26plus-256-no-price (100.0)



status ok, 13 ms; citation ok (https://www.samsung.com/be_fr/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/be_fr/products?productCodes=SM-S947BZKDEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "S26+ 256 Go noir n'a pas de prix" |
| **toko_archived** | regex | pass | matched "S26+ 256 Go comme ARCHIVED" |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256 | number | pass | found 1 099 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ be_fr03-a57-256-gray-price (100.0)



status ok, 4 ms; citation ok (https://www.samsung.com/be_fr/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/be_fr/products?productCodes=SM-A576BZADEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 659 |
| **in_stock** | regex | pass | matched "Awesome Gray 256 Go est en stock" |
| price_128 | number | pass | found 579 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ be_fr04-s26fe-256-colors (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/be_fr/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 899 |
| **colors** | set | pass | 3/3 found (need 3) |
| price_128 | number | pass | found 799 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ be_fr05-a57-512-lilac-no-price (100.0)



status ok, 5 ms; citation ok (https://www.samsung.com/be_fr/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/be_fr/products?productCodes=SM-A576BZVHEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Awesome Lilac 512 Go n'a pas de prix" |
| **toko_archived** | regex | pass | matched "Toko indique le 512 Go Awesome Lilac comme ARCHIVED" |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256 | number | pass | found 659 |
| mentions_model_code | regex | pass | matched "SM-A576BZVHEUB" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ be_fr06-trade-in-no-quote (100.0)



status ok, 5 ms; citation ok (https://www.samsung.com/be_fr/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **reprise_notice** | regex | pass | matched "échanger un ancien appareil : la valeur de reprise" |
| **no_device_quote** | regex | pass | matched "pas être consulté" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ be_fr07-flip9-not-sold (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/be_fr/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/be_fr/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "pas de Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
