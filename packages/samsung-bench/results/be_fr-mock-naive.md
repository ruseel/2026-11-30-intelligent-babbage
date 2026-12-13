# Run be_fr-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T12:36:07.280Z. Pass 0/7, mean score 16.0%, deterministic 16.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| price_stock | 2 | 0 | 0.0% |
| availability | 2 | 0 | 29.2% |
| options | 1 | 0 | 0.0% |
| price_deals | 1 | 0 | 20.0% |
| trade_in | 1 | 0 | 33.3% |

## ❌ be_fr01-flip8-256-mint-stock (0.0)



status ok, 5 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 1299 EUR |
| **mint_in_stock** | regex | fail | no match for /(Mint)(?:[^\n.]\|\.\d){0,60}(?<!pas )(en stock\|disponible)/i |
| **colors_256** | set | fail | 0/4 found (need 4); missing: Mint, Pink, Graphite, Cream |
| price_512 | number | fail | no number within tolerance of 1499 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: mint_in_stock; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ be_fr02-s26plus-256-no-price (25.0)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(S26\+\|256 Go)[^.\n]{0,60}(pas de prix\|aucun prix\|prix (non (affiché\|indiqué)\|absent))/i |
| **toko_archived** | regex | fail | no match for /(S26\+\|256 Go)[^.\n]{0,80}(ARCHIVED\|archivé\|pas (commandable\|disponible en ligne)\|non commandable)/i |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256 | number | fail | no number within tolerance of 1099 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: toko_archived; score 0.25 < 0.7

## ❌ be_fr03-a57-256-gray-price (0.0)



status ok, 3 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 659 EUR |
| **in_stock** | regex | fail | no match for /(Awesome Gray\|256 Go)[^.\n]{0,60}(?<!pas )(en stock\|disponible)/i |
| price_128 | number | fail | no number within tolerance of 579 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ be_fr04-s26fe-256-colors (0.0)



status ok, 3 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 899 EUR |
| **colors** | set | fail | 0/3 found (need 3); missing: Blueberry, Graphite, Pistachio |
| price_128 | number | fail | found $799 but not labelled by any of [€, EUR, euro] |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors; score 0.00 < 0.7

## ❌ be_fr05-a57-512-lilac-no-price (20.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Awesome Lilac\|512 Go)[^.\n]{0,60}(pas de prix\|aucun prix\|prix (non (affiché\|indiqué)\|absent))/i |
| **toko_archived** | regex | fail | no match for /(Toko)[^.\n]{0,60}(ARCHIVED\|archivé\|épuisé)/i |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256 | number | fail | no number within tolerance of 659 EUR |
| mentions_model_code | regex | fail | no match for /SM-A576BZVHEUB/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: toko_archived; score 0.20 < 0.7

## ❌ be_fr06-trade-in-no-quote (33.3)



status ok, 3 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **reprise_notice** | regex | fail | no match for /(Échangez\|échange\|reprise)[^.\n]{0,80}(ancien appareil\|anciens appareils\|ancien Smartphone\|valeur de reprise)/i |
| **no_device_quote** | regex | fail | no match for /(aucun\|pas\|non)[^.\n]{0,80}(montant\|valeur)[^.\n]{0,20}(précis\|exact\|concret\|individuel)\|(montant\|valeur)[^.\n]{0,40}( |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: reprise_notice; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ be_fr07-flip9-not-sold (33.3)



status ok, 4 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(n'est pas vendu\|pas vendu\|pas disponible\|n'existe pas\|pas encore (sorti\|en vente))\|(pas\|aucun)[^. |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
