# Run se-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T06:13:44.235Z. Pass 0/7, mean score 13.1%, deterministic 13.1%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 0 | 0.0% |
| price_deals | 2 | 0 | 12.5% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ se01-flip8-256-mint-stock (0.0)



status ok, 77 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 15490 SEK |
| **mint_in_stock** | regex | fail | no match for /(Mint)(?:[^\n.]\|\.\d){0,60}finns i lager/i |
| **colors_256** | set | fail | 0/4 found (need 4); missing: Mint, Graphite, Cream, Pink |
| **cream_out_of_stock** | regex | fail | no match for /(Cream)(?:[^\n.]\|\.\d){0,60}(finns inte i lager\|slut i lager\|ej i lager)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: mint_in_stock; critical fact failed: colors_256; critical fact failed: cream_out_of_stock; score 0.00 < 0.7

## ❌ se02-s26-pink-gold-no-price (0.0)



status ok, 6 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Pink Gold)[^\n.]{0,60}(inget pris\|saknar pris\|finns inget pris\|visas inget pris\|inget onlinepris)/i |
| **no_toko_entry** | regex | fail | no match for /(Pink Gold)[^\n.]{0,80}(säljs inte\|finns inte\|listas inte\|går inte att köpa online)/i |
| price_256 | number | fail | no number within tolerance of 12990 SEK |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: no_toko_entry; score 0.00 < 0.7

## ❌ se03-a57-256-gray-price (0.0)



status ok, 11 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 7490 SEK |
| **in_stock** | regex | fail | no match for /(Awesome Gray\|256 GB)(?:[^\n.]\|\.\d){0,60}finns i lager/i |
| price_128 | number | fail | no number within tolerance of 6490 SEK |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ se04-s26fe-256-colors (0.0)



status ok, 81 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **promo_256** | number | fail | no number within tolerance of 8690 SEK |
| list_256 | number | fail | no number within tolerance of 10690 SEK |
| **colors** | set | fail | 0/3 found (need 3); missing: Pistachio, Graphite, Blueberry |
| promo_128 | number | fail | no number within tolerance of 7490 SEK |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: promo_256; critical fact failed: colors; score 0.00 < 0.7

## ❌ se05-a17-256-no-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | fail | no match for /(A17 5G)[^\n.]{0,80}(inget pris\|saknar pris\|finns inget pris\|inget onlinepris)/i |
| **no_toko_entry** | regex | fail | no match for /(Toko)[^\n.]{0,60}(listar inte\|listar ingen\|finns inte)/i |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | fail | no match for /SM-A176BZKDEUB/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_offer; critical fact failed: no_toko_entry; score 0.25 < 0.7

## ❌ se06-flip8-trade-in-no-quote (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_9601** | regex | fail | no match for /(9 601 kr)[^\n.]{0,40}(inbyte\|Inbyte)/i |
| **no_device_quote** | regex | fail | no match for /(exakta\|exakt\|precisa\|precis) (belopp\|summa\|värde)[^\n.]{0,40}(okänt\|okänd\|visas inte\|går inte)\|(belopp\|summa\|värde |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: tradein_9601; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ se07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^\n.]{0,80}(säljs inte\|finns inte\|inte ute\|ännu inte\|har inte lanserats)\|(ännu\|inte)[^\n.]{0,60}(Flip ?9)/i |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
