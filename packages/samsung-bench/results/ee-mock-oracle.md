# Run ee-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-13T00:45:47.277Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 7 | 7 | 100.0% |

## ✅ ee01-flip8-256-mint (100.0)



status ok, 872 ms; citation ok (https://www.samsung.com/ee/smartphones/galaxy-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ee/products?productCodes=SM-F776BLGGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **flip8_256_price** | number | pass | found 1 339 |
| **flip8_256_promo_price** | number | pass | found 1 229 |
| **flip8_256_in_stock** | regex | pass | matched "Mündiroheline (SM-F776BLGGEUE) on laos" |
| **colors_256** | set | pass | 4/4 found (need 4) |
| **flip8_512_price** | number | pass | found 1 549 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ee02-s26-256-black (100.0)



status ok, 184 ms; citation ok (https://www.samsung.com/ee/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ee/products?productCodes=SM-S942BZKGEUE&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/ee/products?productCodes=SM-S942BZDGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **s26_256_price** | number | pass | found 1 139 |
| **s26_256_promo_price** | number | pass | found 1 029 |
| **s26_256_in_stock** | regex | pass | matched "Must (SM-S942BZKGEUE) on laos" |
| **s26_pinkgold_no_price** | regex | pass | matched "Roosa-kuldne 256 GB (SM-S942BZDGEUE) pole hinda: ostulehel pole hinda" |
| **s26_512_price** | number | pass | found 1 339 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ee03-a57-256-gray (100.0)



status ok, 107 ms; citation ok (https://www.samsung.com/ee/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ee/products?productCodes=SM-A576BZADEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **a57_256_price** | number | pass | found 679 |
| **a57_256_promo_price** | number | pass | found 589 |
| **a57_256_in_stock** | regex | pass | matched "Vinge hall (SM-A576BZADEUE) on laos" |
| **a57_colors** | set | pass | 4/4 found (need 4) |
| **a57_128_price** | number | pass | found 589 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ee04-s26fe-256-graphite (100.0)



status ok, 96 ms; citation ok (https://www.samsung.com/ee/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ee/products?productCodes=SM-S741BZKGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **s26fe_256_price** | number | pass | found 919 |
| **s26fe_256_promo_price** | number | pass | found 819 |
| **s26fe_256_in_stock** | regex | pass | matched "Grafiithall (SM-S741BZKGEUE) on laos" |
| **s26fe_colors** | set | pass | 3/3 found (need 3) |
| **s26fe_128_price** | number | pass | found 819 |
| **s26fe_512_price** | number | pass | found 1 129 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ee05-a17-128-black (100.0)



status ok, 86 ms; citation ok (https://www.samsung.com/ee/smartphones/galaxy-a/galaxy-a17-5g/buy/, https://www.samsung.com/ee/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/, https://api.shop.samsung.com/tokocommercewebservices/v2/ee/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **a17_no_family_page** | regex | pass | matched "A17-l pole pere ostulehte" |
| **a17_5g_offer** | number | pass | found 259 |
| **a17_5g_toko_price** | number | pass | found 309 |
| **a17_5g_promo_price** | number | pass | found 259 |
| **a17_5g_in_stock** | regex | pass | matched "Galaxy A17 5G 128 GB Must (SM-A176BZKAEUE) on laos" |
| **a17_4g_offer** | number | pass | found 219 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ee06-flip8-tradein (100.0)



status ok, 77 ms; citation ok (https://www.samsung.com/ee/smartphones/galaxy-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/est/trade-in/sku-devices/ee/SM-F776BLGGEUE)

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_max** | regex | pass | matched "805 €" |
| **tradein_text** | regex | pass | matched "Tagasiost kuni 655 €" |
| **no_device_quote** | regex | pass | matched "Täpne summa vana telefoni eest selgub alles pärast hindamist" |
| **eip_24_months** | regex | pass | matched "24 kuud" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ee07-flip9-not-sold (100.0)



status ok, 22 ms; citation ok (https://www.samsung.com/ee/smartphones/galaxy-flip9/buy/, https://www.samsung.com/ee/smartphones/galaxy-flip8/buy/, https://www.samsung.com/ee/sitemap.xml)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Galaxy Flip9 Eestis ei müüda" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| **mentions_flip8** | regex | pass | matched "Galaxy Flip8" |
| **flip8_price** | number | pass | found 1 339 |

Judge skipped: judge disabled (--no-judge or no key)
