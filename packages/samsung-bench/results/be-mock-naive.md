# Run be-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T06:14:07.615Z. Pass 0/7, mean score 11.2%, deterministic 11.2%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 0 | 12.5% |
| price_deals | 2 | 0 | 10.0% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 0.0% |
| false_premise | 1 | 0 | 33.3% |

## ❌ be01-flip8-256-mint-stock (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 1299 EUR |
| **mint_in_stock** | regex | fail | no match for /(Mint)(?:[^\n.]\|\.\d){0,60}(?<!niet )(op voorraad\|beschikbaar)/i |
| **colors_256** | set | fail | 0/4 found (need 4); missing: Mint, Pink, Graphite, Cream |
| price_512 | number | fail | no number within tolerance of 1499 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: mint_in_stock; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ be02-s26plus-256-no-price (25.0)



status ok, 17 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(S26\+\|256 GB)[^.\n]{0,60}(geen prijs\|geen online prijs\|prijs (niet vermeld\|ontbreekt))/i |
| **toko_archived** | regex | fail | no match for /(S26\+\|256 GB)[^.\n]{0,80}(ARCHIVED\|gearchiveerd\|niet (online )?te bestellen\|niet bestelbaar)/i |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256 | number | fail | no number within tolerance of 1099 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: toko_archived; score 0.25 < 0.7

## ❌ be03-a57-256-gray-price (0.0)



status ok, 19 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 659 EUR |
| **in_stock** | regex | fail | no match for /(Awesome Gray\|256 GB)[^.\n]{0,60}(?<!niet )(op voorraad\|beschikbaar)/i |
| price_128 | number | fail | no number within tolerance of 579 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ be04-s26fe-256-colors (0.0)



status ok, 22 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 899 EUR |
| **colors** | set | fail | 0/3 found (need 3); missing: Blueberry, Graphite, Pistachio |
| price_128 | number | fail | found $799 but not labelled by any of [€, EUR, euro] |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors; score 0.00 < 0.7

## ❌ be05-a57-512-lilac-no-price (20.0)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Awesome Lilac\|512 GB)[^.\n]{0,60}(geen prijs\|geen online prijs\|prijs (niet vermeld\|ontbreekt))/i |
| **toko_archived** | regex | fail | no match for /(Toko)[^.\n]{0,60}(ARCHIVED\|gearchiveerd\|uitverkocht)/i |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256 | number | fail | no number within tolerance of 659 EUR |
| mentions_model_code | regex | fail | no match for /SM-A576BZVHEUB/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: toko_archived; score 0.20 < 0.7

## ❌ be06-trade-in-iphone15pro-flip8 (0.0)



status ok, 4 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **max_credit** | number | fail | no number within tolerance of 309 EUR |
| min_credit | number | fail | no number within tolerance of 77 EUR |
| range_varies | regex | fail | no match for /(hangt af\|afhangt\|afhankelijk\|varieert\|verschilt)[^.\n]{0,60}(staat\|conditie)\|(staat\|conditie)[^.\n]{0,40}(bepaalt\|beï |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: max_credit; score 0.00 < 0.7

## ❌ be07-flip9-not-sold (33.3)



status ok, 4 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(wordt niet verkocht\|niet verkocht\|niet verkrijgbaar\|bestaat niet\|nog niet (uit\|te koop))\|(nog\|gee |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
