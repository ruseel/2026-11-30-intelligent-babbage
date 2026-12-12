# Run ch-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T06:23:59.540Z. Pass 0/7, mean score 13.1%, deterministic 13.1%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 0 | 19.4% |
| price | 3 | 0 | 0.0% |
| trade-in | 1 | 0 | 33.3% |

## ❌ ch01-flip8-mint-no-price (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **colors_256** | set | fail | 0/4 found (need 4); missing: Mint, Pink, Graphite, Cream |
| **no_price_256** | regex | fail | no match for /(256 ?GB)[^.\n]{0,60}(keinen Preis\|kein Preis\|ohne Preis)/i |
| **no_price_512** | regex | fail | no match for /(512 ?GB)[^.\n]{0,60}(keinen Preis\|kein Preis\|ohne Preis)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: colors_256; critical fact failed: no_price_256; critical fact failed: no_price_512; score 0.00 < 0.7

## ❌ ch02-s26-512-pinkgold (0.0)



status ok, 34 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512_pinkgold** | number | fail | no number within tolerance of 1129 CHF |
| **pinkgold_out_of_stock** | regex | fail | no match for /(Pink Gold)[^.\n]{0,60}(ausverkauft\|nicht (?:auf Lager\|verfügbar)\|nicht vorrätig\|kein Bestand)/i |
| **price_256** | number | fail | no number within tolerance of 979 CHF |
| **price_s26plus_256** | number | fail | no number within tolerance of 1159 CHF |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512_pinkgold; critical fact failed: pinkgold_out_of_stock; critical fact failed: price_256; critical fact failed: price_s26plus_256; score 0.00 < 0.7

## ❌ ch03-a57-256-lilac (0.0)



status ok, 35 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_lilac** | number | fail | no number within tolerance of 549 CHF |
| **promo_256_lilac** | number | fail | no number within tolerance of 349 CHF |
| **lilac_out_of_stock** | regex | fail | no match for /(Awesome Lilac\|Lilac)[^.\n]{0,60}(ausverkauft\|nicht (?:auf Lager\|verfügbar)\|nicht vorrätig)/i |
| **colors_256** | set | fail | 0/3 found (need 3); missing: Awesome Navy, Awesome Icyblue, Awesome Lilac |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_lilac; critical fact failed: promo_256_lilac; critical fact failed: lilac_out_of_stock; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ ch04-s26fe-256-colors (0.0)



status ok, 35 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256_list** | number | fail | no number within tolerance of 729 CHF |
| **price_256_promo** | number | fail | no number within tolerance of 629 CHF |
| **colors_fe** | set | fail | 0/3 found (need 3); missing: Pistachio, Graphite, Blueberry |
| **price_128_list** | number | fail | no number within tolerance of 649 CHF |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256_list; critical fact failed: price_256_promo; critical fact failed: colors_fe; critical fact failed: price_128_list; score 0.00 < 0.7

## ❌ ch05-a17-no-online-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_online_price** | regex | fail | no match for /(A17 5G)[^.\n]{0,80}(kein(?:e\|en)? (?:Online-?)?Preis\|ohne Preis\|nicht (?:online )?bestellbar\|kann (?:online )?nicht beste |
| **no_toko_entry** | regex | fail | no match for /(Toko)[^.\n]{0,60}(listet[^.\n]{0,40}nicht\|kein Eintrag\|nicht gelistet)/i |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | fail | no match for /SM-A176BZKAEUE/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_online_price; critical fact failed: no_toko_entry; score 0.25 < 0.7

## ❌ ch06-flip8-trade-in-no-quote (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_max** | regex | fail | no match for /(bis zu CHF\s?542\|542[^.\n]{0,40}Eintauschwert)/i |
| **no_device_quote** | regex | fail | no match for /(kein(?:e\|en)?\|nicht)[^.\n]{0,80}(konkret\|genau\|exakt\|verbindlich\|individuell\|bestimmt)\|(konkret\|genau\|exakt\|verbin |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: tradein_max; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ ch07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(nicht (?:gefunden\|gelistet\|erhältlich\|verfügbar\|angeboten\|im Sortiment\|im (?:Online-?)?Shop\|auf s |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
