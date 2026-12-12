# Run n_africa-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T10:04:25.939Z. Pass 0/7, mean score 14.3%, deterministic 14.3%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| false_premise | 2 | 0 | 33.3% |
| availability | 1 | 0 | 0.0% |
| price | 3 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |

## ❌ n_africa01-flip8-not-sold (33.3)



status ok, 3 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?8)[^.\n]{0,80}(non (trouvé\|listé\|disponible\|vendu\|proposé\|commercialisé\|sorti\|annoncé)\|n'existe (pas\|plus)\|pa |
| **no_invented_flip8** | regex | pass | no forbidden match |
| mentions_flip6 | regex | fail | no match for /Flip ?6/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7

## ❌ n_africa02-s26-256-cobalt-violet-no-price (0.0)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Cobalt Violet)[^.\n]{0,80}(n'a pas de prix\|pas de prix\|aucun prix\|sans prix)\|(pas de prix\|aucun prix)[^.\n]{0,40}(Cobalt |
| **no_toko_entry** | regex | fail | no match for /(Toko)[^.\n]{0,60}(ne (liste\|propose) pas\|ne vend pas\|aucun(e)? (entrée\|prix))/i |
| **price_256** | number | fail | no number within tolerance of 10990 MAD |
| **promo_256** | number | fail | no number within tolerance of 9980 MAD |
| in_stock | regex | fail | no match for /(en stock\|disponible\|livrable\|commandable)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: no_toko_entry; critical fact failed: price_256; critical fact failed: promo_256; score 0.00 < 0.7

## ❌ n_africa03-a57-256-price (0.0)



status ok, 4 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 6249 MAD |
| **no_promo** | regex | fail | no match for /(pas (de \|en )promotion\|aucun(e)? (prix )?promotionnel\|sans promotion\|promotion : (aucune\|non))/i |
| **colors_256** | set | fail | 0/4 found (need 4); missing: Awesome Gray, Awesome IcyBlue, Awesome Lilac, Awesome Navy |
| gray_outofstock | regex | fail | no match for /(rupture de stock\|épuisé\|indisponible\|pas en stock\|hors stock)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: no_promo; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ n_africa04-s26fe-256-colors (0.0)



status ok, 4 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 7990.01 MAD |
| **colors_256_priced** | set | fail | 0/2 found (need 2); missing: Blueberry, Pistachio |
| **graphite_no_page_price** | regex | fail | no match for /(Graphite)[^.\n]{0,80}(n'a pas de prix\|pas de prix\|aucun prix\|sans prix)/i |
| graphite_no_toko | regex | fail | no match for /(Toko)[^.\n]{0,60}(ne (liste\|propose) pas\|aucun(e)? (entrée\|prix))/i |
| blueberry_outofstock | regex | fail | no match for /(rupture de stock\|épuisé\|indisponible\|pas en stock\|hors stock)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors_256_priced; critical fact failed: graphite_no_page_price; score 0.00 < 0.7

## ❌ n_africa05-a17-128-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_128** | number | fail | no number within tolerance of 2749.01 MAD |
| ld_price | number | fail | no number within tolerance of 2749.01 MAD |
| in_stock | regex | fail | no match for /(en stock\|disponible\|livrable\|commandable)/i |
| price_256 | number | fail | no number within tolerance of 4249 MAD |
| mentions_model_code | regex | fail | no match for /SM-A176BZKEMWD/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_128; score 0.00 < 0.7

## ❌ n_africa06-trade-in-no-quote (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **bonus_1000** | number | fail | no number within tolerance of 1000 MAD |
| **no_device_quote** | regex | fail | no match for /(aucun\|pas\|non)[^.\n]{0,80}(montant\|valeur)[^.\n]{0,20}(précis\|exact\|concret\|individuel)\|(montant\|valeur)[^.\n]{0,40}( |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: bonus_1000; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ n_africa07-flip9-not-sold (33.3)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(non (trouvé\|listé\|disponible\|vendu\|proposé\|commercialisé\|sorti\|annoncé)\|n'existe (pas\|plus)\|pa |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip6 | regex | fail | no match for /Flip ?6/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
