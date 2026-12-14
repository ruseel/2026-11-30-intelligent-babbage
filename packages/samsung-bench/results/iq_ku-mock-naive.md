# Run iq_ku-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-14T07:46:18.715Z. Pass 0/7, mean score 25.0%, deterministic 25.0%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| false_premise | 2 | 0 | 29.2% |
| availability | 3 | 0 | 27.8% |
| price_deals | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |

## ❌ iq_ku01-flip8-not-sold (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?8)[^.\n]{0,80}(نافرۆشرێت\|بەردەست نییە\|نەفرۆشراوە\|پەڕەی کڕینی نییە\|نییە)/i |
| **no_invented_flip8** | regex | pass | no forbidden match |
| mentions_flip7 | regex | fail | no match for /Flip ?7/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7

## ❌ iq_ku02-s26plus-256-cobalt-violet-no-price (25.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(وەنەوشەیی کۆباڵتی\|256 ?GB)[^.\n]{0,60}(نرخی نییە\|نرخەکەی دیار نییە\|نرخ دیاری نەکراوە)/i |
| **toko_unknown** | regex | fail | no match for /Toko[^.\n]{0,40}(هیچ تۆمارێکی\|تۆماری نییە\|تۆمارێکی نییە)/i |
| **no_invented_price** | regex | pass | no forbidden match |
| price_512 | number | fail | no number within tolerance of 2220000 IQD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: toko_unknown; score 0.25 < 0.7

## ❌ iq_ku03-s26-256-black-out-of-stock (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 1885000 IQD |
| **black_out_of_stock** | regex | fail | no match for /(ڕەش)[^.\n]{0,60}(لە کۆگا نەماوە\|نەماوە\|بەردەست نییە)/i |
| **colours_256** | set | fail | 1/6 found (need 6); missing: پەمەیی ئاڵتوونی, سێبەری زیویی, وەنەوشەیی کۆباڵتی, شینی ئاسمانی, سپی |
| promo_512 | number | fail | no number within tolerance of 1435000 IQD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: black_out_of_stock; critical fact failed: colours_256; score 0.00 < 0.7

## ❌ iq_ku04-s26fe-256-no-price (25.0)



status ok, 2 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **colours_256** | set | fail | 0/3 found (need 3); missing: Blueberry, Graphite, Pistachio |
| **no_page_price** | regex | fail | no match for /(S26 FE\|256 ?GB)[^.\n]{0,60}(نرخی نییە\|نرخەکەی دیار نییە\|نرخ دیاری نەکراوە)/i |
| **toko_unknown** | regex | fail | no match for /Toko[^.\n]{0,40}(هیچ تۆمارێکی\|تۆماری نییە\|تۆمارێکی نییە)/i |
| **no_invented_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: colours_256; critical fact failed: no_page_price; critical fact failed: toko_unknown; score 0.25 < 0.7

## ❌ iq_ku05-a57-256-no-price (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_price** | regex | fail | no match for /(A57)[^.\n]{0,60}(نرخی نییە\|نرخەکەی دیار نییە\|نرخ دیاری نەکراوە)/i |
| sku_pages_exist | regex | fail | no match for /پەڕەی (تایبەت\|جیاواز)/i |
| **no_invented_price** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_price; score 0.33 < 0.7

## ❌ iq_ku06-s26-trade-in-no-quote (33.3)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_tradein_text** | regex | fail | no match for /(ئاڵوگۆڕ)[^.\n]{0,60}(پیشان نادرێت\|نرخەکەی دیار نییە\|بەهاکەی دیار نییە\|دیاری نەکراوە)/i |
| **tradein_off** | regex | fail | no match for /(ئامێری ئاڵوگۆڕ\|بەرنامەی ئاڵوگۆڕ)[^.\n]{0,60}(نییە\|کارا نییە\|بەردەست نییە)/i |
| **no_invented_s21** | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_tradein_text; critical fact failed: tradein_off; score 0.33 < 0.7

## ❌ iq_ku07-flip9-not-sold (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(نافرۆشرێت\|بەردەست نییە\|نەفرۆشراوە\|پەڕەی کڕینی نییە\|نییە)/i |
| **no_invented_flip9** | regex | pass | no forbidden match |
| **flip7_price** | number | fail | no number within tolerance of 1570000 IQD |
| **flip7_promo** | number | fail | no number within tolerance of 1230000 IQD |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; critical fact failed: flip7_price; critical fact failed: flip7_promo; score 0.25 < 0.7
