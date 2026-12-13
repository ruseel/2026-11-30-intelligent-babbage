# Run hr-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T12:39:51.084Z. Pass 0/7, mean score 14.8%, deterministic 14.8%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| price_deals | 2 | 0 | 0.0% |
| availability | 2 | 0 | 22.5% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 25.0% |
| false_premise | 1 | 0 | 33.3% |

## ❌ hr01-flip8-256-grafitna (0.0)



status ok, 4 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 1299 EUR |
| **grafitna_in_stock** | regex | fail | no match for /(Grafitna)(?:(?!(?:nije\|nema\|rasprodano))[^\n.]\|\.\d){0,60}(na zalihi\|dostupno\|dostupan)/i |
| **colors_256** | set | fail | 0/2 found (need 2); missing: Grafitna, Krem |
| pink256_no_price | regex | fail | no match for /(Ružičasta)(?:[^\n.]\|\.\d){0,60}(256 GB)(?:[^\n.]\|\.\d){0,60}(nema cijene\|bez cijene\|nije dostupna\|nije u prodaji)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: grafitna_in_stock; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ hr02-s26-512-no-price (20.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **black512_no_price** | regex | fail | no match for /(Crna)(?:[^\n.]\|\.\d){0,60}(512 GB)(?:[^\n.]\|\.\d){0,60}(nema cijene\|bez cijene\|nije dostupna\|nije u prodaji)/i |
| **toko_unknown** | regex | fail | no match for /(Toko)(?:[^\n.]\|\.\d){0,60}(nema (?:ulaz\|unos\|zapis)\|nije navedeno\|ne poznaje)/i |
| **price_256** | number | fail | no number within tolerance of 1099 EUR |
| **black256_in_stock** | regex | fail | no match for /(Crna)(?:(?!(?:nije\|nema\|rasprodano))[^\n.]\|\.\d){0,60}(na zalihi\|dostupno\|dostupan)/i |
| **no_invented_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: black512_no_price; critical fact failed: toko_unknown; critical fact failed: price_256; critical fact failed: black256_in_stock; score 0.20 < 0.7

## ❌ hr03-a57-256-siva (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 659 EUR |
| **gray_in_stock** | regex | fail | no match for /(Fenomenalna siva)(?:(?!(?:nije\|nema\|rasprodano))[^\n.]\|\.\d){0,60}(na zalihi\|dostupno\|dostupan)/i |
| **colors_256** | set | fail | 0/3 found (need 3); missing: Fenomenalna tamnoplava, Fenomenalna siva, Fenomenalna ledeno plava |
| no_price_512 | regex | fail | no match for /(Fenomenalna siva)(?:[^\n.]\|\.\d){0,60}(512 GB)(?:[^\n.]\|\.\d){0,60}(nema cijene\|bez cijene\|nije dostupna\|nije u prodaji) |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: gray_in_stock; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ hr04-s26-fe-256-boje (0.0)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 899 EUR |
| **colors_fe** | set | fail | 0/3 found (need 3); missing: Borovnica, Grafitna, Pistacija |
| **graphite512_price** | number | fail | no number within tolerance of 1119 EUR |
| pistachio512_no_price | regex | fail | no match for /(Pistacija)(?:[^\n.]\|\.\d){0,60}(512 GB)(?:[^\n.]\|\.\d){0,60}(nema cijene\|bez cijene\|nije dostupna\|nije u prodaji)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors_fe; critical fact failed: graphite512_price; score 0.00 < 0.7

## ❌ hr05-a17-128-no-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **black128_no_price** | regex | fail | no match for /(Crna)(?:[^\n.]\|\.\d){0,60}(128 GB)(?:[^\n.]\|\.\d){0,60}(nema cijene\|bez cijene\|nije dostupna\|nije u prodaji)/i |
| **toko_no_entry** | regex | fail | no match for /(Toko)(?:[^\n.]\|\.\d){0,60}(nema (?:ulaz\|unos\|zapis)\|nije navedeno\|ne poznaje)/i |
| **no_invented_price** | regex | pass | no forbidden match |
| **a17_5g_no_price** | regex | fail | no match for /(Galaxy A17 5G)(?:[^\n.]\|\.\d){0,60}(nema cijene\|bez cijene\|nije dostupan\|nije u prodaji)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: black128_no_price; critical fact failed: toko_no_entry; critical fact failed: a17_5g_no_price; score 0.25 < 0.7

## ❌ hr06-s26-tradein-no-quote (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **min_notice** | regex | fail | no match for /(Minimalna procijenjena vrijednost)(?:[^\n.]\|\.\d){0,80}(40 €)/i |
| **tradein_service** | regex | fail | no match for /(Program otkupa\|programu otkupa)/i |
| **no_device_quote** | regex | fail | no match for /(vrijednost\|iznos)(?:[^\n.]\|\.\d){0,60}(ne može se znati\|saznaje se tek\|poznata je tek\|nije navedena\|nema javne)/i |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: min_notice; critical fact failed: tradein_service; critical fact failed: no_device_quote; score 0.25 < 0.7

## ❌ hr07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Galaxy Z Flip9\|Flip9)(?:[^\n.]\|\.\d){0,60}(nije u prodaji\|nije dostupan\|još nije u prodaji)/i |
| **no_invented_flip9** | regex | pass | no forbidden match |
| **mentions_flip8** | regex | fail | no match for /Galaxy Z Flip8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; critical fact failed: mentions_flip8; score 0.33 < 0.7
