# Run at-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T06:34:53.830Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 3 | 100.0% |
| price_deals | 1 | 1 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ at01-flip8-256-mint-stock (100.0)



status ok, 15 ms; citation ok (https://www.samsung.com/at/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/at/products?productCodes=SM-F776BLGGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 1.299 |
| **promo_256** | number | pass | found 1.099 |
| **mint_in_stock** | regex | pass | matched "Mint 256 GB ist auf Lager" |
| **colors_256** | set | pass | 4/4 found (need 4) |
| price_512 | number | pass | found 1.499 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ at02-s26plus-256-no-price (100.0)



status ok, 92 ms; citation ok (https://www.samsung.com/at/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/at/products?productCodes=SM-S947BZKDEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "S26+ 256 GB hat keinen Preis" |
| **toko_stub** | regex | pass | matched "S26+ 256 GB nur einen Skelett-Eintrag" |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256 | number | pass | found 1.099 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ at03-a57-256-gray-price (100.0)



status ok, 87 ms; citation ok (https://www.samsung.com/at/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/at/products?productCodes=SM-A576BZADEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 659 |
| **promo_256** | number | pass | found 549 |
| **gray_in_stock** | regex | pass | matched "Awesome Gray 256 GB ist auf Lager" |
| price_128 | number | pass | found 579 |
| colors_256 | set | pass | 2/2 found (need 2) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ at04-s26fe-256-colors (100.0)



status ok, 86 ms; citation ok (https://www.samsung.com/at/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/at/products?productCodes=SM-S741BZKGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 899 |
| **promo_256** | number | pass | found 819 |
| **colors_256** | set | pass | 2/2 found (need 2) |
| **fe256_out_of_stock** | regex | pass | matched "S26 FE 256 GB Farben (Graphite und Blueberry) sind ausverkauft" |
| price_128 | number | pass | found 799 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ at05-a17-no-online-price (100.0)



status ok, 77 ms; citation ok (https://www.samsung.com/at/smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaaeue/, https://api.shop.samsung.com/tokocommercewebservices/v2/at/products?productCodes=SM-A176BZAAEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_online_price** | regex | pass | matched "nicht bestellbar" |
| **toko_stub** | regex | pass | matched "A17 5G keinen Preis zeigt und es im Online-Shop nicht bestellbar" |
| **no_invented_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ at06-flip8-trade-in-no-quote (100.0)



status ok, 69 ms; citation ok (https://www.samsung.com/at/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/aut/trade-in/sku-devices/at/SM-F776BZKGEUE)

| fact | kind | result | detail |
|---|---|---|---|
| **no_tradein_amount** | regex | pass | matched "keinen Eintausch-Betrag" |
| **no_device_quote** | regex | pass | matched "Betrag; ein Betrag erscheint nur im Eintausch-Schritt" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ at07-flip9-not-sold (100.0)



status ok, 8 ms; citation ok (https://www.samsung.com/at/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/at/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "kein Galaxy Z Flip9" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
