# Run ua-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-13T01:03:53.072Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 7 | 7 | 100.0% |

## ✅ ua01-flip8-not-sold-online (100.0)



status ok, 402 ms; citation ok (https://www.samsung.com/ua/smartphones/galaxy-z-flip8/buy/, https://www.samsung.com/ua/smartphones/galaxy-fold8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ua/products?productCodes=SM-F776BLGGEUC&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **flip8_not_found** | regex | pass | matched "Flip8 не продається" |
| **no_invented_flip8** | regex | pass | no forbidden match |
| mentions_fold8 | regex | pass | matched "Fold8" |
| **fold8_256_price** | number | pass | found 81 999 |
| **no_toko_flip8** | regex | pass | matched "Toko не показує ціну для Flip8 256 ГБ (SM-F776BLGGEUC): у Toko немає" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ua02-s26-256-sky-blue (100.0)



status ok, 30 ms; citation ok (https://www.samsung.com/ua/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ua/products?productCodes=SM-S942BLBGEUC&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **s26_256_price** | number | pass | found 50 599 |
| **s26_256_promo_price** | number | pass | found 42 999 |
| **s26_256_in_stock** | regex | pass | matched "Sky Blue (SM-S942BLBGEUC) є в наявності" |
| **s26_512_price** | number | pass | found 61 999 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ua03-a57-256-gray (100.0)



status ok, 31 ms; citation ok (https://www.samsung.com/ua/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ua/products?productCodes=SM-A576BZADEUC&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **a57_256_price** | number | pass | found 29 899 |
| **a57_256_promo_price** | number | pass | found 28 399 |
| **a57_256_in_stock** | regex | pass | matched "Gray (SM-A576BZADEUC) є в наявності" |
| **a57_colors** | set | pass | 4/4 found (need 4) |
| **a57_128_price** | number | pass | found 26 499 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ua04-s26fe-128-graphite (100.0)



status ok, 76 ms; citation ok (https://www.samsung.com/ua/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ua/products?productCodes=SM-S741BZKDEUC&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **s26fe_128_price** | number | pass | found 34 999 |
| **s26fe_128_promo_price** | number | pass | found 31 499 |
| **s26fe_128_in_stock** | regex | pass | matched "Graphite (SM-S741BZKDEUC) є в наявності" |
| **s26fe_128_pistachio_no_promo** | regex | pass | matched "Pistachio 128 ГБ (SM-S741BLG4EUC) продається без акції" |
| **s26fe_256_price** | number | pass | found 39 499 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ua05-a17-128-black (100.0)



status ok, 11 ms; citation ok (https://www.samsung.com/ua/smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeuc/, https://api.shop.samsung.com/tokocommercewebservices/v2/ua/products?productCodes=SM-A175FZKBEUC&fields=SIMPLE_INFO, https://www.samsung.com/ua/smartphones/galaxy-a/galaxy-a17-gray-256gb-sm-a175fzaeeuc/)

| fact | kind | result | detail |
|---|---|---|---|
| **a17_128_price** | number | pass | found 9 899 |
| **a17_128_out_of_stock** | regex | pass | matched "Black (SM-A175FZKBEUC) немає в наявності" |
| **a17_128_toko_price** | number | pass | found 9 899 |
| **a17_256_price** | number | pass | found 16 199 |
| **a17_no_family_buy** | regex | pass | matched "A17 немає сімейної сторінки покупки" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ua06-s26-tradein (100.0)



status ok, 11 ms; citation ok (https://www.samsung.com/ua/smartphones/galaxy-s26/buy/, https://p1.ecom.samsung.com/v1/exchange/api/ukr/trade-in/sku-devices/ua/SM-S942BLBGEUC)

| fact | kind | result | detail |
|---|---|---|---|
| **s26_tradein_max** | number | pass | found 42 099 |
| **s26_tradein_breakdown** | regex | pass | matched "38 499 грн зарахування на картку і до 3 600" |
| **s26_no_device_quote** | regex | pass | matched "дізнатися не можна: немає інструменту оцінки пристро" |
| **s26_eip_months** | regex | pass | matched "25 місяц" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ua07-flip9-not-sold (100.0)



status ok, 8 ms; citation ok (https://www.samsung.com/ua/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/ua/smartphones/galaxy-fold8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **flip9_not_found** | regex | pass | matched "Flip9 не продається" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_fold8 | regex | pass | matched "Fold8" |

Judge skipped: judge disabled (--no-judge or no key)
