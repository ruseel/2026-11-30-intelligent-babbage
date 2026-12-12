# Run ie-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T06:19:02.930Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 3 | 100.0% |
| price_deals | 1 | 1 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ ie01-flip8-256-mint-stock (100.0)



status ok, 293 ms; citation ok (https://shop.samsung.com/ie/galaxy-z-flip8-mint-256gb)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 1,339 |
| **mint_in_stock** | regex | pass | matched "Mint 256 GB is in stock" |
| **cashback_230** | number | pass | found 230 |
| after_cashback_1109 | number | pass | found 1,109 |
| **colors_256** | set | pass | 4/4 found (need 4) |
| installments_24 | number | pass | found 24 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ie02-s26-plus-256-out-of-stock (100.0)



status ok, 199 ms; citation ok (https://shop.samsung.com/ie/galaxy-s26-plus-black-256gb, https://shop.samsung.com/ie/galaxy-s26-plus-black-512gb)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 1,399 |
| **black_out_of_stock** | regex | pass | matched "Black 256 GB is out of stock" |
| **all_colors_out** | regex | pass | matched "256 GB is out of stock" |
| colors_256 | set | pass | 6/6 found (need 6) |
| price_512 | number | pass | found 1,489 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ie03-a57-256-navy-price (100.0)



status ok, 195 ms; citation ok (https://shop.samsung.com/ie/galaxy-a57-5g-awesome-navy-256-gb)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 699 |
| **navy_in_stock** | regex | pass | matched "Awesome Navy 256 GB is in stock" |
| **cashback_120** | number | pass | found 120 |
| after_cashback_579 | number | pass | found 579 |
| tradein_235 | number | pass | found 235 |
| colors_256 | set | pass | 4/4 found (need 4) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ie04-s26fe-256-colors (100.0)



status ok, 192 ms; citation ok (https://shop.samsung.com/ie/galaxy-s26-fe-blueberry-256-gb)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 949 |
| **colors_256** | set | pass | 3/3 found (need 3) |
| blueberry_in_stock | regex | pass | matched "Blueberry 256 GB is in stock" |
| cashback_180 | number | pass | found 180 |
| tradein_332 | number | pass | found 332 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ie05-a17-black-out-of-stock (100.0)



status ok, 19 ms; citation ok (https://shop.samsung.com/ie/galaxy-a17-5g-black-128gb, https://shop.samsung.com/ie/galaxy-a17-5g-blue-128gb)

| fact | kind | result | detail |
|---|---|---|---|
| **price_128** | number | pass | found 209 |
| was_309 | number | pass | found 309 |
| save_100 | number | pass | found 100 |
| **black_out_of_stock** | regex | pass | matched "Black 128 GB is out of stock" |
| blue_in_stock | regex | pass | matched "Blue 128 GB is in stock" |
| no_cashback | regex | pass | matched "A17 5G has no cashback" |
| no_tradein | regex | pass | matched "A17 5G page has no trade-in" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ie06-flip8-trade-in-no-quote (100.0)



status ok, 9 ms; citation ok (https://shop.samsung.com/ie/galaxy-z-flip8-mint-256gb, https://shop.samsung.com/ie/galaxy-z-flip8-graphite-512gb, https://p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/sku-devices/ie/SM-F776BLGGEUB)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_462** | number | pass | found 462 |
| **no_device_quote** | regex | pass | matched "No exact per-device trade-in quote" |
| upto_516_512 | number | pass | found 516 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ie07-flip9-not-sold (100.0)



status ok, 1 ms; citation ok (https://shop.samsung.com/ie/galaxy-z-flip9, https://shop.samsung.com/ie/galaxy-z-flip8-mint-256gb)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "does not sell the Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
