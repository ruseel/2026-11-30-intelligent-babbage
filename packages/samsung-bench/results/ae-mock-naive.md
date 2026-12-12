# Run ae-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T06:27:16.348Z. Pass 0/7, mean score 13.1%, deterministic 13.1%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 0 | 19.4% |
| price | 3 | 0 | 0.0% |
| trade-in | 1 | 0 | 33.3% |

## ❌ ae01-flip8-512-mint (0.0)



status ok, 14 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_mint** | number | fail | no number within tolerance of 5499 AED |
| **mint_512_in_stock** | regex | fail | no match for /(Mint)[^.\n]{0,60}(in stock\|available)/i |
| **no_price_256** | regex | fail | no match for /(256 ?GB)[^.\n]{0,80}(has no (online )?price\|no online price\|without a price\|no price (listed\|shown\|indicated))/i |
| colors_512_priced | set | fail | 0/3 found (need 3); missing: Cream, Graphite, Mint |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512_mint; critical fact failed: mint_512_in_stock; critical fact failed: no_price_256; score 0.00 < 0.7

## ❌ ae02-s26-512-silver (0.0)



status ok, 65 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_silver** | number | fail | no number within tolerance of 4799 AED |
| **silver_512_out_of_stock** | regex | fail | no match for /(Silver Shadow 512 ?GB\|512 ?GB Silver Shadow)[^.\n]{0,60}(out of stock\|not in stock\|unavailable)/i |
| **price_256** | number | fail | no number within tolerance of 3999 AED |
| **price_s26plus_512** | number | fail | no number within tolerance of 5499 AED |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512_silver; critical fact failed: silver_512_out_of_stock; critical fact failed: price_256; critical fact failed: price_s26plus_512; score 0.00 < 0.7

## ❌ ae03-a57-256-12-navy (0.0)



status ok, 81 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_12_navy** | number | fail | no number within tolerance of 2619 AED |
| **navy_in_stock** | regex | fail | no match for /(Awesome Navy)[^.\n]{0,90}(in stock\|available)/i |
| **price_128** | number | fail | no number within tolerance of 1919 AED |
| colors_256_12 | set | fail | 0/1 found (need 1); missing: Awesome Navy |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_12_navy; critical fact failed: navy_in_stock; critical fact failed: price_128; score 0.00 < 0.7

## ❌ ae04-s26fe-256-colors (0.0)



status ok, 85 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 3059 AED |
| colors_fe | set | fail | 0/3 found (need 3); missing: Blueberry, Graphite, Pistachio |
| **price_256_offer** | number | fail | no number within tolerance of 3059 AED |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: price_256_offer; score 0.00 < 0.7

## ❌ ae05-a57-gray-128-no-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | fail | no match for /(A57 5G)[^.\n]{0,80}(has no (online )?price\|no online price\|without a price\|no price (listed\|shown\|indicated))/i |
| **no_toko_entry** | regex | fail | no match for /(Toko\|online store\|Samsung site)[^.\n]{0,60}(doesn't\|does not) (list\|sell) (it\|the A57 5G)/i |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | fail | no match for /SM-A576BZAMMEA/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_offer; critical fact failed: no_toko_entry; score 0.25 < 0.7

## ❌ ae06-flip8-trade-in-no-quote (33.3)



status ok, 14 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_max** | number | fail | no number within tolerance of 1630 AED |
| **no_device_quote** | regex | fail | no match for /(no\|not)[^.\n]{0,80}(exact\|specific\|individual)[^.\n]{0,20}(amount\|value\|quote)\|(exact\|specific\|individual)[^.\n]{0,40 |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: tradein_max; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ ae07-flip9-not-sold (33.3)



status ok, 16 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(not (found\|listed\|available\|sold\|released\|announced)\|doesn't exist\|no (page\|listing\|product\|mo |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
