# Run my-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T06:59:09.524Z. Pass 0/7, mean score 13.1%, deterministic 13.1%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 0 | 0.0% |
| options | 1 | 0 | 0.0% |
| price_deals | 2 | 0 | 12.5% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ my01-flip8-512-mint-stock (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_mint** | number | fail | no number within tolerance of 6199 MYR |
| **promo_512_mint** | number | fail | no number within tolerance of 5699 MYR |
| **mint_in_stock** | regex | fail | no match for /(?<=(Mint\|512 ?GB)[^.\n]{0,60})(in stock\|available to order\|can be ordered)/i |
| **colors_256_priced** | set | fail | 0/2 found (need 2); missing: Graphite, Cream |
| mint256_no_price | regex | fail | no match for /(Mint)[^.\n]{0,60}(has no (online )?price\|no online price\|isn't (sold\|listed) online\|not (sold\|listed) online)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512_mint; critical fact failed: promo_512_mint; critical fact failed: mint_in_stock; critical fact failed: colors_256_priced; score 0.00 < 0.7

## ❌ my02-s26fe-256-colors (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 3299 MYR |
| **colors** | set | fail | 0/2 found (need 2); missing: Pistachio, Graphite |
| price_128 | number | fail | no number within tolerance of 2899 MYR |
| pistachio_out_of_stock | regex | fail | no match for /(Pistachio)[^.\n]{0,60}(out of stock\|not in stock\|unavailable)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors; score 0.00 < 0.7

## ❌ my03-a57-512-navy-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | fail | no number within tolerance of 3199 MYR |
| **in_stock** | regex | fail | no match for /(?<=(Navy\|512 ?GB)[^.\n]{0,60})(in stock\|available to order\|can be ordered)/i |
| price_256_12gb | number | fail | no number within tolerance of 2799 MYR |
| navy256_out_of_stock | regex | fail | no match for /(Navy\|256 ?GB)[^.\n]{0,60}(out of stock\|not in stock\|unavailable)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ my04-s26-512-white-black (0.0)



status ok, 4 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_white** | number | fail | no number within tolerance of 5499 MYR |
| **white_out_of_stock** | regex | fail | no match for /(White\|512 ?GB)[^.\n]{0,60}(out of stock\|not in stock\|unavailable)/i |
| **black_no_price** | regex | fail | no match for /(Black)[^.\n]{0,80}(has no (online )?price\|no online price\|isn't (sold\|listed) online\|not (sold\|listed) online)/i |
| price_256_plus | number | fail | no number within tolerance of 5399 MYR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512_white; critical fact failed: white_out_of_stock; critical fact failed: black_no_price; score 0.00 < 0.7

## ❌ my05-a17-blue-128-no-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | fail | no match for /(A17 5G)[^.\n]{0,80}(has no (online )?price\|no online price\|isn't (sold\|listed) online\|not (sold\|listed) online\|not avai |
| **no_toko_entry** | regex | fail | no match for /(Toko\|toko online\|Samsung site)[^.\n]{0,60}(does not list\|does not carry\|no entry\|not listed\|doesn't list\|not available |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | fail | no match for /SM-A176BZBJXME/ |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_offer; critical fact failed: no_toko_entry; score 0.25 < 0.7

## ❌ my06-trade-in-no-quote (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_3145** | number | fail | no number within tolerance of 3145 MYR |
| **no_device_quote** | regex | fail | no match for /(no\|not)[^.\n]{0,80}(exact\|specific\|individual)[^.\n]{0,20}(amount\|value\|quote)\|(exact\|specific\|individual)[^.\n]{0,40 |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_3145; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ my07-flip9-not-sold (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(not (found\|listed\|available\|sold\|released\|announced)\|doesn't exist\|no (page\|listing\|product\|mo |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
