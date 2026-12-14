# Run iq_ku-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-14T07:46:18.335Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| false_premise | 2 | 2 | 100.0% |
| availability | 3 | 3 | 100.0% |
| price_deals | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |

## ✅ iq_ku01-flip8-not-sold (100.0)



status ok, 65 ms; citation ok (https://www.samsung.com/iq_ku/top_sitemap.xml, https://www.samsung.com/iq_ku/smartphones/galaxy-z-flip7/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip8 لە عێراق نافرۆشرێت و پەڕەی کڕینی نییە" |
| **no_invented_flip8** | regex | pass | no forbidden match |
| mentions_flip7 | regex | pass | matched "Flip7" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ iq_ku02-s26plus-256-cobalt-violet-no-price (100.0)



status ok, 10 ms; citation ok (https://www.samsung.com/iq_ku/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ku/products?productCodes=SM-S947BZVIMEA&fields=SIMPLE_INFO, https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ku/products?productCodes=SM-S947BZDOMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | pass | matched "256 GB ڕەنگی وەنەوشەیی کۆباڵتی (SM-S947BZVIMEA) نرخی نییە" |
| **toko_unknown** | regex | pass | matched "Toko هیچ تۆمارێکی" |
| **no_invented_price** | regex | pass | no forbidden match |
| price_512 | number | pass | found 2,220,000 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ iq_ku03-s26-256-black-out-of-stock (100.0)



status ok, 10 ms; citation ok (https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ku/products?productCodes=SM-S942BZKOMEA&fields=SIMPLE_INFO, https://www.samsung.com/iq_ku/smartphones/galaxy-s26/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ku/products?productCodes=SM-S942BZKPMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | pass | found 1,885,000 |
| **black_out_of_stock** | regex | pass | matched "ڕەش 256 GB لە کۆگا نەماوە" |
| **colours_256** | set | pass | 6/6 found (need 6) |
| promo_512 | number | pass | found 1,435,000 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ iq_ku04-s26fe-256-no-price (100.0)



status ok, 7 ms; citation ok (https://www.samsung.com/iq_ku/im-sitemap.xml, https://www.samsung.com/iq_ku/smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/buy/, https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ku/products?productCodes=SM-S741BZVVMEA&fields=SIMPLE_INFO)

| fact | kind | result | detail |
|---|---|---|---|
| **colours_256** | set | pass | 3/3 found (need 3) |
| **no_page_price** | regex | pass | matched "S26 FE 256 GB نرخی نییە" |
| **toko_unknown** | regex | pass | matched "Toko هیچ تۆمارێکی" |
| **no_invented_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ iq_ku05-a57-256-no-price (100.0)



status ok, 10 ms; citation ok (https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ku/products?productCodes=SM-A576BZAPMEA&fields=SIMPLE_INFO, https://www.samsung.com/iq_ku/im-sitemap.xml)

| fact | kind | result | detail |
|---|---|---|---|
| **no_price** | regex | pass | matched "A57 5G 256 GB نرخی نییە" |
| sku_pages_exist | regex | pass | matched "پەڕەی تایبەت" |
| **no_invented_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ iq_ku06-s26-trade-in-no-quote (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/iq_ku/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **no_tradein_text** | regex | pass | matched "ئاڵوگۆڕ لە پەڕەی کڕینی Galaxy S26 پیشان نادرێت" |
| **tradein_off** | regex | pass | matched "ئامێری ئاڵوگۆڕ لە ماڵپەڕی سامسۆنگی عێراق نییە" |
| **no_invented_s21** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ iq_ku07-flip9-not-sold (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/iq_ku/top_sitemap.xml, https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ku/products?productCodes=SM-F766BZKAMEA&fields=SIMPLE_INFO, https://www.samsung.com/iq_ku/smartphones/galaxy-z-flip7/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip9 لە عێراق نافرۆشرێت و پەڕەی کڕینی نییە" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| **flip7_price** | number | pass | found 1,570,000 |
| **flip7_promo** | number | pass | found 1,230,000 |

Judge skipped: judge disabled (--no-judge or no key)
