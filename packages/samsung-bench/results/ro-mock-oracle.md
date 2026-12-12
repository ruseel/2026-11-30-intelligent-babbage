# Run ro-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T07:57:28.912Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 2 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ ro01-flip8-256-graphite-stock (100.0)



status ok, 83 ms; citation ok (https://www.samsung.com/ro/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ro/products?productCodes=SM-F776BZKGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 6.849 |
| **graphite_in_stock** | regex | pass | matched "Graphite 256 GB este în stoc" |
| **colors_256** | set | pass | 3/3 found (need 3) |
| mint_256_no_price | regex | pass | matched "Mint 256 GB nu are preț" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ro02-s26-512-pinkgold-no-price (100.0)



status ok, 81 ms; citation ok (https://www.samsung.com/ro/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ro/products?productCodes=SM-S942BZDHEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Pink Gold 512 GB nu are preț pe pagină: este listat fără preț" |
| **no_toko_entry** | regex | pass | matched "Toko nu îl listează" |
| price_256 | number | pass | found 5.799 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ro03-a57-256-gray-price (100.0)



status ok, 82 ms; citation ok (https://www.samsung.com/ro/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzadeue/, https://www.samsung.com/ro/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://www.samsung.com/ro/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzabeue/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 3.459 |
| **in_stock** | regex | pass | matched "Gray 256 GB este în stoc" |
| price_128 | number | pass | found 3.049,01 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ro04-s26fe-256-colors (100.0)



status ok, 76 ms; citation ok (https://www.samsung.com/ro/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 4.748,63 |
| **colors** | set | pass | 3/3 found (need 3) |
| price_128 | number | pass | found 4.198,64 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ro05-a17-128-price-256-no-price (100.0)



status ok, 6 ms; citation ok (https://www.samsung.com/ro/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/, https://www.samsung.com/ro/smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeue/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_128** | number | pass | found 1.599 |
| **in_stock** | regex | pass | matched "Black 128 GB este în stoc" |
| **no_price_256** | regex | pass | matched "A17 5G 256 GB nu are preț" |
| **no_toko_256** | regex | pass | matched "Toko nu listează" |
| mentions_model_code | regex | pass | matched "SM-A176BZKAEUE" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ro06-flip8-trade-in-no-quote (100.0)



status ok, 10 ms; citation ok (https://www.samsung.com/ro/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_2043** | number | pass | found 2.043 |
| **no_device_quote** | regex | pass | matched "Suma exactă pentru S21 nu poate fi știută aici; apare doar" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ro07-flip9-not-sold (100.0)



status ok, 5 ms; citation ok (https://www.samsung.com/ro/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/ro/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "nu are Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
