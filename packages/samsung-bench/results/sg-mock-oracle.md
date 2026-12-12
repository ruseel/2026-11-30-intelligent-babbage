# Run sg-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T06:32:51.940Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ sg01-flip8-256-mint-stock (100.0)



status ok, 75 ms; citation ok (https://www.samsung.com/sg/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/sg/products?productCodes=SM-F776BLGAXSP&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_mint** | number | pass | found $1,678 |
| **mint_out_of_stock** | regex | pass | matched "Mint 256 GB is out of stock" |
| **colors_256_priced** | set | pass | 3/3 found (need 3) |
| pink_no_price | regex | pass | matched "Pink has no price" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sg02-s26fe-256-colors (100.0)



status ok, 65 ms; citation ok (https://www.samsung.com/sg/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/sg/products?productCodes=SM-S741BZVCXSP&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found $1,168 |
| **colors** | set | pass | 3/3 found (need 3) |
| price_128 | number | pass | found $1,017.99 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sg03-a57-256-navy-price (100.0)



status ok, 66 ms; citation ok (https://www.samsung.com/sg/smartphones/galaxy-a57/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/sg/products?productCodes=SM-A576BDBSXSP&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found $768 |
| **in_stock** | regex | pass | matched "in stock" |
| price_128 | number | pass | found $678 |
| navy128_out_of_stock | regex | pass | matched "Navy 128 GB is out of stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sg04-s26-512-black-sky-blue (100.0)



status ok, 66 ms; citation ok (https://www.samsung.com/sg/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/sg/products?productCodes=SM-S942BZKQXSP&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_black** | number | pass | found $1,888 |
| **black_in_stock** | regex | pass | matched "in stock" |
| **sky_blue_no_price** | regex | pass | matched "Sky Blue S26 has no online price" |
| price_256 | number | pass | found $1,588 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sg05-a17-blue-128-price (100.0)



status ok, 31 ms; citation ok (https://www.samsung.com/sg/smartphones/galaxy-a/galaxy-a17-5g-blue-128gb-sm-a176bzbjxsp/, https://api.shop.samsung.com/tokocommercewebservices/v2/sg/products?productCodes=SM-A176BZBJXSP&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_128_blue** | number | pass | found $428 |
| **in_stock** | regex | pass | matched "in stock" |
| mentions_model_code | regex | pass | matched "SM-A176BZBJXSP" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sg06-trade-in-no-quote (100.0)



status ok, 21 ms; citation ok (https://www.samsung.com/sg/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_679** | number | pass | found $679 |
| **no_device_quote** | regex | pass | matched "exact amount for the S21 cannot be known here; it only" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sg07-flip9-not-sold (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/sg/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/sg/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "no Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "flip8" |

Judge skipped: judge disabled (--no-judge or no key)
