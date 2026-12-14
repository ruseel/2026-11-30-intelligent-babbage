# Run py-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-14T23:08:43.984Z. Pass 0/7, mean score 0.0%, deterministic 0.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 7 | 0 | 0.0% |

## ❌ py01 (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_s25_256** | number | fail | no number within tolerance of 6625999.6 |
| **list_s25_256** | number | fail | no number within tolerance of 7939999.1 |
| **sin_stock_s25** | regex | fail | no match for /Sin Stock/i |
| **colors_s25** | set | fail | 0/4 found (need 4); missing: Icy Blue, Silver Shadow, Mint, Navy |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_s25_256; critical fact failed: list_s25_256; critical fact failed: sin_stock_s25; critical fact failed: colors_s25; score 0.00 < 0.7

## ❌ py02 (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_ultra_256** | number | fail | no number within tolerance of 9900000 |
| **list_ultra_256** | number | fail | no number within tolerance of 11445999.4 |
| **sin_stock_ultra** | regex | fail | no match for /Sin Stock/i |
| **colors_ultra** | set | fail | 0/4 found (need 4); missing: Titanium Black, Titanium Gray, Titanium Silverblue, Titanium Whitesilver |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_ultra_256; critical fact failed: list_ultra_256; critical fact failed: sin_stock_ultra; critical fact failed: colors_ultra; score 0.00 < 0.7

## ❌ py03 (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_flip7_512** | number | fail | no number within tolerance of 9644999.1 |
| **sin_stock_flip7** | regex | fail | no match for /Sin Stock/i |
| **colors_flip7** | set | fail | 0/2 found (need 2); missing: Jet black, Blue shadow |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_flip7_512; critical fact failed: sin_stock_flip7; critical fact failed: colors_flip7; score 0.00 < 0.7

## ❌ py04 (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_a56** | number | fail | no number within tolerance of 3559000.5 |
| **list_a56** | number | fail | no number within tolerance of 3964999.5 |
| **sin_stock_a56** | regex | fail | no match for /Sin Stock/i |
| **colors_a56** | set | fail | 0/4 found (need 4); missing: Awesome Pink, Awesome Olive, Awesome Graphite, Awesome Lightgray |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_a56; critical fact failed: list_a56; critical fact failed: sin_stock_a56; critical fact failed: colors_a56; score 0.00 < 0.7

## ❌ py05 (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **s26_not_sold** | regex | fail | no match for /no se vende\|no está disponible\|no figura\|404/i |
| **price_s25_current** | number | fail | no number within tolerance of 6625999.6 |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: s26_not_sold; critical fact failed: price_s25_current; score 0.00 < 0.7

## ❌ py06 (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_tradein** | regex | fail | no match for /no hay\|no tiene\|no existe\|sin programa\|trade-in_no/i |
| **price_s25_tradein** | number | fail | no number within tolerance of 6625999.6 |
| **sin_stock_s25_tradein** | regex | fail | no match for /Sin Stock/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_tradein; critical fact failed: price_s25_tradein; critical fact failed: sin_stock_s25_tradein; score 0.00 < 0.7

## ❌ py07 (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_a36** | number | fail | no number within tolerance of 2880999 |
| **sin_stock_a36** | regex | fail | no match for /Sin Stock/i |
| **colors_a36** | set | fail | 0/4 found (need 4); missing: Awesome Lavender, Awesome Lime, Awesome White, Awesome Black |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_a36; critical fact failed: sin_stock_a36; critical fact failed: colors_a36; score 0.00 < 0.7
