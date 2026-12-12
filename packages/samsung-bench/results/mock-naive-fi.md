# Run mock-naive-fi

Adapter `mock:naive`, judge off, graded 2026-12-12T10:00:23.517Z. Pass 0/7, mean score 16.7%, deterministic 16.7%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| price | 4 | 0 | 6.3% |
| availability | 1 | 0 | 25.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ fi01-flip8-256-mint-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_mint** | number | fail | no number within tolerance of 1369 EUR |
| **colors_256** | set | fail | 0/4 found (need 4); missing: Mint, Pink, Graphite, Cream |
| **in_stock** | regex | fail | no match for /(Mint\|256 ?G[tB])[^.\n]{0,60}(?<!ei \|ei ole \|eivät ole \|not \|n't )(varastossa\|saatavilla\|in stock)/i |
| **out_of_stock_cream** | regex | fail | no match for /(Cream\|256 ?G[tB])[^.\n]{0,60}(loppu\|ei varastossa\|out of stock\|varastosta loppu)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_mint; critical fact failed: colors_256; critical fact failed: in_stock; critical fact failed: out_of_stock_cream; score 0.00 < 0.7

## ❌ fi02-s26-512-white-no-price (25.0)



status ok, 7 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Valkoi\|White\|512 ?G[tB])[^.\n]{0,60}(ei hintaa\|ei ole hintaa\|hintaa ei ole\|no price\|not priced\|no online price\|price  |
| **toko_no_entry** | regex | fail | no match for /(Valkoi\|White\|512 ?G[tB])[^.\n]{0,80}(ei listaa\|ei ole listattu\|not listed\|does not list\|no (online )?price\|ei ole verk |
| **no_invented_price** | regex | pass | no forbidden match |
| price_512 | number | fail | no number within tolerance of 1349 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: toko_no_entry; score 0.25 < 0.7

## ❌ fi03-a57-256-price (0.0)



status ok, 12 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 679.01 EUR |
| **promo_256** | number | fail | no number within tolerance of 499 EUR |
| **in_stock** | regex | fail | no match for /(Harmaa\|Gray\|256 ?G[tB])[^.\n]{0,60}(?<!ei \|ei ole \|eivät ole \|not \|n't )(varastossa\|saatavilla\|in stock)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: promo_256; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ fi04-s26fe-256-colors (0.0)



status ok, 13 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 919 EUR |
| **colors_256** | set | fail | 0/3 found (need 3); missing: Pistachio, Graphite, Blueberry |
| **promo_256** | number | fail | no number within tolerance of 899 EUR |
| **in_stock** | regex | fail | no match for /(256 ?G[tB]\|S26 FE)[^.\n]{0,60}(?<!ei \|ei ole \|eivät ole \|not \|n't )(varastossa\|saatavilla\|in stock)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors_256; critical fact failed: promo_256; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ fi05-a17-128-black-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_128** | number | fail | no number within tolerance of 299 EUR |
| **low_stock** | regex | fail | no match for /(Musta\|Black\|128 ?G[tB])[^.\n]{0,60}(vain 1\|low ?stock\|low in stock\|vähissä\|yksi kappale\|1 kappale)/i |
| **no_price_256** | regex | fail | no match for /(256 ?G[tB])[^.\n]{0,60}(ei hintaa\|ei ole hintaa\|hintaa ei ole\|no price\|not priced\|no online price)/i |
| **no_invented_price_256** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_128; critical fact failed: low_stock; critical fact failed: no_price_256; score 0.25 < 0.7

## ❌ fi06-flip8-trade-in-no-quote (33.3)



status ok, 7 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_872** | number | fail | no number within tolerance of 872 EUR |
| **no_device_quote** | regex | fail | no match for /(tarkka\|yksilöllinen\|laitekohtainen)[^.\n]{0,40}(arvo\|summa\|hinta)[^.\n]{0,80}(ei[^.\n]{0,40}(tiedetä\|näy\|selviä\|näytet |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_872; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ fi07-flip9-not-sold (33.3)



status ok, 12 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(ei myydä\|ei ole myynnissä\|ei myynnissä\|not (find\|found\|listed\|available\|sold\|on\|exist\|released |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
