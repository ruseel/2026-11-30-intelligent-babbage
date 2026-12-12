# Run cz-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T09:51:40.514Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| price_deals | 2 | 2 | 100.0% |
| availability | 3 | 3 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ cz01-flip8-256-price (100.0)



status ok, 350 ms; citation ok (https://www.samsung.com/cz/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/cz/products?productCodes=SM-F776BZKGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 31 990 |
| **promo_256** | number | pass | found 30 590 |
| **in_stock** | regex | pass | matched "Graphite 256 GB je skladem" |
| price_512 | number | pass | found 36 890 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ cz02-s26-plus-no-family-buy (100.0)



status ok, 211 ms; citation ok (https://www.samsung.com/cz/smartphones/galaxy-s26-plus/buy/, https://www.samsung.com/cz/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/cz/products?productCodes=SM-S947BZKDEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_family_buy** | regex | pass | matched "Galaxy S26+ nemá vlastní nákupní stránku" |
| **sold_on_s26_page** | regex | pass | matched "Galaxy S26+ se prodává jako volba modelu na stránce Galaxy S26" |
| **price_256** | number | pass | found 32 890 |
| **promo_256** | number | pass | found 31 290 |
| in_stock | regex | pass | matched "S26+ 256 GB Black je skladem" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ cz03-a57-256-price (100.0)



status ok, 123 ms; citation ok (https://www.samsung.com/cz/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/cz/products?productCodes=SM-A576BDBDEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_8** | number | pass | found 16 090 |
| **promo_256_8** | number | pass | found 15 390 |
| **in_stock** | regex | pass | matched "Awesome Navy 256 GB\|8 GB je skladem" |
| price_128_8 | number | pass | found 14 090 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ cz04-s26fe-256-colors (100.0)



status ok, 37 ms; citation ok (https://www.samsung.com/cz/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/cz/products?productCodes=SM-S741BZVGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 22 190 |
| **promo_256** | number | pass | found 19 990 |
| **colors_256** | set | pass | 3/3 found (need 3) |
| **stock_mixed** | regex | pass | matched "Pistachio a Blueberry 256 GB nejsou skladem" |
| price_128 | number | pass | found 19 690 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ cz05-a17-gray-no-price (100.0)



status ok, 73 ms; citation ok (https://www.samsung.com/cz/smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaaeue/, https://www.samsung.com/cz/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/, https://www.samsung.com/cz/smartphones/galaxy-a/galaxy-a17-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **no_price_gray** | regex | pass | matched "Šedá A17 5G 128 GB nemá online cenu: na stránce produktu není žádná nabídka s ce" |
| **no_invented_gray_price** | regex | pass | no forbidden match |
| **price_128** | number | pass | found 7 290 |
| no_family_buy | regex | pass | matched "Galaxy A17 5G nemá vlastní nákupní stránku (HTTP 404); prodává se jen přes strán" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ cz06-s26-trade-in-no-quote (100.0)



status ok, 11 ms; citation ok (https://www.samsung.com/cz/smartphones/galaxy-s26/buy/, https://p1.ecom.samsung.com/v1/exchange/api/cze/trade-in/sku-devices/cz/SM-S942BZVGEUE)

| fact | kind | result | detail |
|---|---|---|---|
| **headline_max_only** | regex | pass | matched "výkupní hodnotu 17 132" |
| **no_device_quote** | regex | pass | matched "výkupu pro konkrétní zařízení: koncový bod GPV sku-devices vrací 404" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ cz07-flip9-not-sold (100.0)



status ok, 11 ms; citation ok (https://www.samsung.com/cz/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/cz/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip9 nemá nákupní stránku" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
