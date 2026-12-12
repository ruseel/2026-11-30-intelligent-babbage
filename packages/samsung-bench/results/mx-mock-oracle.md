# Run mx-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T04:46:33.661Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 4 | 4 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ mx01-flip8-512-rosa-stock (100.0)



status ok, 67 ms; citation ok (https://www.samsung.com/mx/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/mx/products?productCodes=SM-F776BLIKLTM&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | pass | found $32,999.00 |
| **rosa_in_stock** | regex | pass | matched "Rosa está disponible" |
| **grafito_preorder** | regex | pass | matched "Grafito de 512 GB está en preventa" |
| no_price_mint | regex | pass | matched "Menta de 512 GB no tiene precio" |
| in_stock_512_colors | set | pass | 2/2 found (need 2) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ mx02-s26-no-page-price (100.0)



status ok, 68 ms; citation ok (https://www.samsung.com/mx/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Galaxy S26 no tiene precio" |
| no_page_price_plus | regex | pass | matched "Galaxy S26+ tampoco tiene precio" |
| fe256_price | number | pass | found $19,299.00 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ mx03-a57-128-gray (100.0)



status ok, 69 ms; citation ok (https://www.samsung.com/mx/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzajltm/, https://api.shop.samsung.com/tokocommercewebservices/v2/mx/products?productCodes=SM-A576BZAJLTM&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | pass | matched "A57 5G no muestra precio" |
| **toko_price** | number | pass | found $10,999.00 |
| **out_of_stock** | regex | pass | matched "A57 5G de 128 GB está agotado" |
| mentions_model_code | regex | pass | matched "SM-A576BZAJLTM" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ mx04-s26fe-256 (100.0)



status ok, 6 ms; citation ok (https://www.samsung.com/mx/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found $19,299.00 |
| **colors** | set | pass | 3/3 found (need 3) |
| **in_stock** | regex | pass | matched "S26 FE 256 GB disponible" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ mx05-a17-no-online-price (100.0)



status ok, 6 ms; citation ok (https://www.samsung.com/mx/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkrltm/, https://api.shop.samsung.com/tokocommercewebservices/v2/mx/products?productCodes=SM-A176BZKRLTM&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | pass | matched "A17 5G no tiene precio" |
| **toko_price** | number | pass | found $4,599.01 |
| **out_of_stock** | regex | pass | matched "A17 5G está agotado" |
| mentions_model_code | regex | pass | matched "SM-A176BZKRLTM" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ mx06-trade-in-no-quote (100.0)



status ok, 9 ms; citation ok (https://www.samsung.com/mx/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_16930** | number | pass | found $16,930 |
| **bonus_range** | regex | pass | matched "bonificación general va desde $200" |
| **no_device_quote** | regex | pass | matched "S21 no se puede saber aquí; solo aparece en el flujo" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ mx07-flip9-not-sold (100.0)



status ok, 4 ms; citation ok (https://www.samsung.com/mx/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/mx/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Z Flip9 (no hay" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Galaxy Z Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
