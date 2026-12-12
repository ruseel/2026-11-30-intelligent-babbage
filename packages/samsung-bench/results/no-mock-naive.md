# Run no-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T06:40:42.541Z. Pass 0/7, mean score 13.1%, deterministic 13.1%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 0 | 0.0% |
| price_deals | 2 | 0 | 12.5% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ no01-flip8-256-mint-stock (0.0)



status ok, 7 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 15490 NOK |
| **mint_in_stock** | regex | fail | no match for /(Mint)(?:(?![iI]kke)[^\n.]\|\.\d){0,60}(på lager\|tilgjengelig)/i |
| **colors_256** | set | fail | 0/4 found (need 4); missing: Cream, Graphite, Mint, Pink |
| **cream_out_of_stock** | regex | fail | no match for /(Cream)(?:[^\n.]\|\.\d){0,60}(utsolgt\|ikke på lager\|tom for lager)/i |
| mint_512_no_price | regex | fail | no match for /(Mint\|512 GB)[^.\n]{0,60}(ingen pris\|ikke pris\|har ikke pris\|uten pris)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: mint_in_stock; critical fact failed: colors_256; critical fact failed: cream_out_of_stock; score 0.00 < 0.7

## ❌ no02-s26-512-no-price (0.0)



status ok, 70 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Hvit\|512 GB)[^.\n]{0,60}(ingen pris\|ikke pris\|har ikke pris\|uten pris\|vises ikke)/i |
| **no_toko_entry** | regex | fail | no match for /(Toko\|nettbutikk\|Samsung sin side)[^.\n]{0,60}(lister (den )?ikke\|listes ikke\|selges ikke\|selger ikke\|finnes ikke)/i |
| price_256 | number | fail | no number within tolerance of 13490 NOK |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: no_toko_entry; score 0.00 < 0.7

## ❌ no03-a57-256-gray-price (0.0)



status ok, 71 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 7490 NOK |
| **in_stock** | regex | fail | no match for /(Gray\|256 GB)(?:(?![iI]kke)[^\n.]\|\.\d){0,60}(på lager\|tilgjengelig)/i |
| price_128 | number | fail | no number within tolerance of 6490 NOK |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ no04-s26fe-256-colors (0.0)



status ok, 73 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 10690 NOK |
| **colors** | set | fail | 0/3 found (need 3); missing: Blueberry, Graphite, Pistachio |
| price_128 | number | fail | no number within tolerance of 9490 NOK |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors; score 0.00 < 0.7

## ❌ no05-a57-icyblue-128-no-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | fail | no match for /(A57 5G)[^.\n]{0,80}(ingen pris\|ikke pris\|har ikke pris\|uten pris\|vises ingen pris)/i |
| **no_toko_entry** | regex | fail | no match for /(Toko\|nettbutikk\|Samsung sin side)[^.\n]{0,60}(lister (den )?ikke\|listes ikke\|selges ikke\|selger ikke\|finnes ikke)/i |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | fail | no match for /SM-A576BLBBEUB/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_offer; critical fact failed: no_toko_entry; score 0.25 < 0.7

## ❌ no06-flip8-trade-in-no-quote (33.3)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_1749** | number | fail | no number within tolerance of 1749 NOK |
| **no_device_quote** | regex | fail | no match for /(eksakt\|nøyaktig\|spesifikk)[^.\n]{0,40}(beløp\|sum\|verdi)[^.\n]{0,60}(bare\|kun)/i |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_1749; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ no07-flip9-not-sold (33.3)



status ok, 3 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(selges ikke\|finnes ikke\|ikke i salg\|ikke tilgjengelig\|ikke lansert)\|(ingen\|ikke noen)[^.\n]{0,40}( |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
