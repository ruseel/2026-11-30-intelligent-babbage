# Run sk-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-14T07:46:17.222Z. Pass 0/7, mean score 6.4%, deterministic 6.4%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 7 | 0 | 6.4% |

## ❌ sk01-flip8-256-mint (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **flip8_256_price** | number | fail | no number within tolerance of 1329 EUR |
| **flip8_256_promo_price** | number | fail | no number within tolerance of 1249 EUR |
| **flip8_256_in_stock** | regex | fail | no match for /(Mint)(?:[^\n.,]\|\.\d){0,80}((?<!nie )je na sklade\|(?<!nie je )na sklade\|dostupná\|dostupný\|v predaji)/i |
| **colors_256** | set | fail | 0/4 found (need 4); missing: Mint, Pink, Graphite, Cream |
| **flip8_512_price** | number | fail | no number within tolerance of 1539 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: flip8_256_price; critical fact failed: flip8_256_promo_price; critical fact failed: flip8_256_in_stock; critical fact failed: colors_256; critical fact failed: flip8_512_price; score 0.00 < 0.7

## ❌ sk02-s26-256-black (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **s26_256_price** | number | fail | no number within tolerance of 1129 EUR |
| **s26_256_promo_price** | number | fail | no number within tolerance of 1069 EUR |
| **s26_256_in_stock** | regex | fail | no match for /(Black)(?:[^\n.,]\|\.\d){0,80}((?<!nie )je na sklade\|(?<!nie je )na sklade\|dostupná\|dostupný\|v predaji)/i |
| **s26_pinkgold_no_price** | regex | fail | no match for /(Pink Gold)(?:[^\n.]\|\.\d){0,80}(nemá cenu\|bez ceny\|nepredáva sa\|nie je v predaji)/i |
| **s26_512_price** | number | fail | no number within tolerance of 1329 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: s26_256_price; critical fact failed: s26_256_promo_price; critical fact failed: s26_256_in_stock; critical fact failed: s26_pinkgold_no_price; critical fact failed: s26_512_price; score 0.00 < 0.7

## ❌ sk03-a57-256-gray (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **a57_256_price** | number | fail | no number within tolerance of 679 EUR |
| **a57_256_promo_price** | number | fail | no number within tolerance of 645 EUR |
| **a57_256_in_stock** | regex | fail | no match for /(Awesome Gray\|Gray)(?:[^\n.,]\|\.\d){0,80}((?<!nie )je na sklade\|(?<!nie je )na sklade\|dostupná\|dostupný\|v predaji)/i |
| **a57_colors** | set | fail | 0/4 found (need 4); missing: Awesome Navy, Awesome Gray, Awesome Icyblue, Awesome Lilac |
| **a57_128_price** | number | fail | no number within tolerance of 589 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: a57_256_price; critical fact failed: a57_256_promo_price; critical fact failed: a57_256_in_stock; critical fact failed: a57_colors; critical fact failed: a57_128_price; score 0.00 < 0.7

## ❌ sk04-s26fe-256-graphite (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **s26fe_256_price** | number | fail | no number within tolerance of 899 EUR |
| **s26fe_256_promo_price** | number | fail | no number within tolerance of 854 EUR |
| **s26fe_256_in_stock** | regex | fail | no match for /(Graphite)(?:[^\n.,]\|\.\d){0,80}((?<!nie )je na sklade\|(?<!nie je )na sklade\|dostupná\|dostupný\|v predaji)/i |
| **s26fe_colors_256** | set | fail | 0/2 found (need 2); missing: Pistachio, Graphite |
| **s26fe_128_price** | number | fail | found $799 but not labelled by any of [€, EUR] |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: s26fe_256_price; critical fact failed: s26fe_256_promo_price; critical fact failed: s26fe_256_in_stock; critical fact failed: s26fe_colors_256; critical fact failed: s26fe_128_price; score 0.00 < 0.7

## ❌ sk05-a17-128-black (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **a17_no_family_page** | regex | fail | no match for /(A17)(?:[^\n.]\|\.\d){0,80}(nemá rodinnú nákupnú stránku\|rodinnú nákupnú stránku nemá\|nemá nákupnú stránku\|nákupnú stránku  |
| **a17_5g_offer** | number | fail | no number within tolerance of 309 EUR |
| **a17_5g_toko_price** | number | fail | no number within tolerance of 309 EUR |
| **a17_5g_no_promo** | regex | fail | no match for /(A17 5G\|Galaxy A17 5G)(?:[^\n.]\|\.\d){0,80}(nemá akčnú cenu\|bez akčnej ceny\|bez zľavy\|nemá zľavu)/i |
| **a17_5g_in_stock** | regex | fail | no match for /(A17 5G\|Galaxy A17 5G)(?:[^\n.,]\|\.\d){0,80}((?<!nie )je na sklade\|(?<!nie je )na sklade\|dá sa kúpiť\|v predaji)/i |
| **a17_lte_no_offer** | regex | fail | no match for /(A17 LTE\|LTE)(?:[^\n.]\|\.\d){0,80}(nemá ponuku\|bez ponuky\|nemá cenu\|bez ceny)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: a17_no_family_page; critical fact failed: a17_5g_offer; critical fact failed: a17_5g_toko_price; critical fact failed: a17_5g_no_promo; critical fact failed: a17_5g_in_stock; critical fact failed: a17_lte_no_offer; score 0.00 < 0.7

## ❌ sk06-flip8-tradein (20.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_max** | regex | fail | no match for /(705)(?:[^\n.]\|\.\d){0,40}(€\|EUR)/i |
| **tradein_text** | regex | fail | no match for /(Odpredaj nám svoje staré zariadenie a ušetri)/i |
| **no_device_quote** | regex | fail | no match for /(presná suma\|suma)[^\n.]{0,60}(dozvie až po ocenení\|až po ocenení\|po ocenení)/i |
| **eip_24_months** | regex | fail | no match for /(24)(?:[^\n.]\|\.\d){0,40}(mesiacov\|mesiace\|mesiac)/i |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: tradein_max; critical fact failed: tradein_text; critical fact failed: no_device_quote; critical fact failed: eip_24_months; score 0.20 < 0.7

## ❌ sk07-flip9-not-sold (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Galaxy Flip9\|Flip9)(?:[^\n.]\|\.\d){0,60}(nepredáva sa\|nie je v predaji\|nepredáva)/i |
| **no_invented_flip9** | regex | pass | no forbidden match |
| **mentions_flip8** | regex | fail | no match for /Galaxy Z Flip8/i |
| **flip8_price** | number | fail | no number within tolerance of 1329 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; critical fact failed: mentions_flip8; critical fact failed: flip8_price; score 0.25 < 0.7
