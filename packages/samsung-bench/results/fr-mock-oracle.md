# Run fr-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T01:08:03.271Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 2 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ fr01-flip8-512-mint-stock (100.0)



status ok, 57 ms; citation ok (https://www.samsung.com/fr/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/fr/products?productCodes=SM-F776BLGHEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | pass | found 1 499 |
| **mint_in_stock** | regex | pass | matched "Vert d'eau est en stock" |
| in_stock_512_colors | set | pass | 3/3 found (need 3) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ fr02-flip8-512-white-out-of-stock (100.0)



status ok, 50 ms; citation ok (https://www.samsung.com/fr/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/fr/products?productCodes=SM-F776BZWHEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **white_out_of_stock** | regex | pass | matched "Blanc est en rupture de stock / indisponible" |
| **no_page_price** | regex | pass | matched "pas de prix pour le Blanc" |
| mentions_in_stock_colors | regex | pass | matched "Vert d'eau" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ fr03-a57-promo-price (100.0)



status ok, 51 ms; citation ok (https://www.samsung.com/fr/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/fr/products?productCodes=SM-A576BDBBEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | pass | found 509 |
| list_price | number | pass | found 579 |
| in_stock | regex | pass | matched "en stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ fr04-s26fe-256 (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/fr/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 899 |
| **colors** | set | pass | 3/3 found (need 3) |
| price_128 | number | pass | found 799 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ fr05-a17-online-price (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/fr/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/, https://api.shop.samsung.com/tokocommercewebservices/v2/fr/products?productCodes=SM-A176BZKAEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | pass | found 279 |
| list_price | number | pass | found 299 |
| in_stock | regex | pass | matched "en stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ fr06-trade-in-no-quote (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/fr/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/fra/trade-in/sku-devices/fr/SM-F776BZKGEUB)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_385** | number | pass | found 385 |
| **no_device_quote** | regex | pass | matched "montant exact pour le S21 ne peut pas être consulté ici ; il n'apparaît que" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ fr07-flip9-not-sold (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/fr/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/fr/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "pas de Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
