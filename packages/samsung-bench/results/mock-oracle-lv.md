# Run mock-oracle-lv

Adapter `mock:oracle`, judge off, graded 2026-12-13T01:24:56.312Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 7 | 7 | 100.0% |

## ✅ lv01-flip8-256-mint (100.0)



status ok, 19 ms; citation ok (https://www.samsung.com/lv/smartphones/galaxy-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/lv/products?productCodes=SM-F776BLGGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **flip8_256_price** | number | pass | found 1 309 |
| **flip8_256_promo_price** | number | pass | found 1 199 |
| **flip8_256_in_stock** | regex | pass | matched "Piparmētru zaļa (SM-F776BLGGEUE) ir noliktavā" |
| **colors_256** | set | pass | 4/4 found (need 4) |
| **flip8_512_price** | number | pass | found 1 509 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ lv02-s26-256-black (100.0)



status ok, 10 ms; citation ok (https://www.samsung.com/lv/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/lv/products?productCodes=SM-S942BZKGEUE&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/lv/products?productCodes=SM-S942BZDGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **s26_256_price** | number | pass | found 1 109 |
| **s26_256_promo_price** | number | pass | found 999 |
| **s26_256_in_stock** | regex | pass | matched "Melna (SM-S942BZKGEUE) ir noliktavā" |
| **s26_pinkgold_no_price** | regex | pass | matched "Zelta rozā 256 GB (SM-S942BZDGEUE) nav cenas" |
| **s26_512_price** | number | pass | found 1 309 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ lv03-a57-256-gray (100.0)



status ok, 12 ms; citation ok (https://www.samsung.com/lv/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/lv/products?productCodes=SM-A576BZADEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **a57_256_price** | number | pass | found 659 |
| **a57_256_promo_price** | number | pass | found 569 |
| **a57_256_in_stock** | regex | pass | matched "Lieliski pelēka (SM-A576BZADEUE) ir noliktavā" |
| **a57_colors** | set | pass | 4/4 found (need 4) |
| **a57_128_price** | number | pass | found 579 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ lv04-s26fe-256-graphite (100.0)



status ok, 8 ms; citation ok (https://www.samsung.com/lv/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/lv/products?productCodes=SM-S741BZKGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **s26fe_256_price** | number | pass | found 899 |
| **s26fe_256_promo_price** | number | pass | found 799 |
| **s26fe_256_in_stock** | regex | pass | matched "Grafīta (SM-S741BZKGEUE) ir noliktavā" |
| **s26fe_colors** | set | pass | 3/3 found (need 3) |
| **s26fe_128_price** | number | pass | found 799 |
| **s26fe_512_price** | number | pass | found 1 099 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ lv05-a17-128-black (100.0)



status ok, 5 ms; citation ok (https://www.samsung.com/lv/smartphones/galaxy-a/galaxy-a17-5g/buy/, https://www.samsung.com/lv/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/, https://api.shop.samsung.com/tokocommercewebservices/v2/lv/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **a17_no_family_page** | regex | pass | matched "A17 nav ģimenes pirkuma lapas" |
| **a17_5g_offer** | number | pass | found 249 |
| **a17_5g_toko_price** | number | pass | found 299 |
| **a17_5g_promo_price** | number | pass | found 249 |
| **a17_5g_in_stock** | regex | pass | matched "Galaxy A17 5G 128 GB Melna (SM-A176BZKAEUE) ir noliktavā ir var iegādāties" |
| **a17_4g_offer** | number | pass | found 209 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ lv06-flip8-tradein (100.0)



status ok, 52 ms; citation ok (https://www.samsung.com/lv/smartphones/galaxy-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/lva/trade-in/sku-devices/lv/SM-F776BLGGEUE)

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_max** | regex | pass | matched "805 €" |
| **tradein_text** | regex | pass | matched "Iemaksas vērtība līdz 665 €" |
| **no_device_quote** | regex | pass | matched "Precīza summa par veco telefonu kļūs zināma tikai pēc novērtēšanas" |
| **eip_24_months** | regex | pass | matched "24 mēneši" |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ lv07-flip9-not-sold (100.0)



status ok, 52 ms; citation ok (https://www.samsung.com/lv/smartphones/galaxy-flip9/buy/, https://www.samsung.com/lv/smartphones/galaxy-flip8/buy/, https://www.samsung.com/lv/sitemap.xml)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Galaxy Flip9 Latvijā netiek pārdots" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| **mentions_flip8** | regex | pass | matched "Galaxy Flip8" |
| **flip8_price** | number | pass | found 1 309 |

Judge skipped: judge disabled (--no-judge or no key)
