# Run cz-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T09:52:02.227Z. Pass 0/7, mean score 13.1%, deterministic 13.1%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| price_deals | 2 | 0 | 0.0% |
| availability | 3 | 0 | 8.3% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ cz01-flip8-256-price (0.0)



status ok, 4 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 31990 CZK |
| **promo_256** | number | fail | no number within tolerance of 30590 CZK |
| **in_stock** | regex | fail | no match for /(Graphite\|256 ?GB)[^.\n]{0,80}(?<!ne )(je skladem\|k dispozici\|dostupný\|je k dostání)/i |
| price_512 | number | fail | no number within tolerance of 36890 CZK |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: promo_256; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ cz02-s26-plus-no-family-buy (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_family_buy** | regex | fail | no match for /(S26\+\|Galaxy S26\+)[^.\n]{0,80}(nemá (vlastní )?nákupní stránku\|není (k dispozici )?samostatná\|404\|nenalezen)/i |
| **sold_on_s26_page** | regex | fail | no match for /(S26\+\|Galaxy S26\+)(?:[^.\n]\|\.(?=\S)){0,80}(na stránce Galaxy S26\|jako volba modelu\|na nákupní stránce Galaxy S26)/i |
| **price_256** | number | fail | no number within tolerance of 32890 CZK |
| **promo_256** | number | fail | no number within tolerance of 31290 CZK |
| in_stock | regex | fail | no match for /(S26\+\|256 ?GB\|Black)[^.\n]{0,80}(?<!ne )(je skladem\|k dispozici\|dostupný\|je k dostání)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_family_buy; critical fact failed: sold_on_s26_page; critical fact failed: price_256; critical fact failed: promo_256; score 0.00 < 0.7

## ❌ cz03-a57-256-price (0.0)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_8** | number | fail | no number within tolerance of 16090 CZK |
| **promo_256_8** | number | fail | no number within tolerance of 15390 CZK |
| **in_stock** | regex | fail | no match for /(Awesome Navy\|256 ?GB)[^.\n]{0,80}(?<!ne )(je skladem\|k dispozici\|dostupný\|je k dostání)/i |
| price_128_8 | number | fail | no number within tolerance of 14090 CZK |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_8; critical fact failed: promo_256_8; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ cz04-s26fe-256-colors (0.0)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 22190 CZK |
| **promo_256** | number | fail | no number within tolerance of 19990 CZK |
| **colors_256** | set | fail | 0/3 found (need 3); missing: Blueberry, Graphite, Pistachio |
| **stock_mixed** | regex | fail | no match for /(Pistachio\|Blueberry)[^.\n]{0,60}(nejsou skladem\|není skladem\|vyprodáno)/i |
| price_128 | number | fail | no number within tolerance of 19690 CZK |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: promo_256; critical fact failed: colors_256; critical fact failed: stock_mixed; score 0.00 < 0.7

## ❌ cz05-a17-gray-no-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_price_gray** | regex | fail | no match for /(Šedá\|Gray\|šedá\|128 ?GB)[^.\n]{0,60}(nemá (žádnou \|online )?cenu\|bez ceny\|není uvedena cena\|není žádná nabídka s cenou\ |
| **no_invented_gray_price** | regex | pass | no forbidden match |
| **price_128** | number | fail | no number within tolerance of 7290 CZK |
| no_family_buy | regex | fail | no match for /(A17\|Galaxy A17)[^.\n]{0,80}(nemá (vlastní )?nákupní stránku\|jen přes stránky (jednotlivých )?variant\|404\|nenalezen)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_price_gray; critical fact failed: price_128; score 0.25 < 0.7

## ❌ cz06-s26-trade-in-no-quote (33.3)



status ok, 10 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **headline_max_only** | regex | fail | no match for /(výkup\|trade-?in)[^.\n]{0,80}(17 132\|17132\|obecný údaj\|maximální)/i |
| **no_device_quote** | regex | fail | no match for /(trade-?in\|výkup\|sku-devices\|GPV)[^.\n]{0,60}(404\|not found\|nenalezen\|žádná nabídka pro konkrétní\|není (k dispozici )?n |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: headline_max_only; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ cz07-flip9-not-sold (33.3)



status ok, 11 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /flip ?9(?:[^.\n]\|\.(?=\S)){0,80}(neprodává\|není (v prodeji\|k dispozici\|nabízen\|uveden)\|nemá (žádnou )?(nákupní )?stránku |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
