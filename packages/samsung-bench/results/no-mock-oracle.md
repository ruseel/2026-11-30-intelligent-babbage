# Run no-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T06:40:38.610Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 2 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ no01-flip8-256-mint-stock (100.0)



status ok, 76 ms; citation ok (https://www.samsung.com/no/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/no/products?productCodes=SM-F776BLGGEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 15 490 |
| **mint_in_stock** | regex | pass | matched "Mint 256 GB er på lager" |
| **colors_256** | set | pass | 4/4 found (need 4) |
| **cream_out_of_stock** | regex | pass | matched "Cream 256 GB er utsolgt" |
| mint_512_no_price | regex | pass | matched "Mint 512 GB har ingen pris" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ no02-s26-512-no-price (100.0)



status ok, 78 ms; citation ok (https://www.samsung.com/no/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/no/products?productCodes=SM-S942BZWHEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Hvit 512 GB har ingen pris på siden: den listes uten pris" |
| **no_toko_entry** | regex | pass | matched "Toko lister den ikke" |
| price_256 | number | pass | found 13 490 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ no03-a57-256-gray-price (100.0)



status ok, 81 ms; citation ok (https://www.samsung.com/no/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzadeub/, https://www.samsung.com/no/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://www.samsung.com/no/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzabeub/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 7 490 |
| **in_stock** | regex | pass | matched "Gray 256 GB er på lager" |
| price_128 | number | pass | found 6 490 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ no04-s26fe-256-colors (100.0)



status ok, 14 ms; citation ok (https://www.samsung.com/no/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 10 690 |
| **colors** | set | pass | 3/3 found (need 3) |
| price_128 | number | pass | found 9 490 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ no05-a57-icyblue-128-no-price (100.0)



status ok, 7 ms; citation ok (https://www.samsung.com/no/smartphones/galaxy-a/galaxy-a57-5g-awesome-icyblue-128gb-sm-a576blbbeub/, https://api.shop.samsung.com/tokocommercewebservices/v2/no/products?productCodes=SM-A576BLBBEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | pass | matched "A57 5G Awesome Icyblue 128 GB har ingen pris" |
| **no_toko_entry** | regex | pass | matched "Toko lister ikke" |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | pass | matched "SM-A576BLBBEUB" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ no06-flip8-trade-in-no-quote (100.0)



status ok, 4 ms; citation ok (https://www.samsung.com/no/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_1749** | number | pass | found 1 749 |
| **no_device_quote** | regex | pass | matched "nøyaktige beløpet for S21 kan ikke vites her; det vises bare" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ no07-flip9-not-sold (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/no/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/no/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "ingen Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
