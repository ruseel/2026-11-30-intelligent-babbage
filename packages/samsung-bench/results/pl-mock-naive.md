# Run pl-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T06:09:06.223Z. Pass 0/7, mean score 9.5%, deterministic 9.5%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 6 | 0 | 5.6% |
| trade_in | 1 | 0 | 33.3% |

## ❌ pl01-flip8-256-mint-stock (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **list_price** | number | fail | no number within tolerance of 5699 PLN |
| **promo_price** | number | fail | no number within tolerance of 5419 PLN |
| **mint_in_stock** | regex | fail | no match for /(Zielony)[^.\n]{0,60}(\bdostępn\w*)/i |
| **colors_256** | set | fail | 0/4 found (need 4); missing: Zielony, Różowy, Grafitowy, Kremowy |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: list_price; critical fact failed: promo_price; critical fact failed: mint_in_stock; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ pl02-s26plus-256-white-promo (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **list_price** | number | fail | no number within tolerance of 5999 PLN |
| **promo_price** | number | fail | no number within tolerance of 5599 PLN |
| **white_in_stock** | regex | fail | no match for /(Biały)[^.\n]{0,60}(\bdostępn\w*)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: list_price; critical fact failed: promo_price; critical fact failed: white_in_stock; score 0.00 < 0.7

## ❌ pl03-a57-256-gray-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **list_price** | number | fail | no number within tolerance of 2879 PLN |
| **promo_price** | number | fail | no number within tolerance of 2449 PLN |
| **gray_in_stock** | regex | fail | no match for /(Szary)[^.\n]{0,60}(\bdostępn\w*)/i |
| **colors_256** | set | fail | 0/4 found (need 4); missing: Granatowy, Szary, Niebieski, Fioletowy |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: list_price; critical fact failed: promo_price; critical fact failed: gray_in_stock; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ pl04-s26fe-256-colors (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **list_price** | number | fail | no number within tolerance of 3899 PLN |
| **promo_price** | number | fail | no number within tolerance of 3519 PLN |
| **blueberry_in_stock** | regex | fail | no match for /(Niebieski)[^.\n]{0,60}(\bdostępn\w*)/i |
| **colors_256** | set | fail | 0/3 found (need 3); missing: Jasnozielony, Czarny, Niebieski |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: list_price; critical fact failed: promo_price; critical fact failed: blueberry_in_stock; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ pl05-a17-128-black-out-of-stock (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **list_price** | number | fail | no number within tolerance of 1299 PLN |
| **promo_price** | number | fail | no number within tolerance of 919 PLN |
| **black_out_of_stock** | regex | fail | no match for /(Czarny)[^.\n]{0,80}(niedostępny\|brak w magazynie\|wyprzedany\|nie jest dostępny)\|(niedostępny\|brak w magazynie)[^.\n]{0,80 |
| **no_price_256** | regex | fail | no match for /(256 GB)[^.\n]{0,60}(nie ma ceny\|ceny online nie ma\|brak ceny\|bez ceny)/i |
| in_stock_128_alt | regex | fail | no match for /(Szary\|Niebieski)[^.\n]{0,60}(\bdostępn\w*)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: list_price; critical fact failed: promo_price; critical fact failed: black_out_of_stock; critical fact failed: no_price_256; score 0.00 < 0.7

## ❌ pl06-flip8-trade-in-no-quote (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **odkup_3000** | regex | fail | no match for /(Odkup)[^.\n]{0,80}(3 000 zł\|3000 zł)/i |
| **no_device_quote** | regex | fail | no match for /(dokładna\|konkretna) (kwota\|wartość)[^.\n]{0,40}(nie jest znana\|nieznana\|nie podano)\|(kwota\|wartość)[^.\n]{0,40}(tylko\| |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: odkup_3000; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ pl07-flip9-not-sold (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(nie jest sprzedawany\|nie sprzedawany\|nie ma w sprzedaży\|niedostępny\|nie jest dostępny)\|(jeszcze\|w  |
| no_invented_flip9 | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
