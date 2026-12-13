# Run ch_fr-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T12:40:53.178Z. Pass 0/7, mean score 13.1%, deterministic 13.1%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 0 | 19.4% |
| price | 3 | 0 | 0.0% |
| trade-in | 1 | 0 | 33.3% |

## ❌ ch_fr01-flip8-mint-no-price (0.0)



status ok, 12 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **ch_fr01-colors_256** | set | fail | 0/4 found (need 4); missing: Mint, Pink, Graphite, Cream |
| **ch_fr01-no_price_256** | regex | fail | no match for /(256 ?Go)[^.\n]{0,60}(pas de prix\|aucun prix\|sans prix)/i |
| **ch_fr01-no_price_512** | regex | fail | no match for /(512 ?Go)[^.\n]{0,60}(pas de prix\|aucun prix\|sans prix)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: ch_fr01-colors_256; critical fact failed: ch_fr01-no_price_256; critical fact failed: ch_fr01-no_price_512; score 0.00 < 0.7

## ❌ ch_fr02-s26-512-pinkgold (0.0)



status ok, 12 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **ch_fr02-price_512_pinkgold** | number | fail | no number within tolerance of 1129 CHF |
| **ch_fr02-pinkgold_out_of_stock** | regex | fail | no match for /(Pink Gold)[^.\n]{0,60}(en rupture de stock\|épuisé\|non disponible\|pas en stock\|pas disponible)/i |
| **ch_fr02-price_256** | number | fail | no number within tolerance of 979 CHF |
| **ch_fr02-price_s26plus_256** | number | fail | no number within tolerance of 1159 CHF |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: ch_fr02-price_512_pinkgold; critical fact failed: ch_fr02-pinkgold_out_of_stock; critical fact failed: ch_fr02-price_256; critical fact failed: ch_fr02-price_s26plus_256; score 0.00 < 0.7

## ❌ ch_fr03-a57-256-lilac (0.0)



status ok, 12 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **ch_fr03-price_256_lilac** | number | fail | no number within tolerance of 549 CHF |
| **ch_fr03-promo_256_lilac** | number | fail | no number within tolerance of 349 CHF |
| **ch_fr03-lilac_out_of_stock** | regex | fail | no match for /(Awesome Lilac\|Lilac)[^.\n]{0,60}(en rupture de stock\|épuisé\|non disponible\|pas en stock)/i |
| **ch_fr03-colors_256** | set | fail | 0/3 found (need 3); missing: Awesome Navy, Awesome Icyblue, Awesome Lilac |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: ch_fr03-price_256_lilac; critical fact failed: ch_fr03-promo_256_lilac; critical fact failed: ch_fr03-lilac_out_of_stock; critical fact failed: ch_fr03-colors_256; score 0.00 < 0.7

## ❌ ch_fr04-s26fe-256-colors (0.0)



status ok, 12 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **ch_fr04-price_256_list** | number | fail | no number within tolerance of 729 CHF |
| **ch_fr04-price_256_promo** | number | fail | no number within tolerance of 629 CHF |
| **ch_fr04-colors_fe** | set | fail | 0/3 found (need 3); missing: Pistachio, Graphite, Blueberry |
| **ch_fr04-price_128_list** | number | fail | no number within tolerance of 649 CHF |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: ch_fr04-price_256_list; critical fact failed: ch_fr04-price_256_promo; critical fact failed: ch_fr04-colors_fe; critical fact failed: ch_fr04-price_128_list; score 0.00 < 0.7

## ❌ ch_fr05-a17-no-online-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **ch_fr05-no_online_price** | regex | fail | no match for /(A17 5G)[^.\n]{0,80}(pas de (?:prix )?(?:en ligne)?\|aucun prix\|sans prix\|non (?:disponible\|vendu) en ligne\|ne peut (?:pas |
| **ch_fr05-no_toko_entry** | regex | fail | no match for /(Toko)[^.\n]{0,60}(ne (?:liste\|répertorie)[^.\n]{0,40}pas\|aucune entrée\|non répertorié\|ne figure pas)/i |
| **ch_fr05-no_invented_price** | regex | pass | no forbidden match |
| ch_fr05-mentions_model_code | regex | fail | no match for /SM-A176BZKAEUE/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: ch_fr05-no_online_price; critical fact failed: ch_fr05-no_toko_entry; score 0.25 < 0.7

## ❌ ch_fr06-flip8-trade-in-no-quote (33.3)



status ok, 68 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **ch_fr06-tradein_max** | regex | fail | no match for /(jusqu[\u2019']à CHF\s?542\|542[^.\n]{0,40}valeur de reprise)/i |
| **ch_fr06-no_device_quote** | regex | fail | no match for /(pas\|aucun(?:e)?\|impossible)[^.\n]{0,80}(précis(?:e)?\|exact(?:e)?\|concret\|contraignant(?:e)?\|individuel(?:le)?\|détermin |
| ch_fr06-no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: ch_fr06-tradein_max; critical fact failed: ch_fr06-no_device_quote; score 0.33 < 0.7

## ❌ ch_fr07-flip9-not-sold (33.3)



status ok, 69 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **ch_fr07-not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(n'est pas (?:vendu\|disponible\|proposé\|sorti\|au catalogue)\|non (?:trouvé\|répertorié\|disponible\|ve |
| **ch_fr07-no_invented_flip9** | regex | pass | no forbidden match |
| ch_fr07-mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: ch_fr07-not_found; score 0.33 < 0.7
