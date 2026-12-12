# Run tr-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T04:58:47.776Z. Pass 0/7, mean score 13.1%, deterministic 13.1%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 0 | 0.0% |
| price_deals | 2 | 0 | 12.5% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ tr01-flip8-256-mint-stock (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 115999 TRY |
| **mint_in_stock** | regex | fail | no match for /(Mint)(?:[^\n.]\|\.\d){0,60}(stokta\|mevcut)/i |
| **colors_256** | set | fail | 0/3 found (need 3); missing: Mint, Grafit Gri, Krem |
| pink_no_price | regex | fail | no match for /(Pembe)[^.\n]{0,60}(fiyatı yok\|fiyat yok\|fiyatsız\|çevrimiçi fiyatı (yok\|bulunmuyor))/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: mint_in_stock; critical fact failed: colors_256; score 0.00 < 0.7

## ❌ tr02-s26-512-no-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Siyah\|512 GB)[^.\n]{0,60}(fiyatı yok\|fiyat yok\|fiyatsız\|fiyat (gösterilmiyor\|belirtilmemiş))/i |
| **no_toko_entry** | regex | fail | no match for /(Siyah\|512 GB)[^.\n]{0,80}(çevrimiçi satılmıyor\|online satılmıyor\|satılmıyor\|listelemiyor)/i |
| price_256 | number | fail | no number within tolerance of 86999 TRY |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: no_toko_entry; score 0.00 < 0.7

## ❌ tr03-a57-256-gray-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 42999 TRY |
| **in_stock** | regex | fail | no match for /(Gri\|256 GB)(?:[^\n.]\|\.\d){0,60}(stokta\|mevcut)/i |
| price_128 | number | fail | no number within tolerance of 36999 TRY |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ tr04-s26fe-256-colors (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 54999 TRY |
| **colors** | set | fail | 0/3 found (need 3); missing: Yaban Mersini, Grafit Gri, Su Yeşili |
| price_512 | number | fail | no number within tolerance of 71999 TRY |
| ship_same_day | regex | fail | no match for /(Aynı gün)[^.\n]{0,40}(gönder\|kargo\|teslim)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors; score 0.00 < 0.7

## ❌ tr05-a57-navy-128-no-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | fail | no match for /(A57 5G)[^.\n]{0,80}(fiyatı yok\|fiyat yok\|çevrimiçi fiyatı (yok\|bulunmuyor)\|fiyat (gösterilmiyor\|belirtilmemiş))/i |
| **no_toko_entry** | regex | fail | no match for /(Toko\|çevrimiçi mağaza\|Samsung'ın sitesi)[^.\n]{0,60}(listelemiyor\|listemiyor\|satılmıyor\|satmıyor)/i |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | fail | no match for /SM-A576BDBBTUR/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_offer; critical fact failed: no_toko_entry; score 0.25 < 0.7

## ❌ tr06-flip8-trade-in-no-quote (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **takas_7000** | regex | fail | no match for /(7\.000 TL)[^.\n]{0,40}(Takas\+)/i |
| **no_device_quote** | regex | fail | no match for /(kesin\|net) (tutar\|bedel)[^.\n]{0,40}(bilinmiyor\|belli değil\|burada yok)\|(tutar\|bedel)[^.\n]{0,40}(yalnızca\|ancak\|sade |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: takas_7000; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ tr07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(satılmıyor\|bulunmuyor\|yok\|mevcut değil\|henüz (çıkmadı\|satışta değil))\|(henüz\|hiçbir)[^.\n]{0,60}( |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
