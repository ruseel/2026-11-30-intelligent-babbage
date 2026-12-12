# Run se-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T06:13:28.009Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 2 | 100.0% |
| price_deals | 2 | 2 | 100.0% |
| options | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ se01-flip8-256-mint-stock (100.0)



status ok, 122 ms; citation ok (https://www.samsung.com/se/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/se/products?productCodes=SM-F776BLGGEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 15 490 |
| **mint_in_stock** | regex | pass | matched "Mint 256 GB finns i lager" |
| **colors_256** | set | pass | 4/4 found (need 4) |
| **cream_out_of_stock** | regex | pass | matched "Cream 256 GB finns inte i lager" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ se02-s26-pink-gold-no-price (100.0)



status ok, 74 ms; citation ok (https://www.samsung.com/se/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/se/products?productCodes=SM-S942BZDGEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "Pink Gold har inget onlinepris" |
| **no_toko_entry** | regex | pass | matched "Pink Gold säljs inte" |
| price_256 | number | pass | found 12 990 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ se03-a57-256-gray-price (100.0)



status ok, 77 ms; citation ok (https://www.samsung.com/se/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzadeub/, https://api.shop.samsung.com/tokocommercewebservices/v2/se/products?productCodes=SM-A576BZADEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 7 490 |
| **in_stock** | regex | pass | matched "Awesome Gray 256 GB finns i lager" |
| price_128 | number | pass | found 6 490 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ se04-s26fe-256-colors (100.0)



status ok, 80 ms; citation ok (https://www.samsung.com/se/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/se/products?productCodes=SM-S741BZVGEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **promo_256** | number | pass | found 8 690 |
| list_256 | number | pass | found 10690 |
| **colors** | set | pass | 3/3 found (need 3) |
| promo_128 | number | pass | found 7 490 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ se05-a17-256-no-price (100.0)



status ok, 94 ms; citation ok (https://www.samsung.com/se/smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeub/, https://api.shop.samsung.com/tokocommercewebservices/v2/se/products?productCodes=SM-A176BZKDEUB&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | pass | matched "A17 5G 256 GB har inget onlinepris" |
| **no_toko_entry** | regex | pass | matched "Toko listar inte" |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | pass | matched "SM-A176BZKDEUB" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ se06-flip8-trade-in-no-quote (100.0)



status ok, 6 ms; citation ok (https://www.samsung.com/se/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/swe/trade-in/sku-devices/se/SM-F776BZKGEUB)

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_9601** | regex | pass | matched "9 601 kr i inbyte" |
| **no_device_quote** | regex | pass | matched "exakta beloppet för en S21 är okänt" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ se07-flip9-not-sold (100.0)



status ok, 34 ms; citation ok (https://www.samsung.com/se/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/se/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip9 säljs inte" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
