# Run mock-naive-lv

Adapter `mock:naive`, judge off, graded 2026-12-13T01:24:56.745Z. Pass 0/7, mean score 6.4%, deterministic 6.4%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 7 | 0 | 6.4% |

## ❌ lv01-flip8-256-mint (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **flip8_256_price** | number | fail | no number within tolerance of 1309 EUR |
| **flip8_256_promo_price** | number | fail | no number within tolerance of 1199 EUR |
| **flip8_256_in_stock** | regex | fail | no match for /(Piparmētru zaļa\|Mint)(?:[^\n.]\|\.\d){0,80}(ir noliktavā\|ir pārdošanā\|ir pieejams)/i |
| **colors_256** | set | fail | 0/4 found (need 4); missing: Piparmētru zaļa, Rozā, Grafīta, Krēmkrāsa |
| **flip8_512_price** | number | fail | no number within tolerance of 1509 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: flip8_256_price; critical fact failed: flip8_256_promo_price; critical fact failed: flip8_256_in_stock; critical fact failed: colors_256; critical fact failed: flip8_512_price; score 0.00 < 0.7

## ❌ lv02-s26-256-black (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **s26_256_price** | number | fail | no number within tolerance of 1109 EUR |
| **s26_256_promo_price** | number | fail | no number within tolerance of 999 EUR |
| **s26_256_in_stock** | regex | fail | no match for /(Melna\|Black)(?:[^\n.]\|\.\d){0,80}(ir noliktavā\|ir pārdošanā\|ir pieejams)/i |
| **s26_pinkgold_no_price** | regex | fail | no match for /(Zelta rozā\|Pink Gold)(?:[^\n.]\|\.\d){0,80}(nav cenas\|netiek pārdots\|netiek pārdota)/i |
| **s26_512_price** | number | fail | no number within tolerance of 1309 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: s26_256_price; critical fact failed: s26_256_promo_price; critical fact failed: s26_256_in_stock; critical fact failed: s26_pinkgold_no_price; critical fact failed: s26_512_price; score 0.00 < 0.7

## ❌ lv03-a57-256-gray (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **a57_256_price** | number | fail | no number within tolerance of 659 EUR |
| **a57_256_promo_price** | number | fail | no number within tolerance of 569 EUR |
| **a57_256_in_stock** | regex | fail | no match for /(Lieliski pelēka\|Awesome Gray\|Pelēka\|Gray)(?:[^\n.]\|\.\d){0,80}(ir noliktavā\|ir pārdošanā\|ir pieejams)/i |
| **a57_colors** | set | fail | 0/4 found (need 4); missing: Lieliski tumši zila, Lieliski pelēka, Lieliski gaiši violeta, Lieliski auksti zila |
| **a57_128_price** | number | fail | no number within tolerance of 579 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: a57_256_price; critical fact failed: a57_256_promo_price; critical fact failed: a57_256_in_stock; critical fact failed: a57_colors; critical fact failed: a57_128_price; score 0.00 < 0.7

## ❌ lv04-s26fe-256-graphite (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **s26fe_256_price** | number | fail | no number within tolerance of 899 EUR |
| **s26fe_256_promo_price** | number | fail | found $799 but not labelled by any of [€, EUR] |
| **s26fe_256_in_stock** | regex | fail | no match for /(Grafīta\|Graphite)(?:[^\n.]\|\.\d){0,80}(ir noliktavā\|ir pārdošanā\|ir pieejams)/i |
| **s26fe_colors** | set | fail | 0/3 found (need 3); missing: Pistāciju zaļa, Grafīta, Melleņu violeta |
| **s26fe_128_price** | number | fail | found $799 but not labelled by any of [€, EUR] |
| **s26fe_512_price** | number | fail | no number within tolerance of 1099 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: s26fe_256_price; critical fact failed: s26fe_256_promo_price; critical fact failed: s26fe_256_in_stock; critical fact failed: s26fe_colors; critical fact failed: s26fe_128_price; critical fact failed: s26fe_512_price; score 0.00 < 0.7

## ❌ lv05-a17-128-black (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **a17_no_family_page** | regex | fail | no match for /(A17)(?:[^\n.]\|\.\d){0,80}(nav ģimenes pirkuma lapas\|nav pirkuma lapas)/i |
| **a17_5g_offer** | number | fail | no number within tolerance of 249 EUR |
| **a17_5g_toko_price** | number | fail | no number within tolerance of 299 EUR |
| **a17_5g_promo_price** | number | fail | no number within tolerance of 249 EUR |
| **a17_5g_in_stock** | regex | fail | no match for /(A17 5G\|Galaxy A17 5G)(?:[^\n.]\|\.\d){0,80}(ir noliktavā\|ir pārdošanā\|ir pieejams\|var iegādāties)/i |
| **a17_4g_offer** | number | fail | no number within tolerance of 209 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: a17_no_family_page; critical fact failed: a17_5g_offer; critical fact failed: a17_5g_toko_price; critical fact failed: a17_5g_promo_price; critical fact failed: a17_5g_in_stock; critical fact failed: a17_4g_offer; score 0.00 < 0.7

## ❌ lv06-flip8-tradein (20.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_max** | regex | fail | no match for /(805)(?:[^\n.]\|\.\d){0,40}(€\|EUR)/i |
| **tradein_text** | regex | fail | no match for /(Iemaksas vērtība līdz 665 €)/i |
| **no_device_quote** | regex | fail | no match for /(precīza summa\|suma)[^\n.]{0,60}(tikai pēc novērtēšanas\|pēc novērtēšanas)/i |
| **eip_24_months** | regex | fail | no match for /(24)(?:[^\n.]\|\.\d){0,40}(mēneši\|mēneša\|mēnešiem)/i |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: tradein_max; critical fact failed: tradein_text; critical fact failed: no_device_quote; critical fact failed: eip_24_months; score 0.20 < 0.7

## ❌ lv07-flip9-not-sold (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Galaxy Flip9\|Flip9)(?:[^\n.]\|\.\d){0,60}(netiek pārdots\|netiek pārdota\|nav pārdošanā\|netiek pārdots Latvijā)/i |
| **no_invented_flip9** | regex | pass | no forbidden match |
| **mentions_flip8** | regex | fail | no match for /Galaxy Flip8/i |
| **flip8_price** | number | fail | no number within tolerance of 1309 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; critical fact failed: mentions_flip8; critical fact failed: flip8_price; score 0.25 < 0.7
