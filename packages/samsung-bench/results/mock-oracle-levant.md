# Run mock-oracle-levant

Adapter `mock:oracle`, judge off, graded 2026-12-13T01:22:50.768Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 3 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ levant01-s26-256-no-price (100.0)



status ok, 182 ms; citation ok (https://www.samsung.com/levant/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-S942BZDOMEA&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-S741BZVVMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "256 GB in Pink Gold (SM-S942BZDOMEA): no price" |
| **toko_unknown** | regex | pass | matched "carries no entry for the Galaxy S26 256 GB in Pink Gold" |
| **no_invented_price** | regex | pass | no forbidden match |
| fe256_no_price | regex | pass | matched "S26 FE with 256 GB (SM-S741BZVVMEA): also has no price" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ levant02-s26ultra-256-cobalt-violet (100.0)



status ok, 158 ms; citation ok (https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-S948BZVIMEA&fields=SIMPLE_INFO, https://www.samsung.com/levant/smartphones/galaxy-s26-ultra/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-S948BZKIMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 999 |
| **in_stock** | regex | pass | matched "Cobalt Violet 256 GB is in stock" |
| **colours_256_priced** | set | pass | 4/4 found (need 4) |
| black_out_of_stock | regex | pass | matched "Black 256 GB (SM-S948BZKIMEA) is currently out of stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ levant03-a57-256-8-light-blue (100.0)



status ok, 68 ms; citation ok (https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-A576BLBPMEA&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-A576BLBVMEA&fields=SIMPLE_INFO, https://www.samsung.com/levant/smartphones/galaxy-a/galaxy-a57-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_8** | number | pass | found 409 |
| **in_stock** | regex | pass | matched "Light Blue 256 GB / 8 GB RAM is in stock" |
| price_256_12 | number | pass | found 459 |
| **colours_256_8** | set | pass | 4/4 found (need 4) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ levant04-s26fe-256-no-price (100.0)



status ok, 67 ms; citation ok (https://www.samsung.com/levant/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-S741BZVVMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "S26 FE 256 GB (SM-S741BZVVMEA): no price" |
| **toko_unknown** | regex | pass | matched "carries no entry for the Galaxy S26 FE 256 GB" |
| **no_invented_price** | regex | pass | no forbidden match |
| **colours_256** | set | pass | 3/3 found (need 3) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ levant05-a57-navy-256-12-no-price (100.0)



status ok, 14 ms; citation ok (https://www.samsung.com/levant/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-A576BDBVMEA&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-A576BLBPMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Dark Blue 256 GB / 12 GB RAM (SM-A576BDBVMEA): no price" |
| **toko_unknown** | regex | pass | matched "carries no entry for the Galaxy A57 5G in Dark Blue 256 GB" |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256_8 | number | pass | found 409 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ levant06-s26-trade-in-no-quote (100.0)



status ok, 87 ms; citation ok (https://www.samsung.com/levant/smartphones/galaxy-s26/buy/, https://p1.ecom.samsung.com/v1/exchange/api/jor/trade-in/sku-devices/jo/SM-S948BZVIMEA)

| fact | kind | result | detail |
|---|---|---|---|
| **no_tradein_text** | regex | pass | matched "buy page carries no trade-in amount" |
| **no_device_quote** | regex | pass | matched "GPV device API answers 404" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ levant07-flip9-not-sold (100.0)



status ok, 87 ms; citation ok (https://www.samsung.com/levant/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/levant/smartphones/galaxy-z-flip7/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip9 is not sold" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip7 | regex | pass | matched "Flip7" |

Judge skipped: judge disabled (--no-judge or no key)
