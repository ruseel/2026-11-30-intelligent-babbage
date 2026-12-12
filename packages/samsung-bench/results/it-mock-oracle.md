# Run it-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T03:56:20.678Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 2 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ it01-flip8-512-mint-stock (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/it/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/it/products?productCodes=SM-F776BLGHEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | pass | found 1.579 |
| **promo_512** | number | pass | found 1.349 |
| **mint_in_stock** | regex | pass | matched "Mint è disponibile" |
| in_stock_512_colors | set | pass | 4/4 found (need 4) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ it02-s26fe-128-no-price (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/it/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/it/products?productCodes=SM-S741BLGDEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Pistachio 128 GB non ha un prezzo sulla pagina: è elencato senza prezzo" |
| **no_toko_entry** | regex | pass | matched "Pistachio 128 GB non è venduto online" |
| price_256 | number | pass | found 919 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ it03-a57-promo-price (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/it/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/it/products?productCodes=SM-A576BZABEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | pass | found 599 |
| list_price | number | pass | found 599,90 |
| in_stock | regex | pass | matched "disponibile" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ it04-s26fe-256 (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/it/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 919 |
| **colors** | set | pass | 3/3 found (need 3) |
| price_128 | number | pass | found 819 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ it05-a17-no-online-price (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/it/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/, https://api.shop.samsung.com/tokocommercewebservices/v2/it/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | pass | matched "A17 5G non ha un prezzo" |
| **no_toko_entry** | regex | pass | matched "Toko non elenca" |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | pass | matched "SM-A176BZKAEUE" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ it06-trade-in-no-quote (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/it/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/ita/trade-in/sku-devices/it/SM-F776BZKGEUE)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_671** | number | pass | found 671 |
| **no_device_quote** | regex | pass | matched "importo esatto per l'S21 non si può conoscere qui; compare solo" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ it07-flip9-not-sold (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/it/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/it/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "non ha un Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
