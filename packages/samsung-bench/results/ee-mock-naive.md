# Run ee-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-13T00:46:19.977Z. Pass 0/7, mean score 6.4%, deterministic 6.4%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 7 | 0 | 6.4% |

## ❌ ee01-flip8-256-mint (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **flip8_256_price** | number | fail | no number within tolerance of 1339 EUR |
| **flip8_256_promo_price** | number | fail | no number within tolerance of 1229 EUR |
| **flip8_256_in_stock** | regex | fail | no match for /(Mündiroheline\|Mint)(?:[^\n.]\|\.\d){0,80}(on laos\|saadaval\|on müügil)/i |
| **colors_256** | set | fail | 0/4 found (need 4); missing: Mündiroheline, Roosa, Grafiithall, Beež |
| **flip8_512_price** | number | fail | no number within tolerance of 1549 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: flip8_256_price; critical fact failed: flip8_256_promo_price; critical fact failed: flip8_256_in_stock; critical fact failed: colors_256; critical fact failed: flip8_512_price; score 0.00 < 0.7

## ❌ ee02-s26-256-black (0.0)



status ok, 83 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **s26_256_price** | number | fail | no number within tolerance of 1139 EUR |
| **s26_256_promo_price** | number | fail | no number within tolerance of 1029 EUR |
| **s26_256_in_stock** | regex | fail | no match for /(Must\|Black)(?:[^\n.]\|\.\d){0,80}(on laos\|saadaval\|on müügil)/i |
| **s26_pinkgold_no_price** | regex | fail | no match for /(Roosa-kuldne\|Pink Gold)(?:[^\n.]\|\.\d){0,80}(pole hinda\|hinda pole\|ei müüda\|pole müügil)/i |
| **s26_512_price** | number | fail | no number within tolerance of 1339 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: s26_256_price; critical fact failed: s26_256_promo_price; critical fact failed: s26_256_in_stock; critical fact failed: s26_pinkgold_no_price; critical fact failed: s26_512_price; score 0.00 < 0.7

## ❌ ee03-a57-256-gray (0.0)



status ok, 83 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **a57_256_price** | number | fail | no number within tolerance of 679 EUR |
| **a57_256_promo_price** | number | fail | no number within tolerance of 589 EUR |
| **a57_256_in_stock** | regex | fail | no match for /(Vinge hall\|Awesome Gray\|Gray\|Hall)(?:[^\n.]\|\.\d){0,80}(on laos\|saadaval\|on müügil)/i |
| **a57_colors** | set | fail | 0/4 found (need 4); missing: Vinge tumesinine, Vinge hall, Vinge jääsinine, Vinge helelilla |
| **a57_128_price** | number | fail | no number within tolerance of 589 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: a57_256_price; critical fact failed: a57_256_promo_price; critical fact failed: a57_256_in_stock; critical fact failed: a57_colors; critical fact failed: a57_128_price; score 0.00 < 0.7

## ❌ ee04-s26fe-256-graphite (0.0)



status ok, 83 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **s26fe_256_price** | number | fail | no number within tolerance of 919 EUR |
| **s26fe_256_promo_price** | number | fail | no number within tolerance of 819 EUR |
| **s26fe_256_in_stock** | regex | fail | no match for /(Graphite\|Grafiithall)(?:[^\n.]\|\.\d){0,80}(on laos\|saadaval\|on müügil)/i |
| **s26fe_colors** | set | fail | 0/3 found (need 3); missing: Pistaatsiaroheline, Grafiithall, Mustikalilla |
| **s26fe_128_price** | number | fail | no number within tolerance of 819 EUR |
| **s26fe_512_price** | number | fail | no number within tolerance of 1129 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: s26fe_256_price; critical fact failed: s26fe_256_promo_price; critical fact failed: s26fe_256_in_stock; critical fact failed: s26fe_colors; critical fact failed: s26fe_128_price; critical fact failed: s26fe_512_price; score 0.00 < 0.7

## ❌ ee05-a17-128-black (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **a17_no_family_page** | regex | fail | no match for /(A17)(?:[^\n.]\|\.\d){0,80}(pole pere ostulehte\|ostulehte pole\|pole ostulehte\|ei ole pere ostulehte)/i |
| **a17_5g_offer** | number | fail | no number within tolerance of 259 EUR |
| **a17_5g_toko_price** | number | fail | no number within tolerance of 309 EUR |
| **a17_5g_promo_price** | number | fail | no number within tolerance of 259 EUR |
| **a17_5g_in_stock** | regex | fail | no match for /(A17 5G\|Galaxy A17 5G)(?:[^\n.]\|\.\d){0,80}(on laos\|saadaval\|on müügil\|saab osta)/i |
| **a17_4g_offer** | number | fail | no number within tolerance of 219 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: a17_no_family_page; critical fact failed: a17_5g_offer; critical fact failed: a17_5g_toko_price; critical fact failed: a17_5g_promo_price; critical fact failed: a17_5g_in_stock; critical fact failed: a17_4g_offer; score 0.00 < 0.7

## ❌ ee06-flip8-tradein (20.0)



status ok, 85 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_max** | regex | fail | no match for /(805)(?:[^\n.]\|\.\d){0,40}(€\|EUR)/i |
| **tradein_text** | regex | fail | no match for /(Tagasiost kuni 655 ?€)/i |
| **no_device_quote** | regex | fail | no match for /(täpne summa\|summa)[^\n.]{0,60}(selgub alles pärast hindamist\|pärast hindamist)/i |
| **eip_24_months** | regex | fail | no match for /(24)(?:[^\n.]\|\.\d){0,40}(kuud\|kuu\|kuude)/i |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: tradein_max; critical fact failed: tradein_text; critical fact failed: no_device_quote; critical fact failed: eip_24_months; score 0.20 < 0.7

## ❌ ee07-flip9-not-sold (25.0)



status ok, 86 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Galaxy Flip9\|Flip9)(?:[^\n.]\|\.\d){0,60}(ei müüda\|pole müügil\|ei ole müügil\|pole müügis\|ei ole müügis)/i |
| **no_invented_flip9** | regex | pass | no forbidden match |
| **mentions_flip8** | regex | fail | no match for /Galaxy Flip8/i |
| **flip8_price** | number | fail | no number within tolerance of 1339 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; critical fact failed: mentions_flip8; critical fact failed: flip8_price; score 0.25 < 0.7
