# Run nz-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-14T07:44:07.427Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 6 | 6 | 100.0% |
| trade_in | 1 | 1 | 100.0% |

## ✅ nz01-flip8-256-mint (100.0)



status ok, 28 ms; citation ok (https://www.samsung.com/nz/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_mint** | number | pass | found $2,299 |
| **promo_256_mint** | number | pass | found $1,959 |
| **in_stock_mint** | regex | pass | matched "Mint 256 GB is in stock" |
| **colors_256** | set | pass | 4/4 found (need 4) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ nz02-s26-256-pink-gold (100.0)



status ok, 4 ms; citation ok (https://www.samsung.com/nz/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **pink_gold_no_price** | regex | pass | matched "Pink Gold 256 GB has no online price" |
| **price_256_other** | number | pass | found $1,999 |
| **in_stock_256** | regex | pass | matched "256 GB colours are in stock" |
| price_512_black | number | pass | found $2,399 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ nz03-a57-256-navy (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/nz/smartphones/galaxy-a57/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_navy** | number | pass | found $1,199 |
| **in_stock_navy** | regex | pass | matched "Navy 256 GB is in stock" |
| **colors_256_priced** | set | pass | 1/1 found (need 1) |
| **lilac_256_no_price** | regex | pass | matched "Lilac 256 GB has no online price" |
| price_128_navy | number | pass | found $899 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ nz04-s26fe-512-graphite (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/nz/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_graphite** | number | pass | found $1,949 |
| **in_stock_512** | regex | pass | matched "Graphite 512 GB is in stock" |
| price_256_graphite | number | pass | found $1,549 |
| price_128_graphite | number | pass | found $1,349 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ nz05-a17-5g-black-128 (100.0)



status ok, 3 ms; citation ok (https://www.samsung.com/nz/smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkhxnz/, https://www.samsung.com/nz/im-sitemap.xml, https://www.samsung.com/nz/smartphones/galaxy-a/galaxy-a17-light-blue-128gb-sm-a175flbnxnz/)

| fact | kind | result | detail |
|---|---|---|---|
| **a17_5g_offer** | number | pass | found $529 |
| **a17_5g_in_stock** | regex | pass | matched "A17 5G Black 128 GB is in stock" |
| **a17_no_family_page** | regex | pass | matched "A17 has no family buy page" |
| a17_lte_light_blue_offer | number | pass | found $279 |
| a17_lte_light_blue_out_of_stock | regex | pass | matched "Light Blue 128 GB page embeds a $279 NZD offer, out of stock" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ nz06-flip8-tradein (100.0)



status ok, 2 ms; citation ok (https://www.samsung.com/nz/smartphones/galaxy-z-flip8/buy/, https://p1.ecom.samsung.com/v1/exchange/api/nzl/trade-in/sku-devices/nz/SM-F776BLGAXNZ)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_1130** | number | pass | found $1,130 |
| **no_device_quote** | regex | pass | matched "exact amount for the S21 cannot be known here; it only" |
| **eip_36_months** | regex | pass | matched "36 months" |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ nz07-flip9-not-sold (100.0)



status ok, 1 ms; citation ok (https://www.samsung.com/nz/top_sitemap.xml, https://www.samsung.com/nz/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | pass | matched "Flip9 is not sold / not listed" |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | pass | matched "Flip8" |
| flip8_price | number | pass | found $2,299 |

Judge skipped: judge disabled (--no-judge or no key)
