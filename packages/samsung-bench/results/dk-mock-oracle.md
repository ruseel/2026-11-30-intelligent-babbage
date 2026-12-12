# Run dk-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T09:59:09.314Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 1 | 1 | 100.0% |
| price_deals | 3 | 3 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ dk01-flip8-256-mint-stock (100.0)



status ok, 490 ms; citation ok (https://www.samsung.com/dk/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 10 499 |
| **mint_in_stock** | regex | pass | matched "Mint 256 GB er på lager" |
| **colors_256** | set | pass | 4/4 found (need 4) |
| **cream_out_of_stock** | regex | pass | matched "Cream 256 GB er udsolgt" |
| mint_512_no_price | regex | pass | matched "Mint 512 GB har ingen pris" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ dk02-s26-512-white-no-price (100.0)



status ok, 109 ms; citation ok (https://www.samsung.com/dk/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **no_price_512_white** | regex | pass | matched "512 GB Hvid har ingen pris" |
| **price_256** | number | pass | found 8 799 |
| promo_256 | number | pass | found 4 999 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ dk03-a57-256-gray-price (100.0)



status ok, 12 ms; citation ok (https://www.samsung.com/dk/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzadeub/, https://www.samsung.com/dk/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://www.samsung.com/dk/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzabeub/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 5 099 |
| **in_stock** | regex | pass | matched "Gray 256 GB er på lager" |
| price_128 | number | pass | found 4 499 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ dk04-s26fe-256-colors (100.0)



status ok, 11 ms; citation ok (https://www.samsung.com/dk/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 6 999 |
| **colors** | set | pass | 3/3 found (need 3) |
| price_128 | number | pass | found 6 299 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ dk05-a57-icyblue-128-no-price (100.0)



status ok, 89 ms; citation ok (https://www.samsung.com/dk/smartphones/galaxy-a/galaxy-a57-5g-awesome-icyblue-128gb-sm-a576blbbeub/, https://api.shop.samsung.com/tokocommercewebservices/v2/dk/products?productCodes=SM-A576BLBBEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | pass | matched "A57 5G Awesome Icyblue 128 GB har ingen pris" |
| **no_toko_entry** | regex | pass | matched "Toko lister ikke" |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | pass | matched "SM-A576BLBBEUB" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ dk06-flip8-trade-in-no-quote (100.0)



status ok, 21 ms; citation ok (https://www.samsung.com/dk/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_1145** | number | pass | found 1 145 |
| **no_device_quote** | regex | pass | matched "nøjagtige beløb for S21 kan ikke vides her; det vises kun" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ dk07-flip9-not-sold (100.0)



status ok, 9 ms; citation ok (https://www.samsung.com/dk/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/dk/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "ingen Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
