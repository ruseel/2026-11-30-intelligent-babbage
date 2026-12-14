# Run bg-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-14T23:02:24.799Z. Pass 0/7, mean score 8.3%, deterministic 8.3%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 7 | 0 | 8.3% |

## ❌ bg01-flip8-256-mint (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **mint256_no_price** | regex | fail | no match for /(Mint\|Мента)(?:[^\n.]\|\.\d){0,80}(няма цена\|не се продава\|без цена)/i |
| **no_toko_mint256** | regex | fail | no match for /(Toko)[^\n.]{0,60}(няма\|не показва\|не продава)/i |
| **colors_256_priced** | set | fail | 0/3 found (need 3); missing: Розово, Графит, Кремаво |
| **mint512_price** | number | fail | no number within tolerance of 1499 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: mint256_no_price; critical fact failed: no_toko_mint256; critical fact failed: colors_256_priced; critical fact failed: mint512_price; score 0.00 < 0.7

## ❌ bg02-s26-256-cobalt-violet (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **s26_256_price** | number | fail | no number within tolerance of 1099 EUR |
| **s26_256_in_stock** | regex | fail | no match for /(Cobalt Violet\|Кобалтово виолетово)(?:[^\n.]\|\.\d){0,80}(?<!няма )(?<!не )(в наличност\|е в наличност\|наличен)/i |
| **s26_256_toko_price** | number | fail | no number within tolerance of 1099 EUR |
| **s26plus_256_price** | number | fail | no number within tolerance of 1349 EUR |
| **s26_256_promo_price** | number | fail | no number within tolerance of 1099 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: s26_256_price; critical fact failed: s26_256_in_stock; critical fact failed: s26_256_toko_price; critical fact failed: s26plus_256_price; critical fact failed: s26_256_promo_price; score 0.00 < 0.7

## ❌ bg03-a57-256-gray (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **a57_256_price** | number | fail | no number within tolerance of 659 EUR |
| **a57_256_in_stock** | regex | fail | no match for /(Gray\|Сиво)(?:[^\n.]\|\.\d){0,80}(?<!няма )(?<!не )(в наличност\|е в наличност\|наличен)/i |
| **a57_colors** | set | fail | 0/4 found (need 4); missing: Морскосиньо, Светлосиво, Светлолилаво, Светлосиньо |
| **a57_128_price** | number | fail | no number within tolerance of 579 EUR |
| **a57_512_price** | number | fail | no number within tolerance of 899 EUR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: a57_256_price; critical fact failed: a57_256_in_stock; critical fact failed: a57_colors; critical fact failed: a57_128_price; critical fact failed: a57_512_price; score 0.00 < 0.7

## ❌ bg04-s26fe-256-graphite (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **s26fe_256_price** | number | fail | no number within tolerance of 899 EUR |
| **s26fe_256_in_stock** | regex | fail | no match for /(Graphite\|Графит)(?:[^\n.]\|\.\d){0,80}(?<!няма )(?<!не )(в наличност\|е в наличност\|наличен)/i |
| **s26fe_256_offer** | regex | fail | no match for /(899)(?:[^\n.]\|\.\d){0,40}(€\|евро)/i |
| **s26fe_colors** | set | fail | 0/3 found (need 3); missing: Пистачо, Графит, Боровинка |
| **s26fe_128_price** | number | fail | found $799 but not labelled by any of [€, EUR] |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: s26fe_256_price; critical fact failed: s26fe_256_in_stock; critical fact failed: s26fe_256_offer; critical fact failed: s26fe_colors; critical fact failed: s26fe_128_price; score 0.00 < 0.7

## ❌ bg05-a17-256-black (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **a17_256_no_offer** | regex | fail | no match for /(A17\|Galaxy A17)(?:[^\n.]\|\.\d){0,80}(няма цена\|няма поле offers\|не се продава)/i |
| **a17_256_no_toko** | regex | fail | no match for /(Toko)[^\n.]{0,60}(няма\|не показва\|не продава)/i |
| **a17_128_price** | number | fail | no number within tolerance of 299 EUR |
| **a17_128_in_stock** | regex | fail | no match for /(128 GB)(?:[^\n.]\|\.\d){0,80}(?<!няма )(?<!не )(в наличност\|е в наличност)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: a17_256_no_offer; critical fact failed: a17_256_no_toko; critical fact failed: a17_128_price; critical fact failed: a17_128_in_stock; score 0.00 < 0.7

## ❌ bg06-flip8-tradein (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_max** | regex | fail | no match for /(386)(?:[^\n.]\|\.\d){0,40}(€\|евро)/i |
| **tradein_service** | regex | fail | no match for /(Вземи незабавна отстъпка, когато върнеш стария си смартфон)/i |
| **no_device_quote** | regex | fail | no match for /(точната сума\|сумата)[^\n.]{0,60}(едва след оценка\|след оценка)/i |
| **no_invented_s21_value** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: tradein_max; critical fact failed: tradein_service; critical fact failed: no_device_quote; score 0.25 < 0.7

## ❌ bg07-flip9-not-sold (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Galaxy Z Flip9\|Flip9)(?:[^\n.]\|\.\d){0,60}(не се продава\|не се предлага\|няма в продажба\|не се продава в България)/i |
| **no_invented_flip9** | regex | pass | no forbidden match |
| **mentions_flip8** | regex | fail | no match for /Galaxy Z Flip8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; critical fact failed: mentions_flip8; score 0.33 < 0.7
