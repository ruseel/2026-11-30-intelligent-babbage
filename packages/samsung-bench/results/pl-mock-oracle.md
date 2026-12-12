# Run pl-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T06:09:03.223Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 6 | 6 | 100.0% |
| trade_in | 1 | 1 | 100.0% |

## ✅ pl01-flip8-256-mint-stock (100.0)



status ok, 90 ms; citation ok (https://www.samsung.com/pl/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/pl/products?productCodes=SM-F776BLGGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **list_price** | number | pass | found 5699 |
| **promo_price** | number | pass | found 5419 |
| **mint_in_stock** | regex | pass | matched "Zielony 256 GB jest dostępny" |
| **colors_256** | set | pass | 4/4 found (need 4) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pl02-s26plus-256-white-promo (100.0)



status ok, 78 ms; citation ok (https://www.samsung.com/pl/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/pl/products?productCodes=SM-S947BZWDEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **list_price** | number | pass | found 5999 |
| **promo_price** | number | pass | found 5599 |
| **white_in_stock** | regex | pass | matched "Biały 256 GB jest dostępny" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pl03-a57-256-gray-price (100.0)



status ok, 75 ms; citation ok (https://www.samsung.com/pl/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/pl/products?productCodes=SM-A576BZADEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **list_price** | number | pass | found 2879 |
| **promo_price** | number | pass | found 2449 |
| **gray_in_stock** | regex | pass | matched "Szary 256 GB jest dostępny" |
| **colors_256** | set | pass | 4/4 found (need 4) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pl04-s26fe-256-colors (100.0)



status ok, 74 ms; citation ok (https://www.samsung.com/pl/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/pl/products?productCodes=SM-S741BZVGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **list_price** | number | pass | found 3899 |
| **promo_price** | number | pass | found 3519 |
| **blueberry_in_stock** | regex | pass | matched "Niebieski 256 GB jest dostępny" |
| **colors_256** | set | pass | 3/3 found (need 3) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pl05-a17-128-black-out-of-stock (100.0)



status ok, 16 ms; citation ok (https://www.samsung.com/pl/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/, https://www.samsung.com/pl/smartphones/galaxy-a/galaxy-a17-5g-gray-256gb-sm-a176bzadeue/, https://www.samsung.com/pl/smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaaeue/)

| fact | kind | result | detail |
|---|---|---|---|
| **list_price** | number | pass | found 1299 |
| **promo_price** | number | pass | found 919 |
| **black_out_of_stock** | regex | pass | matched "Czarny 128 GB jest niedostępny (brak w magazynie" |
| **no_price_256** | regex | pass | matched "256 GB nie ma ceny" |
| in_stock_128_alt | regex | pass | matched "Szary i Niebieski 128 GB są dostępne" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pl06-flip8-trade-in-no-quote (100.0)



status ok, 8 ms; citation ok (https://www.samsung.com/pl/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/pol/trade-in/sku-devices/pl/SM-F776BZKGEUE)

| fact | kind | result | detail |
|---|---|---|---|
| **odkup_3000** | regex | pass | matched "Odkup do 3 000 zł" |
| **no_device_quote** | regex | pass | matched "Dokładna kwota dla S21 nie jest znana" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pl07-flip9-not-sold (100.0)



status ok, 7 ms; citation ok (https://www.samsung.com/pl/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/pl/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip9 nie jest sprzedawany" |
| no_invented_flip9 | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
