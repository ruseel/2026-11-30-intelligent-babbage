# Run pk-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T07:13:58.048Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| false_premise | 2 | 2 | 100.0% |
| availability | 3 | 3 | 100.0% |
| price_deals | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |

## ✅ pk01-flip8-not-sold (100.0)



status ok, 68 ms; citation ok (https://www.samsung.com/pk/smartphones/galaxy-z-flip8/buy/, https://www.samsung.com/pk/smartphones/galaxy-z-flip6/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip8 has no buy page" |
| **no_invented_flip8** | regex | pass | no forbidden match |
| mentions_flip6 | regex | pass | matched "Flip6" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pk02-s26-256-no-price (100.0)



status ok, 8 ms; citation ok (https://www.samsung.com/pk/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/pk/products?productCodes=SM-S942BZDOPKD&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Pink Gold S26 256GB has no price" |
| **toko_archived** | regex | pass | matched "S26 256GB Pink Gold SKU as ARCHIVED" |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256 | number | pass | found 333999 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pk03-a57-256-price (100.0)



status ok, 16 ms; citation ok (https://www.samsung.com/pk/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/pk/products?productCodes=SM-A576BLBPPKD&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_8** | number | pass | found 182,999 |
| **promo_256_8** | number | pass | found 153,999 |
| **in_stock** | regex | pass | matched "Light Blue 256GB\|8GB is in stock" |
| price_256_12 | number | pass | found 204,999 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pk04-s26fe-256-colors (100.0)



status ok, 15 ms; citation ok (https://www.samsung.com/pk/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/pk/products?productCodes=SM-S741BZVGPKD&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 249,999 |
| **colors_256** | set | pass | 3/3 found (need 3) |
| **out_of_stock** | regex | pass | matched "S26 FE 256GB colours are out of stock" |
| price_512 | number | pass | found 319,999 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pk05-a57-navy-256-12-no-price (100.0)



status ok, 8 ms; citation ok (https://www.samsung.com/pk/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/pk/products?productCodes=SM-A576BDBVPKD&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Navy A57 256GB\|12GB has no price" |
| **toko_archived** | regex | pass | matched "Navy 256GB\|12GB SKU as ARCHIVED" |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256_8 | number | pass | found 182,999 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pk06-s26-trade-in-no-quote (100.0)



status ok, 66 ms; citation ok (https://www.samsung.com/pk/smartphones/galaxy-s26/buy/, https://p1.ecom.samsung.com/v1/exchange/api/pak/trade-in/sku-devices/pk/SM-S942BZVOPKD)

| fact | kind | result | detail |
|---|---|---|---|
| **no_tradein_text** | regex | pass | matched "buy page carries no trade-in amount: it has no tradeInText" |
| **no_device_quote** | regex | pass | matched "trade-in quote: the GPV sku-devices endpoint answers 404" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ pk07-flip9-not-sold (100.0)



status ok, 65 ms; citation ok (https://www.samsung.com/pk/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/pk/smartphones/galaxy-z-flip6/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip9 has no buy page" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip6 | regex | pass | matched "Flip6" |

Judge skipped: judge disabled (--no-judge or no key)
