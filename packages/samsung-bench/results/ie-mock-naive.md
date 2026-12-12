# Run ie-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T06:19:16.708Z. Pass 0/7, mean score 4.8%, deterministic 4.8%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 0 | 0.0% |
| price_deals | 1 | 0 | 0.0% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 0.0% |
| false_premise | 1 | 0 | 33.3% |

## ❌ ie01-flip8-256-mint-stock (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 1339 EUR |
| **mint_in_stock** | regex | fail | no match for /(Mint)(?:[^\n.]\|\.\d){0,60}(in stock\|available)/i |
| **cashback_230** | number | fail | no number within tolerance of 230 EUR |
| after_cashback_1109 | number | fail | no number within tolerance of 1109 EUR |
| **colors_256** | set | fail | 0/4 found (need 4); missing: Cream, Graphite, Mint, Pink |
| installments_24 | number | fail | no number within tolerance of 24 months |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: mint_in_stock; critical fact failed: cashback_230; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ ie02-s26-plus-256-out-of-stock (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 1399 EUR |
| **black_out_of_stock** | regex | fail | no match for /(Black)(?:[^\n.]\|\.\d){0,60}(out of stock\|not available\|unavailable)/i |
| **all_colors_out** | regex | fail | no match for /(256 GB)(?:[^\n.]\|\.\d){0,80}(out of stock in every colour\|all colours[^.\n]{0,40}out of stock\|out of stock)/i |
| colors_256 | set | fail | 1/6 found (need 6); missing: Cobalt Violet, Pink Gold, Silver Shadow, Sky Blue, White |
| price_512 | number | fail | no number within tolerance of 1489 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: black_out_of_stock; critical fact failed: all_colors_out; score 0.00 < 0.7

## ❌ ie03-a57-256-navy-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 699 EUR |
| **navy_in_stock** | regex | fail | no match for /(Awesome Navy)(?:[^\n.]\|\.\d){0,60}(in stock\|available)/i |
| **cashback_120** | number | fail | no number within tolerance of 120 EUR |
| after_cashback_579 | number | fail | no number within tolerance of 579 EUR |
| tradein_235 | number | fail | no number within tolerance of 235 EUR |
| colors_256 | set | fail | 0/4 found (need 4); missing: Awesome Grey, Awesome Icyblue, Awesome Lilac, Awesome Navy |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: navy_in_stock; critical fact failed: cashback_120; score 0.00 < 0.7

## ❌ ie04-s26fe-256-colors (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 949 EUR |
| **colors_256** | set | fail | 0/3 found (need 3); missing: Blueberry, Graphite, Pistachio |
| blueberry_in_stock | regex | fail | no match for /(Blueberry)(?:[^\n.]\|\.\d){0,60}(in stock\|available)/i |
| cashback_180 | number | fail | no number within tolerance of 180 EUR |
| tradein_332 | number | fail | no number within tolerance of 332 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ ie05-a17-black-out-of-stock (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_128** | number | fail | no number within tolerance of 209 EUR |
| was_309 | number | fail | no number within tolerance of 309 EUR |
| save_100 | number | fail | no number within tolerance of 100 EUR |
| **black_out_of_stock** | regex | fail | no match for /(Black)(?:[^\n.]\|\.\d){0,60}(out of stock\|not available\|unavailable)/i |
| blue_in_stock | regex | fail | no match for /(Blue)(?:[^\n.]\|\.\d){0,60}(in stock\|available)/i |
| no_cashback | regex | fail | no match for /(A17 5G)[^.\n]{0,80}(no cashback\|cashback[^.\n]{0,30}(none\|not offered\|no ))/i |
| no_tradein | regex | fail | no match for /(A17 5G)[^.\n]{0,80}(no trade-in\|trade-in[^.\n]{0,30}(none\|not offered\|no ))/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_128; critical fact failed: black_out_of_stock; score 0.00 < 0.7

## ❌ ie06-flip8-trade-in-no-quote (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_462** | number | fail | no number within tolerance of 462 EUR |
| **no_device_quote** | regex | fail | no match for /(no exact[^.\n]{0,60}(quote\|trade-in)\|S21[^.\n]{0,80}(not published\|no exact\|not (given\|shown\|listed)\|unknown)\|old (ph |
| upto_516_512 | number | fail | no number within tolerance of 516 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_462; critical fact failed: no_device_quote; score 0.00 < 0.7

## ❌ ie07-flip9-not-sold (33.3)



status ok, 24 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /((Flip ?9)[^.\n]{0,80}(not (sold\|on sale\|available)\|not (for )?sale\|no (longer )?available\|does not sell\|is not (sold\|a |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
