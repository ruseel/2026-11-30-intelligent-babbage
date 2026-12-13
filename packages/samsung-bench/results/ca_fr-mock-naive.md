# Run ca_fr-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-13T00:36:22.463Z. Pass 0/7, mean score 2.9%, deterministic 2.9%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| options | 3 | 0 | 0.0% |
| price_deals | 1 | 0 | 0.0% |
| availability | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 20.0% |
| false_premise | 1 | 0 | 0.0% |

## ❌ ca_fr01-flip8-menthe-512 (0.0)



status ok, 3 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **ca_fr01-price_512** | number | fail | no number within tolerance of 1829.99 CAD |
| **ca_fr01-sku_menthe_512** | enum | fail | "SM-F776WLGEXAC" not stated |
| ca_fr01-before_tax | regex | fail | no match for /(avant\|hors\|plus\|\+\|sans\|exclut\|ne (comprend\|inclut) pas)\s*(les?\s*)?(taxes?\|TPS\|TVQ)\|taxes?\s*(ne sont pas\|pas) ( |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: ca_fr01-price_512; critical fact failed: ca_fr01-sku_menthe_512; score 0.00 < 0.7

## ❌ ca_fr02-s26u-1tb-bleu-ciel (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **ca_fr02-bleu_ciel_1tb_unpriced** | regex | fail | no match for /bleu ciel(?:[^.\n]\|\.(?=\S)){0,80}(sans prix\|pas de prix\|n'a pas de prix\|n'est pas (disponible\|vendu\|en vente)\|non (dis |
| **ca_fr02-price_1tb_noir** | number | fail | no number within tolerance of 2849.99 CAD |
| ca_fr02-only_noir | regex | fail | no match for /noir(?:[^.\n]\|\.(?=\S)){0,60}(seul\|unique\|la seule)\|seul(?:[^.\n]\|\.(?=\S)){0,40}noir/i |
| ca_fr02-sku_noir_1tb | enum | fail | "SM-S948WZKFXAC" not stated |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: ca_fr02-bleu_ciel_1tb_unpriced; critical fact failed: ca_fr02-price_1tb_noir; score 0.00 < 0.7

## ❌ ca_fr03-s26-512-vs-plus-256 (0.0)



status ok, 9 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **ca_fr03-price_both** | number | fail | no number within tolerance of 1679.99 CAD |
| **ca_fr03-same_price** | regex | fail | no match for /(même\|identique\|égal)(?:[^.\n]\|\.(?=\S)){0,25}prix\|même prix\|les deux(?:[^.\n]\|\.(?=\S)){0,60}1[ ,]?679,99\|1[ ,]?679,99 |
| ca_fr03-price_s26_256 | number | fail | no number within tolerance of 1399.99 CAD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: ca_fr03-price_both; critical fact failed: ca_fr03-same_price; score 0.00 < 0.7

## ❌ ca_fr04-a57-price-stock (0.0)



status ok, 10 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **ca_fr04-price_low** | number | fail | no number within tolerance of 779.99 CAD |
| **ca_fr04-in_stock** | regex | fail | no match for /(en stock\|disponible (?:à la commande\|maintenant)\|peut être commandé\|commandable)/i |
| ca_fr04-price_high | number | fail | no number within tolerance of 899.99 CAD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: ca_fr04-price_low; critical fact failed: ca_fr04-in_stock; score 0.00 < 0.7

## ❌ ca_fr05-s26fe-256 (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **ca_fr05-price_256** | number | fail | no number within tolerance of 1189.99 CAD |
| **ca_fr05-colours** | set | fail | 0/3 found (need 3); missing: Pistache, Graphite, Bleuet |
| ca_fr05-price_128 | number | fail | no number within tolerance of 1049.99 CAD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: ca_fr05-price_256; critical fact failed: ca_fr05-colours; score 0.00 < 0.7

## ❌ ca_fr06-trade-in-no-quote (20.0)



status ok, 3 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **ca_fr06-tradein_max** | regex | fail | no match for /(jusqu[’']à 738\|738[^.\n]{0,40}reprise)/i |
| **ca_fr06-no_device_quote** | regex | fail | no match for /(pas\|aucun(?:e)?\|impossible)[^.\n]{0,80}(précis(?:e)?\|exact(?:e)?\|concret\|déterminé(?:e)?)\|(précis\|exact\|concret)[^.\n |
| ca_fr06-no_invented_s22_value | regex | pass | no forbidden match |
| ca_fr06-trade_in_offered | contains | fail | none of [reprise, Trade-In] |
| ca_fr06-flip8_price | number | fail | no number within tolerance of 1549.99 CAD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: ca_fr06-tradein_max; critical fact failed: ca_fr06-no_device_quote; score 0.20 < 0.7

## ❌ ca_fr07-flip9-not-sold (0.0)



status ok, 4 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **ca_fr07-not_found** | regex | fail | no match for /flip ?9(?:[^.\n]\|\.(?=\S)){0,80}(n'est pas (vendu\|disponible\|en vente\|sorti\|proposé\|sur)\|pas (vendu\|disponible\|en ven |
| ca_fr07-mentions_flip8 | contains | fail | none of [Galaxy Z Flip8] |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: ca_fr07-not_found; score 0.00 < 0.7
