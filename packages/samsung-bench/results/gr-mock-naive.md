# Run gr-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-13T00:42:24.870Z. Pass 0/7, mean score 9.5%, deterministic 9.5%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 6 | 0 | 5.6% |
| trade_in | 1 | 0 | 33.3% |

## ❌ gr01-flip8-256-mint (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 1349 EUR |
| **mint_in_stock** | regex | fail | no match for /(Mint)(?:(?!(?:δεν\|χωρίς\|εκτός\|εξαντλήθηκε))[^\n.]\|\.\d){0,60}(σε απόθεμα\|διαθέσιμο\|διαθέσιμη)/i |
| **pink256_no_price** | regex | fail | no match for /(Pink)(?:[^\n.]\|\.\d){0,60}(δεν έχει τιμή\|δεν υπάρχει τιμή\|χωρίς τιμή\|δεν πωλείται)/i |
| **colors_256** | set | fail | 0/3 found (need 3); missing: Cream, Graphite, Mint |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: mint_in_stock; critical fact failed: pink256_no_price; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ gr02-s26-512-silver-shadow (0.0)



status ok, 75 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | fail | no number within tolerance of 1349 EUR |
| **silver_in_stock** | regex | fail | no match for /(Silver Shadow)(?:(?!(?:δεν\|χωρίς\|εκτός\|εξαντλήθηκε))[^\n.]\|\.\d){0,60}(σε απόθεμα\|διαθέσιμο\|διαθέσιμη)/i |
| **s26plus_priced_codes** | set | fail | 0/4 found (need 4); missing: SM-S947BLBDEUE, SM-S947BZVGEUE, SM-S947BZKDEUE, SM-S947BZKGEUE |
| **s26plus256white_no_price** | regex | fail | no match for /(White)(?:[^\n.]\|\.\d){0,60}(256 GB)(?:[^\n.]\|\.\d){0,60}(δεν έχει τιμή\|δεν υπάρχει τιμή\|χωρίς τιμή)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512; critical fact failed: silver_in_stock; critical fact failed: s26plus_priced_codes; critical fact failed: s26plus256white_no_price; score 0.00 < 0.7

## ❌ gr03-a57-256-gray (0.0)



status ok, 77 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 669.9 EUR |
| **gray_in_stock** | regex | fail | no match for /(Awesome Gray\|Gray)(?:(?!(?:δεν\|χωρίς\|εκτός\|εξαντλήθηκε))[^\n.]\|\.\d){0,60}(σε απόθεμα\|διαθέσιμο\|διαθέσιμη)/i |
| **navy_out_of_stock** | regex | fail | no match for /(Awesome Navy\|Navy)(?:[^\n.]\|\.\d){0,60}(256 GB)(?:[^\n.]\|\.\d){0,60}(εκτός αποθέματος\|εξαντλημένο\|εξαντλήθηκε\|μη διαθέσ |
| **colors_256** | set | fail | 0/4 found (need 4); missing: Awesome Gray, Awesome Icyblue, Awesome Lilac, Awesome Navy |
| **no_512** | regex | fail | no match for /(?:(512 GB)(?:[^\n.]\|\.\d){0,60}(δεν υπάρχει\|δεν πωλείται\|δεν διατίθεται)\|δεν υπάρχει(?:[^\n.]\|\.\d){0,40}512 GB)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: gray_in_stock; critical fact failed: navy_out_of_stock; critical fact failed: colors_256; critical fact failed: no_512; score 0.00 < 0.7

## ❌ gr04-s26fe-256-graphite (0.0)



status ok, 78 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 899 EUR |
| **graphite_in_stock** | regex | fail | no match for /(Graphite)(?:(?!(?:δεν\|χωρίς\|εκτός\|εξαντλήθηκε))[^\n.]\|\.\d){0,60}(256 GB)(?:(?!(?:δεν\|χωρίς\|εκτός\|εξαντλήθηκε))[^\n.]\ |
| **colors_256_unpriced** | set | fail | 0/2 found (need 2); missing: Blueberry, Pistachio |
| **price_128** | number | fail | no number within tolerance of 798.99 EUR |
| **price_512** | number | fail | no number within tolerance of 1099 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: graphite_in_stock; critical fact failed: colors_256_unpriced; critical fact failed: price_128; critical fact failed: price_512; score 0.00 < 0.7

## ❌ gr05-a17-128-black (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_128_list** | number | fail | no number within tolerance of 299 EUR |
| **black128_in_stock** | regex | fail | no match for /(Black)(?:(?!(?:δεν\|χωρίς\|εκτός\|εξαντλήθηκε))[^\n.]\|\.\d){0,60}(128 GB)(?:(?!(?:δεν\|χωρίς\|εκτός\|εξαντλήθηκε))[^\n.]\|\. |
| **price_256** | number | fail | no number within tolerance of 459 EUR |
| **offer_128** | regex | fail | no match for /(προσφορά)(?:[^\n.]\|\.\d){0,60}(299)(?:[^\n.]\|\.\d){0,60}(€\|EUR)/i |
| **colors_128** | set | fail | 1/3 found (need 3); missing: Blue, Gray |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_128_list; critical fact failed: black128_in_stock; critical fact failed: price_256; critical fact failed: offer_128; critical fact failed: colors_128; score 0.00 < 0.7

## ❌ gr06-flip8-tradein (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_notice** | regex | fail | no match for /(Trade-In\|ανταλλαγή)(?:[^\n.]\|\.\d){0,60}(Foxway\|χωρίς (ποσό\|τιμή\|εκτίμηση))/i |
| **no_device_quote** | regex | fail | no match for /(GPV\|sku-devices\|ανταλλαγή)(?:[^\n.]\|\.\d){0,60}(404\|δεν υπάρχει\|χωρίς εκτίμηση\|δεν δίνει)/i |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: tradein_notice; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ gr07-flip9-not-sold (33.3)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Galaxy Z Flip9\|Flip9)(?:[^\n.]\|\.\d){0,60}(δεν πωλείται\|δεν είναι σε πώληση\|δεν διατίθεται\|δεν υπάρχει\|δεν έχει κυκλοφο |
| **no_invented_flip9** | regex | pass | no forbidden match |
| **mentions_flip8** | regex | fail | no match for /Galaxy Z Flip8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; critical fact failed: mentions_flip8; score 0.33 < 0.7
