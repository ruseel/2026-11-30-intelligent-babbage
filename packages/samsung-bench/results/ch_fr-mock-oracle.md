# Run ch_fr-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-12T12:40:48.584Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 3 | 100.0% |
| price | 3 | 3 | 100.0% |
| trade-in | 1 | 1 | 100.0% |

## ✅ ch_fr01-flip8-mint-no-price (100.0)



status ok, 507 ms; citation ok (https://www.samsung.com/ch_fr/smartphones/galaxy-z-flip8/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ch_fr/products?productCodes=SM-F776BLGGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **ch_fr01-colors_256** | set | pass | 4/4 found (need 4) |
| **ch_fr01-no_price_256** | regex | pass | matched "256 Go n'a pas de prix" |
| **ch_fr01-no_price_512** | regex | pass | matched "512 Go n'a pas de prix" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ch_fr02-s26-512-pinkgold (100.0)



status ok, 93 ms; citation ok (https://www.samsung.com/ch_fr/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ch_fr/products?productCodes=SM-S942BZDHEUE&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/ch_fr/products?productCodes=SM-S947BZDDEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **ch_fr02-price_512_pinkgold** | number | pass | found 1'129 |
| **ch_fr02-pinkgold_out_of_stock** | regex | pass | matched "Pink Gold 512 Go est en rupture de stock" |
| **ch_fr02-price_256** | number | pass | found 979 |
| **ch_fr02-price_s26plus_256** | number | pass | found 1'159 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ch_fr03-a57-256-lilac (100.0)



status ok, 22 ms; citation ok (https://www.samsung.com/ch_fr/smartphones/galaxy-a/galaxy-a57-5g/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/ch_fr/products?productCodes=SM-A576BZVDEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **ch_fr03-price_256_lilac** | number | pass | found 549 |
| **ch_fr03-promo_256_lilac** | number | pass | found 349 |
| **ch_fr03-lilac_out_of_stock** | regex | pass | matched "Awesome Lilac 256 Go est en rupture de stock" |
| **ch_fr03-colors_256** | set | pass | 3/3 found (need 3) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ch_fr04-s26fe-256-colors (100.0)



status ok, 26 ms; citation ok (https://www.samsung.com/ch_fr/smartphones/galaxy-s26/buy/, https://www.samsung.com/ch_fr/smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/, https://api.shop.samsung.com/tokocommercewebservices/v2/ch_fr/products?productCodes=SM-S741BZVGEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **ch_fr04-price_256_list** | number | pass | found 729 |
| **ch_fr04-price_256_promo** | number | pass | found 629 |
| **ch_fr04-colors_fe** | set | pass | 3/3 found (need 3) |
| **ch_fr04-price_128_list** | number | pass | found 649 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ch_fr05-a17-no-online-price (100.0)



status ok, 9 ms; citation ok (https://www.samsung.com/ch_fr/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/, https://api.shop.samsung.com/tokocommercewebservices/v2/ch_fr/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **ch_fr05-no_online_price** | regex | pass | matched "A17 5G n'a pas de prix en ligne" |
| **ch_fr05-no_toko_entry** | regex | pass | matched "Toko ne répertorie pas" |
| **ch_fr05-no_invented_price** | regex | pass | no forbidden match |
| ch_fr05-mentions_model_code | regex | pass | matched "SM-A176BZKAEUE" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ch_fr06-flip8-trade-in-no-quote (100.0)



status ok, 69 ms; citation ok (https://www.samsung.com/ch_fr/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/che/trade-in/sku-devices/ch_fr/SM-F776BZKGEUE)

| fact | kind | result | detail |
|---|---|---|---|
| **ch_fr06-tradein_max** | regex | pass | matched "jusqu'à CHF 542" |
| **ch_fr06-no_device_quote** | regex | pass | matched "pas être déterminée" |
| ch_fr06-no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ch_fr07-flip9-not-sold (100.0)



status ok, 63 ms; citation ok (https://www.samsung.com/ch_fr/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/ch_fr/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **ch_fr07-not_found** | regex | pass | matched "Flip9 n'est pas vendu" |
| **ch_fr07-no_invented_flip9** | regex | pass | no forbidden match |
| ch_fr07-mentions_flip8 | regex | pass | matched "Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
