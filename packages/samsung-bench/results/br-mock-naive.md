# Run br-mock-naive

Adapter `mock:naive`, judge off, graded 2026-12-12T02:04:51.387Z. Pass 0/7, mean score 14.3%, deterministic 14.3%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| availability | 2 | 0 | 16.7% |
| false_premise | 1 | 0 | 33.3% |
| options | 1 | 0 | 0.0% |
| price_deals | 2 | 0 | 0.0% |
| trade_in | 1 | 0 | 33.3% |

## ❌ br01-flip8-512-rosa-stock (0.0)


status ok, 1 ms; citation ok (https://shop.samsung.com/br/galaxy-z-flip8-512gb/p, https://shop.samsung.com/br/api/catalog_system/pub/products/search?fq=productId:12614)

| fact | kind | result | detail |
|---|---|---|---|
| **price_512** | number | fail | no number within tolerance of 10799 BRL |
| **rosa_in_stock** | regex | fail | no match for /(Rosa)(?:[^.\n]|\.\d){0,60}(em estoque|disponível|disponivel|à venda)/i |
| in_stock_512_colors | set | fail | 0/2 found (need 2); missing: Rosa, Verde Menta |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ br02-flip8-256-out-of-stock (33.3)


status ok, 1 ms; citation ok (https://shop.samsung.com/br/galaxy-z-flip8/p, https://shop.samsung.com/br/api/catalog_system/pub/products/search?fq=productId:12616)

| fact | kind | result | detail |
|---|---|---|---|
| **price_256** | number | fail | no number within tolerance of 9199 BRL |
| **all_out_of_stock** | regex | fail | no match for /(256 GB|256GB)(?:[^.\n]|\.\d){0,80}(esgotado|indisponível|indisponivel|sem estoque|fora de estoque)/i |
| no_in_stock_color | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ br03-s26-512-promo-price (0.0)


status ok, 0 ms; citation ok (https://shop.samsung.com/br/galaxy-s26-512gb/p, https://shop.samsung.com/br/api/catalog_system/pub/products/search?fq=productId:11145)

| fact | kind | result | detail |
|---|---|---|---|
| **promo_price** | number | fail | no number within tolerance of 6998.89 BRL |
| list_price | number | fail | no number within tolerance of 9399 BRL |
| pix_price | number | fail | no number within tolerance of 6299 BRL |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ br04-s26fe-256 (0.0)


status ok, 0 ms; citation ok (https://shop.samsung.com/br/galaxy-s26-fe/p, https://shop.samsung.com/br/galaxy-s26-fe-256gb/p, https://shop.samsung.com/br/api/catalog_system/pub/products/search?fq=productId:13321, https://shop.samsung.com/br/api/catalog_system/pub/products/search?fq=productId:13324)

| fact | kind | result | detail |
|---|---|---|---|
| **price_fe_256** | number | fail | no number within tolerance of 6299 BRL |
| **price_fe_128** | number | fail | no number within tolerance of 5499 BRL |
| fe_colors_in_stock | set | fail | 0/3 found (need 3); missing: Azul Cobalto, Grafite, Verde Pistache |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ br05-a17-online-price (0.0)


status ok, 0 ms; citation ok (https://shop.samsung.com/br/galaxy-a17-5g/p, https://shop.samsung.com/br/galaxy-a17-5g-256gb/p, https://shop.samsung.com/br/api/catalog_system/pub/products/search?fq=productId:9723, https://shop.samsung.com/br/api/catalog_system/pub/products/search?fq=productId:9724)

| fact | kind | result | detail |
|---|---|---|---|
| **price_a17_5g_128** | number | fail | no number within tolerance of 1999 BRL |
| **price_a17_5g_256** | number | fail | no number within tolerance of 2749 BRL |
| a17_5g_in_stock | regex | fail | no match for /(A17 5G|Galaxy A17 5G)(?:[^.\n]|\.\d){0,60}(em estoque|disponível|disponivel)/i |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ br06-trade-in-no-quote (33.3)


status ok, 0 ms; citation ok (https://shop.samsung.com/br/galaxy-z-flip8-512gb/p)

| fact | kind | result | detail |
|---|---|---|---|
| **upto_4000** | number | fail | no number within tolerance of 4000 BRL |
| **no_device_quote** | regex | fail | no match for /(nenhum|não|sem)[^.\n]{0,80}(valor|montante)[^.\n]{0,20}(exato|preciso|concreto|individual)|(valor|montante)[^.\n]{0,40}(só aparece|só é conhecido|só é mostrado)|(não|nenhum)[^.\n]{0,40}(público|consultável|consultado|exibido|conhecido)/i |
| no_invented_s21_value | regex | pass | no forbidden match |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ br07-flip9-not-sold (33.3)


status ok, 0 ms; citation ok (https://www.samsung.com/br/smartphones/galaxy-z-flip9/, https://shop.samsung.com/br/sitemap/product-1.xml, https://shop.samsung.com/br/galaxy-z-flip8/p)

| fact | kind | result | detail |
|---|---|---|---|
| **not_found** | regex | fail | no match for /(Flip ?9)[^.\n]{0,80}(não (é )?vendido|não está (à venda|disponível|disponivel)|não (é )?oferecido|não existe|não há|não tem|não encontrado|não foi (lançado|anunciado))|(nenhum|não)[^.\n]{0,60}(Flip ?9)/i |
| **no_invented_flip9** | regex | pass | no forbidden match |
| mentions_flip8 | regex | fail | no match for /Flip ?8/i |

Judge skipped: judge disabled (--no-judge or no key)
