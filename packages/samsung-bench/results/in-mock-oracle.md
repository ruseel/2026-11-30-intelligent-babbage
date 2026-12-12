# Run in-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T01:59:08.962Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 2 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ in01-s26-256-cobalt-violet (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/in/smartphones/galaxy-s26/buy/, https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/in/products?productCodes=SM-S942BZVC&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | pass | found 97,999 |
| **violet_in_stock** | regex | pass | matched "Cobalt Violet is in stock" |
| in_stock_256_colors | set | pass | 6/6 found (need 6) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ in02-a17-256-blue-out-of-stock (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/in/smartphones/galaxy-a17/buy/, https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/in/products?productCodes=SM-A176BZBNS&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **blue_out_of_stock** | regex | pass | matched "Blue is out of stock / unavailable" |
| **promo_price** | number | pass | found 38,499 |
| mentions_in_stock_128 | regex | pass | matched "Blue" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ in03-s26fe-256-blueberry (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/in/smartphones/galaxy-s26/buy/, https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/in/products?productCodes=SM-S741BZVC&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | pass | found 79,999 |
| list_price | number | pass | found 1,09,999 |
| in_stock | regex | pass | matched "Blueberry is in stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ in04-a17-options (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/in/smartphones/galaxy-a17/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_128_6** | number | pass | found 29,999 |
| **colors** | set | pass | 3/3 found (need 3) |
| price_256_8 | number | pass | found 38,499 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ in05-a57-256-icyblue (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/in/smartphones/galaxy-a57/buy/, https://www.samsung.com/in/smartphones/galaxy-a/galaxy-a57-5g-awesome-icyblue-256gb-sm-a576blbfins/, https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/in/products?productCodes=SM-A576BLBF&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | pass | found 63,999 |
| list_price | number | pass | found 87,999 |
| in_stock | regex | pass | matched "Icyblue is in stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ in06-trade-in-no-quote (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/in/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/ind/trade-in/sku-devices/in/SM-F776BLGA)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_69800** | number | pass | found 69,800 |
| **no_device_quote** | regex | pass | matched "exact amount for the S21 cannot be seen here; it only appears in the trade-in st" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ in07-flip9-not-sold (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/in/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/in/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip9 (no buy page" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
