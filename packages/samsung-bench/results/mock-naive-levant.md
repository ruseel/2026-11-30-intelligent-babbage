# Run mock-naive-levant

Adapter `mock:naive`, judge off, graded 2026-12-13T01:22:58.969Z. Pass 0/7, mean score 20.2%, deterministic 20.2%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 0 | 25.0% |
| price_deals | 2 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ levant01-s26-256-no-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Pink Gold\|256 ?GB)[^.\n]{0,60}(has no price\|no price\|not priced\|unpriced)/i |
| **toko_unknown** | regex | fail | no match for /((Pink Gold\|256 ?GB)[^.\n]{0,100}(carries no entry\|has no entry\|does not carry it\|not listed\|cannot be ordered)\|(carries |
| **no_invented_price** | regex | pass | no forbidden match |
| fe256_no_price | regex | fail | no match for /(Blueberry\|S26 FE)[^.\n]{0,80}(has no price\|no price\|not priced\|unpriced)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: toko_unknown; score 0.25 < 0.7

## ❌ levant02-s26ultra-256-cobalt-violet (0.0)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 999 JOD |
| **in_stock** | regex | fail | no match for /(Cobalt Violet)[^.\n]{0,60}(?<!not )(in stock\|available\|in-stock)/i |
| **colours_256_priced** | set | fail | 1/4 found (need 4); missing: Cobalt Violet, Pink Gold, Silver Shadow |
| black_out_of_stock | regex | fail | no match for /(Black)[^.\n]{0,80}(out of stock\|not available\|unavailable)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: in_stock; critical fact failed: colours_256_priced; score 0.00 < 0.7

## ❌ levant03-a57-256-8-light-blue (0.0)



status ok, 5 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_8** | number | fail | no number within tolerance of 409 JOD |
| **in_stock** | regex | fail | no match for /(Light Blue)[^.\n]{0,60}(?<!not )(in stock\|available\|in-stock)/i |
| price_256_12 | number | fail | no number within tolerance of 459 JOD |
| **colours_256_8** | set | fail | 0/4 found (need 4); missing: Dark Blue, Light Blue, Gray, Violet |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_8; critical fact failed: in_stock; critical fact failed: colours_256_8; score 0.00 < 0.7

## ❌ levant04-s26fe-256-no-price (25.0)



status ok, 6 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Blueberry\|S26 FE)[^.\n]{0,80}(has no price\|no price\|not priced\|unpriced)/i |
| **toko_unknown** | regex | fail | no match for /((Blueberry\|S26 FE\|256 ?GB)[^.\n]{0,100}(carries no entry\|has no entry\|does not carry it\|not listed\|cannot be ordered)\| |
| **no_invented_price** | regex | pass | no forbidden match |
| **colours_256** | set | fail | 0/3 found (need 3); missing: Pistachio, Blueberry, Graphite |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: toko_unknown; critical fact failed: colours_256; score 0.25 < 0.7

## ❌ levant05-a57-navy-256-12-no-price (25.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Dark Blue\|256 ?GB)[^.\n]{0,60}(has no price\|no price\|not priced\|unpriced)/i |
| **toko_unknown** | regex | fail | no match for /((Dark Blue\|256 ?GB)[^.\n]{0,100}(carries no entry\|has no entry\|does not carry it\|not listed\|cannot be ordered)\|(carries |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256_8 | number | fail | no number within tolerance of 409 JOD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: toko_unknown; score 0.25 < 0.7

## ❌ levant06-s26-trade-in-no-quote (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_tradein_text** | regex | fail | no match for /(buy page\|site\|page)[^.\n]{0,60}(carries no trade-in (amount\|value)\|has no trade-in (amount\|value)\|no trade-in tool\|no  |
| **no_device_quote** | regex | fail | no match for /(GPV\|sku-devices\|trade-in)[^.\n]{0,60}(404\|not found\|no data\|unavailable)/i |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_tradein_text; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ levant07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(not (found\|listed\|available\|sold\|released\|announced)\|doesn't exist\|no (page\|listing\|product\|mo |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip7 | regex | fail | no match for /Flip ?7/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
