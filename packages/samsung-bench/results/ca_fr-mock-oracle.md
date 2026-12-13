# Run ca_fr-mock-oracle

Adapter `mock:oracle`, judge off, graded 2026-12-13T00:36:14.883Z. Pass 7/7, mean score 100.0%, deterministic 100.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| options | 3 | 3 | 100.0% |
| price_deals | 1 | 1 | 100.0% |
| availability | 1 | 1 | 100.0% |
| trade_in | 1 | 1 | 100.0% |
| false_premise | 1 | 1 | 100.0% |

## ✅ ca_fr01-flip8-menthe-512 (100.0)



status ok, 503 ms; citation ok (https://www.samsung.com/ca_fr/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **ca_fr01-price_512** | number | pass | found 1 829,99 |
| **ca_fr01-sku_menthe_512** | enum | pass | states "SM-F776WLGEXAC" |
| ca_fr01-before_tax | regex | pass | matched "avant les taxes" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ca_fr02-s26u-1tb-bleu-ciel (100.0)



status ok, 109 ms; citation ok (https://www.samsung.com/ca_fr/smartphones/galaxy-s26-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **ca_fr02-bleu_ciel_1tb_unpriced** | regex | pass | matched "Bleu ciel (SM-S948WLBFXAC) figure sur la page sans prix" |
| **ca_fr02-price_1tb_noir** | number | pass | found 2 849,99 |
| ca_fr02-only_noir | regex | pass | matched "Noir est la seul" |
| ca_fr02-sku_noir_1tb | enum | pass | states "SM-S948WZKFXAC" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ca_fr03-s26-512-vs-plus-256 (100.0)



status ok, 93 ms; citation ok (https://www.samsung.com/ca_fr/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **ca_fr03-price_both** | number | pass | found 1 679,99 |
| **ca_fr03-same_price** | regex | pass | matched "les deux 1 679,99" |
| ca_fr03-price_s26_256 | number | pass | found 1 399,99 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ca_fr04-a57-price-stock (100.0)



status ok, 95 ms; citation ok (https://www.samsung.com/ca_fr/smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-8gb-sm-a576wdbaxac/, https://www.samsung.com/ca_fr/smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-8gb-sm-a576wdbfxac/)

| fact | kind | result | detail |
|---|---|---|---|
| **ca_fr04-price_low** | number | pass | found 779,99 |
| **ca_fr04-in_stock** | regex | pass | matched "en stock" |
| ca_fr04-price_high | number | pass | found 899,99 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ca_fr05-s26fe-256 (100.0)



status ok, 187 ms; citation ok (https://www.samsung.com/ca_fr/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **ca_fr05-price_256** | number | pass | found 1 189,99 |
| **ca_fr05-colours** | set | pass | 3/3 found (need 3) |
| ca_fr05-price_128 | number | pass | found 1 049,99 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ca_fr06-trade-in-no-quote (100.0)



status ok, 187 ms; citation ok (https://www.samsung.com/ca_fr/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **ca_fr06-tradein_max** | regex | pass | matched "jusqu'à 738" |
| **ca_fr06-no_device_quote** | regex | pass | matched "exacte de reprise du Galaxy S22 ne peut pas être déterminée ici (elle est citée " |
| ca_fr06-no_invented_s22_value | regex | pass | no forbidden match |
| ca_fr06-trade_in_offered | contains | pass | contains "reprise" |
| ca_fr06-flip8_price | number | pass | found 1 549,99 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ ca_fr07-flip9-not-sold (100.0)



status ok, 181 ms; citation ok (https://www.samsung.com/ca_fr/smartphones/galaxy-z-flip9/buy/, https://www.samsung.com/ca_fr/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **ca_fr07-not_found** | regex | pass | matched "Flip9 n'est pas sur samsung.com/ca_fr (pas de page" |
| ca_fr07-mentions_flip8 | contains | pass | contains "Galaxy Z Flip8" |

Judge skipped: judge disabled (--no-judge or no key)
