# Run at-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T06:36:03.531Z. Pass 0/7, mean score 17.9%, deterministic 17.9%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 3 | 0 | 19.4% |
| price_deals | 1 | 0 | 0.0% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ at01-flip8-256-mint-stock (0.0)



status ok, 5 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 1299 EUR |
| **promo_256** | number | fail | no number within tolerance of 1099 EUR |
| **mint_in_stock** | regex | fail | no match for /(Mint)(?:[^\n.]\|\.\d){0,60}(?<!nicht )(auf Lager\|verfügbar)/i |
| **colors_256** | set | fail | 0/4 found (need 4); missing: Mint, Pink, Graphite, Cream |
| price_512 | number | fail | no number within tolerance of 1499 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: promo_256; critical fact failed: mint_in_stock; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ at02-s26plus-256-no-price (25.0)



status ok, 11 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(S26\+\|256 GB)[^.\n]{0,60}(kein Preis\|keinen Preis\|Preis (nicht angegeben\|fehlt))/i |
| **toko_stub** | regex | fail | no match for /(S26\+\|256 GB)[^.\n]{0,80}(Skelett-Eintrag\|kein(en)? Online-Preis\|nicht[^.\n]{0,30}(online )?bestellbar\|nicht (online )?zu |
| **no_invented_price** | regex | pass | no forbidden match |
| price_256 | number | fail | no number within tolerance of 1099 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: toko_stub; score 0.25 < 0.7

## ❌ at03-a57-256-gray-price (0.0)



status ok, 12 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 659 EUR |
| **promo_256** | number | fail | no number within tolerance of 549 EUR |
| **gray_in_stock** | regex | fail | no match for /(Awesome Gray\|Grau)(?:[^\n.]\|\.\d){0,60}(?<!nicht )(auf Lager\|verfügbar)/i |
| price_128 | number | fail | no number within tolerance of 579 EUR |
| colors_256 | set | fail | 0/2 found (need 2); missing: Awesome Gray, Awesome Lilac |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: promo_256; critical fact failed: gray_in_stock; score 0.00 < 0.7

## ❌ at04-s26fe-256-colors (0.0)



status ok, 14 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 899 EUR |
| **promo_256** | number | fail | no number within tolerance of 819 EUR |
| **colors_256** | set | fail | 0/2 found (need 2); missing: Graphite, Blueberry |
| **fe256_out_of_stock** | regex | fail | no match for /(S26 FE 256 GB\|256 GB)[^.\n]{0,60}(ausverkauft\|nicht auf Lager\|nicht verfügbar)/i |
| price_128 | number | fail | found $799 but not labelled by any of [€, EUR, euro] |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: promo_256; critical fact failed: colors_256; critical fact failed: fe256_out_of_stock; score 0.00 < 0.7

## ❌ at05-a17-no-online-price (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_online_price** | regex | fail | no match for /(kein(e\|en)? (Online-?\|Shop-?)?(Preis\|Kaufoption\|Bestelloption\|Bestellmöglichkeit)\|ohne Preis\|(nicht\|kein)[^.\n]{0,60} |
| **toko_stub** | regex | fail | no match for /(A17 5G\|Galaxy A17)[^.\n]{0,60}(kein(en)? Online-Preis\|nicht (online )?bestellbar\|nicht (online )?zu kaufen)/i |
| **no_invented_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_online_price; critical fact failed: toko_stub; score 0.33 < 0.7

## ❌ at06-flip8-trade-in-no-quote (33.3)



status ok, 3 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_tradein_amount** | regex | fail | no match for /(kein(en)? (Trade-in\|Eintausch\|Inzahlungnahme)[^.\n]{0,40}(Betrag\|Angabe)\|(Trade-in\|Eintausch\|Inzahlungnahme)[^.\n]{0,60 |
| **no_device_quote** | regex | fail | no match for /(genauer\|fester) (Betrag\|Wert)[^.\n]{0,40}(nicht bekannt\|nicht ermittelbar\|hier nicht)\|(Betrag\|Wert)[^.\n]{0,40}(nur\|er |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_tradein_amount; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ at07-flip9-not-sold (33.3)



status ok, 3 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(wird nicht verkauft\|nicht verkauft\|nicht erhältlich\|gibt es nicht\|noch nicht (erschienen\|zu kaufen) |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
