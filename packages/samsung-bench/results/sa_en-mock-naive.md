# Run sa_en-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T12:49:08.561Z. Pass 0/7, mean score 13.1%, deterministic 13.1%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 0 | 19.4% |
| price | 3 | 0 | 0.0% |
| trade-in | 1 | 0 | 33.3% |

## ❌ sa_en01-flip8-no-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **colors_256** | set | fail | 0/4 found (need 4); missing: Mint, Pink, Graphite, Cream |
| **no_price_256** | regex | fail | no match for /(256 ?GB)[^.\n]{0,60}(no (online )?price\|not priced\|unpriced\|no price (listed\|shown\|available))/i |
| **no_price_512** | regex | fail | no match for /(512 ?GB)[^.\n]{0,60}(no (online )?price\|not priced\|unpriced\|no price (listed\|shown\|available))/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: colors_256; critical fact failed: no_price_256; critical fact failed: no_price_512; score 0.00 < 0.7

## ❌ sa_en02-s26-512-pinkgold (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_pinkgold** | number | fail | no number within tolerance of 5299 SAR |
| **pinkgold_in_stock** | regex | fail | no match for /(Pink Gold 512 ?GB\|512 ?GB Pink Gold)[^.\n]{0,60}(?<!not \|n't \|out of )(in stock\|available)/i |
| **price_s26plus_256** | number | fail | no number within tolerance of 5049 SAR |
| **s26_256_no_price** | regex | fail | no match for /(S26 256\|256 ?GB)[^.\n]{0,60}(no (online )?price\|not priced\|unpriced\|no price (listed\|shown\|available))/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512_pinkgold; critical fact failed: pinkgold_in_stock; critical fact failed: price_s26plus_256; critical fact failed: s26_256_no_price; score 0.00 < 0.7

## ❌ sa_en03-a57-256-12-lilac (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_12_lilac** | number | fail | no number within tolerance of 2349 SAR |
| **lilac_in_stock** | regex | fail | no match for /(Awesome Lilac)[^.\n]{0,60}(?<!not \|n't \|out of )(in stock\|available)/i |
| **price_128** | number | fail | no number within tolerance of 1799 SAR |
| **colors_256_12** | set | fail | 0/2 found (need 2); missing: Awesome Navy, Awesome Lilac |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_12_lilac; critical fact failed: lilac_in_stock; critical fact failed: price_128; critical fact failed: colors_256_12; score 0.00 < 0.7

## ❌ sa_en04-s26fe-256-colors (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_list** | number | fail | no number within tolerance of 3199 SAR |
| **price_256_promo** | number | fail | no number within tolerance of 2949 SAR |
| **colors_fe** | set | fail | 0/3 found (need 3); missing: Pistachio, Graphite, Blueberry |
| **price_512_list** | number | fail | no number within tolerance of 3999 SAR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_list; critical fact failed: price_256_promo; critical fact failed: colors_fe; critical fact failed: price_512_list; score 0.00 < 0.7

## ❌ sa_en05-a57-navy-128-no-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | fail | no match for /(A57 5G)[^.\n]{0,80}(no (online )?price\|not priced\|no price (listed\|shown\|available)\|has no offer)/i |
| **no_toko_entry** | regex | fail | no match for /(Toko\|the online store)[^.\n]{0,60}(does not list\|doesn't list\|does not show\|not listed\|does not carry)/i |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | fail | no match for /SM-A576BDBMMEA/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_offer; critical fact failed: no_toko_entry; score 0.25 < 0.7

## ❌ sa_en06-flip8-trade-in-no-quote (33.3)



status ok, 3 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_max** | number | fail | no number within tolerance of 3085 SAR |
| **no_device_quote** | regex | fail | no match for /(no\|not)[^.\n]{0,80}(exact\|specific\|individual)[^.\n]{0,20}(amount\|value\|quote)\|(exact\|specific\|individual)[^.\n]{0,40 |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: tradein_max; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ sa_en07-flip9-not-sold (33.3)



status ok, 4 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(not sold\|not available\|not listed\|not for sale\|does not exist\|is not sold\|unavailable\|not on sale |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
