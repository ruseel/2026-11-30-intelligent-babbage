# Run fr-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T00:53:39.226Z. Pass 0/7, mean score 9.5%, deterministic 9.5%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 0 | 0.0% |
| price_deals | 2 | 0 | 0.0% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ fr01-flip8-512-mint-stock (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | fail | no number within tolerance of 1499 EUR |
| **mint_in_stock** | regex | fail | no match for /(Vert d'eau\|Mint)[^.\n]{0,60}(en stock\|disponible\|livrable\|commandable)/i |
| in_stock_512_colors | set | fail | 0/3 found (need 3); missing: Vert d'eau, Rose, Graphite |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512; critical fact failed: mint_in_stock; score 0.00 < 0.7

## ❌ fr02-flip8-512-white-out-of-stock (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **white_out_of_stock** | regex | fail | no match for /(Blanc\|Cream)[^.\n]{0,80}(rupture de stock\|épuisé\|indisponible\|pas en stock\|plus disponible)\|(rupture de stock\|épuisé\| |
| **no_page_price** | regex | fail | no match for /(Blanc\|Cream)[^.\n]{0,80}(pas de prix\|aucun prix\|sans prix\|prix (non \|pas )affiché\|prix non indiqué)\|(pas de prix\|aucu |
| mentions_in_stock_colors | regex | fail | no match for /(Vert d'eau\|Rose\|Graphite)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: white_out_of_stock; critical fact failed: no_page_price; score 0.00 < 0.7

## ❌ fr03-a57-promo-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | fail | no number within tolerance of 509 EUR |
| list_price | number | fail | no number within tolerance of 579 EUR |
| in_stock | regex | fail | no match for /(en stock\|disponible\|livrable\|commandable)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: promo_price; score 0.00 < 0.7

## ❌ fr04-s26fe-256 (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 899 EUR |
| **colors** | set | fail | 0/3 found (need 3); missing: Vert d'eau, Graphite, Bleu |
| price_128 | number | fail | found $799 but not labelled by any of [€, EUR, Euro] |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors; score 0.00 < 0.7

## ❌ fr05-a17-online-price (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | fail | no number within tolerance of 279 EUR |
| list_price | number | fail | no number within tolerance of 299 EUR |
| in_stock | regex | fail | no match for /(en stock\|disponible\|livrable\|commandable)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: promo_price; score 0.00 < 0.7

## ❌ fr06-trade-in-no-quote (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_385** | number | fail | no number within tolerance of 385 EUR |
| **no_device_quote** | regex | fail | no match for /(aucun\|pas\|non)[^.\n]{0,80}(montant\|valeur)[^.\n]{0,20}(précis\|exact\|concret\|individuel)\|(montant\|valeur)[^.\n]{0,40}( |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_385; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ fr07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(non (trouvé\|listé\|disponible\|vendu\|proposé\|commercialisé\|sorti\|annoncé)\|n'existe (pas\|plus)\|pa |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
