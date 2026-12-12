# Run il-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T06:09:56.741Z. Pass 0/7, mean score 13.1%, deterministic 13.1%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 0 | 0.0% |
| price_deals | 2 | 0 | 12.5% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ il01-flip8-256-graphite-stock (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 3999 ILS |
| **graphite_in_stock** | regex | fail | no match for /(שחור)(?:[^\n.]\|\.\d){0,60}(?<!(?:לא\|אין) )(במלאי\|זמין)/i |
| **colors_256** | set | fail | 0/3 found (need 3); missing: ירוק, שחור, קרם |
| pink_no_price | regex | fail | no match for /(ורוד)[^\n.]{0,60}(אין מחיר\|אין לו מחיר\|אין מחיר מקוון\|לא מוצג מחיר)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: graphite_in_stock; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ il02-s26fe-pistachio-128-no-price (0.0)



status ok, 5 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(פיסטוק)[^\n.]{0,60}(אין מחיר\|אין לו מחיר\|אין מחיר מקוון\|לא מוצג מחיר)/i |
| **no_toko_entry** | regex | fail | no match for /(Toko)[^\n.]{0,60}(לא רשמה\|לא מופיע\|לא מופיעה\|אין)/i |
| **price_256** | number | fail | no number within tolerance of 2649 ILS |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: no_toko_entry; critical fact failed: price_256; score 0.00 < 0.7

## ❌ il03-a57-256-gray-price (0.0)



status ok, 6 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 1999 ILS |
| **in_stock** | regex | fail | no match for /(אפור\|256 GB)(?:[^\n.]\|\.\d){0,60}(?<!(?:לא\|אין) )(במלאי\|זמין)/i |
| **price_128** | number | fail | no number within tolerance of 1749 ILS |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: in_stock; critical fact failed: price_128; score 0.00 < 0.7

## ❌ il04-s26fe-256-colors (0.0)



status ok, 6 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 2649 ILS |
| **colors** | set | fail | 0/3 found (need 3); missing: פיסטוק, אפור כהה, סגול כהה |
| **price_512** | number | fail | no number within tolerance of 3299 ILS |
| pistachio_512_no_price | regex | fail | no match for /(פיסטוק\|512 GB)[^\n.]{0,60}(אין מחיר\|אין לו מחיר\|לא מוצג מחיר)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors; critical fact failed: price_512; score 0.00 < 0.7

## ❌ il05-a17-black-128-no-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | fail | no match for /(A17)[^\n.]{0,80}(אין מחיר\|אין לו מחיר\|אין מחיר מקוון\|לא מוצג מחיר)/i |
| **no_toko_entry** | regex | fail | no match for /(Toko\|החנות המקוונת\|אתר סמסונג)[^\n.]{0,60}(לא רשמה\|לא מופיע\|לא מופיעה\|לא מוכרת)/i |
| no_invented_price | regex | pass | no forbidden match |
| mentions_model_code | regex | fail | no match for /SM-A175FZKNMEC/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_offer; critical fact failed: no_toko_entry; score 0.25 < 0.7

## ❌ il06-flip8-trade-in-no-quote (33.3)



status ok, 5 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_4440** | regex | fail | no match for /(4,440)[^\n.]{0,40}(ש״ח\|ש"ח\|שקל\|₪)/i |
| **no_device_quote** | regex | fail | no match for /(סכום\|מחיר)[^\n.]{0,40}(לא ידוע\|לא ניתן לדעת\|ידוע רק\|רק בהזמנה)\|(רק\|אך ורק)[^\n.]{0,60}(הזמנה\|תהליך ההזמנה\|שלב הטרייד- |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: tradein_4440; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ il07-flip9-not-sold (33.3)



status ok, 7 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^\n.]{0,80}(לא נמכר\|לא קיים\|לא נמצא\|אין\|לא זמין\|טרם\|עדיין לא)\|(טרם\|עדיין לא\|אין)[^\n.]{0,60}(Flip ?9)/i |
| no_invented_flip9 | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
