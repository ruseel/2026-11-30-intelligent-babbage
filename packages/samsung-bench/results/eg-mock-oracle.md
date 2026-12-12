# Run eg-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T10:01:34.027Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| false_premise | 2 | 2 | 100.0% |
| availability | 3 | 3 | 100.0% |
| price_deals | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |

## ✅ eg01-flip8-not-sold (100.0)



status ok, 133 ms; citation ok (https://www.samsung.com/eg/smartphones/galaxy-z-flip8/buy/, https://www.samsung.com/eg/smartphones/galaxy-z-flip6/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip8 has no buy page" |
| **no_invented_flip8** | regex | pass | no forbidden match |
| mentions_flip6 | regex | pass | matched "Flip6" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ eg02-s26-256-no-price (100.0)



status ok, 186 ms; citation ok (https://www.samsung.com/eg/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/eg/products?productCodes=SM-S942BZVOMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Cobalt Violet S26 256GB has no price" |
| **toko_unknown** | regex | pass | matched "S26 256GB Cobalt Violet SKU at all, so it is not orderable" |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256 | number | pass | found 57,700 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ eg03-a57-256-price (100.0)



status ok, 89 ms; citation ok (https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/eg/products?productCodes=SM-A576BLBPMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_8** | number | pass | found 35,060 |
| **in_stock** | regex | pass | matched "Light Blue 256GB\|8GB is in stock" |
| price_256_12 | number | pass | found 39,520 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ eg04-s26fe-256-colors (100.0)



status ok, 89 ms; citation ok (https://www.samsung.com/eg/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/eg/products?productCodes=SM-S741BZVGEGY&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 45,950 |
| **colors_256** | set | pass | 3/3 found (need 3) |
| **in_stock** | regex | pass | matched "S26 FE 256GB colours are in stock" |
| price_512 | number | pass | found 57,500 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ eg05-a57-navy-256-12-no-price (100.0)



status ok, 18 ms; citation ok (https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/eg/products?productCodes=SM-A576BDBVMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Navy A57 256GB\|12GB has no price" |
| **toko_unknown** | regex | pass | matched "Navy 256GB\|12GB SKU at all, so it is not orderable" |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256_8 | number | pass | found 35,060 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ eg06-s26-trade-in-no-quote (100.0)



status ok, 86 ms; citation ok (https://www.samsung.com/eg/smartphones/galaxy-s26/buy/, https://p1.ecom.samsung.com/v1/exchange/api/egy/trade-in/sku-devices/eg/SM-S942BZKOMEA)

| fact | kind | result | detail |
|---|---|---|---|
| **no_tradein_text** | regex | pass | matched "buy page carries no trade-in amount: it has no tradeInText" |
| **no_device_quote** | regex | pass | matched "trade-in quote: the GPV sku-devices endpoint answers 404" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ eg07-flip9-not-sold (100.0)



status ok, 70 ms; citation ok (https://www.samsung.com/eg/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/eg/smartphones/galaxy-z-flip6/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip9 has no buy page" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip6 | regex | pass | matched "Flip6" |

Judge skipped: judge disabled (--no-judge or no key)
