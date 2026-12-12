# Run dk-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T09:59:17.903Z. Pass 0/7, mean score 13.1%, deterministic 13.1%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 1 | 0 | 0.0% |
| price_deals | 3 | 0 | 8.3% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ dk01-flip8-256-mint-stock (0.0)



status ok, 6 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 10499 DKK |
| **mint_in_stock** | regex | fail | no match for /(Mint)(?:(?![iI]kke)[^\n.]\|\.\d){0,60}(på lager\|tilgængelig)/i |
| **colors_256** | set | fail | 0/4 found (need 4); missing: Mint, Pink, Graphite, Cream |
| **cream_out_of_stock** | regex | fail | no match for /(Cream)(?:[^\n.]\|\.\d){0,60}(udsolgt\|ikke på lager\|tom for lager)/i |
| mint_512_no_price | regex | fail | no match for /(Mint\|512 GB)[^\n.]{0,60}(ingen pris\|ikke pris\|har ikke pris\|uden pris\|vises ingen pris)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: mint_in_stock; critical fact failed: colors_256; critical fact failed: cream_out_of_stock; score 0.00 < 0.7

## ❌ dk02-s26-512-white-no-price (0.0)



status ok, 6 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_price_512_white** | regex | fail | no match for /(Hvid\|White\|512 GB)[^\n.]{0,60}(ingen pris\|ikke pris\|har ikke pris\|uden pris\|vises ingen pris)/i |
| **price_256** | number | fail | no number within tolerance of 8799 DKK |
| promo_256 | number | fail | no number within tolerance of 4999 DKK |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_price_512_white; critical fact failed: price_256; score 0.00 < 0.7

## ❌ dk03-a57-256-gray-price (0.0)



status ok, 7 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 5099 DKK |
| **in_stock** | regex | fail | no match for /(Gray\|256 GB)(?:(?![iI]kke)[^\n.]\|\.\d){0,60}(på lager\|tilgængelig)/i |
| price_128 | number | fail | no number within tolerance of 4499 DKK |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ dk04-s26fe-256-colors (0.0)



status ok, 12 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 6999 DKK |
| **colors** | set | fail | 0/3 found (need 3); missing: Blueberry, Graphite, Pistachio |
| price_128 | number | fail | no number within tolerance of 6299 DKK |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors; score 0.00 < 0.7

## ❌ dk05-a57-icyblue-128-no-price (25.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | fail | no match for /(A57 5G)[^\n.]{0,80}(ingen pris\|ikke pris\|har ikke pris\|uden pris\|vises ingen pris)/i |
| **no_toko_entry** | regex | fail | no match for /(Toko\|netbutik\|Samsung.*side)[^\n.]{0,60}(lister (den )?ikke\|listes ikke\|sælges ikke\|sælger ikke\|findes ikke)/i |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | fail | no match for /SM-A576BLBBEUB/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_offer; critical fact failed: no_toko_entry; score 0.25 < 0.7

## ❌ dk06-flip8-trade-in-no-quote (33.3)



status ok, 6 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_1145** | number | fail | no number within tolerance of 1145 DKK |
| **no_device_quote** | regex | fail | no match for /(eksakt\|nøjagtig\|specifik)[^\n.]{0,40}(beløb\|sum\|værdi)[^\n.]{0,60}(bare\|kun)/i |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_1145; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ dk07-flip9-not-sold (33.3)



status ok, 5 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^\n.]{0,80}(sælges ikke\|findes ikke\|ikke i salg\|ikke tilgængelig\|ikke lanceret)\|(ingen\|ikke nogen)[^\n.]{0,40} |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
