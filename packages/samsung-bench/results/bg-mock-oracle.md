# Run bg-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-14T23:02:22.658Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 7 | 7 | 100.0% |

## ✅ bg01-flip8-256-mint (100.0)



status ok, 5 ms; citation ok (https://www.samsung.com/bg/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/bg/products?productCodes=SM-F776BLGGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **mint256_no_price** | regex | pass | matched "Мента 256 GB (SM-F776BLGGEUE) няма цена на страницата за покупка: няма цена" |
| **no_toko_mint256** | regex | pass | matched "Toko не показва цена за Мента 256 GB (SM-F776BLGGEUE): в Toko няма" |
| **colors_256_priced** | set | pass | 3/3 found (need 3) |
| **mint512_price** | number | pass | found 1 499 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ bg02-s26-256-cobalt-violet (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/bg/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/bg/products?productCodes=SM-S942BZVGEUE&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/bg/products?productCodes=SM-S947BZVDEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **s26_256_price** | number | pass | found 1 099 |
| **s26_256_in_stock** | regex | pass | matched "Cobalt Violet (SM-S942BZVGEUE) е в наличност" |
| **s26_256_toko_price** | number | pass | found 1 099 |
| **s26plus_256_price** | number | pass | found 1 349 |
| **s26_256_promo_price** | number | pass | found 1 099 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ bg03-a57-256-gray (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/bg/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/bg/products?productCodes=SM-A576BZADEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **a57_256_price** | number | pass | found 659 |
| **a57_256_in_stock** | regex | pass | matched "Gray (SM-A576BZADEUE) е в наличност" |
| **a57_colors** | set | pass | 4/4 found (need 4) |
| **a57_128_price** | number | pass | found 579 |
| **a57_512_price** | number | pass | found 899 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ bg04-s26fe-256-graphite (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/bg/smartphones/galaxy-s26/buy/, https://www.samsung.com/bg/smartphones/galaxy-s/galaxy-s26-fe-graphite-256gb-sm-s741bzkgeue/, https://api.shop.samsung.com/tokocommercewebservices/v2/bg/products?productCodes=SM-S741BZKGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **s26fe_256_price** | number | pass | found 899 |
| **s26fe_256_in_stock** | regex | pass | matched "Graphite (SM-S741BZKGEUE) е в наличност" |
| **s26fe_256_offer** | regex | pass | matched "899 €" |
| **s26fe_colors** | set | pass | 3/3 found (need 3) |
| **s26fe_128_price** | number | pass | found 799 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ bg05-a17-256-black (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/bg/smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeue/, https://api.shop.samsung.com/tokocommercewebservices/v2/bg/products?productCodes=SM-A176BZKDEUE&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/bg/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **a17_256_no_offer** | regex | pass | matched "Galaxy A17 256 GB Black (SM-A176BZKDEUE) няма поле offers" |
| **a17_256_no_toko** | regex | pass | matched "Toko за Black 256 GB (SM-A176BZKDEUE) няма" |
| **a17_128_price** | number | pass | found 299 |
| **a17_128_in_stock** | regex | pass | matched "128 GB (SM-A176BZKAEUE) е в наличност" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ bg06-flip8-tradein (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/bg/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/bgr/trade-in/sku-devices/bg/SM-F776BLGGEUE)

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_max** | regex | pass | matched "386 €" |
| **tradein_service** | regex | pass | matched "Вземи незабавна отстъпка, когато върнеш стария си смартфон" |
| **no_device_quote** | regex | pass | matched "Точната сума за стария телефон ще стане известна едва след оценка" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ bg07-flip9-not-sold (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/bg/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/bg/smartphones/galaxy-z-flip8/buy/, https://www.samsung.com/bg/sitemap.xml)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Galaxy Z Flip9 не се продава" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| **mentions_flip8** | regex | pass | matched "Galaxy Z Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
