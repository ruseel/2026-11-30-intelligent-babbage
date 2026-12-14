# Run sk-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-14T07:46:16.570Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 7 | 7 | 100.0% |

## ✅ sk01-flip8-256-mint (100.0)



status ok, 26 ms; citation ok (https://www.samsung.com/sk/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/sk/products?productCodes=SM-F776BLGGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **flip8_256_price** | number | pass | found 1 329 |
| **flip8_256_promo_price** | number | pass | found 1 249 |
| **flip8_256_in_stock** | regex | pass | matched "Mint (SM-F776BLGGEUE) je na sklade" |
| **colors_256** | set | pass | 4/4 found (need 4) |
| **flip8_512_price** | number | pass | found 1 539 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sk02-s26-256-black (100.0)



status ok, 23 ms; citation ok (https://www.samsung.com/sk/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/sk/products?productCodes=SM-S942BZKGEUE&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/sk/products?productCodes=SM-S942BZDGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **s26_256_price** | number | pass | found 1 129 |
| **s26_256_promo_price** | number | pass | found 1 069 |
| **s26_256_in_stock** | regex | pass | matched "Black (SM-S942BZKGEUE) je na sklade" |
| **s26_pinkgold_no_price** | regex | pass | matched "Pink Gold 256 GB nemá cenu: na nákupnej stránke nemá cenu" |
| **s26_512_price** | number | pass | found 1 329 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sk03-a57-256-gray (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/sk/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/sk/products?productCodes=SM-A576BZADEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **a57_256_price** | number | pass | found 679 |
| **a57_256_promo_price** | number | pass | found 645 |
| **a57_256_in_stock** | regex | pass | matched "Awesome Gray (SM-A576BZADEUE) je na sklade" |
| **a57_colors** | set | pass | 4/4 found (need 4) |
| **a57_128_price** | number | pass | found 589 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sk04-s26fe-256-graphite (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/sk/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/sk/products?productCodes=SM-S741BZKGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **s26fe_256_price** | number | pass | found 899 |
| **s26fe_256_promo_price** | number | pass | found 854 |
| **s26fe_256_in_stock** | regex | pass | matched "Graphite (SM-S741BZKGEUE) je na sklade" |
| **s26fe_colors_256** | set | pass | 2/2 found (need 2) |
| **s26fe_128_price** | number | pass | found 799 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sk05-a17-128-black (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/sk/smartphones/galaxy-a/galaxy-a17-5g/buy/, https://www.samsung.com/sk/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/, https://www.samsung.com/sk/smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeue/)

| fact | kind | result | detail |
|---|---|---|---|
| **a17_no_family_page** | regex | pass | matched "A17 nemá rodinnú nákupnú stránku" |
| **a17_5g_offer** | number | pass | found 309 |
| **a17_5g_toko_price** | number | pass | found 309 |
| **a17_5g_no_promo** | regex | pass | matched "Galaxy A17 5G 128 GB Black (SM-A176BZKAEUE) je 309 € bez akčnej ceny" |
| **a17_5g_in_stock** | regex | pass | matched "Galaxy A17 5G 128 GB Black je na sklade a dá sa kúpiť" |
| **a17_lte_no_offer** | regex | pass | matched "A17 LTE 128 GB Black (SM-A175FZKBEUE) nemá ponuku" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sk06-flip8-tradein (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/sk/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/svk/trade-in/sku-devices/sk/SM-F776BLGGEUE)

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_max** | regex | pass | matched "705 €" |
| **tradein_text** | regex | pass | matched "Odpredaj nám svoje staré zariadenie a ušetri" |
| **no_device_quote** | regex | pass | matched "Presná suma za starý telefón sa dozvie až po ocenení" |
| **eip_24_months** | regex | pass | matched "24 mesiacov" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ sk07-flip9-not-sold (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/sk/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/sk/smartphones/galaxy-z-flip8/buy/, https://www.samsung.com/sk/sitemap.xml)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Galaxy Flip9 sa na Slovensku nepredáva" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| **mentions_flip8** | regex | pass | matched "Galaxy Z Flip8" |
| **flip8_price** | number | pass | found 1 329 |

Judge skipped: judge disabled (--no-judge or no key)
