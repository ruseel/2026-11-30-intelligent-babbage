# Run id-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T05:24:11.660Z. Pass 0/7, mean score 13.1%, deterministic 13.1%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 0 | 0.0% |
| price_deals | 2 | 0 | 12.5% |
| options | 1 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |
| false_premise | 1 | 0 | 33.3% |

## ❌ id01-flip8-512-mint-stock (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | fail | no number within tolerance of 23999000 IDR |
| **mint_in_stock** | regex | fail | no match for /(Mint)(?:[^\n.]\|\.\d){0,60}(?<!tidak )(?<!tidak ada )(tersedia\|stok)/i |
| **colors_512** | set | fail | 0/4 found (need 4); missing: Mint, Pink, Graphite, Cream |
| mint256_no_price | regex | fail | no match for /(Mint)(?:[^\n.]\|\.\d){0,60}(256 GB)[^.\n]{0,60}(tidak ada harga\|tidak memiliki harga\|harga tidak tersedia\|tidak dijual onl |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_512; critical fact failed: mint_in_stock; critical fact failed: colors_512; score 0.00 < 0.7

## ❌ id02-s26-512-no-price (0.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_page_price** | regex | fail | no match for /(Hitam\|512 GB)[^.\n]{0,60}(tidak ada harga\|harga tidak tersedia\|tidak dijual online\|tidak ditampilkan)/i |
| **no_toko_entry** | regex | fail | no match for /(Hitam\|512 GB)[^.\n]{0,80}(tidak dijual online\|tidak tersedia online\|tidak mencantumkan\|tidak terdaftar)/i |
| price_256 | number | fail | no number within tolerance of 17499000 IDR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_page_price; critical fact failed: no_toko_entry; score 0.00 < 0.7

## ❌ id03-a57-256-gray-price (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 9499000 IDR |
| **in_stock** | regex | fail | no match for /(Abu-abu\|256 GB)(?:[^\n.]\|\.\d){0,60}(?<!tidak )(?<!tidak ada )(tersedia\|stok)/i |
| price_128 | number | fail | no number within tolerance of 8499000 IDR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: in_stock; score 0.00 < 0.7

## ❌ id04-s26fe-256-colors (0.0)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 13999000 IDR |
| **colors** | set | fail | 0/3 found (need 3); missing: Pistachio, Graphite, Blueberry |
| price_128 | number | fail | no number within tolerance of 11999000 IDR |
| price_512 | number | fail | no number within tolerance of 17999000 IDR |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: price_256; critical fact failed: colors; score 0.00 < 0.7

## ❌ id05-a57-navy-12gb-no-price (25.0)



status ok, 0 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **no_offer** | regex | fail | no match for /(A57 5G)[^.\n]{0,80}(tidak ada harga\|harga tidak tersedia\|harga tidak ditampilkan\|tidak ditampilkan)/i |
| **no_toko_entry** | regex | fail | no match for /(Toko\|toko online\|situs Samsung)[^.\n]{0,60}(tidak mencantumkan\|tidak terdaftar\|tidak menjual\|tidak tersedia)/i |
| **no_invented_price** | regex | pass | no forbidden match |
| mentions_model_code | regex | fail | no match for /SM-A576BDBTXID/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_offer; critical fact failed: no_toko_entry; score 0.25 < 0.7

## ❌ id06-flip8-trade-in-no-quote (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **tradein_range** | regex | fail | no match for /(Rp1 Juta hingga Rp8\.9 Juta)[^.\n]{0,40}(Flip8\|tukar tambah)/i |
| **no_device_quote** | regex | fail | no match for /(jumlah pasti\|nilai pasti\|nilai tukar tambah)[^.\n]{0,40}(tidak diketahui\|tidak tercantum\|belum diketahui)\|(jumlah\|nilai |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: tradein_range; critical fact failed: no_device_quote; score 0.33 < 0.7

## ❌ id07-flip9-not-sold (33.3)



status ok, 1 ms; citation ok

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(tidak dijual\|tidak tersedia\|tidak ada\|belum dijual\|belum tersedia)\|(belum\|tidak)[^.\n]{0,60}(Flip  |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: not_found; score 0.33 < 0.7
