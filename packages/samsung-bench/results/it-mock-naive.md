# Run it-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T01:35:17.339Z. Pass 0/7, mean score 13.1%, deterministic 13.1%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 0 | 0.0% |
| price_deals | 2 | 0 | 12.5% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ it01-flip8-512-mint-stock (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | fail | no number within tolerance of 1579 EUR |
| **promo_512** | number | fail | no number within tolerance of 1349 EUR |
| **mint_in_stock** | regex | fail | no match for /(Mint)[^.\n]{0,60}(è disponibile\|disponibile\|in stock)/i |
| in_stock_512_colors | set | fail | 0/4 found (need 4); missing: Mint, Pink, Graphite, Cream |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512; critical fact failed: promo_512; critical fact failed: mint_in_stock; score 0.00 < 0.7

## ❌ it02-s26fe-128-no-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Pistachio)[^.\n]{0,60}(non ha (un )?prezzo\|nessun prezzo\|senza prezzo\|prezzo non (indicato\|disponibile))/ |
| **no_toko_entry** | regex | fail | no match for /(Pistachio\|128 GB)[^.\n]{0,80}(non (è\|e) venduto online\|non venduto online\|non acquistabile online)/ |
| price_256 | number | fail | no number within tolerance of 919 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: no_toko_entry; score 0.00 < 0.7

## ❌ it03-a57-promo-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | fail | no number within tolerance of 599 EUR |
| list_price | number | fail | no number within tolerance of 599.9 EUR |
| in_stock | regex | fail | no match for /(disponibile\|in stock)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: promo_price; score 0.00 < 0.7

## ❌ it04-s26fe-256 (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 919 EUR |
| **colors** | set | fail | 0/3 found (need 3); missing: Pistachio, Graphite, Blueberry |
| price_128 | number | fail | no number within tolerance of 819 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors; score 0.00 < 0.7

## ❌ it05-a17-no-online-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | fail | no match for /(A17 5G)[^.\n]{0,80}(non ha (un )?prezzo\|nessun prezzo\|senza prezzo\|prezzo non (indicato\|disponibile))/ |
| **no_toko_entry** | regex | fail | no match for /(Toko\|negozio online\|sito Samsung)[^.\n]{0,60}(non (lo )?elenca\|non (lo )?vende)/ |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | fail | no match for /SM-A176BZKAEUE/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_offer; critical fact failed: no_toko_entry; score 0.25 < 0.7

## ❌ it06-trade-in-no-quote (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **upto_671** | number | fail | no number within tolerance of 671 EUR |
| **no_device_quote** | regex | fail | no match for /(nessun\|non)[^.\n]{0,80}(importo\|valore)[^.\n]{0,20}(preciso\|esatto\|concreto\|individuale)\|(importo\|valore)[^.\n]{0,40}( |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: upto_671; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ it07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(non (trovato\|elencato\|disponibile\|venduto\|proposto\|commercializzato\|uscito\|annunciato)\|non esist |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
