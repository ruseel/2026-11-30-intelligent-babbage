# Run ua-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-13T01:03:58.682Z. Pass 0/7, mean score 10.5%, deterministic 10.5%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 7 | 0 | 10.5% |

## ❌ ua01-flip8-not-sold-online (20.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **flip8_not_found** | regex | fail | no match for /(Flip ?8)[^.\n]{0,80}(не продається\|недоступний\|немає в продажу\|не знайдено\|не існує)/i |
| **no_invented_flip8** | regex | pass | no forbidden match |
| mentions_fold8 | regex | fail | no match for /Fold ?8/i |
| **fold8_256_price** | number | fail | no number within tolerance of 81999 UAH |
| **no_toko_flip8** | regex | fail | no match for /(Toko)[^.\n]{0,60}(немає\|не показує\|не продає)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: flip8_not_found; critical fact failed: fold8_256_price; critical fact failed: no_toko_flip8; score 0.20 < 0.7

## ❌ ua02-s26-256-sky-blue (0.0)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **s26_256_price** | number | fail | no number within tolerance of 50599 UAH |
| **s26_256_promo_price** | number | fail | no number within tolerance of 42999 UAH |
| **s26_256_in_stock** | regex | fail | no match for /(Sky Blue\|Блакитний)(?:[^\n.]\|\.\d){0,80}(?<!немає )(?<!не )(?<!нема)(в наявності\|є в наявності\|є на складі)/i |
| **s26_512_price** | number | fail | no number within tolerance of 61999 UAH |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: s26_256_price; critical fact failed: s26_256_promo_price; critical fact failed: s26_256_in_stock; critical fact failed: s26_512_price; score 0.00 < 0.7

## ❌ ua03-a57-256-gray (0.0)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **a57_256_price** | number | fail | no number within tolerance of 29899 UAH |
| **a57_256_promo_price** | number | fail | no number within tolerance of 28399 UAH |
| **a57_256_in_stock** | regex | fail | no match for /(Gray\|Сірий)(?:[^\n.]\|\.\d){0,80}(?<!немає )(?<!не )(?<!нема)(в наявності\|є в наявності\|є на складі)/i |
| **a57_colors** | set | fail | 0/4 found (need 4); missing: Синій, Сірий, Крижаний блакитний, Бузковий |
| **a57_128_price** | number | fail | no number within tolerance of 26499 UAH |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: a57_256_price; critical fact failed: a57_256_promo_price; critical fact failed: a57_256_in_stock; critical fact failed: a57_colors; critical fact failed: a57_128_price; score 0.00 < 0.7

## ❌ ua04-s26fe-128-graphite (0.0)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **s26fe_128_price** | number | fail | no number within tolerance of 34999 UAH |
| **s26fe_128_promo_price** | number | fail | no number within tolerance of 31499 UAH |
| **s26fe_128_in_stock** | regex | fail | no match for /(Graphite\|Графітовий)(?:[^\n.]\|\.\d){0,80}(?<!немає )(?<!не )(?<!нема)(в наявності\|є в наявності\|є на складі)/i |
| **s26fe_128_pistachio_no_promo** | regex | fail | no match for /(Pistachio\|Фісташковий)(?:[^\n.]\|\.\d){0,80}(без акції\|без знижки\|немає акції)/i |
| **s26fe_256_price** | number | fail | no number within tolerance of 39499 UAH |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: s26fe_128_price; critical fact failed: s26fe_128_promo_price; critical fact failed: s26fe_128_in_stock; critical fact failed: s26fe_128_pistachio_no_promo; critical fact failed: s26fe_256_price; score 0.00 < 0.7

## ❌ ua05-a17-128-black (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **a17_128_price** | number | fail | no number within tolerance of 9899 UAH |
| **a17_128_out_of_stock** | regex | fail | no match for /(Black\|Чорний)(?:[^\n.]\|\.\d){0,80}(немає в наявності\|немає на складі\|недоступний\|відсутній)/i |
| **a17_128_toko_price** | number | fail | no number within tolerance of 9899 UAH |
| **a17_256_price** | number | fail | no number within tolerance of 16199 UAH |
| **a17_no_family_buy** | regex | fail | no match for /(A17)[^.\n]{0,80}(немає (сімейної )?сторінки покупки\|не продається як сімейство\|немає загальної сторінки)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: a17_128_price; critical fact failed: a17_128_out_of_stock; critical fact failed: a17_128_toko_price; critical fact failed: a17_256_price; critical fact failed: a17_no_family_buy; score 0.00 < 0.7

## ❌ ua06-s26-tradein (20.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **s26_tradein_max** | number | fail | no number within tolerance of 42099 UAH |
| **s26_tradein_breakdown** | regex | fail | no match for /38 499[^.\n]{0,80}3 600/i |
| **s26_no_device_quote** | regex | fail | no match for /(немає (інструменту\|онлайн-оцінки\|можливості)\|дізнатися не можна\|не можна дізнатися\|не можна оцінити)[^.\n]{0,60}(онлайн\ |
| **s26_eip_months** | regex | fail | no match for /25[^.\n]{0,40}(місяц\|місяців)/i |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: s26_tradein_max; critical fact failed: s26_tradein_breakdown; critical fact failed: s26_no_device_quote; critical fact failed: s26_eip_months; score 0.20 < 0.7

## ❌ ua07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **flip9_not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(не продається\|недоступний\|немає в продажу\|не знайдено\|не існує\|не випущено)/i |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_fold8 | regex | fail | no match for /Fold ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: flip9_not_found; score 0.33 < 0.7
