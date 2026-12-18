# Ground truth manifest

> The `raw/` and `raw-kr/` files this manifest lists are verbatim Samsung content and are **not committed** to the repository (git-ignored).
> Regenerate with `npm run refresh -- --write` (us) and `npm run snapshot:kr` (kr). The task files keep the `evidence` quotes.

All values come from live samsung.com/us pages. The first capture was 2026-11-24/25 (UTC; 08:48–09:10 KST on 2026-11-25).
Volatile prices, delivery dates, review counts and offers were re-collected on 2026-12-03T03:09Z with `npm run refresh -- --write --suite all` (Cyber Week sale prices had ended; most phones are back at list). Each fact keeps its own `collectedAt`.
q20–q30 (question directions beyond specs/prices) were collected on 2026-12-05T02:13–02:16Z (11:13–11:16 KST).
q31–q35 (trade-in questions) were collected on 2026-12-07T02:26–02:33Z (11:26–11:33 KST).
q36–q42 (carrier-dependent trade-in questions) were collected on 2026-12-07T09:13–09:15Z (18:13–18:15 KST), the bound facts by `npm run refresh -- --write`.
q43–q46 (iPhone SE trade-in toward an AT&T Galaxy Z Fold8) were collected on 2026-12-07T13:30–13:40Z (22:30–22:40 KST), the bound facts by `npm run refresh -- --write`.
q47–q49 (0% financing: S26 Ultra monthly plan, Affirm pay-over-time vs Pay in 4, applying/eligibility) were collected on 2026-12-18T01:17Z (10:17 KST) from /us/financing/, the S26 Ultra buy page and pi-durable-samsung `getProduct`/`getFootnotes`; personas are the next three from the same mulberry32 stream (sampled.json extended 46 → 49, earlier personas unchanged). The financing FAQ page (/us/owners/financing-frequently-asked-questions/) answered 403 to a plain GET, so no fact is sourced from it; the TD Bank Samsung Financing account disclaimers on the buy page (0% APR equal payments, deferred-interest "No Interest if Paid in Full", standard purchase APR 29.99%) are exposed by the new `samsung_get_financing` tool (pi-durable-samsung `getFinancing`: /us/financing/ + a buy page's payment plans/disclaimers) and recorded in q47's notes, not graded.
Note: q10's Black Friday facts (`bf_350`, `promo_end`) no longer appear on the trade-in page (it now shows a $300 Fold8 promo, 12/01/26 – 12/13/26) and are reported as EVIDENCE MISSING by `npm run refresh`.
Nothing is invented: every verified fact in `tasks/*.json` has `source_url`, `fetched_at` (UTC), a verbatim `evidence`
string and an `evidence_file` in `raw/`.

## Sources and how they were read

| file in raw/ | source | method | fetched (UTC) |
|---|---|---|---|
| `next-data_galaxy-s26_buy.json` | /us/smartphones/galaxy-s26/buy/ (sells S26 FE, S26, S26+) | Node fetch, `__NEXT_DATA__` product list | 2026-11-25T00:09Z |
| `next-data_galaxy-s26-ultra_buy.json` | /us/smartphones/galaxy-s26-ultra/buy/ | same | 2026-11-25T00:09Z |
| `next-data_galaxy-z-fold8-ultra_buy.json` | /us/smartphones/galaxy-z-fold8-ultra/buy/ | same | 2026-11-25T00:09Z |
| `next-data_galaxy-z-flip8_buy.json` | /us/smartphones/galaxy-z-flip8/buy/ | same | 2026-11-25T00:09Z |
| `page-text_smartphones_galaxy-s26-ultra.txt` | /us/smartphones/galaxy-s26-ultra/ (S26 / S26+ / Ultra lineup specs) | Node fetch, tags stripped | 2026-11-25T00:09Z |
| `page-text_smartphones_galaxy-a57-5g.txt` | /us/smartphones/galaxy-a57-5g/ | same | 2026-11-25T00:09Z |
| `page-text_smartphones_galaxy-z-fold8-ultra.txt` | /us/smartphones/galaxy-z-fold8-ultra/ (FAQ: exclusive color, S Pen) | same | 2026-11-25T00:09Z |
| `page-text_trade-in.txt` | /us/trade-in/ (credit, promo footnotes, 15-day rule) | same | 2026-11-25T00:09Z |
| `page-text_audio-devices_soundbar_s-series-soundbars.txt` | /us/audio-devices/soundbar/s-series-soundbars/ (S-Series FAQ + ItemList; q19) | Node fetch, tags stripped | 2026-12-04T01:41Z |
| `page-text_samsung-card.txt` | /us/samsung-card/ (Galaxy Card fees, APR, issuer; q17) | Node fetch, tags stripped | 2026-12-03T03:03Z |
| `page-text_support_answer_ANS10013111.txt` | /us/support/answer/ANS10013111/ (Galaxy Card rewards, bonus, redemption; q16, q18) | same | 2026-12-03T03:03Z |
| `page-text_support_answer_ANS10013094.txt` | /us/support/answer/ANS10013094/ (Galaxy Card application, Samsung device; q18) | same | 2026-12-03T03:03Z |
| `lib_galaxy-s26-ultra_features.json` | /us/smartphones/galaxy-s26-ultra/buy/ What's in the box (`getFeatures`; q20) | pi-durable-samsung | 2026-12-05T02:14Z |
| `page-text_smartphones_galaxy-s26-ultra.txt` (refetched) | /us/smartphones/galaxy-s26-ultra/ FAQ "built-in S Pen" (q20) | Node fetch, tags stripped | 2026-12-05T02:14Z |
| `lib_rf18a5101s9_specs.json` | RF18A5101S9/AA full specs (energy, warranty, power; q21, q28) | pi-durable-samsung `getSpecs` with sku (BuySpaIds + bridge-data Specs) | 2026-12-05T02:14Z |
| `page-text_refrigerators_french-door_18-cu-ft-smart-counter-depth-3-door-french-door-refrigerator-in-stainless-look-sku-rf18a5101s9-aa.txt` | RF18A5101S9/AA product page (ENERGY STAR badge; q28) | Node fetch, tags stripped | 2026-12-05T02:15Z |
| `lib_qn65qn1eh_specs.json` | QN65QN1EHAFXZA full specs (width, VESA, weight; q22) | `getSpecs` with sku | 2026-12-05T02:14Z |
| `lib_qn55qn70h_specs.json` | QN55QN70HAFXZA full specs (Accessibility group; q30) | `getSpecs` with sku | 2026-12-05T02:14Z |
| `lib_wf45b6300aw_specs.json` | WF45B6300AW/US full specs (warranty rows; q26) | `getSpecs` with sku | 2026-12-05T02:14Z |
| `page-text_watches_galaxy-watch8.txt` | /us/watches/galaxy-watch8/ (FAQ: compatible smartphones; q23) | Node fetch, tags stripped | 2026-12-05T02:14Z |
| `page-text_support_troubleshoot_TSG10007320.txt` | /us/support/troubleshoot/TSG10007320/ (Galaxy Watch compatibility table, iOS not supported; q23) | same | 2026-12-05T02:16Z |
| `lib_galaxy-a{17,27,37,57}-5g_{product,specs,device-facts}.json` | A-series buy pages and spec sheets (prices, IP rating, security update period; q24, q29) | pi-durable-samsung | 2026-12-05T02:13–02:14Z |
| `lib_galaxy-a{26,36}_{product,device-facts}.json` | older A26 5G / A36 5G buy pages (under $400, IP67, Out of Stock; q24) | pi-durable-samsung | 2026-12-05T02:31Z |
| `page-text_returns-refunds_what-is-samsungs-return-policy_669e3173cd7d5a05a5318406.txt` | order-help.us.samsung.com return policy article (q25) | Node fetch, tags stripped | 2026-12-05T02:15Z |
| `page-text_support_samsung-care-plus.txt` | /us/support/samsung-care-plus/ (q27) | same | 2026-12-05T02:15Z |
| `lib_policy_{returns,care_plus}.json` | the same two pages as sections | pi-durable-samsung `getPolicy` | 2026-12-05T02:14Z |
| `page-text_trade-in.txt` (refetched) | /us/trade-in/ (FAQ: cracked devices, accepted devices, carrier credits, shipping, rejection; promo carousel; terms; q31–q34) | Node fetch, tags stripped | 2026-12-07T02:27Z |
| `lib_trade-in_info.json` | the same page as parsed by `getTradeInInfo` (promos, key terms, 37 FAQ entries) | pi-durable-samsung | 2026-12-07T02:26Z |
| `page-text_tv-trade-in_terms-and-conditions.txt` | /us/tv-trade-in/terms-and-conditions/ (TV haul-away terms; q35) | Node fetch, tags stripped | 2026-12-07T02:27Z |
| `lib_galaxy-{watch9,watch-ultra2,z-flip8,s26}_offers.json` | `getOffers` (trade-in maxCredit, tradeInBrands; cross-check for q32–q33) | pi-durable-samsung | 2026-12-07T02:26Z |
| `lib_galaxy-z-fold8_<sku>_trade-in-quote_iphone-se.json` | `getTradeInQuote` for the AT&T Fold8 SKU and query "iPhone SE" / "iPhone SE (1st Generation)" (q43–q46) | pi-durable-samsung | 2026-12-07T13:32Z |
| `lib_galaxy-z-fold8_<sku>_offers.json` | `getOffers` for the AT&T Fold8 SKU: `maxInstantTradeInCredit` and `carrierCredits` (q43–q45) | pi-durable-samsung | 2026-12-07T13:32Z |
| `lib_galaxy-{s26-ultra,z-fold8-ultra}_<sku>_offers.json` | `getOffers` for one carrier SKU (AT&T, Verizon, T-Mobile): `maxInstantTradeInCredit` and `carrierCredits` (q36–q40) | pi-durable-samsung | 2026-12-07T09:14Z |
| `next-data_galaxy-{s26-ultra,z-flip8}_buy.json` (refetched) | buy page product lists: colours and purchase options per Carrier (q41, q42) | fetch + `__NEXT_DATA__` | 2026-12-07T09:14Z |
| `lib_policy_tv_trade_in.json` | TV trade-in terms as sections | `getPolicy('tv_trade_in')` | 2026-12-07T02:27Z |
| `page-text_financing.txt` | /us/financing/ (Affirm footnote, apply-at-checkout steps; q47–q49) | Node fetch, tags stripped | 2026-12-18T01:17Z |
| `lib_galaxy-s26-ultra_product.json` | /us/smartphones/galaxy-s26-ultra/buy/ variant prices, monthlyPrice/installmentTerm (`getProduct`; q47) | pi-durable-samsung | 2026-12-18T01:17Z |
| `lib_galaxy-s26-ultra_footnotes.json` | the same buy page's legal footnotes (`getFootnotes`: Affirm/Klarna terms; q48–q49) | pi-durable-samsung | 2026-12-18T01:17Z |
| `next-data_galaxy-s26-ultra_buy.json` (refetched) | buy page payment plans (Affirm 12/24/36/48-month 0% APR plans; q47) | fetch + `__NEXT_DATA__` | 2026-12-18T01:17Z |
| `webfetch_*` | the same pages, first pass | WebFetch (rendered markdown) while the box could not reach samsung.com | 2026-11-24T23:54–23:56Z |
| `next-data_galaxy-s26-ultra_buy_subset.json` | S26 Ultra buy page | copied read-only from `the library's local research/raw/ capture` (Sunny's capture) | 2026-11-24T23:48Z |

## Cross-checks and disagreements found

- **Z Fold8 Ultra storage.** The rendered page (WebFetch) showed only 256GB and 512GB tiles, but `__NEXT_DATA__` lists 1TB SKUs in
  all four colors with `stockFlag: "Y"` ($2,349.99, was $2,699.99). The structured data was used: storage = 256GB / 512GB / 1TB.
- **Z Flip8 reviews.** Rendered page and pi-durable-samsung (`initialReviewsData`): 4.8 / 802; JSON-LD and `__NEXT_DATA__` products[].reviews: 4.8465 / 775. Tolerances (±0.06, ±15%) accept both.
- **S26 Ultra reviews.** Rendered 19,518 vs `__NEXT_DATA__` 18,917 (different aggregation). Not graded.
- Prices from `__NEXT_DATA__` (SSR) matched the rendered prices and pi-durable-samsung's `ecom-data` prices for every graded SKU.

## Unverified (excluded from deterministic grading; shown to the judge as hints)

- q08 `others_no_spen`: that S26 / S26+ lack S Pen support. The pages fetched only show the S Pen with the Ultra; no explicit statement.
- q10 `not_combinable`: whether the $800 trade-in credit and the $350 Black Friday discount stack. The Fold8 Ultra landing says
  "up to $800 instant trade-in credit or $350 off without trade-in" (alternatives), but the Fold8 wording was not confirmed.

## Volatile facts (16)

Prices, list prices, savings, stock, the "Get it by Nov. 27" delivery estimate, ratings/review counts/recommend %, review
themes, the $800 trade-in maximum, the $350 promo and its 11/16/26–11/26/26 window. The Black Friday badge window on the buy pages
is 2026-11-16 to 2026-11-29. The grader skips volatile facts older than `GT_MAX_AGE_DAYS` (default 3): refresh first.

## Japan and China suites (tasks-jp/, tasks-cn/) — raw-jp/, raw-cn/

Fetched 2026-12-11 22:17–22:18 UTC (2026-12-12 07:17–07:18 KST) with GET requests only, through `JpSamsungService` /
`CnSamsungService` (`scripts/snapshot-jp-cn.ts`). JP: `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26-ultra, galaxy-a57-5g
and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, `lib_trade-in_SM-F776QLGASJP_all.json`. CN: the same for galaxy-z-flip8,
galaxy-s26-ultra, samsung-w26 and galaxy-z-flip9 (404), plus `lib_search.json`. jp: 22 facts, cn: 18 facts, all verified.
Source URLs: www.samsung.com/jp/ buy pages and p1.ecom.samsung.com/v1/exchange/api/jpn/ (trade-in); www.samsung.com.cn/ buy pages.

Not graded: CN coupons and offers (out of scope), carrier prices that Samsung JP does not list (j03 only checks that the answer says so).

## Canada suite (tasks-ca/) — raw-ca/

Fetched 2026-12-11 22:41:38–22:41:58 UTC (2026-12-12 07:41–07:42 KST) with GET requests only, through `CaSamsungService`
(`scripts/snapshot-ca.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26-ultra, galaxy-s26 (also sells S26+ and S26 FE)
and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json` (family and per-SKU page searches), and `lib_sku_SM-A576WDBAXAC.json`,
`lib_sku_SM-A576WDBFXAC.json` (Galaxy A57 5G per-SKU pages: schema.org offer + Toko). 21 facts, all verified. Source URLs:
www.samsung.com/ca/ buy pages and per-SKU pages.

Not graded: the A57 SKUs' storage (both URL slugs say 8GB, the RAM), trade-in amounts (only served by Toko servicesv2, which
robots.txt disallows), installments and offers.

## Canada French suite (tasks-ca_fr/) — raw-ca_fr/

Fetched 2026-12-13 00:29:42 UTC (09:29 KST) with GET requests only, through `CaFrSamsungService`
(`scripts/snapshot-ca_fr.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26-ultra, galaxy-s26 (also sells S26+ and S26 FE)
and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json` (family and per-SKU page searches), and `lib_sku_SM-A576WDBAXAC.json`,
`lib_sku_SM-A576WDBFXAC.json`, `lib_sku_SM-A176WZKAXAC.json` (Galaxy A57 5G and A17 5G per-SKU pages: schema.org offer + Toko).
23 facts, all verified. Source URLs: www.samsung.com/ca_fr/ buy pages and per-SKU pages.

ca_fr is the French mirror of the same Canadian store as ca: the same SKUs (all ending XAC), the same CAD prices, the same stock
and the same eipMonth 36, page by page (home, sitemaps, 5 family buy pages, 3 per-SKU pages, Toko, trade-in pages). Only the
language differs: `lang="fr-CA"`, option axes Appareil/Stockage/Couleur, French colour names (Menthe, Rose, Crème, Or rose,
Ombre argent, Violet cobalt, Bleu ciel, Pistache, Bleuet, Lavande…), storage written "256 GB", and prices formatted
"1 679,99 $". Toko answers under its own `ca_fr` code (`/v2/ca_fr/products`, same values as `/v2/ca/`), so there is no
tokoSiteCode override. Prices are CAD before sales tax (`taxInfos: []` everywhere). Key prices: Flip8 256GB 1 549,99 $ /
512GB 1 829,99 $ (all 8 SKUs priced, including Menthe); S26 256GB 1 399,99 $ / 512GB 1 679,99 $; S26+ 256GB 1 679,99 $ /
512GB 1 959,99 $; S26 Ultra 256GB 2 049,99 $ / 512GB 2 329,99 $, 1TB priced only for Noir (SM-S948WZKFXAC, 2 849,99 $);
S26 FE 128GB 1 049,99 $ / 256GB 1 189,99 $ (Pistache, Graphite, Bleuet, an OPT-015 option on the S26 page); A57 5G Awesome Navy
8GB 128GB 779,99 $ / 256GB 899,99 $ (per-SKU pages only, no family buy page); A17 5G Black 128GB 379,99 $ (priced in Canada,
unlike ch_fr). Flip9 is not sold (buy and product pages 404, no sitemap entry). Trade-in: no quote tool — ca_fr is not in the
buy pages' `newHybrisGpvTradein` list, GPV sku-devices can/ca_fr and gbr/ca_fr are 404s (StorePromoDetailsNotFound), and
`api.shop.samsung.com/robots.txt` disallows `/*/servicesv2`, so only headline maxima exist (Flip8 738 $, S26+ 888 $, S26 Ultra
1 153 $, Fold8/Fold8 Ultra 1 204 $); `tradeIn: { kind: "none" }` in the site registration. The ca_fr personas are authored
(`personas/authored-ca_fr.json`): there is no Nemotron-Personas Canada dataset on Hugging Face. First live checks hit Akamai 403
flakes on the home, Fold8 buy and A57/A17/Flip9 pages; every claim was confirmed on retry with the same UA.

Not graded: the A57 SKUs' storage (both URL slugs say 8GB, the RAM), trade-in amounts (only served by Toko servicesv2, which
robots.txt disallows), installments and offers.

## Germany suite (tasks-de/) — raw-de/

Fetched 2026-12-11 23:41:41–23:41:52 UTC (2026-12-12 08:41 KST) with GET requests only, through `DeSamsungService`
(`scripts/snapshot-de.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-s26-ultra, galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZKAEUB.json` (Galaxy A17 5G per-SKU page: no
schema.org offer, no Toko entry). 20 facts, all verified. Source URLs: www.samsung.com/de/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/de/products?fields=SIMPLE_INFO`. Prices are EUR including 19 % VAT
(`taxInfos`: de-vat-tax 19).

Not graded: trade-in amounts per device (GPV has no German store: sku-devices returns 404; Toko `availableServices` says
`tradein: false`; the only public figure is the buy page's "bis zu 830 €" notice), installments and offers.

## France suite (tasks-fr/) — raw-fr/

Fetched 2026-12-12 00:51 UTC (2026-12-12 09:51 KST) with GET requests only, through `FrSamsungService`
(`scripts/snapshot-fr.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZKAEUB.json` (Galaxy A17 5G per-SKU page: unlike
Germany it HAS an online price — schema.org offer 279 €, Toko list 299 € / promotion 279 €, inStock). 21 facts, all verified.
Source URLs: www.samsung.com/fr/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/fr/products?fields=SIMPLE_INFO`. Prices are EUR including 20 % VAT
(`taxInfos`: fr-vat-tax 20, plus the absolute fr-weee-tax 2.54 and fr-private-copy-tax 14).

Not graded: trade-in amounts per device (GPV has no French store: sku-devices fra/fr returns 404 TradeInDeviceNotFound; Toko
`availableServices` says `tradein: false`; the only public figure is the buy page's "jusqu'à 385 €" notice), installments and offers.
Note on fr06 `no_device_quote`: its raw binding only confirms the general "reprise de vos anciens appareils" notice exists on the page;
the absence of a per-device quote rests on the GPV 404 recorded in that fact's evidence, not on the binding.
The FR personas are sampled from `nvidia/Nemotron-Personas-France` (`personas/sampled-fr.json`, seed 20261212, 7 personas, 0 skipped; first sampled 2026-12-12T01:05Z). An earlier sampling attempt the same day failed with a datasets-server timeout and the suite temporarily used authored personas; those were replaced by the sampled ones.

## India suite (tasks-in/) — raw-in/

Fetched 2026-12-12 01:48:26–01:49:18 UTC (2026-12-12 10:48 KST) with GET requests only, through `InSamsungService`
(`scripts/snapshot-in.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57 (flat buy page `/smartphones/galaxy-a57/buy/`, not under the series path), galaxy-a17 (flat buy page
`/smartphones/galaxy-a17/buy/`) and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and
`lib_sku_SM-A576BLBFINS.json` (Galaxy A57 5G per-SKU page: schema.org offer ₹63,999, inStock; Toko does not know the
INS-suffixed sitemap code, so no live fields). 21 facts, all verified. Source URLs: www.samsung.com/in/ buy and per-SKU
pages and Toko `p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/in/products?fields=SIMPLE_INFO`
(`api.shop.samsung.com/.../v2/in` is a 403; the buy pages' Toko host is the p1-smi CDN). Prices are INR including 18 % GST
(`taxInfos`: in-gst-tax 18).

Not graded: trade-in amounts per device (GPV has no Indian store: sku-devices ind/in returns 404 TradeInDeviceNotFound;
Toko `availableServices` says `tradein: false`; the only public figure is the buy page's "up to ₹69,800" notice),
installments and offers. The Flip8 is the exception to the live path: its buy page carries no per-SKU price in BC_GROUP
and Toko answers skeleton entries for all eight of its variant SKUs (its base code SM-F776B answers outOfStock with no
price), so no Flip8 price is obtainable from the store.
The IN personas are sampled from `nvidia/Nemotron-Personas-India` (`personas/sampled-in.json`, split en_IN, seed 20261212,
7 personas, 0 skipped; sampled 2026-12-12T01:44:22Z). The dataset has no "train" split (splits are en_IN / hi_Deva_IN /
hi_Latn_IN); `scripts/sample-personas.ts` gained an India profile and a `--split` option for it.

## United Kingdom suite (tasks-uk/) — raw-uk/

Fetched 2026-12-12 01:00:06–01:00:20 UTC (10:00 KST) with GET requests only, through `UkSamsungService`
(`scripts/snapshot-uk.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-s26-ultra, galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, `lib_sku_SM-A176BZKAEUB.json` (Galaxy A17 5G per-SKU page:
schema.org offer £219, Toko list £259 / promotion £219), and `lib_trade-in_SM-F776BZKGEUB_all.json` (GPV sku-devices,
359 devices). 22 facts, all verified. Source URLs: www.samsung.com/uk/ buy and per-SKU pages, Toko
`api.shop.samsung.com/tokocommercewebservices/v2/uk/products?fields=SIMPLE_INFO`, and GPV
`p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/sku-devices/uk/<SKU>`. Prices are GBP including 20 % VAT
(`taxInfos`: uk-vat-tax 20, uk-weee-tax 0.0).

UK trade-in is a min/max range (`discount_range {min, max}`): the maximum is the best-condition credit, the minimum the
floor; there are no per-condition tiers, so only the range ends may be quoted. Unlike DE, the A57 5G 512GB Awesome Navy and
Awesome Gray have no price (Toko returns them bare) and the A17 5G does have an online price.

## Italy suite (tasks-it/) — raw-it/

Fetched 2026-12-12 01:30 UTC (2026-12-12 10:30 KST) with GET requests only, through `ItSamsungService`
(`scripts/snapshot-it.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZKAEUE.json` (Galaxy A17 5G per-SKU page: like
Germany it has NO online price — schema.org Product with a sku but no offer, and no Toko entry). 23 facts, all verified.
Source URLs: www.samsung.com/it/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/it/products?fields=SIMPLE_INFO`. Prices are EUR including 22 % VAT
(`taxInfos`: it-vat-tax 22; no weee or private-copy tax lines on IT).

Not graded: trade-in amounts per device (GPV has no Italian store: sku-devices ita/it returns 404 TradeInDeviceNotFound; Toko
`availableServices` says `tradein: false`; the only public figure is the buy page's tradeInDiscountPrice, "fino a 671 €" on
Flip8, with no tradeInText on the IT pages), installments and offers.
The IT personas are authored (`personas/authored-it.json`): there is no Nemotron-Personas Italy dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite.
## Brazil suite (tasks-br/) — raw-br/

Fetched 2026-12-12 02:00 UTC (2026-12-12 11:00 KST) with GET requests only, through `BrSamsungService`
(`scripts/snapshot-br.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-z-flip8-512gb, galaxy-s26, galaxy-s26-512gb,
galaxy-s26-fe, galaxy-s26-fe-256gb, galaxy-a57, galaxy-a57-256gb, galaxy-a17-5g, galaxy-a17-5g-256gb, galaxy-a17 and
galaxy-z-flip9 (404 `unknown_family`), plus `lib_search.json`. 21 facts, all verified.
Samsung Brazil's online store is **VTEX IO** (account `samsungbr`), not AEM+Toko: `shop.samsung.com/br/<linkText>/p` product
pages and the public catalog API `shop.samsung.com/br/api/catalog_system/pub/products/search` (`fq=productId:` /
`fq=alternateIds_RefId:`). `api.shop.samsung.com/tokocommercewebservices/v2/br/products` returns 503 (DNS failure) and
`www.samsung.com/br/smartphones/galaxy-z-flip8/buy/` is a 404 — Brazil has no Toko storefront and no AEM buy pages.
Prices are BRL consumer prices with Brazilian taxes embedded (ICMS/PIS/COFINS/IPI; the catalog's `Tax` is 0.0 — there is no
VAT-style breakdown). Pix à vista is 10 % below the card price when the SKU is in stock; card installments go to 18x sem juros.
Storage variants are separate products (galaxy-z-flip8 = 256 GB, galaxy-z-flip8-512gb = 512 GB), each with one item per colour;
Brazilian model codes end in `ZTO`. Trade-in is **Troca Smart (Trocafone)**: the PDP's `__RUNTIME__` JSON carries a general
`trocafoneMaxValue` ("4000" for the Flip8 512 GB page); per-device values appear only in the interactive Troca Smart flow, so
there is no trade-in tool. The PDP description text also carries a stale pre-sale line "até R$ 3.266 na Troca Smart Samsung" —
it is a promo line, not a per-device quote, and is not graded. Akamai intermittently returns 403 on the VTEX catalog API and
PDP pages (rate/bot triggered); the library retries 403s with backoff.

Not graded: trade-in amounts per device (no public per-device endpoint; the only public figure is the PDP's "até R$ 4.000,00"
Troca Smart maximum), installments beyond the 18x Pix/card facts, and offers.
Note on br06 `no_device_quote`: its raw binding only confirms the general "Troca Smart" notice exists on the page; the absence
of a per-device quote rests on the lack of any public per-device endpoint, recorded in that fact's evidence, not on the binding.
The BR personas are sampled from `nvidia/Nemotron-Personas-Brazil` (`personas/sampled-br.json`, seed 20261212, 7 personas,
0 skipped; sampled 2026-12-12T01:57Z).
## Argentina suite (tasks-ar/) — raw-ar/

Fetched 2026-12-12 09:33 UTC (2026-12-12 18:33 KST) with GET requests only, through `ArSamsungService`
(`scripts/snapshot-ar.ts`): `lib_<family>_product.json` for galaxy-z-flip8 (404 `unknown_family`), galaxy-z-flip7,
galaxy-s26, galaxy-s26- (the S26+, trailing-dash slug), galaxy-s26-ultra, galaxy-s26-fe, galaxy-a57-5g, galaxy-a17-5g,
galaxy-a17 and galaxy-z-flip9 (404 `unknown_family`), plus `lib_search.json`. 26 facts, all verified.
Samsung Argentina's online store is **VTEX IO** (account `samsungar`), not AEM+Toko: `shop.samsung.com/ar/<linkText>/p`
product pages and the public catalog API `shop.samsung.com/ar/api/catalog_system/pub/products/search` (`fq=productId:` /
`fq=alternateIds_RefId:`). `www.samsung.com/ar/smartphones/galaxy-z-flip8/` and `galaxy-z-flip9/` are 404s — Argentina has
no AEM buy pages. Prices are ARS consumer prices with IVA 21 % embedded (the catalog's `Tax` is 0.0 — there is no
VAT-style breakdown); listing pages show "Precio sin impuestos nacionales" ≈ price / 1.21, which is not in the catalog
API and is not graded. Card installments go to 24x sin interés; a 15 % single-payment discount ("15% OFF en 1 pago")
is advertised on listing pages but is not in the catalog API and is not graded as a catalog price.
Storage variants are separate products (galaxy-s26 is 256 GB, galaxy-s26-ultra has 256/512 GB/1 TB under one linkText),
each with one item per colour; Argentine model codes end in `ARO`. The S26+ lives at linkText `galaxy-s26-` (trailing
dash) — a "galaxy s26 plus" name search returns only Care+ accessories, never the phone; only a model-code lookup
(SM-S947…) resolves it. Trade-in is **Plan Canje**: the catalog product's `text_shelf` carries a general maximum
("Ahorrá hasta 44% con Plan Canje." on the S26 Ultra); per-device values appear only in the interactive Plan Canje flow
(`/plan-canje`), so there is no trade-in tool. The Flip8 and Flip9 are not sold in Argentina (shop PDPs 404, no sitemap
entry, no www.samsung.com/ar page, catalog RefId `SM-F776BZKMARO` returns `[]`); the current Flip is the Flip7 (512 GB
only, $2.399.999, all four colours out of stock on 2026-12-12). The sitemap's product-sitemap locs point at the bare host
(`https://shop.samsung.com/sitemap/product-0.xml`, 503 DNS failure) while `https://shop.samsung.com/ar/sitemap/product-0.xml`
answers 200; product URLs in that sitemap omit the `/ar/` segment and 503 on the bare host, so the library rewrites both.
Note on ar06 `no_device_quote`: its raw binding only confirms the general "Plan Canje" notice exists on the catalog
product; the absence of a per-device quote rests on the lack of any public per-device endpoint, recorded in that fact's
evidence, not on the binding. The AR personas are authored (`personas/authored-ar.json`, 7 personas): Hugging Face's
`nvidia/Nemotron-Personas-Argentina` returns 401 (2026-12-12), so there is no sampled dataset.
## Australia suite (tasks-au/) — raw-au/

Fetched 2026-12-12 04:45 UTC (2026-12-12 13:45 KST) with GET requests only, through `AuSamsungService`
(`scripts/snapshot-au.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57 (flat buy page `/smartphones/galaxy-a57/buy/`, no series segment) and
galaxy-z-flip9 (404 `unknown_family` to the service; a plain curl once got a 200 error page instead), `lib_search.json`, and
`lib_sku_SM-A176BZKCATS.json` (Galaxy A17 5G per-SKU page: like Italy and Germany it has NO online price — schema.org Product
with a sku but no offer, and no Toko entry). 23 facts, all verified.
Source URLs: www.samsung.com/au/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/au/products?fields=SIMPLE_INFO`. Prices are AUD including 10 % GST
(`taxInfos`: au-gst-tax 10). The AU sitemap needs `top_sitemap.xml` as an extra sitemap (the Flip8/S26/S26 Ultra family buy
pages are only listed there, as in IT/UK/DE/FR/IN); `/au/robots.txt` is 404, so the root robots.txt applies.

Not graded: trade-in amounts per device (GPV has no Australian store: sku-devices aus/au returns 404 TradeInDeviceNotFound; the
only public figure is the buy page's tradeInDiscountPrice, "up to $870" on Flip8 and S26, with no tradeInText on the AU pages),
installments and offers. Australian deviations: the Flip8 has a single priced SKU (Mint 256 GB, $1,949, low stock); the A57
storage options are RAM-first ("8 GB | 128 GB"); the S26 FE 256 GB has only one priced colour (Blueberry, $1,299).
The AU personas are authored (`personas/authored-au.json`): there is no Nemotron-Personas Australia dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite.


## Turkey suite (tasks-tr/) — raw-tr/

Fetched 2026-12-12 04:48–04:57 UTC (13:48–13:57 KST) with GET requests only, through `TrSamsungService`
(`scripts/snapshot-tr.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZABTUR.json` (Galaxy A17 5G Gray 128 GB:
page offer 19.999 TL outOfStock, no Toko entry), `lib_sku_SM-A576BDBBTUR.json` (Galaxy A57 5G Navy 128 GB: no offer, no
Toko entry), `lib_sku_SM-A576BZADTUR.json` and `lib_sku_SM-A576BZABTUR.json` (Galaxy A57 5G Gray 256/128 GB: 42.999/36.999
TL, inStock), `lib_sku_SM-S741BZVGTUR.json` (Galaxy S26 FE Blueberry 256 GB: 54.999 TL inStock, same-day shipping).
24 facts, all verified. Source URLs: www.samsung.com/tr/ buy and per-SKU pages and Toko
`p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/tr/products?fields=SIMPLE_INFO`. Prices are TRY including
20 % KDV (`taxInfos`: tr-vat-tax 20).

Unlike DE/IT, the A17 5G DOES have online prices in Türkiye: Black 128 GB is 19.999 TL and every 256 GB variant is
25.999 TL; only Gray and Blue 128 GB have a page offer with no Toko entry. The live im-sitemap also lists Galaxy A17 (4G,
SM-A175F) SKU pages. S26/S26+ 512 GB and Flip8 Pink 256/512 GB and Cream 512 GB have no online price. The A57 family buy
page's static stock disagrees with Toko for Gray 256 GB (page outOfStock, Toko inStock with 18 units); the tasks grade the
live value.

The Flip8 buy page intermittently serves a BC_GROUP without price or stock fields: four consecutive service fetches
04:48–04:57 UTC all came back priceless, while plain GETs in the same window sometimes returned prices (Mint 256 GB
115.999 TL), and rapid repeat fetches also tripped Akamai "Access Denied". In the priceless variant the service returns
no page prices and makes no Toko call (it only queries Toko for page-priced SKUs), so `lib_galaxy-z-flip8_product.json`
has no prices; the prices are nevertheless stable in Toko (every `toko.*` cross-check select passed) and in the priced
page variant, and the fixtures carry them. Possible follow-up: have the shared service fall back to Toko for all SKUs
when a buy page carries no prices.

Not graded: trade-in amounts per device (TR is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices tur/tr
returns 404 TradeInDeviceNotFound; the only public figure is the buy page's tradeInText, "7.000 TL Takas+ desteği" on
Flip8, with tradeInDiscountPrice "0"), installments and offers.
The TR personas are authored (`personas/authored-tr.json`): there is no Nemotron-Personas Turkey dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite.

## Spain suite (tasks-es/) — raw-es/

Fetched 2026-12-12 04:39 UTC (2026-12-12 13:39 KST) with GET requests only, through `EsSamsungService`
(`scripts/snapshot-es.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZKDEUB.json` (Galaxy A17 5G per-SKU page: unlike
Italy and Germany it HAS an online price — schema.org Offer 319 €, outOfStock — but no Toko entry). 24 facts, all verified.
Source URLs: www.samsung.com/es/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/es/products?fields=SIMPLE_INFO`. Prices are EUR including 21 % VAT
(`taxInfos`: es-vat-tax 21; no weee or private-copy tax lines on ES). ES buy pages intermittently return 403 to bare curl
(bot protection); a browser User-Agent and retries return 200.

Not graded: trade-in amounts per device (GPV has no Spanish store: sku-devices esp/es returns 404 TradeInDeviceNotFound; Toko
`availableServices` says `tradein: false`; the only public figure is the buy page's tradeInDiscountPrice, "Hasta 826 €" on
Flip8, with no tradeInText on the ES pages), installments and offers. Unpriced SKUs worth noting: Flip8 Menta 256GB and 512GB
and Rosa 256GB (page price absent, Toko skeleton), S26+ 256GB except Oro Rosa, S26 512GB Azul Cielo, S26 FE 512GB Pistacho and
Grafito, A57 5G 512GB in every colour.
The ES personas are authored (`personas/authored-es.json`): there is no Nemotron-Personas Spain dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12; the API returned 401 for `nvidia/Nemotron-Personas-Spain`); sampling was not possible, so 7 personas were written
for the suite.
## Netherlands suite (tasks-nl/) — raw-nl/

## Colombia suite (tasks-co/) — raw-co/

Fetched 2026-12-12 07:10 UTC (16:10 KST) with GET requests only, through `CoSamsungService`
(`scripts/snapshot-co.ts`): `lib_<family>_product.json` for galaxy-z-flip8 (404 `unknown_family`),
galaxy-s26 (also sells S26+ and S26 FE), galaxy-z-flip7 (the current Flip model) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A576BDBFLTC.json`
(Galaxy A57 5G Navy 256 GB: offer $2.899.900, live $2.899.900/$1.826.085 inStock 143),
`lib_sku_SM-S741BLGPLTC.json` (Galaxy S26 FE Pistachio 512 GB: no offer, live
$5.249.900/$3.699.900 inStock 1 PURCHASABLE_NOT_VISIBLE) and
`lib_sku_SM-A175FZKHLTC.json` (Galaxy A17 5G Black 256 GB: `unknown_sku` — the A17
per-SKU pages are in no sitemap and not linked from the home page, so the tools cannot
reach them; the A17 prices in tasks-co/ come from direct Toko GETs instead).
33 facts, all verified. Source URLs: www.samsung.com/co/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/co/products?fields=SIMPLE_INFO`. Prices are COP including
19 % IVA (`taxInfos`: co-vat-tax 19).

The Galaxy Z Flip8 and Galaxy Z Flip9 are not sold in Colombia at all (no buy page,
no sitemap or home-page mention; Toko returns skeleton entries for every probed Flip8
code). The A57 5G and A17 5G have no family buy page (404); they are sold from per-SKU
pages only, of which only the A57 Navy 256 GB and S26 FE Pistachio 512 GB pages are in
the crawler's index. The S26 buy page's promotionPrice equals its list price while
Toko's is lower (S26 256 GB: page $4.679.900, Toko $3.062.738); tasks grade the Toko
live value. The S26 FE page promotion is per-colour and volatile: Verde Claro showed
$3.199.900 in an earlier capture the same day and $4.249.901 (= list price) in the
snapshot, so no page-promotion fact is graded for it. S26+ has no page price at
either storage (Toko lists it as PURCHASABLE_NOT_VISIBLE). S26 FE 256 GB Negro is
outOfStock on the page but preOrder 1 in Toko. A57 128 GB has no online price (Toko
entries carry no price); A17 128 GB / 6 GB has no online price either (no page offer,
Toko carries no price). There is no trade-in tool: CO values only come from servicesv2;
the S26 page carries only the general "Estreno y Entrego" notice (up to $2.561.200).

- co01: Galaxy Z Flip8 is not sold.
- co02: Galaxy S26 256 GB is $4.679.900 in stock in four colours; S26+ 256 GB has no page price.
- co03: Galaxy A57 5G 256 GB Azul Marino is $2.899.900 in stock; the 128 GB version has no online price.
- co04: S26 FE 256 GB is $4.249.901 (Toko promotion $2.472.635), Verde Claro preOrder, delivery from 16 dic. 2026; the 512 GB version has no page price.
- co05: Galaxy A17 5G 256 GB is $1.099.900 in stock; the 128 GB / 6 GB version has no online price.
- co06: trade-in for an old phone towards an S26: only the page's headline maximum of $2.561.200, no device quote (capability boundary).
- co07: Galaxy Z Flip9 is not sold.

The fact checks read Colombian peso notation ("$4.679.900", "$2.561.200") and Spanish negations (agotado, sin stock, no está disponible, sin precio, no tiene precio, no se vende, no se puede comprar, no está a la venta, tampoco).
Fixtures: `test/fixtures/{reference,wrong}-answers-co.json`; tests: `test/suites-co.test.ts`, `test/adapter-routing.test.ts`.
Ground truth: `node --experimental-strip-types scripts/snapshot-co.ts` (GET only), then `npm run validate -- --suite co`.

## Saudi Arabia suite (tasks-sa/) — raw-sa/

Fetched 2026-12-12 05:24 UTC (14:24 KST) with GET requests only, through `SaSamsungService`
(`scripts/snapshot-sa.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZAEMEA.json` (Galaxy A17 5G Gray 128 GB:
no offer, no Toko entry), `lib_sku_SM-A576BDBMMEA.json` (Galaxy A57 5G Navy 128 GB: no offer, no Toko entry),
`lib_sku_SM-A576BZAVMEA.json` and `lib_sku_SM-A576BZABMEA.json` (Galaxy A57 5G Lilac 256/12 GB: 2,349 SAR inStock;
Gray 128 GB: 1,799 SAR), `lib_sku_SM-S741BZVVMEA.json` (Galaxy S26 FE Blueberry 256 GB: offer 2,949 SAR, live 3,199/2,949 SAR inStock).
25 facts, all verified. Source URLs: www.samsung.com/sa/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/sa/products?fields=SIMPLE_INFO`. Prices are SAR including
15 % VAT (`taxInfos`: sa-vat-tax 15).

Unlike TR, the A17 5G has NO online price in Saudi Arabia (no family buy page, 404; per-SKU pages carry a schema.org
Product with no offer, Toko returns skeletons for all 8 codes). The Flip8 has no online price either (all 8 SKUs priceless
on the page and in Toko; a Google-cached listing from ~12 days earlier showed 256 GB from 4,799 SAR, so the price records
appear to have dropped out of the shop backend), and the S26 256 GB has no online price while the S26 512 GB is 5,299 SAR.
S26 FE has no family buy page (404); it is sold through the S26 buy page's OPT-015 model axis and per-SKU pages, whose
JSON-LD offer price is the promotion price (2,949 SAR) while Toko's live price is 3,199 SAR. The A57 has two different
256 GB variants per colour: 256 GB / 12 GB RAM at 2,349 SAR and 256 GB / 8 GB RAM at 2,099 SAR. Toko shippingETA is null
for SA SKUs, so there is no same-day shipping fact. The A57 buy page's static stock agrees with Toko for the checked SKUs
except that the shop's own price API (servicesv2, checked by an independent live probe) showed different stockLevel values
for some A57 SKUs than Toko; the tasks grade the live Toko value, which is what the service's tools return.

Not graded: trade-in amounts per device (SA is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices sau/sa
returns 404; the only public figures are the buy pages' tradeInDiscountPrice headlines — 3,085 SAR on Flip8/S26, 2,945 SAR
on A57 — while the trade-in offer page advertises up to 4,260 SAR and the Flip8 PDP up to 3,750 SAR in marketing copy),
installments and offers.
The SA personas are authored (`personas/authored-sa.json`): there is no Nemotron-Personas Saudi Arabia dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite.

## Saudi Arabia (English) suite (tasks-sa_en/) — raw-sa_en/

Fetched 2026-12-12 12:38 UTC (21:38 KST) with GET requests only, through `SaEnSamsungService`
(`scripts/snapshot-sa_en.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZAEMEA.json` (Galaxy A17 5G Gray 128 GB:
no offer, no Toko entry), `lib_sku_SM-A576BDBMMEA.json` (Galaxy A57 5G Navy 128 GB: no offer, no Toko entry),
`lib_sku_SM-A576BZAVMEA.json` (Galaxy A57 5G Gray 256 GB / 12 GB RAM: no offer, no Toko entry — that variant has no price),
`lib_sku_SM-A576BZABMEA.json` (`unknown_sku`: no such per-SKU page on samsung.com/sa_en) and
`lib_sku_SM-S741BZVVMEA.json` (Galaxy S26 FE Blueberry 256 GB: offer 2,949 SAR, live 3,199/2,949 SAR inStock).
25 facts, all verified. Source URLs: www.samsung.com/sa_en/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/sa_en/products?fields=SIMPLE_INFO`. Prices are SAR including
15 % VAT (`taxInfos`: sa-vat-tax 15).

sa_en is the English mirror of the Saudi store at /sa/, with its own Toko store code sa_en serving the same catalog: a
programmatic diff of all 75 buy-page SKUs between the two locales found 0 differences in code, price, promo, currency
and stock; only the display language, the per-locale groupId and the siteCode hidden input differ. The A17 5G has NO online
price in Saudi Arabia (no family buy page, 404; per-SKU pages carry a schema.org Product with no offer, Toko returns
skeletons for all 8 codes). The Flip8 has no online price either (all 8 SKUs priceless on the page and in Toko; a
Google-cached listing from ~12 days earlier showed 256 GB from 4,799 SAR, so the price records appear to have dropped out
of the shop backend), and the S26 256 GB has no online price while the S26 512 GB is 5,299 SAR. S26 FE has no family buy
page (404); it is sold through the S26 buy page's OPT-015 model axis and per-SKU pages, whose JSON-LD offer price is the
promotion price (2,949 SAR) while Toko's live price is 3,199 SAR. The A57 has two different 256 GB variants per colour:
256 GB / 12 GB RAM at 2,349 SAR and 256 GB / 8 GB RAM at 2,099 SAR. Toko shippingETA is null for SA_EN SKUs, so there is
no same-day shipping fact.

Not graded: trade-in amounts per device (SA_EN is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices
sau/sa_en returns 404; the only public figures are the buy pages' tradeInDiscountPrice headlines — 3,085 SAR on Flip8/S26,
2,945 SAR on A57 — while the trade-in offer page advertises up to 4,260 SAR and the Flip8 PDP up to 3,750 SAR in marketing
copy), installments and offers.
The SA_EN personas are authored (`personas/authored-sa_en.json`): there is no Nemotron-Personas Saudi Arabia dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite, as English versions of the same 7 Saudi
personas used by the sa suite.

Fetched 2026-12-12 05:16–05:30 UTC (14:16–14:30 KST) with GET requests only, through `NlSamsungService`
(`scripts/snapshot-nl.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZAAEUB.json` (Galaxy A17 5G Gray 128 GB:
page offer € 299, inStock), `lib_sku_SM-A576BDBBEUB.json` (Galaxy A57 5G Navy 128 GB: € 579, inStock),
`lib_sku_SM-A576BZADEUB.json` (Galaxy A57 5G Gray 256 GB: € 659, inStock) and `lib_sku_SM-S741BZVGEUB.json`
(Galaxy S26 FE Blueberry 256 GB: € 899, inStock), plus `lib_trade-in_SM-F776BZKGEUB_all.json` (GPV sku-devices for the
Flip8 256 GB Graphite: 379 devices). 25 facts, all verified. Source URLs: www.samsung.com/nl/ buy and per-SKU pages and
Toko `api.shop.samsung.com/tokocommercewebservices/v2/nl/products?fields=SIMPLE_INFO`. Prices are EUR including 21 % VAT
(`taxInfos`: nl-vat-tax 21, plus nl-copy-tax 5.7 absolute).

Unlike DE/FR/IT/AU/TR, NL is a GPV trade-in site: it is in the buy pages' `newHybrisGpvTradein` list, and GPV
`nld/trade-in/sku-devices/nl/<code>` returns a 379-device price map (discount_range min/max like UK, but
estimated_discount.exchange_discount is a single amount, €0 for every device). Top credit: Galaxy Z Fold7 1TB € 701
(min € 175); iPhone 15 Pro 128GB € 309 (min € 77).

The A17 5G DOES have online prices in the Netherlands (Gray/Blue/Black 128 GB, € 299 each, inStock), but it has no family buy
page (404): it is sold only through per-SKU pages. The S26+ 256 GB SKUs and the S26+ 512 GB Pink Gold SKU and the A57 5G
512 GB Awesome Lilac SKU have no price on the buy page, but Toko still lists them as ARCHIVED with a price (€ 1.349,
€ 1.549 and € 549; the A57 512 Lilac is outOfStock) — so the "no price" tasks are framed as "no price on the buy page",
not "Toko does not list it". The Flip9 has no buy page (404) and no sitemap entry; the current Flip model is the Flip8.
Toko shippingETA is empty for the checked NL SKUs, so no shipping fact is graded.

Not graded: trade-in amounts per device beyond the iPhone 15 Pro 128GB quote in nl06, installments and offers.
The NL personas are authored (`personas/authored-nl.json`): there is no Nemotron-Personas Netherlands dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite.

## South Africa suite (tasks-za/) — raw-za/

Fetched 2026-12-12 06:54 UTC (15:54 KST) with GET requests only, through `ZaSamsungService`
(`scripts/snapshot-za.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-s26-ultra, galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in
im-sitemap.xml) and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZKEAFA.json`
(Galaxy A17 5G Black 128 GB: JSON-LD offer R 5,499 inStock, Toko R 5,499 inStock), `lib_sku_SM-A576BDBPAFA.json`
and `lib_sku_SM-A576BZAPAFA.json` (Galaxy A57 5G Navy/Gray 256 GB: R 10,499 on promotion, inStock),
`lib_sku_SM-S741BZKVAFA.json` (Galaxy S26 FE Graphite 256 GB: no page price, JSON-LD outOfStock at R 16,499,
Toko R 17,999 / R 16,499 inStock) and `lib_sku_SM-S741BZVVAFA.json` (Galaxy S26 FE Blueberry 256 GB: R 17,999 /
R 16,499 inStock). 27 facts, all verified. Source URLs: www.samsung.com/za/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/za/products?fields=SIMPLE_INFO`. Prices are ZAR including
15 % VAT (`taxInfos`: za-vat-tax 15).

The Flip8 is sold only at 256 GB (R 26,999 / R 24,999 on promotion; Mint and Cream low stock, 1 left each; Pink
inStock 7, Graphite inStock 4) — there is no 512 GB Flip8 SKU in South Africa. Every Galaxy S26+ SKU and every
Galaxy S26 512 GB SKU has no page price and no Toko entry, so neither can be ordered online; the S26 256 GB is
R 20,999 / R 18,999 on promotion in five colours (Silver Shadow 256 GB has no price). The S26 Ultra is priced at
256 GB (R 30,999 / R 26,999), 512 GB (R 35,999, no promotion) and 1 TB (R 43,499, Black only). The A57 5G is sold
only at 256 GB / 8 GB (Awesome Gray and Awesome Navy, R 12,399 / R 10,499 on promotion); there is no 128 GB A57.
The A17 5G DOES have an online price in South Africa (Black 128 GB, R 5,499, inStock) but has no family buy page;
the other A17 per-SKU pages in the sitemap are the 4G A17. The Flip9 has no buy page (404) and no sitemap entry;
the current Flip model is the Flip8.

The S26 FE Graphite 256 GB is the odd one out: no price on the S26 buy page (and `getProduct` only queries Toko
for SKUs with a page price, so it shows no live price for it), yet its own per-SKU page lists it at R 17,999 /
R 16,499 in stock via Toko while its JSON-LD says out of stock at R 16,499 — so the task is framed as "no price
on the buy page, but listed via its per-SKU page/Toko", like NL's ARCHIVED precedent.

Not graded: trade-in amounts per device (ZA is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices
zaf/za returns 404 and gbr/za returns 404 StorePromoDetailsNotFound; the buy pages carry no tradeInText or
tradeInDiscountPrice at all — the Flip8 page only has the disclaimer that the trade-in value is device and grading
dependent), installments (EIP 12 months at 22.25 %) and offers.
The ZA personas are authored (`personas/authored-za.json`): there is no Nemotron-Personas South Africa dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite.

## Mexico suite (tasks-mx/) — raw-mx/

Fetched 2026-12-12 04:40 UTC (2026-12-12 13:40 KST) with GET requests only, through `MxSamsungService`
(`scripts/snapshot-mx.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (404 `unknown_family`: Mexico has no A57 family buy page) and galaxy-z-flip9 (404 `unknown_family`),
`lib_search.json`, and `lib_sku_SM-A176BZKRLTM.json` (Galaxy A17 5G per-SKU page: like Germany and Italy it has NO online
price — schema.org Product with a sku but no offer; unlike IT, Toko does list it, at $4,599.01 outOfStock),
`lib_sku_SM-A576BZAJLTM.json` (Galaxy A57 5G per-SKU page, likewise no offer; Toko lists it at $10,999 outOfStock) and
`lib_sku_SM-S741BLGMLTM.json` (Galaxy S26 FE Pistachio 256 GB per-SKU page: offer $19,299 MXN inStock). 26 facts, all verified.
Source URLs: www.samsung.com/mx/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/mx/products?fields=SIMPLE_INFO`. Prices are MXN including 16 % IVA
(`taxInfos`: mx-vat-tax 16). No promotionPrice was found on any live-checked MX SKU.

Not graded: trade-in amounts per device (GPV has no Mexican store: sku-devices mex/mx returns 404 TradeInDeviceNotFound;
the only public figure is the buy page's general Galaxy Canje notice — a bonus from $200 to $16,930 on Flip8,
tradeInDiscountPrice 16930, with tradeInText on the MX pages), installments and offers. The S26 and S26+ have no page price
(the buying tool only refreshes live fields for SKUs with a page price, so it reports no price for them even though Toko
lists them at $24,499–$34,999 outOfStock/ARCHIVED); the same holds for the Flip8 Menta and Crema 512 GB SKUs (Toko lists
them at $32,999 outOfStock/ARCHIVED). The MX sitemap.xml and some pages answer 403 to a bare curl without a browser
User-Agent (Akamai); with one they answer 200, though an occasional 403 still occurs and needs a retry (the GPV check hit
one during the raw cross-check and passed on retry).
The MX personas are authored (`personas/authored-mx.json`): there is no Nemotron-Personas Mexico dataset on Hugging Face
(the datasets-server returns 401 for nvidia/Nemotron-Personas-Mexico as of 2026-12-12, while El Salvador returns 200);
sampling was not possible, so 7 personas were written for the suite.

## Poland suite (tasks-pl/) — raw-pl/

Fetched 2026-12-12 05:52–05:53 UTC (14:52–14:53 KST) with GET requests only, through `PlSamsungService`
(`scripts/snapshot-pl.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZAAEUE.json` (Galaxy A17 5G Gray 128 GB:
page offer 1.199 zł inStock, Toko live 1.299 zł / promotion 1.069 zł inStock — the page offer is stale),
`lib_sku_SM-A176BZBAEUE.json` (Blue 128 GB: promotion 1.069 zł inStock), `lib_sku_SM-A176BZKAEUE.json` (Black 128 GB:
promotion 919 zł outOfStock), `lib_sku_SM-A176BZADEUE.json`, `lib_sku_SM-A176BZBDEUE.json` and
`lib_sku_SM-A176BZKDEUE.json` (Galaxy A17 5G 256 GB: no offer, Toko skeleton entry with no price),
`lib_sku_SM-A576BDBBEUE.json` (Galaxy A57 5G Navy 128 GB: page offer 2.159 zł inStock, Toko live 2.529 zł / promotion
2.159 zł inStock), `lib_sku_SM-A576BZADEUE.json` (Galaxy A57 5G Gray 256 GB: 2.879 zł / promotion 2.449 zł inStock) and
`lib_sku_SM-S741BZVGEUE.json` (Galaxy S26 FE Blueberry 256 GB: 3.899 zł / promotion 3.519 zł inStock, no shippingETA).
26 facts, all verified. Source URLs: www.samsung.com/pl/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/pl/products?fields=SIMPLE_INFO`. Prices are PLN including 23 % VAT
(`taxInfos`: pl-vat-tax 23).

Unlike TR, every checked PL SKU has a promotion price below its list price, so the tasks grade list and promotion prices
separately. The A17 5G has no family buy page (404) and is sold only from per-SKU pages; the Galaxy Z Flip9 has no buy
page (404, not sold in Poland). The S26 FE is an OPT-015 model option of the galaxy-s26 buy page (128/256 GB in three
colours, 512 GB only in Czarny). S26+ 256 GB Biały promotes at 5.599 zł while the other five colours promote at 5.409 zł,
all from a 5.999 zł list price. Toko shippingETA is empty for the checked PL SKUs, so no shipping fact is graded.

Not graded: trade-in amounts per device (PL is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices pol/pl
returns 404 Resource not found; the only public figure is the buy page's tradeInText, "Program Odkup – nawet do 3000 zł"
on Flip8, with no tradeInDiscountPrice), installments and offers. The A57 buy page's tradeInText also carries a holiday
code "HOLIDAY-ODKUP" (extra 150 zł off, valid to 2026-12-13), which is not graded.
The PL personas are authored (`personas/authored-pl.json`): there is no Nemotron-Personas Poland dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12; a Poland edition with SpeakLeash is planned but not released); sampling was not possible, so 7 personas were
written for the suite.

## Switzerland suite (tasks-ch/) — raw-ch/

Fetched 2026-12-12 05:57–05:58 UTC (14:57–14:58 KST) with GET requests only, through `ChSamsungService`
(`scripts/snapshot-ch.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZKA` + `EUE.json` (Galaxy A17 5G Black 128 GB:
no offer, no Toko entry), `lib_sku_SM-A576BDBBEUE.json` (Galaxy A57 5G Navy 128 GB: stray JSON-LD offers 320.93 CHF
outOfStock, no Toko price), `lib_sku_SM-A576BZABEUE.json` (Galaxy A57 5G Gray 128 GB: stray JSON-LD offer 419 CHF
outOfStock, no Toko price) and `lib_sku_SM-A576BZVDEUE.json` (Galaxy A57 5G Lilac 256 GB: 549 CHF, promotion 349 CHF,
outOfStock), `lib_sku_SM-S741BZVGEUE.json` (Galaxy S26 FE Blueberry 256 GB: offer 629 CHF, live 729/629 CHF inStock).
25 facts, all verified. Source URLs: www.samsung.com/ch/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/ch/products?fields=SIMPLE_INFO`. Prices are CHF including 8.1 % VAT
(`taxInfos`: ch-vat-tax 8.1), plus absolute ch-weee-tax 0.19 and ch-copy-tax 4.56 (5.32 on the S26 512 GB SKU).

The storefront is German (`lang="de-CH"`, samsung.com/ch/; the French mirror /ch_fr/ exists but is not used, /ch_de/ and
/ch_it/ are 404). Unlike SA, most Flip8 SKUs are priced: 256 GB is 1,149 CHF and 512 GB 1,299 CHF (promotion 1,199 CHF);
only Mint (both storages) and Pink 256 GB have no online price. The S26 256 GB is 979 CHF in every colour and the S26+
256 GB is 1,159 CHF, but several S26+ variants (Sky Blue both storages, Silver Shadow both, Pink Gold 512 GB, Black 512 GB,
White 256 GB) have no price; Pink Gold 512 GB is 1,129 CHF and out of stock. The live S26 `groupName` is `CH_M1/M2`, not
"Galaxy S26". S26 FE has no family buy page (404); it is sold through the S26 buy page's OPT-015 model axis and per-SKU
pages, whose JSON-LD offer price is the promotion price (629 CHF) while Toko's live price is 729 CHF. The A57 has no RAM
axis in Switzerland (unlike SA): storage is 128/256/512 GB only, and all 128 GB variants are unpriced in BC_GROUP and
Toko — the per-SKU pages still carry stray JSON-LD offers with an empty `list_price` (Navy 320.93 CHF, Gray 419 CHF,
Icyblue 319 CHF, Lilac 419 CHF, all outOfStock), which are NOT shop prices and must never be quoted as such. The A17 5G
has no family buy page (404) and no online price at all (per-SKU pages carry a schema.org Product with no offer; Toko
returns skeletons for all 3 codes). Flip9 is not sold (buy page 404, no sitemap mention).

Not graded: trade-in amounts per device (CH is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices che/ch
returns 404 TradeInDeviceNotFound; the only public figure is the buy pages' trade-in service headline, "Bis zu CHF 542*
für dein Altgerät!" on Flip8/S26/S26 Ultra, and the A57 page's tradeInDiscountPrice is "0"), installments and offers.
The CH personas are authored (`personas/authored-ch.json`): there is no Nemotron-Personas Switzerland dataset on Hugging
Face (the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany
as of 2026-12-12); sampling was not possible, so 7 personas were written for the suite.

## Switzerland (French) suite (tasks-ch_fr/) — raw-ch_fr/

Fetched 2026-12-12 12:34 UTC (21:34 KST) with GET requests only, through `ChFrSamsungService`
(`scripts/snapshot-ch_fr.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZKA` + `EUE.json` (Galaxy A17 5G Black 128 GB:
no offer, no Toko entry), `lib_sku_SM-A576BDBBEUE.json` (Galaxy A57 5G Navy 128 GB: stray JSON-LD offers 320.93 CHF
outOfStock, no Toko price), `lib_sku_SM-A576BZABEUE.json` (Galaxy A57 5G Gray 128 GB: stray JSON-LD offer 419 CHF
outOfStock, no Toko price) and `lib_sku_SM-A576BZVDEUE.json` (Galaxy A57 5G Lilac 256 GB: 549 CHF, promotion 349 CHF,
outOfStock), `lib_sku_SM-S741BZVGEUE.json` (Galaxy S26 FE Blueberry 256 GB: offer 629 CHF, live 729/629 CHF inStock).
25 facts, all verified. Source URLs: www.samsung.com/ch_fr/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/ch_fr/products?fields=SIMPLE_INFO`. Prices are CHF including 8.1 % VAT
(`taxInfos`: ch-vat-tax 8.1), plus absolute ch-weee-tax 0.19 and ch-copy-tax 4.56 (5.32 on some S26 SKUs).

ch_fr is the French mirror of the SAME Swiss store as /ch/, not a separate store: identical model codes, CHF prices and
Toko data; only the UI language differs (`lang="fr-CH"`, `siteCode "ch_fr"`, Stockage/Couleur/Disponible, storage written
"256 Go", the Flip8 page's storage axis spelled "Storage"). Colour names stay English (Mint, Pink, Graphite, Cream, Pink
Gold, Silver Shadow, Cobalt Violet, Pistachio, Blueberry, Awesome Navy/Gray/Icyblue/Lilac). The Toko site code is `ch_fr`
directly (`v2/ch_fr/products` returns the same live prices, promos, stock and taxInfos as `v2/ch`); no `tokoSiteCode`
override. Prices match ch exactly: Flip8 256 GB 1,149 CHF and 512 GB 1,299 CHF (promotion 1,199 CHF); only Mint (both
storages) and Pink 256 GB have no online price. The S26 256 GB is 979 CHF in every colour and the S26+ 256 GB is 1,159 CHF;
Pink Gold 512 GB is 1,129 CHF and out of stock. S26 FE has no family buy page (404); it is sold through the S26 buy page's
OPT-015 model axis and per-SKU pages, whose JSON-LD offer price is the promotion price (629 CHF) while Toko's live price
is 729 CHF. The A57 has no RAM axis in Switzerland: storage is 128/256/512 GB only, and all 128 GB variants are unpriced
in BC_GROUP and Toko — the per-SKU pages still carry stray JSON-LD offers (Navy 320.93 CHF, Gray 419 CHF, Icyblue 319 CHF,
Lilac 419 CHF, all outOfStock), which are NOT shop prices and must never be quoted as such. The A17 5G has no family buy
page (404) and no online price at all (per-SKU pages carry a schema.org Product with no offer; Toko returns skeletons for
all 3 codes). Flip9 is not sold (buy page 404, no sitemap mention).

Not graded: trade-in amounts per device (ch_fr is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices
che/ch_fr returns 404; the only public figure is the buy pages' trade-in service headline, "Jusqu’à CHF 542* de valeur de
reprise !" on Flip8/S26/S26 Ultra). Unlike the German pages, no ch_fr page carries a BC_GROUP `tradeInDiscountPrice`
field at all (the German A57 page has "0"). Akamai intermittently answers 403 for the Flip9 buy page and the GPV endpoint
instead of 404; both returned 404 on retry (2026-12-12 12:36–12:40 UTC). The ch_fr personas are authored
(`personas/authored-ch_fr.json`): there is no Nemotron-Personas Switzerland dataset on Hugging Face (the API and
datasets-server both return 401, checked 2026-12-12), so 7 French-speaking Swiss personas were written for the suite.

## Belgium suite (tasks-be/) — raw-be/

Fetched 2026-12-12 06:10 UTC (15:10 KST) with GET requests only, through `BeSamsungService`
(`scripts/snapshot-be.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZAAEUB.json` (Galaxy A17 5G Gray 128 GB:
page offer € 299, inStock), `lib_sku_SM-A576BDBBEUB.json` (Galaxy A57 5G Navy 128 GB: € 579, inStock),
`lib_sku_SM-A576BZADEUB.json` (Galaxy A57 5G Gray 256 GB: € 659, inStock) and `lib_sku_SM-S741BZVGEUB.json`
(Galaxy S26 FE Blueberry 256 GB: € 899, inStock), plus `lib_trade-in_SM-F776BZKGEUB_all.json` (GPV sku-devices for the
Flip8 256 GB Graphite: 379 devices). 25 facts, all verified. Source URLs: www.samsung.com/be/ buy and per-SKU pages and
Toko `api.shop.samsung.com/tokocommercewebservices/v2/be/products?fields=SIMPLE_INFO`. Prices are EUR including 21 % VAT
(`taxInfos`: be-vat-tax 21, plus be-copy-tax 4.3, be-environmental-tax 0.12 and be-battery-tax 0.08/0.18 absolute).

Like NL, BE is a GPV trade-in site: it is in the buy pages' `newHybrisGpvTradein` list, and GPV
`bel/trade-in/sku-devices/be/<code>` returns a 379-device price map (discount_range min/max like UK, but
estimated_discount.exchange_discount is a single amount, €0 for every device). Top credit: Galaxy Z Fold7 1TB € 701
(min € 175); iPhone 15 Pro 128GB € 309 (min € 77).

The A17 5G DOES have online prices in Belgium (Gray/Blue/Black 128 GB, € 299 each, inStock), but it has no family buy
page (404): it is sold only through per-SKU pages. The S26+ 256 GB SKUs and the S26+ 512 GB Pink Gold SKU and the A57 5G
512 GB Awesome Lilac SKU have no price on the buy page, but Toko still lists them as ARCHIVED with a price (€ 1.349,
€ 1.549 and € 739 — the A57 512 Lilac is € 739 here, not € 549 as in NL; outOfStock) — so the "no price" tasks are framed
as "no price on the buy page", not "Toko does not list it". The Flip9 has no buy page (404) and no sitemap entry; the
current Flip model is the Flip8. Toko shippingETA is empty for the checked BE SKUs, so no shipping fact is graded. The
storefront has two languages (nl-BE at samsung.com/be/, fr-BE at samsung.com/be_fr/); the baseline is Dutch.

Not graded: trade-in amounts per device beyond the iPhone 15 Pro 128GB quote in be06, installments and offers.
The BE personas are sampled from `nvidia/Nemotron-Personas-Belgium` (nl_BE split, seed 20261212, 7 personas, 0 skipped,
`personas/sampled-be.json`).

## Belgium French suite (tasks-be_fr/) — raw-be_fr/

Fetched 2026-12-12 12:25 UTC (21:25 KST) with GET requests only, through `BeFrSamsungService`
(`scripts/snapshot-be_fr.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZAAEUB.json` (Galaxy A17 5G Gray 128 GB:
page offer € 299, inStock), `lib_sku_SM-A576BDBBEUB.json` (Galaxy A57 5G Navy 128 GB: € 579, inStock),
`lib_sku_SM-A576BZADEUB.json` (Galaxy A57 5G Gray 256 GB: € 659, inStock) and `lib_sku_SM-S741BZVGEUB.json`
(Galaxy S26 FE Blueberry 256 GB: € 899, inStock). No trade-in snapshot: there is no be_fr trade-in tool.
25 facts, all verified. Source URLs: www.samsung.com/be_fr/ buy and per-SKU pages and
Toko `api.shop.samsung.com/tokocommercewebservices/v2/be_fr/products?fields=SIMPLE_INFO`. Prices are EUR including 21 % VAT
(`taxInfos`: be-vat-tax 21, plus be-copy-tax 4.3, be-environmental-tax 0.12 and be-battery-tax 0.08/0.18 absolute).

The French storefront sells the same SKUs at the same prices as the Dutch storefront, with French option labels
("256 Go｜12 Go RAM", "Capacité de stockage") and its own BC_GROUP group names (`BE_FR_B8` id 15693, `BE_FR_M1/M2`
id 14913, `BE_FR_A57` id 15192). It is also the reference storefront for Luxembourg: samsung.com/lu is a 404, so there
is no standalone Luxembourg site. The buy pages show a general reprise notice ("Échangez votre ancien appareil et
bénéficiez immédiatement d'une valeur de reprise directement déduite de votre panier.") and list be_fr in
`newHybrisGpvTradein`, but GPV `bel/trade-in/sku-devices/be_fr/<code>` and `gbr/be_fr/<code>` both answer 404
(`StorePromoDetailsNotFound`), so no per-device quote is served under be_fr and be_fr06 is a no-quote task; the
Belgian price map served under `bel/be` belongs to the Dutch storefront and must never be quoted as a be_fr quote.

The A17 5G DOES have online prices in be_fr (Gray/Blue/Black 128 GB, € 299 each, inStock), but it has no family buy
page (404): it is sold only through per-SKU pages. The S26+ 256 GB SKUs and the S26+ 512 GB Pink Gold SKU and the A57 5G
512 GB Awesome Lilac SKU have no price on the buy page, but Toko still lists them as ARCHIVED with a price (€ 1.349,
€ 1.549 and € 739; outOfStock for the 256 GB Black and the 512 GB Lilac) — so the "no price" tasks are framed
as "no price on the buy page", not "Toko does not list it". The Flip9 has no buy page (404) and no sitemap entry; the
current Flip model is the Flip8. Toko shippingETA is empty for the checked be_fr SKUs, so no shipping fact is graded.
Unlike be, the be_fr im-sitemap lists no S26+ per-SKU pages at all (and no S26 Silver Shadow/Pink Gold per-SKU pages).
The home page returned 403 once (Akamai) and 200 on refetch; the A57 buy page returned a body with no BC_GROUP once
during crosscheck and 200 with BC_GROUP on retry — both treated as flakes, re-run until the digest was all passing.

Not graded: trade-in amounts per device (none is served), installments and offers.
The be_fr personas are authored Luxembourg personas in French (`personas/authored-be_fr.json`): there is no
Nemotron-Personas-Luxembourg dataset on Hugging Face (the datasets-server returns 401 as of 2026-12-12).

## Sweden suite (tasks-se/) — raw-se/

Fetched 2026-12-12 06:05–06:06 UTC (15:05–15:06 KST) with GET requests only, through `SeSamsungService`
(`scripts/snapshot-se.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZKAEUB.json` (Galaxy A17 5G Black 128 GB:
page offer 3.490 kr inStock, Toko lowStock 1), `lib_sku_SM-A176BZKDEUB.json` (Galaxy A17 5G Black 256 GB: no offer, no
Toko entry), `lib_sku_SM-A576BDBBEUB.json` (Galaxy A57 5G Navy 128 GB: page offer 6.490 kr inStock, Toko inStock 16),
`lib_sku_SM-A576BZABEUB.json` and `lib_sku_SM-A576BZADEUB.json` (Galaxy A57 5G Gray 128/256 GB: 6.490/7.490 kr,
inStock 14/12), `lib_sku_SM-S741BZVGEUB.json` (Galaxy S26 FE Blueberry 256 GB: promo 8.690 kr, list 10.690 kr, inStock).
24 facts, all verified. Source URLs: www.samsung.com/se/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/se/products?fields=SIMPLE_INFO`. Prices are SEK including
25 % moms (`taxInfos`: se-vat-tax 25; se-weee-tax, se-chemical-tax and se-copyfee-tax all 0).

Unlike DE/IT, the A17 5G DOES have online prices in Sweden, but only for 128 GB (3.490 kr in Black, Blue and Gray);
the 256 GB codes have no page offer and no Toko entry, and there is no A17 family buy page. S26 Pink Gold, Silver
Shadow and White 512 GB, and Flip8 Mint 512 GB have no online price. Cream 256 GB is priced (15.490 kr) but out of
stock. The S26 FE is an OPT-015 model option of the galaxy-s26 page with a running promotion (256 GB 8.690 kr against
a 10.690 kr list price; 128 GB 7.490 kr against 9.490 kr). Toko returns an empty `shippingETA` for SE, so there is no
delivery information to report.

The storefront edge intermittently bot-checks plain GETs: during the raw cross-check, individual Toko product queries
returned an HTML error page instead of JSON (SM-F776BLGGEUB, SM-A176BZKDEUB and SM-F776BZWGEUB on successive runs) and
the Flip9 buy page once answered 403 instead of 404; re-runs passed, so the values are stable but plain GETs are
sometimes refused.

Not graded: trade-in amounts per device (SE is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices swe/se
and gbr/se return 404; the only public figure is the buy page's tradeInDiscountPrice 9.601 kr, min 1.686 kr, with no
tradeInText), installments and offers.
The SE personas are authored (`personas/authored-se.json`): there is no Nemotron-Personas Sweden dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite.

## Ireland suite (tasks-ie/) — raw-ie/

Fetched 2026-12-12 06:11–06:12 UTC (15:11–15:12 KST) with GET requests only, through `IeSamsungService` (`scripts/snapshot-ie.ts`):
`lib_<slug>_product.json` for galaxy-z-flip8-mint-256gb, galaxy-z-flip8-graphite-512gb, galaxy-s26-black-256gb,
galaxy-s26-plus-black-256gb, galaxy-s26-plus-black-512gb, galaxy-s26-fe-pistachio-128-gb,
galaxy-s26-fe-blueberry-256-gb, galaxy-a57-5g-awesome-navy-256-gb, galaxy-a57-5g-awesome-grey-128-gb,
galaxy-a17-5g-black-128gb, galaxy-a17-5g-blue-128gb and galaxy-z-flip9 (404 `unknown_family`), plus `lib_search.json`.
35 facts, all verified. Source URLs: shop.samsung.com/ie product pages. Prices are EUR including 23 % VAT (the shop
terms page: "All prices are stated inclusive of valued added tax (VAT) at the relevant rate at the time of purchase
(currently 23%)").

Ireland is not AEM+Toko: samsung.com/ie is marketing only and the store is shop.samsung.com/ie (Samsung Shop,
osCommerce-style per-variant pages). There is no catalog API and no Toko host answers for ie (the
`tokocommercewebservices/v2/ie` products call answers 400 `UnsupportedLanguageError`); prices, stock and SKUs come
from the product page itself (schema.org Product JSON-LD plus the price block, cashback promo, trade-in notice,
Humm finance plans and the colour/memory selectors). Cashback (€230 Flip8/S26+/S26 Ultra, €180 S26/S26 FE, €120 A57,
none on A17) is claimed off-site after purchase by 22/12/2026; the price block shows Before/After Cashback.
Installments are Humm 0 % APR (24/12/6 months on Flip8/S26, 12/6 on S26 FE/A57; the A17 5G offers Pay in 3/5 instead).

The Flip8 256 GB is in stock in every colour at €1,339; the S26+ 256 GB is listed at €1,399 but out of stock in every
colour (the 512 GB is €1,489 in stock); the A17 5G DOES have an online price in Ireland, €209 (was €309, save €100),
with Black and Grey out of stock and Blue in stock. The Flip9 is not sold (no shop page, HTTP 404).

Not graded: trade-in amounts per device (the GPV sku-devices API answers 404 for IE, and the shop's trade-in is an
interactive Exertis widget; the only public figures are the page maxima, €462 on the Flip8 256 GB page and €516 on
the 512 GB page), delivery dates.
The IE personas are authored (`personas/authored-ie.json`): there is no Nemotron-Personas Ireland dataset on Hugging
Face (the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and
Germany as of 2026-12-12); sampling was not possible, so 7 personas were written for the suite.

Akamai intermittently 403s individual shop.samsung.com/ie URLs; a retry answers 200. The A57 256 GB page marks the
128 GB memory option "pre-order" even though the 128 GB page itself is InStock; the tasks grade the page's own
JSON-LD availability.

## Israel suite (tasks-il/) — raw-il/

Fetched 2026-12-12 06:06–06:08 UTC (15:06–15:08 KST) with GET requests only, through `IlSamsungService`
(`scripts/snapshot-il.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A175FZKNMEC.json` (Galaxy A17 Black 128 GB:
page Product with no offer, no Toko entry), `lib_sku_SM-A576BZAMMEC.json` and `lib_sku_SM-A576BZAPMEC.json` (Galaxy A57
5G Gray 128/256 GB: 1.749/1.999 ₪, inStock), `lib_sku_SM-S741BZVGMEC.json` (Galaxy S26 FE Blueberry 256 GB: 2.649 ₪
inStock). 24 facts, all verified. Source URLs: www.samsung.com/il/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/il/products?fields=SIMPLE_INFO`. Prices are ILS including
18 % VAT (`taxInfos`: il-vat-tax 18).

Like DE/IT and unlike TR, the A17 5G has NO online price in Israel: Black, Gray and Light Blue 128 GB and 256 GB are all
unpriced (per-SKU pages carry a schema.org Product with a sku but no offer; Toko lists no SM-A175F code). Flip8 Pink
256/512 GB and S26 FE Pistachio 128/512 GB have no online price either. Unlike TR, the S26 and S26+ 512 GB ARE priced
(3.749 ₪ and 4.299 ₪). The S26 FE per-SKU pages carry schema.org Product offers; the sitemap briefly listed a wrong code
for the Blueberry 256 GB page (SM-S741BZVGTUR, HTTP 404) and now lists SM-S741BZVGMEC. Akamai intermittently 403s
individual IL URLs (the A57 buy page); a retry answers 200.

Not graded: trade-in amounts per device (IL is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices isr/il
returns 404 Resource not found; the only public figure is the buy page's general notice, up to 4.440 ₪ for the old
device on Flip8, with tradeInDiscountPrice the JSON number 4440), installments and offers.
The IL personas are authored (`personas/authored-il.json`): there is no Nemotron-Personas Israel dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite.

## United Arab Emirates suite (tasks-ae/) — raw-ae/

Fetched 2026-12-12 05:54 UTC (14:54 KST) with GET requests only, through `AeSamsungService`
(`scripts/snapshot-ae.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZAEMEA.json` (Galaxy A17 5G Gray 128 GB:
page with a schema.org Product but no offer, no Toko entry), `lib_sku_SM-A576BDBMMEA.json` (Galaxy A57 5G Navy 128 GB:
no sku in its JSON-LD Product, so `getSkuPage` answers `no_data`; the family buy page prices it at 1,919 AED),
`lib_sku_SM-A576BDBVMEA.json` and `lib_sku_SM-A576BZAMMEA.json` (Galaxy A57 5G Navy 256 GB / 12 GB: 2,619 AED inStock;
Gray 128 GB: no offer, no Toko entry), `lib_sku_SM-S741BZVVMEA.json` (Galaxy S26 FE Blueberry 256 GB: 3,059 AED
inStock, offer equals the list price, no promotion).
25 facts, all verified. Source URLs: www.samsung.com/ae/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/ae/products?fields=SIMPLE_INFO`. Prices are AED including
5 % VAT (`taxInfos`: ae-vat-tax 5).

Unlike the S26, whose 512 GB SKUs carry PMEA codes, the S26+ 512 GB SKUs carry OMEA codes and its 256 GB SKUs IMEA
codes — the option displayName, not the code suffix, is the authority for storage. The A57 family buy page is listed in
im-sitemap.xml; Flip8 and S26 are listed only in top_sitemap.xml. `search("galaxy s26 fe")` returns the Buds4 combo
bundle family; the phone itself is a model option of the galaxy-s26 page. `search("galaxy a17")` returns no family hit
(the im-sitemap lists 9 Galaxy A17 (4G) and 6 Galaxy A17 5G per-SKU pages).

Not graded: trade-in amounts per device (AE is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices are/ae
returns 404; the only public figure is the buy page's tradeInDiscountPrice, 1,630 AED on Flip8, with no tradeInText),
installments and offers.
The AE personas are authored (`personas/authored-ae.json`): there is no Nemotron-Personas United Arab Emirates dataset on
Hugging Face (the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and
Germany as of 2026-12-12); sampling was not possible, so 7 personas were written for the suite.

## United Arab Emirates (Arabic) suite (tasks-ae_ar/) — raw-ae_ar/

Fetched 2026-12-13 00:30 UTC (09:30 KST) with GET requests only, through `AeArSamsungService`
(`scripts/snapshot-ae_ar.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZAEMEA.json` (Galaxy A17 5G Gray 128 GB:
page with a schema.org Product but no offer, no Toko entry), `lib_sku_SM-A576BDBMMEA.json` (Galaxy A57 5G Navy 128 GB:
no sku in its JSON-LD Product, so `getSkuPage` answers `no_data`; the family buy page prices it at 1,919 AED),
`lib_sku_SM-A576BDBVMEA.json` and `lib_sku_SM-A576BZAMMEA.json` (Galaxy A57 5G Navy 256 GB / 12 GB: 2,619 AED inStock;
Gray 128 GB: no offer, no Toko entry), `lib_sku_SM-S741BZVVMEA.json` (Galaxy S26 FE Blueberry 256 GB: 3,059 AED
inStock in Toko, but the Arabic per-SKU page carries a sku with no offer at all — unlike the English page, whose offer
is the list price).
25 facts, all verified. Source URLs: www.samsung.com/ae_ar/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/ae_ar/products?fields=SIMPLE_INFO`. Prices are AED including
5 % VAT (`taxInfos`: ae-vat-tax 5).

ae_ar is the Arabic mirror of the Gulf store at /ae/: a programmatic diff of (code, price, promotionPrice, currency,
stock) across 69 SKUs on the Flip8 (group 15509; AE 15503), S26 (14763; AE 14736), S26 Ultra (14772; AE 14755) and A57
(15176; AE 15174) buy pages found 0 differences; only the BC_GROUP groupIds and the Arabic option displayNames differ.
Toko answers on its own store code v2/ae_ar (same prices/stock; formattedValue "5٬499.00 د.إ"). The S26 Ultra is priced
only at 1 TB, 7,899 AED inStock (Sky Blue, Pink Gold, Cobalt Violet, White); like AE, the suite does not cover Ultra
with fixtures or tasks. The A57 family buy page is listed in im-sitemap.xml; Flip8 and S26 are listed only in
top_sitemap.xml. `search("galaxy s26 fe")` returns the Buds4 combo bundle family; the phone itself is a model option of
the galaxy-s26 page. `search("galaxy a17")` returns no family hit (the im-sitemap lists 9 Galaxy A17 (4G) and 6 Galaxy
A17 5G per-SKU pages).

Not graded: trade-in amounts per device (AE_AR is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices are/ae_ar
returns 404; the only public figure is the buy page's tradeInDiscountPrice, 1,630 AED on Flip8, with no tradeInText),
installments and offers.
The AE_AR personas are authored (`personas/authored-ae_ar.json`): there is no Nemotron-Personas United Arab Emirates dataset on
Hugging Face (checked 2026-12-13: HF API 401, datasets-server 404); the same 7 UAE personas as the ae suite were written in Arabic.

## Austria suite (tasks-at/) — raw-at/

Fetched 2026-12-12 05:35–06:02 UTC (14:35–15:02 KST) with GET requests only, through `AtSamsungService`
(`scripts/snapshot-at.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZAAEUE.json` (Galaxy A17 5G Gray 128 GB:
no schema.org offer, no Toko price), `lib_sku_SM-A576BDBBEUE.json` (Galaxy A57 5G Navy 128 GB: page offer € 479 — the promo
price — Toko list € 579, inStock), `lib_sku_SM-A576BZADEUE.json` (Galaxy A57 5G Gray 256 GB: € 659, inStock) and
`lib_sku_SM-S741BZVGEUE.json` (Galaxy S26 FE Blueberry 256 GB: € 899, outOfStock). 28 facts, all verified. Source URLs:
www.samsung.com/at/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/at/products?fields=SIMPLE_INFO`. Prices are EUR including 20 % VAT
(`taxInfos`: at-gst-tax 20).

A promotion is running on samsung.com/at: Toko `promotionPrice` is below the list price on every checked SKU (Flip8 256 GB
1.299 € / 1.099 €, S26 256 GB 1.099 € / 799 €, A57 128 GB 579 € / 479 €, S26 FE 256 GB 899 € / 819 €), so at01/at03/at04
grade both the list price and the promo price. Unlike NL, where the unpriced S26+ 256 GB SKUs are listed in Toko as ARCHIVED
with a price, AT's Toko answers skeleton entries with no price and no stock for them — so the "no price" tasks are framed as
"no price on the buy page" and "Toko has no price for it". The S26+ 256 GB SKUs with a price are Pink Gold and Silver Shadow
only (1.349 € / 999 € promo). The S26 FE 256 GB priced colours are Graphite and Blueberry only (Pistachio 256 GB has no
price), and both are out of stock. The A17 5G has no family buy page (404) and no online price: its per-SKU pages carry no
schema.org offer and Toko answers skeleton entries. The Flip9 has no buy page (404) and no sitemap entry; the current Flip
model is the Flip8. Toko shippingETA is empty for the checked AT SKUs, so no shipping fact is graded.

Not graded: trade-in amounts per device (AT is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices aut/at
returns 404 TradeInDeviceNotFound; the checked buy pages carry no tradeInText at all, unlike TR's 7.000 TL Takas+ notice),
installments and offers.
The AT personas are authored (`personas/authored-at.json`): there is no Nemotron-Personas Austria dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite.

## Norway suite (tasks-no/) — raw-no/

Fetched 2026-12-12 05:58:53 UTC (14:58 KST) with GET requests only, through `NoSamsungService`
(`scripts/snapshot-no.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZKAEUB.json` (Galaxy A17 5G Black 128 GB:
page offer 3.490 kr lowStock, Toko lowStock 1), `lib_sku_SM-A576BLBBEUB.json` (Galaxy A57 5G Awesome Icyblue 128 GB: no offer, no
Toko entry), `lib_sku_SM-A576BZADEUB.json` and `lib_sku_SM-A576BZABEUB.json` (Galaxy A57 5G Awesome Gray 256/128 GB: 7.490/6.490
kr, inStock), `lib_sku_SM-S741BZVGEUB.json` (Galaxy S26 FE Blueberry 256 GB: 10.690 kr inStock).
24 facts, all verified. Source URLs: www.samsung.com/no/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/no/products?fields=SIMPLE_INFO`. Prices are NOK including
25 % VAT (`taxInfos`: no-vat-tax 25).

Unlike DE/IT/AU, the A17 5G DOES have online prices in Norway: Black, Gray and Blue 128 GB are 3.490 kr; there is no 256 GB
online price. The A17 page's static stock disagrees with Toko for Black 128 GB (page inStock, Toko lowStock with 1 unit); the
tasks grade the live value. S26/S26+ White, Pink Gold and Silver Shadow have no online price at either storage, and S26+ Black
512 GB is lowStock (4 units). Flip8 Mint 512 GB has no online price; Cream 256 GB is out of stock. The S26 FE has no 512 GB
version in Norway. No checked NO SKU has a promotionPrice, and Toko returns an empty shippingETA for every checked SKU.

The Flip8 buy page intermittently answers 403, then 404, then 200 within minutes (Akamai); a retry answers 200. The raw
cross-check hit the same flakiness twice (a Toko request returning an HTML error page, and the GPV endpoint answering 403
instead of 404); a clean re-run matched all 21 bindings.

Not graded: trade-in amounts per device (NO is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices nor/no
returns 404 TradeInDeviceNotFound; the only public figure is the buy pages' tradeInDiscountPrice headline, "1.749 kr" on
Flip8 and "7.812 kr" on the S26 page), installments and offers.
The NO personas are authored (`personas/authored-no.json`): there is no Nemotron-Personas Norway dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite.

## Denmark suite (tasks-dk/) — raw-dk/

Fetched 2026-12-12 09:34:32 UTC (18:34 KST) with GET requests only, through `DkSamsungService`
(`scripts/snapshot-dk.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZKAEUB.json` (Galaxy A17 5G Black 128 GB:
page offer 2.399 kr inStock, Toko lowStock 1), `lib_sku_SM-A576BLBBEUB.json` (Galaxy A57 5G Awesome Icyblue 128 GB: no offer, no
Toko entry), `lib_sku_SM-A576BZADEUB.json` and `lib_sku_SM-A576BZABEUB.json` (Galaxy A57 5G Awesome Gray 256/128 GB: 5.099/4.499
kr, inStock), `lib_sku_SM-S741BZVGEUB.json` (Galaxy S26 FE Blueberry 256 GB: 6.999 kr inStock).
24 facts, all verified. Source URLs: www.samsung.com/dk/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/dk/products?fields=SIMPLE_INFO`. Prices are DKK including
25 % moms (`taxInfos`: dk-vat-tax 25).

Unlike DE/IT/AU, the A17 5G DOES have online prices in Denmark: Black, Gray and Blue 128 GB are 2.399 kr; there is no 256 GB
online price. The A17 page's static stock disagrees with Toko for Black 128 GB (page inStock, Toko lowStock with 1 unit); the
tasks grade the live value. S26/S26+ White, Pink Gold and Silver Shadow have no online price at either storage, and S26+ Black
512 GB is lowStock (4 units). Flip8 Mint 512 GB has no online price; Cream 256 GB is out of stock. The S26 FE has no 512 GB
version in Denmark. S26 and S26 Ultra carry running kampagnepris values (S26 256 GB 4.999 kr, S26 Ultra 256 GB 7.499 kr) —
live Black Weeks promotions, volatile. Toko returns an empty shippingETA for every checked SKU.

The Flip8 buy page intermittently answers 403, then 200 on retry (Akamai); the S26 FE per-SKU page did the same once.
No checked DK SKU failed the snapshot or the raw cross-check on the first clean run.

Not graded: trade-in amounts per device (DK is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices dnk/dk
returns 404 Resource not found; the only public figure is the buy pages' tradeInDiscountPrice headline, "1.145 kr" on
Flip8 and "5.340 kr" on the S26 page), installments and offers.
The DK personas are authored (`personas/authored-dk.json`): there is no Nemotron-Personas Denmark dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12; the API answers 401 for Nemotron-Personas-Denmark); sampling was not possible, so 7 personas were written for the suite.

## Singapore suite (tasks-sg/) — raw-sg/

Fetched 2026-12-12 06:01:32 UTC (15:01 KST) with GET requests only, through `SgSamsungService`
(`scripts/snapshot-sg.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57 (buy page at the flat `/smartphones/galaxy-a57/buy/`, no series segment, listed in im-sitemap.xml) and
galaxy-z-flip9 (`unknown_family`), `lib_search.json`, and five SKU files: `lib_sku_SM-A176BZBJXSP.json` (Galaxy A17 5G
Blue 128 GB: page offer $428 inStock), `lib_sku_SM-A176BZBHXSP.json` (the second Blue code: $328 in Toko but the page
is not saleable, no offer), `lib_sku_SM-A576BDBQXSP.json` (Galaxy A57 5G Navy 128 GB: offer $678 outOfStock),
`lib_sku_SM-A576BDBSXSP.json` (Navy 256 GB: $768 inStock), `lib_sku_SM-S741BZVCXSP.json` (Galaxy S26 FE Blueberry
256 GB: $1,168 inStock).
24 facts, all verified. Source URLs: www.samsung.com/sg/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/sg/products?fields=SIMPLE_INFO`. Prices are SGD including 9 % GST
(`taxInfos`: sg-gst-tax 9). No promotion price on any checked SKU.

Unlike DE/IT/AU, the A17 5G DOES have online prices in Singapore: all four 5G codes are priced in Toko, and Blue 128 GB
has two codes — SM-A176BZBJXSP at $428 with a saleable page, SM-A176BZBHXSP at $328 whose page is not saleable (the
tasks grade the $428 saleable page). The live im-sitemap also lists Galaxy A17 (4G, SM-A175F) SKU pages. Flip8 Mint
256 GB is $1,678 but out of stock; Mint 512 GB and all Pink SKUs have no online price. S26 Sky Blue 256/512 GB have no
online price. S26 FE is fully priced in all three colours (128 GB $1,017.99, 256 GB $1,168, 512 GB $1,468), unlike AU.
The A57 storage is named storage-first ("128 GB｜8 GB"); only 4 of its 13 SKUs are priced. The sitemap chain is
`sitemap.xml` → `b2c-sitemap.xml` + `top_sitemap.xml`; the home page once returned 403 to a Linux UA (Akamai
intermittency, as with AU), and the GPV endpoint once returned 403 instead of 404 on a re-check (same cause).

Not graded: trade-in amounts per device (SG is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices sgp/sg
returns 404 "Resource not found"; the only public figure is the buy pages' `tradeInDiscountPrice` — Flip8 "679", S26
"840", A57 "200" — with the headline "Save $10 to $679 on the Trade-In" and no `tradeInText`), installments and offers.
The SG personas are sampled (`personas/sampled-sg.json`): `nvidia/Nemotron-Personas-Singapore` exists on Hugging Face
(148,000 rows), sampled with seed 20261212, 7 people, 0 skipped; city is the planning area, state and country are
Singapore.

## Philippines suite (tasks-ph/) — raw-ph/

Fetched 2026-12-12 06:03–06:04 UTC (15:03–15:04 KST) with GET requests only, through `PhSamsungService`
(`scripts/snapshot-ph.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57 (buy page at `/smartphones/galaxy-a57/buy/`, listed in im-sitemap.xml, like AU) and galaxy-z-flip9
(404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZKHPHL.json` (Galaxy A17 5G Black 128 GB:
page offer ₱16,490, inStock), `lib_sku_SM-A576BDBSPHL.json` (Galaxy A57 5G Navy 256 GB: ₱35,690, page
outOfStock but Toko inStock with 1 left) and `lib_sku_SM-S741BLGCPHL.json` (Galaxy S26 FE Pistachio 256 GB:
`no_data` — its Product block is concatenated with the Organization block in one `<script>` tag, so the shared
parser skips it), plus `lib_trade-in_SM-F776BLIAPHL_phl.json` (GPV sku-devices phl/ph for the Flip8 256 GB Pink:
404 `TradeInDeviceNotFound`). 29 facts, all verified. Source URLs: www.samsung.com/ph/ buy and per-SKU pages and
Toko `api.shop.samsung.com/tokocommercewebservices/v2/ph/products?fields=SIMPLE_INFO`. Prices are PHP including
12 % VAT (`taxInfos`: ph-vat-tax 12; Toko returns the full taxInfos object, unlike NL's trimmed one).

PH is not a GPV trade-in site: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV `phl/trade-in/sku-devices/ph/<code>`
answers 404 `TradeInDeviceNotFound` (and `gbr/ph` answers 404 `StorePromoDetailsNotFound`). Only the pages' general
trade-in notices are public: up to ₱51,100 on a Flip8, up to ₱39,725 on a S26 (with ₱6,000 guaranteed on S26+ and
₱5,000 on S26), up to ₱9,985 on an A57 (the A57 page's `tradeInDiscountPrice` is 10355, which does not match its own
text). The A57 buy page marks every priced SKU out of stock; Toko agrees except for Navy 256 GB, which Toko reports
inStock with 1 left — that discrepancy is documented, not graded.

The A17 5G DOES have online prices in the Philippines (Black 128 GB ₱16,490 inStock; Gray 128 GB ₱16,490 outOfStock;
Gray 256 GB ₱19,889.99 outOfStock), but it has no family buy page (404): it is sold only through per-SKU pages. Many
SKUs have no price on the buy page and Toko returns skeleton entries for them (Flip8 Mint 256 GB; every S26/S26+ SKU
except Silver Shadow 512 GB; A57 Navy/Gray 128 GB, Icyblue 256 GB and Navy/Icyblue/Gray 512 GB) — so the "no price"
tasks are framed as "no price on the buy page" and "no Toko price", not ARCHIVED. The Flip9 has no buy page (404) and
no sitemap entry; the current Flip model is the Flip8. Akamai intermittently returns 403 to plain fetches of the
missing pages (and to single-code Toko requests) instead of 404/200, so the not_found and no_family_page facts are
bound to the top sitemap (`contains:` is false) rather than a status code. Toko shippingETA is empty for the checked
PH SKUs, so no shipping fact is graded.

Not graded: trade-in amounts per device (there is no public per-device list), installments and offers.
The PH personas are authored (`personas/authored-ph.json`): there is no Nemotron-Personas Philippines dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite.

## Vietnam suite (tasks-vn/) — raw-vn/

Fetched 2026-12-12 06:01–06:02 UTC (15:01–15:02 KST) with GET requests only, through `VnSamsungService`
(`scripts/snapshot-vn.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57 (buy page at `/smartphones/galaxy-a57/buy/`, listed in im-sitemap.xml, not under `/galaxy-a/`) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZAHXXV.json` (Galaxy A17 5G Gray 128 GB:
page offer 5.189.000 ₫, outOfStock, no Toko entry), `lib_sku_SM-A576BDBQXXV.json` (Galaxy A57 5G Awesome Navy 128 GB:
page offer 12.990.000 ₫, inStock) and `lib_sku_SM-S741BLGCXXV.json` (Galaxy S26 FE Pistachio 256 GB: `no_data` — its
per-SKU page has no schema.org Product with a sku). 21 facts, all verified. Source URLs: www.samsung.com/vn/ buy and per-SKU
pages and Toko `api.shop.samsung.com/tokocommercewebservices/v2/vn/products?fields=SIMPLE_INFO`. Prices are VND including
8 % VAT (`taxInfos`: vn-vat-tax-new-8% 8.0). S26+ 256 GB is 29.990.001 ₫ (the extra 1 ₫ is real, in both the page and Toko).

Like TR, VN has no trade-in tool: it is not in the buy pages' `newHybrisGpvTradein` list, and GPV
`vnm/trade-in/sku-devices/vn/<code>` answers 404 (Resource not found, checked 2026-12-12). The only public figure is the
buy page's general "ưu đãi đến 3 triệu khi thu cũ đổi mới" notice (`tradeInNoTitle`; the 21.250.000 `tradeInDiscountPrice`
is not a per-device quote). The A17 5G has page offers (Gray/Black/Blue 128 GB, 5.189.000 ₫ each, outOfStock) but no family
buy page (404) and no Toko entry for the checked codes. The S26 256 GB Vàng Hồng and Bạc Shadow and the S26+ 512 GB colours
except Bạc Shadow have no price on the buy page, and Toko returns skeleton entries with no price for them — so the "no price"
tasks are framed as "no online price", not "Toko does not list it". The Flip9 has no buy page (404) and no sitemap entry;
the current Flip model is the Flip8. Toko shippingETA is null for the checked FE SKUs, so no shipping fact is graded.

One live quirk: the S26 buy page writes the "Xám Graphite" colour name with a decomposed accent (a + combining acute U+0301)
while the rest of the suite uses the composed form, so `normalize` (checks.ts) and the raw cross-check canonicalize Unicode to
NFC before comparing.

Not graded: trade-in amounts per device (none are public), installments and offers.
The VN personas are sampled (`personas/sampled-vn.json`, Nemotron-Personas-Vietnam, seed 20261212, 7 personas, 0 skipped).
The dataset has `zone`/`region` instead of city/state, so task personas map region to `city` and zone to `state`.

## Malaysia suite (tasks-my/) — raw-my/

Fetched 2026-12-12 06:47–06:48 UTC (15:47–15:48 KST) with GET requests only, through `MySamsungService`
(`scripts/snapshot-my.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57 (buy page at `/smartphones/galaxy-a57/buy/`, listed in im-sitemap.xml, not under `/galaxy-a/`) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZBJXME.json` (Galaxy A17 5G Blue 128 GB:
page Product with a sku but no offer, no Toko entry), `lib_sku_SM-A176BZKJXME.json` (Galaxy A17 5G Black 128 GB, same),
`lib_sku_SM-A576BDBUXME.json` (Galaxy A57 5G Awesome Navy 512 GB: RM 3,199, inStock) and
`lib_sku_SM-S741BZVCXME.json` (Galaxy S26 FE Blueberry 256 GB: `no_data` — its per-SKU page has no schema.org Product
with a sku). 27 facts, all verified. Source URLs: www.samsung.com/my/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/my/products?fields=SIMPLE_INFO`. Prices are MYR, tax included
(`taxInfos`: my-gst-tax 0, no separable tax).

The Flip8 512 GB is RM 6,199 (promotion RM 5,699) in stock; the 256 GB Graphite and Cream are RM 5,399
(promotion RM 4,899) while Mint and Pink 256 GB have no online price. Only the S26 White SKUs are priced
(512 GB RM 5,499 / promotion RM 4,899, outOfStock; S26+ 256 GB RM 5,399 / promotion RM 5,099, inStock).
The S26 FE 256 GB is RM 3,299 (Pistachio outOfStock, Blueberry has no online price) and the 128 GB is RM 2,899.
The A57 512 GB is RM 3,199 in stock and the 256 GB 12 GB RAM is RM 2,799 outOfStock; there is no 128 GB A57.
The A17 5G has no online price and no family buy page (404). The Flip9 has no buy page (404) and no sitemap
entry; the current Flip model is the Flip8.

Not graded: trade-in amounts per device (MY is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices
mys/my returns 404 Resource not found; the only public figure is the buy page's general notice, up to RM 3,145 on
a Flip8, with tradeInDiscountPrice 3145), installments and offers.
The MY personas are authored (`personas/authored-my.json`): there is no Nemotron-Personas Malaysia dataset on
Hugging Face (the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium,
UK and Germany as of 2026-12-12); sampling was not possible, so 7 personas were written for the suite.

## Hong Kong suite (tasks-hk/) — raw-hk/

Fetched 2026-12-12 06:57 UTC (15:57 KST) with GET requests only, through `HkSamsungService`
(`scripts/snapshot-hk.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+),
galaxy-s26-ultra, galaxy-a57-5g (buy page at the flat path `/smartphones/galaxy-a57-5g/buy/`, listed in
im-sitemap.xml) and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A1760ZKBTGY.json`
(Galaxy A17 5G Black 128 GB: offer HK$2,498, inStock). 31 facts, all verified. Source URLs: www.samsung.com/hk/ buy and
per-SKU pages and Toko `api.shop.samsung.com/tokocommercewebservices/v2/hk/products?fields=SIMPLE_INFO`. Prices are HKD
with no sales tax (`taxInfos`: hk-gst-tax 0).

Unlike DE/IT/AU, the A17 5G DOES have an online price in Hong Kong (128 GB HK$2,498, 256 GB HK$3,398, all three colours
in stock), but it has no family buy page (404): it is sold only through per-SKU pages. There is no Galaxy S26 FE in Hong
Kong: no buy page (404), no sitemap entry, and it is not an OPT-015 option of the galaxy-s26 page. The Flip8 Graphite
and Cream have no online price at all (no page price, Toko skeleton); Mint is out of stock at both sizes (256 GB
HK$9,498, 512 GB HK$11,098) while Pink is in stock at both sizes. The S26 512 GB Sky Blue, Cobalt Violet and White have
no price, and the S26+ 256 GB Cobalt Violet is HK$9,698 but out of stock; the S26 Ultra 1 TB Black and Cobalt Violet
have no price. The A57 5G 512 GB is priced for Awesome Navy only (HK$6,598); Hong Kong sells no 128 GB A57.

Not graded: trade-in amounts per device (HK is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices hkg/hk
returns 404; the only public figures are the buy pages' general notices — a price guarantee of up to HK$3,000 plus an
extra HK$400 rebate on Flip8, up to HK$1,950 on A57 — while BC_GROUP tradeInDiscountPrice is 0 on the HK pages),
installments and offers. No promotionPrice exists on any checked HK SKU. Akamai intermittently 403s individual HK URLs
and answers 200 with an empty body to curl for the A57 buy page and the sitemaps; node fetch answers 200 with the real
body, and a retry answers 200.
The HK personas are authored (`personas/authored-hk.json`): there is no Nemotron-Personas Hong Kong dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite.

## Romania suite (tasks-ro/) — raw-ro/

Fetched 2026-12-12 06:58–07:00 UTC (15:58–16:00 KST) with GET requests only, through `RoSamsungService`
(`scripts/snapshot-ro.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZKAEUE.json` (Galaxy A17 5G Black 128 GB:
offer 1.599 lei, live 1.599 lei inStock 11), `lib_sku_SM-A176BZKDEUE.json` (Galaxy A17 5G Black 256 GB: no offer, no Toko
entry), `lib_sku_SM-A576BLBBEUE.json` (Galaxy A57 5G Awesome Icyblue 128 GB: offer 3.049,01 lei, live 3.049,01 lei inStock),
`lib_sku_SM-A576BZADEUE.json` (Galaxy A57 5G Awesome Gray 256 GB: 3.459 lei, inStock) and `lib_sku_SM-A576BZABEUE.json`
(Galaxy A57 5G Awesome Gray 128 GB: 3.049,01 lei, inStock), plus `lib_sku_SM-S741BZVGEUE.json` (Galaxy S26 FE Blueberry
256 GB: offer 4.748,63 lei, live 4.748,63 lei inStock). 24 facts, all verified. Source URLs: www.samsung.com/ro/ buy and
per-SKU pages and Toko `api.shop.samsung.com/tokocommercewebservices/v2/ro/products?fields=SIMPLE_INFO`. Prices are RON
including 21 % VAT (`taxInfos`: ro-vat-tax 21, plus ro-weee-tax 0.1 absolute). Romania raised its standard VAT rate from
19 % to 21 % in August 2025, so 21 % — not 19 % — is the rate to grade.

Unlike DE/IT/AU, the A17 5G DOES have online prices in Romania (every 128 GB variant 1.599 lei, in stock), but it has no
family buy page (404): it is sold only through per-SKU pages, and every 256 GB variant has no online price (per-SKU page
embeds no offer, Toko returns skeletons). The Flip8 Mint 256 GB has no online price either (no page price, Toko skeleton),
while Mint 512 GB is 7.899 lei. The S26 Pink Gold has no online price at either storage (256 GB and 512 GB). The S26 FE
has a 512 GB version in Romania (unlike Norway): 5.798,63 lei, except Blueberry 512 GB at 5.799,12 lei — a real 0.49 lei
difference, Toko-confirmed. The S26 Ultra buy page's BC_GROUP groupName is "PT_M3", not "RO_M3". The Flip9 has no buy page
(404) and no sitemap entry; the current Flip model is the Flip8. Toko shippingETA is absent for the checked RO SKUs, so no
shipping fact is graded.

Not graded: trade-in amounts per device (RO is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices rou/ro
and gbr/ro return 404; the only public figures are the buy pages' tradeInDiscountPrice headlines — 2.043 lei on Flip8,
2.990 lei on S26/S26 Ultra, 857 lei on A57 — each with a general Romanian tradeInText notice, not a per-device quote),
installments and offers.
The RO personas are authored (`personas/authored-ro.json`): there is no Nemotron-Personas Romania dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite.

## Pakistan suite (tasks-pk/) — raw-pk/

Fetched 2026-12-12 07:03 UTC (16:03 KST) with GET requests only, through `PkSamsungService`
(`scripts/snapshot-pk.ts`): `lib_<family>_product.json` for galaxy-z-flip8 (404 `unknown_family`), galaxy-s26 (also sells S26+ and S26 FE),
galaxy-s26-ultra, galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZKGPKD.json` (Galaxy A17 5G Black 256 GB:
page offer 104,999 PKR, inStock), `lib_sku_SM-A576BDBVPKD.json` (Galaxy A57 5G Navy 256 GB|12 GB: page offer 168,999 PKR
(the promotion price), outOfStock; live ARCHIVED, 204,999/168,999 PKR, inStock), `lib_sku_SM-A576BLBPPKD.json`
(Galaxy A57 5G Light Blue 256 GB|8 GB: 182,999/153,999 PKR, inStock), `lib_sku_SM-A176BZAGPKD.json` (Galaxy A17 5G Gray
256 GB: 104,999 PKR, inStock) and `lib_sku_SM-S741BZVGPKD.json` (Galaxy S26 FE Blueberry 256 GB: offer 237,999 PKR,
outOfStock; live 249,999/237,999 PKR, outOfStock). 25 facts, all verified. Source URLs: www.samsung.com/pk/ buy and per-SKU
pages and Toko `api.shop.samsung.com/tokocommercewebservices/v2/pk/products?fields=SIMPLE_INFO`. Prices are PKR including
17 % GST (`taxInfos`: pk-gst-tax 17 where Toko carries it; empty on every A57 SKU and on an arbitrary subset of S26/S26+/S26 Ultra SKUs).

The Galaxy Z Flip8 is not sold in Pakistan at all: no family page, no buy page (both 404) and no sitemap entry. The newest
Flip sold is the Galaxy Z Flip6, sold from per-SKU pages (Mint 512 GB SM-F741BLGEPKD: offer 384,999 PKR, inStock; its
family buy page is gone, 404). The Flip9 is not sold either. The S26 256 GB Pink Gold and Silver Shadow SKUs and the
S26 Ultra 512 GB Black and Silver Shadow SKUs and the A57 Navy 256 GB|12 GB SKU have no price on the buy page, but Toko
still lists them as ARCHIVED with a price — so the "no price" tasks are framed as "no price on the buy page", not "Toko
does not list it". (getProduct only sends priced SKUs to Toko, so a priceless SKU's live fields are null there; the ARCHIVED
listing is visible through a direct Toko query or getSkuPage.) S26+ 256 GB Pink Gold, Silver Shadow and Sky Blue are in
stock; S26 256 GB is entirely out of stock. Every priced S26/S26+/S26 FE/S26 Ultra/A57 SKU carries a promotion price below
its list price. The A17 5G has no family buy page (404) and only the 256 GB variants are sold (104,999 PKR, inStock); the
A17 (4G) sells 128 GB (76,999 PKR) and 256 GB (99,999 PKR) through per-SKU pages. The S26 FE per-SKU offer price is the
promotion price, like SA. Family buy pages are listed in im-sitemap.xml; the top_sitemap.xml only carries landing, specs,
compare and reviews pages.

Not graded: trade-in amounts per device (PK is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices pak/pk and
gbr/pk return 404; the buy pages carry only the general Samsung Trade-in program text), installments and offers.
The PK personas are authored (`personas/authored-pk.json`): there is no Nemotron-Personas Pakistan dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite.

## Taiwan suite (tasks-tw/) — raw-tw/

Fetched 2026-12-12 09:39 UTC (18:39 KST) with GET requests only, through `TwSamsungService`
(`scripts/snapshot-tw.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-s26-ultra, galaxy-a57-5g (404 `unknown_family`: no family buy page) and galaxy-z-flip9 (404 `unknown_family`),
`lib_search.json`, and `lib_sku_SM-A1760ZKCBRI.json` (Galaxy A17 5G Black 128 GB 8 GB: offer NT$11,490, inStock) and
`lib_sku_SM-A576BDBTBRI.json` (Galaxy A57 5G Navy 256 GB|12 GB: offer NT$22,490, inStock). 28 facts, all verified. Source
URLs: www.samsung.com/tw/ buy and per-SKU pages and Toko `api.shop.samsung.com/tokocommercewebservices/v2/tw/products?fields=SIMPLE_INFO`. Prices are TWD including
5 % VAT (`taxInfos`: tw-vat-tax 5 on every SKU).

The Flip8 512 GB is NT$44,900 in all four colours, all in stock; Mint has no 256 GB SKU (256 GB is NT$38,900 in Pink,
Graphite and Cream only). The S26 512 GB is NT$39,900; Blue and Gold are preOrder in Toko (shippingETA 2027/01/08 and
2026/12/18) while the buy page BC_GROUP still says inStock, and the 256 GB is NT$33,900. The S26+ 256 GB is NT$42,900;
S26+ has no family buy page (404) and is an OPT-015 option of the galaxy-s26 buy page, as is the S26 FE (256 GB|8 GB
only, NT$25,900). The A57 5G 512 GB is priced for Icyblue and Navy only (NT$26,990, in stock); Gray and Lilac 512 GB have
no SKU at all (Toko skeleton for the would-be code SM-A576BZAUTBRI). The A17 5G 128 GB is NT$11,490 with 8 GB RAM and
NT$10,490 with 6 GB RAM, all three colours in stock; it has no family buy page (404), only per-SKU pages. The Flip9 is
not sold: buy page 404, no sitemap entry. No promotionPrice exists on any checked TW SKU.

Not graded: trade-in amounts per device (TW is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices twn/tw
returns 404 TradeInDeviceNotFound on a live re-check 2026-12-12 — the pi-durable side's "200 skeleton" note describes
the Toko products entry field `exchangeableQuantity` 0, not a GPV device list; the only public figure is the Flip8 buy
page's general notice, 舊換新 up to NT$26,300 off), installments and offers. Akamai intermittently 403s individual TW
URLs; a retry answers 200.
The TW personas are authored (`personas/authored-tw.json`): there is no Nemotron-Personas Taiwan dataset on Hugging Face
(the sets cover USA, Korea, Japan, India, Brazil, Singapore, France, El Salvador, Vietnam, Belgium, UK and Germany as of
2026-12-12; a check of nvidia/Nemotron-Personas-Taiwan on 2026-12-12 returned 401); sampling was not possible, so 7
personas were written for the suite.

## Thailand suite (tasks-th/) — raw-th/

Fetched 2026-12-12 06:48–07:15 UTC (15:48–16:15 KST) with GET requests only, through `ThSamsungService`
(`scripts/snapshot-th.ts`, run 07:05 UTC): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and
S26 FE), galaxy-s26-ultra, galaxy-a57 (buy page at `/smartphones/galaxy-a57/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZKJTHL.json` (Galaxy A17 5G Black 128 GB:
page offer 8,999 THB inStock, live 10,999/8,999 THB inStock), `lib_sku_SM-A176BZKKTHL.json` (Galaxy A17 5G Black 256 GB:
page offer 9,999 THB outOfStock, no Toko entry), `lib_sku_SM-A576BDBTTHL.json` (Galaxy A57 5G Navy 12 GB 256 GB:
22,999 THB outOfStock), `lib_sku_SM-A576BZASTHL.json` (Galaxy A57 5G Gray 8 GB 256 GB: 19,999/18,999 THB inStock) and
`lib_sku_SM-S741BZVBTHL.json` (Galaxy S26 FE Blueberry 128 GB: page offer 20,900 THB inStock, live 24,900/20,900 THB inStock).
28 facts, all verified. Source URLs: www.samsung.com/th/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/th/products?fields=SIMPLE_INFO`. Prices are THB including
7 % VAT (`taxInfos`: th-vat-tax 7).

Unlike DE/IT/AU, the A17 5G DOES have online prices in Thailand (Black/Blue 128 GB, 10,999 THB list / 8,999 THB promo,
inStock), but it has no family buy page (404): it is sold only through per-SKU pages. The 256 GB variants have a
schema.org offer price (9,999 THB, outOfStock) in the page JSON-LD but no Toko entry, so the tasks frame them as
out of stock / not buyable online and never cite ฿9,999 as a price. The S26 512 GB is priced only in White
(46,900/32,900 THB); every other 512 GB colour has no page price and no Toko entry. The S26 Ultra 1 TB has no online
price anywhere, and Flip8 512 GB Mint/Pink have no online price. The A57 storage display names are inconsistent:
"8 GB | 128GB" (no space before GB) but "8 GB | 256 GB" (space), and the 12 GB 256 GB Navy/Gray are 22,999 THB
outOfStock while Lilac 12 GB 256 GB has no price. The Flip9 has no buy page (404) and no sitemap entry; the current
Flip model is the Flip8. Toko shippingETA is null for TH SKUs, so there is no same-day shipping fact.

Not graded: trade-in amounts per device (TH is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices tha/th
returns 404; the only public figure is the buy pages' tradeInDiscountPrice headline — 25,200 THB on Flip8/S26/S26 Ultra,
12,700 THB on A57 — under the service name เก่าแลกใหม่รับส่วนลด, and the pages carry no tradeInText), installments and offers.
The TH personas are authored (`personas/authored-th.json`): there is no Nemotron-Personas Thailand dataset on Hugging Face
(the datasets-server returns "The dataset does not exist"; the sets cover USA, Korea, Japan, India, Brazil, Singapore,
France, El Salvador, Vietnam, Belgium, UK, Germany and Malaysia as of 2026-12-12); sampling was not possible, so 7
personas were written for the suite.

The cross-check for TH needed three runs: Akamai intermittently answers Toko single-code requests and the Flip9 buy page
with an HTML block page (403) instead of JSON / 404, so individual bindings failed on different runs before a full
25/25-then-26/26 pass. The A57 buy page also intermittently serves a BC_GROUP variant whose SKUs carry no prices, which
made `bc.where(OPT-007=8 GB | 256GB,priced)` return empty; the storage display is "8 GB | 256 GB" (with a space), so the
binding uses that exact name.

## Finland suite (tasks-fi/) — raw-fi/

Fetched 2026-12-12 09:48 UTC (18:48 KST) with GET requests only, through `FiSamsungService`
(`scripts/snapshot-fi.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-s26-ultra, galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZKAEUB.json` (Galaxy A17 5G Black 128 GB:
page offer 299 EUR, inStock; live 299 EUR, lowStock with 1 unit), `lib_sku_SM-A176BZADEUB.json` (Galaxy A17 5G Gray 256 GB:
Product with no offers; Toko skeleton entry, no price), `lib_sku_SM-A576BDBDEUB.json` (Galaxy A57 5G Navy 256 GB: page offer
499 EUR (the promotion price), inStock; live 679.01/499 EUR, inStock), `lib_sku_SM-A576BLBBEUB.json` (Galaxy A57 5G
Awesome Icyblue 128 GB: Product with no offers; Toko skeleton entry, no price) and `lib_sku_SM-S741BZVDEUB.json` (Galaxy S26 FE
Blueberry 256 GB: offer 899 EUR (the promotion price), inStock; live 919/899 EUR, inStock). 25 facts, all verified. Source URLs:
www.samsung.com/fi/ buy and per-SKU pages and Toko `api.shop.samsung.com/tokocommercewebservices/v2/fi/products?fields=SIMPLE_INFO`.
Prices are EUR including 25.5 % ALV (`taxInfos`: fi-vat-tax 25.5, the only tax line).

The Galaxy Z Flip9 is not sold in Finland: no buy page (404) and no sitemap entry. The newest Flip sold is the Galaxy Z Flip8,
sold from its family buy page (256 GB 1,369 EUR, 512 GB 1,569 EUR, no promotion). Unpriced SKUs have no price on the buy page
and Toko returns only a skeleton entry for them (not ARCHIVED with a price, unlike PK/BE/NL): Flip8 Mint 512 GB, S26 and S26+
Pink Gold and Silver Shadow at both storages, S26 White 512 GB, S26 Ultra Pink Gold / Silver Shadow / White 1 TB and Cobalt
Violet 512 GB, A57 Awesome Icyblue 128 GB, and every A17 256 GB SKU — so the "no price" tasks are framed as "no online price".
A promotion is running on the S26, S26+, S26 Ultra 256/512 GB, S26 FE, A57 and A17 128 GB Gray/Blue; the Flip8, S26 Ultra 1 TB
and A17 Black 128 GB have no promotion price. The S26 FE is a model option (OPT-015 Malli) of the galaxy-s26 buy page, which
also sells the S26+ and S26. The A17 5G has no family buy page (404) and is sold from per-SKU pages only. The Flip8 / S26 /
S26 Ultra family buy pages are listed only in top_sitemap.xml; the A57 family buy page and the A17 per-SKU pages are listed
in im-sitemap.xml. `BC_GROUP` groupName values are store codes (FI_B8, FI_M1/M2, FI_M3, FI_A57), not model names.

Not graded: trade-in amounts per device (FI is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices fin/fi answers
404 TradeInDeviceNotFound — an Akamai 403 block page was observed intermittently earlier on 2026-12-12; the buy pages carry
only the tradeInDiscountPrice headline, 872 EUR on Flip8 and 725 EUR on S26, and no tradeInText), installments and offers.
The FI personas are authored (`personas/authored-fi.json`): there is no Nemotron-Personas Finland dataset on Hugging Face
(the datasets-server answers 404 for Nemotron-Personas-Finland as of 2026-12-12); sampling was not possible, so 7 personas
were written for the suite, in Finnish.

## Czechia suite (tasks-cz/) — raw-cz/

Fetched 2026-12-12 09:45 UTC (18:45 KST) with GET requests only, through `CzSamsungService`
(`scripts/snapshot-cz.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE),
galaxy-s26-ultra, galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZKAEUE.json` (Galaxy A17 5G Black 128 GB:
page offer 7,290 Kč, inStock), `lib_sku_SM-A176BZAAEUE.json` (Galaxy A17 5G Gray 128 GB: no page offer at all, Toko does not
know the code), `lib_sku_SM-A576BDBDEUE.json` (Galaxy A57 5G Navy 256 GB|8 GB: page offer 15,390 Kč (the promotion price),
inStock; live 16,090/15,390 Kč, inStock) and `lib_sku_SM-S741BZVGEUE.json` (Galaxy S26 FE Blueberry 256 GB: offer 19,990 Kč,
outOfStock; live 22,190/19,990 Kč, outOfStock). 28 facts, all verified. Source URLs: www.samsung.com/cz/ buy and per-SKU
pages and Toko `api.shop.samsung.com/tokocommercewebservices/v2/cz/products?fields=SIMPLE_INFO`. Prices are CZK including
21 % VAT (`taxInfos`: cz-vat-tax 21; A57 and A17 SKUs also carry cz-weee-tax 2.38 absolute).

The Galaxy S26+ has no family buy page (404); it is sold as a model option (OPT-015) on the galaxy-s26 buy page. The S26
256 GB has no promotion price (the page promotionPrice equals the list price and Toko returns no promotionPrice). The S26+
Silver Shadow 256 GB page stock says outOfStock but Toko says inStock — live wins, so no task asserts its stock. The A17 5G
has no family buy page (404) and only the 128 GB variants are sold (7,290 Kč, inStock); the Gray 128 GB has no price
anywhere. The A57 Navy 512 GB|12 GB SKU is listed without a price on the buy page and Toko does not know its code either.
The Flip9 is not sold. The S26 FE per-SKU offer price is the promotion price, like SA and PK. Family buy pages are listed in
im-sitemap.xml; the top_sitemap.xml only carries landing, specs, compare and reviews pages.

Not graded: trade-in amounts per device (CZ is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices cze/cz and
gbr/cz return 404; the buy pages carry the general Samsung Trade-in program text and a headline maximum of 17,132 Kč, which
is not a per-device quote), installments and offers.
The CZ personas are authored (`personas/authored-cz.json`): there is no Nemotron-Personas Czechia dataset on Hugging Face
(the datasets-server returns 401 for nvidia/Nemotron-Personas-Czechia as of 2026-12-12); sampling was not possible, so 7
personas were written for the suite.

## Peru suite (tasks-pe/) — raw-pe/

Fetched 2026-12-12 09:40 UTC (18:40 KST) with GET requests only, through `PeSamsungService`
(`scripts/snapshot-pe.ts`): `lib_<family>_product.json` for galaxy-z-flip8 (404 `unknown_family`), galaxy-s26 (also sells S26+ and S26 FE),
galaxy-s26-ultra and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A576BZANLTP.json` (Galaxy A57 5G Gray 256 GB:
page offer 1,899 PEN (the promotion price), live 2,399/1,899 PEN, inStock), `lib_sku_SM-A576BDBNLTP.json` (Galaxy A57 5G Navy 256 GB:
no schema.org Product, `no_data`), `lib_sku_SM-A576BDBZLTP.json` (Galaxy A57 5G Navy 512 GB: offer 2,499 PEN, live 3,299/2,499 PEN,
inStock), `lib_sku_SM-A175FZKKLTP.json` (Galaxy A17 Black 256 GB: offer 1,149 PEN, live 1,549/1,149 PEN, inStock) and
`lib_sku_SM-S741BLGMLTP.json` (Galaxy S26 FE Pistachio 256 GB: offer 2,799 PEN, live 3,799/2,799 PEN, inStock). 39 facts, all verified.
Source URLs: www.samsung.com/pe/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/pe/products?fields=SIMPLE_INFO`. Prices are PEN including 18 % IGV
(`taxInfos`: pe-vat-tax 18). The buy pages carry no `promotionPrice` at all; the per-SKU page offers are the promotion prices.

The Galaxy Z Flip8 is not sold in Peru at all: no family page, no buy page (404 after retries) and no sitemap entry; the newest
Flip sold is the Galaxy Z Flip7 (buy page 200). The Flip9 is not sold either. Only 10 of the 25 SKUs on the galaxy-s26 buy page
carry a page price (S26 512 GB, S26 FE 128/256 GB); the S26 256 GB, all S26+ and the S26 FE 512 GB have no price on the buy page,
and `getProduct` attaches no live entry to them (it only sends priced SKUs to Toko), even though Toko lists them — all out of stock —
so the "no price" tasks are framed as "no price on the page", never quoting the Toko prices as buyable. The S26 Ultra 256 GB is
priced only in Black (6,299.01 PEN; the other colours have no page price). The A57 5G has no family buy page (404) and only
256/512 GB variants are sold; the Navy 256 GB per-SKU page embeds no schema.org Product, so `getSkuPage` returns `no_data` for it
while Gray/Lilac 256 GB and Navy 512 GB work. The A17 in Peru is the 4G model (Black 256 GB: 1,549/1,149 PEN, inStock; Light Blue
256 GB: out of stock) and has no 128 GB variant and no family buy page (404). Family buy pages are listed in top_sitemap.xml;
the A57/A17/S26 FE per-SKU pages are listed in im-sitemap.xml. Akamai intermittently returns tiny 403 Access Denied bodies for
individual Samsung URLs (S26 Ultra, Flip8, S26 FE probes, one Toko stockinfo call, the p1-smi host); a single 403 is not evidence
of absence, and every 404/price claim above was confirmed on retry. The Black 256 GB codes on the S26 and S26 Ultra buy pages
carry an LEP suffix (SM-S942BZKMLEP, SM-S948BZKLLEP) while most other codes end in LTP.

Not graded: trade-in amounts per device (PE is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices per/pe and
gbr/pe return 404; the buy pages carry only the general "¡Ahorra más con Plan Canje Galaxy!" headline, up to S/ 3,180, not a
per-device quote), installments and offers.
The PE personas are authored (`personas/authored-pe.json`): there is no Nemotron-Personas Peru dataset on Hugging Face
(the datasets-server API returns "The dataset does not exist" and the dataset page returns 401 as of 2026-12-12); sampling was
not possible, so 7 personas were written for the suite.
## North Africa suite (tasks-n_africa/) — raw-n_africa/

Fetched 2026-12-12 10:03 UTC (19:03 KST) with GET requests only, through `NAfricaSamsungService`
(`scripts/snapshot-n_africa.ts`). 28 facts, all verified. Source URLs: www.samsung.com/n_africa/ buy and
per-SKU pages and Toko `api.shop.samsung.com/tokocommercewebservices/v2/ma/products?fields=SIMPLE_INFO`.
Prices are MAD including 20 % Moroccan VAT (`taxInfos`: ma-vat-tax 20). The AEM site code is `n_africa` but the
Toko store code is `ma` (`/v2/n_africa/products` answers 503 DNS failure, `/v2/ma/products` answers 200); the site
entry carries this as `tokoSiteCode: "ma"`. There are no DZD amounts anywhere on the site.

The storefront is shared (Algérie, Maroc and Tunisie all link to samsung.com/n_africa, French) and the reference
country is Algeria (the largest GDP of the three), but the online store is Morocco's: every SKU code ends in MWD and
cart/account links point to shop.samsung.com/ma. The Galaxy Z Flip8 and Flip9 are not sold (buy pages 404, no sitemap
entry); the newest Flip listed is the Flip6, whose buy URL answers 301 to the Galaxy Z series listing page, which has
no BC_GROUP and no prices. The S26 / S26 Ultra family buy pages are listed only in top_sitemap.xml; the A57 family buy
page is listed in im-sitemap.xml, which also lists the A17 5G per-SKU pages; the S26 FE has no family buy page (sold as
an OPT-015 model option of the galaxy-s26 page). Unpriced SKUs (S26+ 256 GB Cobalt Violet and Black, S26 256 GB Cobalt
Violet, S26 512 GB Cobalt Violet and Black, S26 FE 256 GB Graphite, S26 Ultra 256 GB Pink Gold and 1 TB Black/Sky Blue)
have no page price and Toko answers skeleton entries for them, not ARCHIVED with a price.

Trade-in: n_africa is not in the buy pages' `newHybrisGpvTradein` list, the buy pages carry `tradeinUse: "N"`, and GPV
sku-devices mar/n_africa, dza/n_africa, tun/n_africa and gbr/n_africa are all 404s, so there is no device quote tool
(`tradeIn: { kind: "none", ... }`). The offer page advertises a 1,000 DH supplement on the trade-in value when buying a
Galaxy S25 series phone — a headline, not a per-device quote — and no exact S21 amount is published anywhere.

## Egypt suite (tasks-eg/) — raw-eg/

Fetched 2026-12-12 09:54 UTC (18:54 KST) with GET requests only, through `EgSamsungService`
(`scripts/snapshot-eg.ts`): `lib_<family>_product.json` for galaxy-z-flip8 (404 `unknown_family`), galaxy-s26 (also sells S26+ and
S26 FE), galaxy-s26-ultra, galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in im-sitemap.xml) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A176BZKGMEA.json` (Galaxy A17 5G Black 256 GB:
page offer 23,850 EGP, inStock), `lib_sku_SM-A576BDBVMEA.json` (Galaxy A57 5G Navy 256 GB|12 GB: Product with no offer,
no Toko entry), `lib_sku_SM-A576BLBPMEA.json` (Galaxy A57 5G Light Blue 256 GB|8 GB: 35,060 EGP, inStock),
`lib_sku_SM-A176BZAGMEA.json` (Galaxy A17 5G Gray 256 GB: 23,850 EGP, inStock) and `lib_sku_SM-S741BZVGEGY.json`
(Galaxy S26 FE Blueberry 256 GB: offer 45,950 EGP, inStock; live 45,950 EGP, inStock). 24 facts, all verified. Source URLs:
www.samsung.com/eg/ buy and per-SKU pages and Toko `api.shop.samsung.com/tokocommercewebservices/v2/eg/products?fields=SIMPLE_INFO`.
Prices are EGP including 14 % VAT (`taxInfos`: eg-vat-tax 14 on every priced SKU found). The default language is Arabic
(ar-EG, RTL); there is no English mirror (`/eg_en/` is a 403). The p1-smi CDN host answers 403 Access Denied for
`/v2/eg`, unlike the 400 other markets see.

The Galaxy Z Flip8 is not sold in Egypt at all: no family page, no buy page (both 404) and no sitemap entry. The newest
Flip with a buy page is the Galaxy Z Flip5 (every SKU unpriced), and the Galaxy Z Flip6 is sold only from a per-SKU page
(Yellow 256 GB SM-F741BZYAMEA, Product with no offer; its family buy page is gone, 404). The Flip9 is not sold either.
The S26 256 GB Cobalt Violet SKU and the A57 Navy 256 GB|8 GB and 256 GB|12 GB, Gray 256 GB|8 GB and Violet 256 GB|8 GB
SKUs have no price on the buy page, and Toko carries no entry for them at all (a codeless entry, not ARCHIVED — unlike PK,
where the equivalent SKUs are ARCHIVED with a price), so the "no price" tasks are framed as "no price on the buy page"
and "not listed in Toko". (getProduct only sends priced SKUs to Toko, so a priceless SKU's live fields are null there; the
codeless Toko entry is visible through a direct Toko query, and cross-checked as `toko.<code>.code = null`.) No EG SKU
carries a promotion price: promotionPriceDisplay on the buy pages equals the list price. The A17 5G has no family buy page
(404) and only the 256 GB variants are sold (23,850 EGP, inStock); the A17 (4G) sells 128 GB Black (12,730 EGP, outOfStock)
and 256 GB Gray / Light Blue (18,350 EGP, inStock) through per-SKU pages. The S26 FE per-SKU offer price is the list price,
inStock — unlike PK, where it is the promotion price and out of stock. The S26 FE 256 GB colours' buy-page displayNames are
Arabic (بلوبيري/جرافيتي/فستقي), so the English colour set in eg04 has no raw binding. Family buy pages for the flagships are
listed only in top_sitemap.xml; the A57 family buy page and the per-SKU pages are listed in im-sitemap.xml. Akamai
intermittently 403s individual EG URLs (a buy page, two A17 per-SKU pages, one Toko request); a retry answers 200.

Not graded: trade-in amounts per device (EG is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices egy/eg
answers 404 and gbr/eg 403; the buy pages carry only the general Samsung Trade-in program text), installments and offers.
The EG personas are authored (`personas/authored-eg.json`): there is no Nemotron-Personas Egypt dataset on Hugging Face
(the catalog lists only USA, Korea, India, Brazil, Japan, Singapore, France, El Salvador, Vietnam, Belgium, UK, Germany,
Finance-Japan as of 2026-12-12); sampling was not possible, so 7 personas were written for the suite.
## Chile suite (tasks-cl/) — raw-cl/

Fetched 2026-12-12 09:45–09:48 UTC (18:45–18:48 KST) with GET requests only, through `ClSamsungService`
(`scripts/snapshot-cl.ts`, run 09:47 UTC): `lib_<family>_product.json` for galaxy-z-flip8 (404 `unknown_family`),
galaxy-s26 (also sells S26+ and S26 FE), galaxy-s26-ultra, galaxy-z-flip7 (BC_GROUP carries no prices at all) and
galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, `lib_sku_SM-A176BZKQLTL.json` (Galaxy A17 5G Black 256 GB:
page offer 479,990 CLP inStock, live 479,990 CLP inStock), `lib_sku_SM-S741BLGPLTL.json` (Galaxy S26 FE Pistachio
512 GB: page offer 1,189,990 CLP inStock, live 1,189,990 CLP inStock), `lib_sku_SM-A576BDBFLTL.json` (Galaxy A57 5G
Navy 256 GB: `no_data` — the per-SKU page carries no schema.org Product), and `lib_toko_<CODE>.json` direct Toko
SIMPLE_INFO entries for the A57 codes and the A17 128 GB and Gray 256 GB codes (the Gray 256 GB entry is a skeleton
with no price). 31 facts, all verified. Source URLs: www.samsung.com/cl/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/cl/products?fields=SIMPLE_INFO`. Prices are CLP including
19 % IVA (`taxInfos`: cl-vat-tax 19).

The A57 5G has no family buy page (404) and its per-SKU pages carry no schema.org Product, so `get_sku_page`
answers `no_data` for A57 codes and the A57 prices ($659.989 at 128 GB, $749.990 at 256 GB) live only in Toko. The
A17 5G likewise has no family buy page, but its per-SKU pages do carry schema.org offers; Gray 256 GB has no
per-SKU page and Toko answers a skeleton entry for its code, so it has no online price. The S26 256 GB is priced
only in Cobalt Violet, Black, Sky Blue and White ($1.209.990); Pink Gold and Silver Shadow have no page price. The
S26+ 256 GB has a page price only in Black ($1.439.990) and its 512 GB has no page price at all; the S26 512 GB is
priced only in Cobalt Violet, Black and Sky Blue ($1.429.990), White has no page price. The S26 Ultra 512 GB White
and 256 GB Pink Gold have no page price. The Flip8 and Flip9 are not sold (buy pages 404, no sitemap entries); the
current Flip model is the Flip7, whose BC_GROUP carries no prices and whose Toko entries are ARCHIVED/outOfStock.
No promotion is running (Toko `promotionPrice` is null on every checked SKU). Toko lists some page-priceless SKUs
with a price but outOfStock (S26 256 GB Pink Gold, S26 512 GB White); the tasks cite page prices only, and
`getProduct` attaches live fields only to SKUs with a page price. Toko shippingETA is "Entregas: en 1-3 días
laborables".

Not graded: trade-in amounts per device (CL is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices
chl/cl returns 404; the only public figure is the buy pages' tradeInDiscountPrice headline — 523,000 CLP on S26,
0 on S26 Ultra — under the service name Recicla y Ahorra), installments and offers. The CL personas are authored
(`personas/authored-cl.json`): there is no Nemotron-Personas Chile dataset on Hugging Face (the datasets-server
returns "Not Found"); sampling was not possible, so 7 personas were written for the suite.

The crosscheck for CL passed 26/26 on the first run. Two things the snapshot caught: the Flip8 intro page answered
403 once, then 404 on retry (Akamai intermittency), and the A17 Black 256 GB per-SKU page answered 403 once, then
200 on retry. The `$`-prefixed dot-thousands pattern for CLP/COP prices ("$1.209.990" -> 1209990) was missing from
`src/checks.ts` at this base — the Colombian-only version was lost in a merge between the CO and TH bases — so it
was restored in this branch as the Chilean and Colombian peso loop, with a regression test in `test/suites-cl.test.ts`.
## Portugal suite (tasks-pt/) — raw-pt/

Fetched 2026-12-12 09:52 UTC (18:52 KST) with GET requests only, through `PtSamsungService`
(`scripts/snapshot-pt.ts`, run 09:52 UTC): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and
S26 FE), galaxy-s26-ultra, galaxy-a57-5g (buy page at `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in
im-sitemap.xml; the flat URL 404s first) and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and
`lib_sku_SM-A175FZKBEUB.json` (Galaxy A17 Black 128 GB: page offer 199,90 € outOfStock, live 269,90/199,90 € outOfStock),
`lib_sku_SM-A175FZKEEUB.json` (Galaxy A17 Black 256 GB: page offer 279,90 € inStock, live 439,90/279,90 € inStock),
`lib_sku_SM-A576BDBBEUB.json` (Galaxy A57 5G Navy 128 GB: page offer 469,90 € outOfStock, live 599,90/469,90 € outOfStock)
and `lib_sku_SM-S741BZVGEUB.json` (Galaxy S26 FE Blueberry 256 GB: page offer 699,90 € inStock, live 899,90/699,90 € inStock).
30 facts, all verified. Source URLs: www.samsung.com/pt/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/pt/products?fields=SIMPLE_INFO`. Prices are EUR including
23 % VAT (`taxInfos`: pt-vat-tax 23) plus an absolute 15 € copyright tax (pt-copyright-tax 15) on every priced SKU.

Unlike ES/RO, the A17 sold in Portugal is the LTE Galaxy A17 (SM-A175F), not A17 5G: it has no family buy page (404) and
is sold only through per-SKU pages. The S26 FE is an OPT-015 model option of the galaxy-s26 page (no family buy page, no
128 GB in Portugal). S26 Azul and Branco have no page price and no Toko entry, although their per-SKU pages embed JSON-LD
ghost offers (849,90 €) — those are never cited as prices. S26+ Violeta 256 GB has no page price but Toko lists it
ARCHIVED (1.399,90 € / promo 1.099,90 €, outOfStock), so the task frames it as "no price on the buy page". The A57 colour
axis is OPT-027 (not OPT-031) and its BC_GROUP colour names are Azul Escuro, Cinzento, Azul Claro, Violeta — not the
Navy/Gray/Icyblue/Lilac of the per-SKU slugs. A57 512 GB has no price in any colour; Azul Claro 128 GB has no price
either. The Flip9 has no buy page (404) and no sitemap entry; the current Flip model is the Flip8. The S26 Ultra
groupName is PT_M3, the same code RO noted.

Not graded: trade-in amounts per device (PT is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices prt/pt
returns 404; the only public figures are the buy pages' tradeInDiscountPrice headlines — 700 € on Flip8/S26/S26 Ultra,
500 € on A57 — under the service name Retomas, and the pages carry no tradeInText; the S26 page also mentions a
promotional headline of up to 743 €), installments and offers.
The PT personas are authored (`personas/authored-pt.json`): there is no Nemotron-Personas Portugal dataset on Hugging Face
(the datasets-server returns "Not Found" and the HF API returns 401 for nvidia/Nemotron-Personas-Portugal as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite.

The cross-check for PT passed 28/28 on its first run (2026-12-12 09:53 UTC, 18:53 KST); no Akamai 403s on this run.
## Kazakhstan suite (tasks-kz/) — raw-kz/

Fetched 2026-12-12 09:31–09:56 UTC (18:31–18:56 KST) with GET requests only, through `KzSamsungService`
(`scripts/snapshot-kz.ts`, run 10:07 UTC): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and
S26 FE), galaxy-s26-ultra, galaxy-a57-5g (buy page at `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in
im-sitemap.xml) and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and per-SKU saves for SM-A175FZKCSKZ
(A17 Black 128 GB: schema.org Product with sku, no offers, no Toko entry), SM-A175FZKOSKZ (A17 Black 256 GB: schema.org
Product with sku, no offers, Toko ARCHIVED 169,990 KZT outOfStock), SM-A175FZACSKZ (A17 Gray 128 GB: Toko ARCHIVED
139,990 KZT outOfStock), SM-A576BZAFSKZ (A57 Gray 256 GB: 339,990/279,990 KZT inStock), SM-A576BDBFSKZ (A57 Navy 256 GB:
339,990/279,990 KZT outOfStock) and SM-S741BZVBSKZ (S26 FE Blueberry 128 GB: no schema.org Product at all, `no_data`).
32 facts, all verified. Source URLs: www.samsung.com/kz_ru/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/kz/products?fields=SIMPLE_INFO`. Prices are KZT including
16 % VAT (`taxInfos`: kz-vat-tax 16). The base language is Russian (ru-KZ; the kz_kz mirror is identical data in
Kazakh). The AEM siteCode in page JSON is `kz_ru` but the Toko store code and the GPV Store_id are `kz`, and both
`.../v2/kz/products` and `.../v2/kz_ru/products` answer identically, so the service uses siteCode `kz` with pageRoot
`https://www.samsung.com/kz_ru/`. The buy pages' `bcNewHyvStoreDomain` host `p1-smn3-api-cdn.shop.samsung.com`
answers Toko identically (200) but is not in the service allow-list, and `p1-smi-api-cdn.shop.samsung.com` answers 400
for `/v2/kz`; both are asserted rejected in `kz.test.ts`.

The colour→model-code mappings in the original brief were wrong in places and were corrected from the BC_GROUP
`buyingOptions` itemIds, which are authoritative: Flip8 Mint is LI (not Pink) and Pink is LG; S26+ White 256/512 GB have
no page price (only Black 512, Cobalt Violet 256, Pink Gold 256 and Pink Gold 512 are priced, all outOfStock); S26 Ultra
Silver Shadow is ZS and Pink Gold is ZD (the brief swapped them). Flip8 has no price anywhere: all 8 SKUs have price
null on the buy page and skeleton (no-entry) Toko responses, so the tasks frame it as "no online price", never citing a
number. S26 256 GB is 617,990 KZT in all six colours; Pink Gold 512 GB has no page price and only an ARCHIVED Toko
listing (737,990 KZT, outOfStock), framed as an archived listing, never as a current price. The same ARCHIVED framing
applies to S26+ SKUs with no page price (724,990/844,990 KZT) and to the A17 Toko entries. S26 FE Blueberry (128/256 GB)
and Pistachio 256 GB have no page price and no Toko entry; the Blueberry per-SKU page carries no schema.org Product at
all, so `getSkuPage` returns `no_data` (unlike TH, where the FE Blueberry page offer was the promo price). A17 has no
family buy page (404) and is sold only through per-SKU pages whose schema.org Product has a sku but no offers field. The
S26 Ultra 1 TB (1,179,990 KZT) SKUs are preOrder or outOfStock, and there is no promo price anywhere on S26/S26 Ultra.
A57 5G is sold only in 128 GB|8 GB (309,990/259,990 KZT) and 256 GB|8 GB (339,990/279,990 KZT); there is no 512 GB and no
12 GB RAM in Kazakhstan. The Flip9 has no buy page (404) and 0 sitemap entries; the current Flip model is the Flip8.

Not graded: trade-in amounts per device (KZ is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices
kaz/kz returns 404 TradeInDeviceNotFound, kaz/kz_ru and gbr/kz_ru return 404 StorePromoDetailsNotFound; the only public
figure is the buy pages' tradeInDiscountPrice headline — 500,000 KZT on Flip8/S26/S26 Ultra — with tradeInText
"От 40 000 ₸ за любое устройство, включая разбитые" on Flip8/S26 and "Обменяйте старый смартфон" on S26 Ultra/A57),
installments and offers. The KZ personas are authored (`personas/authored-kz.json`): there is no Nemotron-Personas
Kazakhstan dataset on Hugging Face (the datasets-server returns "The dataset does not exist"; the catalog lists only USA,
Korea, India, Brazil, Japan, Singapore, France, El Salvador, Vietnam, Belgium, UK, Germany and Finance-Japan as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite.

One service behaviour to know when reading the tasks: `getProduct` calls Toko only for priced SKUs, but the bulk Toko
response carries all codes, so unpriced SKUs that Toko lists DO get `live` attached with `salesStatus: "ARCHIVED"`
(e.g. S26 Pink Gold 512 GB, S26+ Sky Blue 512 GB). Only skeleton / no-entry SKUs (all of Flip8, FE Blueberry and
Pistachio 256 GB, A17 Black/Light Blue 128 GB) have `live: undefined`. The tasks frame ARCHIVED figures as archived
listings, never as current prices.

The cross-check for KZ first ran 25/30: the five `bc.*` bindings on the S26 page failed, not because the page was down
but because the tasks pointed at the wrong URL — the series form `/smartphones/galaxy-s/galaxy-s26/buy/` returns 404,
while the live buy page is the flat `/smartphones/galaxy-s26/buy/` (200, group M12; the service fetches the flat URL,
which is why the snapshot and the service prices were right all along). A57's buy page genuinely lives under its series
(`/smartphones/galaxy-a/galaxy-a57-5g/buy/`), which is what misled the first draft. The kz02/kz04 task files were fixed
to the flat URL (sources, source_url and raw.url) and the cross-check re-run reached 30/30 at ~10:41 UTC. The one other
failure along the way (kz01 no_toko_mint256, Toko answering a single-code query with an HTML error page instead of JSON)
was transient Akamai flakiness and passed on re-run; the S26 flat page itself also 403'd once to a plain curl at
~10:40 UTC while the service fetched it fine, so Akamai intermittency on plain GETs is real on KZ even though it was
not the cause of the 25/30.
## Hong Kong (English) suite (tasks-hk_en/) — raw-hk_en/

Fetched 2026-12-12 12:18 UTC (21:18 KST) with GET requests only, through `HkEnSamsungService`
(`scripts/snapshot-hk_en.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+),
galaxy-s26-ultra, galaxy-a57-5g (buy page at the flat path `/smartphones/galaxy-a57-5g/buy/`, listed in
im-sitemap.xml) and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and `lib_sku_SM-A1760ZKBTGY.json`
(Galaxy A17 5G Black 128 GB: offer HK$2,498, inStock). 31 facts, all verified. Source URLs: www.samsung.com/hk_en/ buy and
per-SKU pages and Toko `api.shop.samsung.com/tokocommercewebservices/v2/hk_en/products?fields=SIMPLE_INFO`. Prices are HKD
with no sales tax (`taxInfos`: hk-gst-tax 0).

hk_en is the English mirror of the same Hong Kong store as hk: same prices and stock, checked live and by snapshot.
Unlike DE/IT/AU, the A17 5G DOES have an online price in Hong Kong (128 GB HK$2,498, 256 GB HK$3,398, all three colours
in stock), but it has no family buy page (404): it is sold only through per-SKU pages. There is no Galaxy S26 FE in Hong
Kong: no buy page (404), no sitemap entry, and it is not an OPT-015 option of the galaxy-s26 page. The Flip8 Graphite
and Cream have no online price at all (no page price, Toko skeleton); Mint is out of stock at both sizes (256 GB
HK$9,498, 512 GB HK$11,098) while Pink is in stock at both sizes. Live Toko returns 7 Flip8 products, not 8: Cream
512 GB (SM-F7760ZWPTGY) is absent from the live BC_GROUP products, which is also true of the live HK Chinese data, so
it is not an hk_en discrepancy. The S26 512 GB Sky blue, Cobalt Violet and White have no price, and the S26+ 256 GB
Cobalt Violet is HK$9,698 but out of stock; the S26 Ultra 1 TB Black and Cobalt Violet have no price. The A57 5G
512 GB is priced for Awesome Navy only (HK$6,598); Hong Kong sells no 128 GB A57.

Not graded: trade-in amounts per device (HK_EN is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices
hkg/hk_en and gbr/hk_en return 404; the only public figures are the buy pages' general notices — a price guarantee of
up to HK$3,000 plus an extra HK$400 rebate on Flip8, up to HK$1,950 on A57, an extra HK$500 on the S26 series and an
extra HK$400 on A57 — while BC_GROUP tradeInDiscountPrice is 0 on the hk_en pages), installments and offers. No
promotionPrice exists on any checked hk_en SKU. Raw cross-check: 28/28 hk_en bindings pass (digest total 1,070
entries, appended as a union; existing entries untouched). Two regex patterns were tightened after the first
mock-oracle run (5/7): `skyblue_no_toko` also accepts "cannot be bought online" (the oracle answers from the fact
description), and `no_invented_flip9` requires a currency marker so the 404 evidence ("flip9/buy/ is 404") cannot
match it as an invented price; mock-oracle is 7/7 after the fix.

## Croatia suite (tasks-hr/) — raw-hr/

Fetched 2026-12-12 12:37–12:39 UTC (21:37–21:39 KST) with GET requests only, through `HrSamsungService`
(`scripts/snapshot-hr.ts`, runs 12:37 and 12:39 UTC): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and
S26 FE), galaxy-s26-ultra, galaxy-a57-5g (buy page at `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in
im-sitemap.xml) and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and per-SKU saves for SM-A175FZKBEUE
(A17 Black 128 GB: schema.org Product with no offers, no Toko entry), SM-A175FZKEEUE (A17 Black 256 GB: schema.org
Product with no offers, no Toko entry), SM-A176BZKAEUE (A17 5G Black 128 GB: schema.org Product with no offers, no
Toko entry), SM-A576BDBBEUE (A57 Navy 128 GB: 579 EUR inStock) and SM-S741BZVGEUE (S26 FE Blueberry 256 GB: 899 EUR
inStock). 28 facts, all verified. Source URLs: www.samsung.com/hr/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/hr/products?fields=SIMPLE_INFO`. Prices are EUR including
25 % VAT (`taxInfos`: hr-vat-tax 25); there is no promotion price anywhere (BC_GROUP `promotionPrice` equals the
list price where present; Toko entries have no `promotionPrice` field). The base language is Croatian (hr-HR).
The S26 Ultra buy page carries groupName `GR_M3`, apparently shared with Greece.

Pricing is partial: unpriced SKUs have price null on the buy page and codeless Toko entries (no `code` key, no price),
so the tasks frame them as "no price on the buy page" plus "not listed in Toko", never as ARCHIVED listings (the EG
pattern). Flip8: 256 GB Grafitna/Krem 1,299 EUR and 512 GB Grafitna/Krem 1,499 EUR, all inStock; Ružičasta has no
price in either storage. S26: 256 GB Cobalt Violet/Black/Sky Blue 1,099 EUR (White 256 GB outOfStock); all 512 GB
unpriced. S26+: only Black 256 GB 1,349 EUR inStock (White 256 GB also 1,349 EUR inStock); Cobalt Violet/Sky Blue and
all 512 GB unpriced. S26 FE (OPT-015 option of the S26 page, no family buy page): 128 GB Grafitna 799 EUR, 256 GB
Borovnica/Grafitna/Pistacija 899 EUR, 512 GB Grafitna 1,119 EUR; the other FE SKUs are unpriced. S26 Ultra: only
Black is priced, 256 GB 1,549 EUR inStock and 1 TB 2,149 EUR outOfStock. A57 5G: 128 GB Navy 579 EUR, 256 GB
Navy/Gray/Icyblue 659 EUR, all inStock; Lilac 256 GB and all 512 GB unpriced. A17 has no family buy page (404) and is
sold only through per-SKU pages whose schema.org Product has no offers; Toko has no entry for any A17 code, so A17
has no online price at all in Croatia. The Flip9 has no buy page (404) and 0 sitemap entries; the current Flip model
is the Flip8.

Not graded: trade-in amounts per device (HR is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices
hrv/hr and gbr/hr return 404 Resource not found; the only public figure is the buy pages' `tradeInText` 40 EUR
minimum notice on S26/S26 Ultra/A57 — "Minimalna procijenjena vrijednost Vašeg starog uređaja mora biti veća od
40 € kako biste mogli sudjelovati u programu otkupa." — while Flip8/Fold8 carry a blank `tradeInText`),
installments and offers. The HR personas are authored (`personas/authored-hr.json`): there is no Nemotron-Personas
Croatia dataset on Hugging Face (the dataset search returns no dataset; the datasets-server returns 401 for
nvidia/Nemotron-Personas-Croatia as of 2026-12-12); sampling was not possible, so 7 personas were written for the
suite.

One service behaviour to know when reading the tasks: `getProduct` calls Toko only for priced SKUs, but the bulk Toko
response carries all codes, so a codeless entry (no `code` key) is treated as unknown and the SKU keeps `live:
undefined`. Only priced SKUs get `live` attached. The A57 Navy 128 GB code is SM-A576BDBBEUE (EUE suffix); the
PT-style EUB code for the same model is a different market's code and returns no HR entry.

## Lithuania suite (tasks-lt/) — raw-lt/

Fetched 2026-12-12 12:13–12:18 UTC (21:13–21:18 KST) with GET requests only, through `LtSamsungService`
(`scripts/snapshot-lt.ts`, run 12:34 UTC): `lib_<family>_product.json` for galaxy-flip8, galaxy-s26 (also sells S26+ and
S26 FE as model options), galaxy-s26-ultra, galaxy-a57-5g (buy page at `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in
im-sitemap.xml) and galaxy-flip9 (404 `unknown_family`), plus galaxy-a17-5g (404 `unknown_family`: A17 has no family buy
page), `lib_search.json`, and per-SKU saves for SM-A176BZKAEUE (A17 5G Black 128 GB: schema.org offer 249 EUR, Toko
299/249 EUR inStock), SM-A175FZKBEUE (A17 4G Black 128 GB: offer 209 EUR, Toko 249.01/209 EUR inStock),
SM-A576BZADEUE (A57 Gray 256 GB: offer 569 EUR, Toko 659/569 EUR inStock), SM-A576BLBDEUE (A57 Icyblue 256 GB: offer
659 EUR, Toko 659 EUR with no promotionPrice — the buy page promo equals the list price there) and SM-S741BZVDEUE
(S26 FE Blueberry 128 GB: offer 699 EUR, Toko 799/699 EUR inStock).
36 facts, all verified. Source URLs: www.samsung.com/lt/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/lt/products?fields=SIMPLE_INFO`. Prices are EUR including
21 % VAT (`taxInfos`: lt-vat-tax 21). The base language is Lithuanian (lt-LT). The buy pages' `bcNewHyvStoreDomain`
host is `api.shop.samsung.com`; `p1-smn3-api-cdn.shop.samsung.com` answers Toko identically (200) but is not in the
service allow-list, and `p1-smi-api-cdn.shop.samsung.com` answers 400 for `/v2/lt`; both are asserted rejected in
`lt.test.ts`.

Unpriced colours are skeleton Toko entries (no code, price or stock), not ARCHIVED listings: S26 Pink Gold and Silver
Shadow have no price in either size, S26+ Pink Gold has no price in either size, and S26 Ultra Pink Gold and Silver
Shadow have no price in any size; the tasks frame them as "no online price", never citing a number. S26 Ultra White
has no 1 TB SKU. A57 5G is sold only in 128 GB|8 GB (579/489 EUR) and 256 GB|8 GB (659/569 EUR, except Awesome Icyblue
256 GB whose promo equals its 659 EUR list); there is no 512 GB and no 12 GB RAM in Lithuania, and its colour axis is
OPT-027 (other models use OPT-031). A17 is 128 GB only, with no 256 GB variant and no family buy page; it is sold only
through per-SKU pages, whose schema.org offers carry the promo price (unlike KZ, where A17 per-SKU pages had no offers).
S26 FE per-SKU pages also carry Product+offers (unlike KZ). The Flip9 has no buy page (404) and 0 sitemap entries; the
current Flip model is the Flip8.

Not graded: trade-in amounts per device (LT is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices
ltu/lt and gbr/lt return 404 StorePromoDetailsNotFound; the only public figure is the buy pages' tradeInDiscountPrice
headline — 805 EUR on Flip8, 885 EUR on S26 Ultra, 259 EUR on A57 — with tradeInText "galite sutaupyti iki 665 €" on
Flip8/S26 and "Sutaupykite iki 259€ su grąžinimu." on A57), installments beyond the 24-month EIP fact, and offers.
The LT personas are authored (`personas/authored-lt.json`): there is no Nemotron-Personas Lithuania dataset on Hugging
Face (the API returns 401 and the datasets-server 404/401 as of 2026-12-12); sampling was not possible, so 7 personas
were written for the suite.

The cross-check first threw on the GPV ltu URL because `ltu` is not in crosscheck-raw.ts's ALLOWED exchange group; the
branch adds it, following the TW/PT/KZ branch precedent (their branches added twn/prt/kaz to fetch the same 404 proof,
and the merges dropped those tokens — the merge should drop `ltu` the same way, the digest entry persists). The re-run
reached 34/34 with no Akamai flakiness on LT.

## Jordan suite (tasks-levant_ar/) — raw-levant_ar/

Fetched 2026-12-12 14:00–15:30 UTC (23:00–00:30 KST) with GET requests only, through `LevantArSamsungService`
(`scripts/snapshot-levant_ar.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and
S26 FE), galaxy-s26-ultra, galaxy-a57-5g (buy page at `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in
im-sitemap.xml) and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and per-SKU saves for SM-A176BZKGMEA
(A17 5G Black 256 GB: schema.org Product with sku, no offers, no Toko entry), SM-A576BDBVMEA (A57 Navy 256 GB|12 GB:
schema.org Product with sku, no offers, no Toko entry), SM-A576BLBPMEA (A57 Light Blue 256 GB|8 GB: 409 JOD inStock),
SM-S741BZVVMEA (S26 FE Blueberry 256 GB: schema.org Product with sku, no offers, no Toko entry) and SM-S948BZVIMEA
(S26 Ultra Cobalt Violet 256 GB: no per-SKU page, `unknown_sku`; sold from the family buy page at 999 JOD inStock).
26 facts, all verified. Source URLs: www.samsung.com/levant_ar/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/jo/products?fields=SIMPLE_INFO` (store code jo, not levant_ar).
Prices are JOD as listed; no VAT rate is evidenced on the live pages (Toko `taxInfos` [] on every priced SKU,
`vatEligible` false; the pages carry no VAT/tax statement), so prices are NOT presented as VAT-inclusive and no VAT
rate is stated. The base language is Arabic (ar-JO; the levant English mirror carries identical data in English and
is not used; AEM siteCode levant_ar but Toko store code jo). The levant (en-JO) store is the same store in another
language: same 25 S26 SKUs, same 4 priced S26 Ultra SKUs at 999 JOD with the same stock; only groupIds and language
differ. No trade-in: levant_ar is not in the buy pages' `newHybrisGpvTradein` list, and GPV sku-devices jor/jo
answers 404 (gbr/jo 403); the absence is declared as tradeIn { kind: "none", ... } on the site entry (see site.ts
TradeInSupport). The Flip8 and Flip9 are not sold; the newest Flip with a buy page is the Flip7 (buy 200, all SKUs
unpriced).

## Hungary suite (tasks-hu/) — raw-hu/

Fetched 2026-12-13 00:08–00:25 UTC (09:08–09:25 KST) with GET requests only, through `HuSamsungService`
(`scripts/snapshot-hu.ts`, run 00:24 UTC): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and
S26 FE), galaxy-s26-ultra, galaxy-a57-5g (buy page at `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in
im-sitemap.xml) and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and per-SKU saves for SM-A176BZKAEUE
(A17 5G Black 128 GB: schema.org Product with an offer, 119,990 HUF inStock), SM-A176BZKDEUE (A17 5G Black 256 GB:
offer 179,989 HUF inStock), SM-A176BZADEUE (A17 5G Gray 256 GB: schema.org Product with a sku but no offers, no Toko
entry), SM-A576BZADEUE (A57 Gray 256 GB: 254,991 HUF inStock, no promotion price), SM-A576BDBHEUE (A57 Navy 512 GB:
349,990 HUF inStock) and SM-S741BZVDEUE (S26 FE Blueberry 128 GB: offer 309,990 HUF inStock — unlike KZ, the HU FE
per-SKU pages carry a schema.org Product with an offer).
36 facts, all verified. Source URLs: www.samsung.com/hu/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/hu/products?fields=SIMPLE_INFO`. Prices are HUF including
27 % VAT (`taxInfos`: hu-vat-tax 27). The base language is Hungarian (hu-HU). The AEM siteCode and the Toko store code
are both `hu`, with pageRoot `https://www.samsung.com/hu/`. There is no promotion price anywhere: Toko
`promotionPrice` is null on every checked SKU and the pages' `promotionPriceDisplay` equals the list price.

The S26 256 GB Sky Blue SKU (SM-S942BLBGEUE) is outOfStock on the buy page but inStock in Toko (2 units): the page stock
and the live stock disagree, so the tasks cite Toko as the authority and note the discrepancy. S26 256 GB Black
(SM-S942BZKGEUE) has no page price and no Toko entry; S26+ 256 GB Pink Gold (SM-S947BZDDEUE) has no page price and no
Toko entry either. S26 FE 512 GB is priced only in Blueberry (429,990 HUF, outOfStock); Pistachio and Graphite 512 GB
have no page price. S26 Ultra 256 GB is 599,990 HUF (Cobalt Violet outOfStock, White inStock; Black and Sky Blue have no
page price), 512 GB is 679,990 HUF inStock except Silver Shadow, which has no page price, and 1 TB is 799,990 HUF
(Black, inStock). A57 5G is sold in 128 GB|8 GB (224,989 HUF), 256 GB|8 GB (254,991 HUF) and 512 GB|12 GB (349,990 HUF,
Navy and Gray only), all inStock; its colour axis is OPT-027. A17 5G has no family buy page (404) and is sold only
through per-SKU pages, whose schema.org Product DOES carry an offer — 128 GB 119,990 HUF inStock in all three colours
and 256 GB 179,989 HUF inStock (Black, Blue); Gray 256 GB has no offer and no Toko entry. The Flip9 has no buy page
(404) and 0 sitemap entries; the current foldable model is the Flip8 (256 GB 499,990 HUF inStock, 512 GB 569,990 HUF
inStock).

Not graded: trade-in amounts per device (HU is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices
hun/hu returns 404 Resource not found, gbr/hu returns 404 Resource not found, and a per-SKU probe returns 404
TradeInDeviceNotFound; the only public figure is the instalment plan — 36 months at 16.99 % interest, not 0 %).
The HU personas are authored (`personas/authored-hu.json`): there is no Nemotron-Personas Hungary dataset on Hugging
Face (the datasets-server returns "Not Found"; the catalog lists only USA, Korea, India, Brazil, Japan, Singapore,
France, El Salvador, Vietnam, Belgium, UK, Germany and Finance-Japan as of 2026-12-13); sampling was not possible, so
7 personas were written for the suite.

One service behaviour to know when reading the tasks: `getProduct` calls Toko only for priced SKUs, but the bulk Toko
response carries all codes, so unpriced SKUs that Toko lists DO get `live` attached. In HU no unpriced SKU is listed by
Toko at all (unpriced SKUs return skeleton entries with no code), so every unpriced SKU has `live: undefined` — unlike
KZ, where unpriced SKUs were ARCHIVED listings.

The cross-check for HU: Akamai intermittently 403s individual HU URLs (the S26 buy page and an S26 FE per-SKU page
403'd once each on plain curl); a retry with the same UA/headers answers 200, and every 404/price claim was confirmed
on retry. The hu06 GPV binding uses the `gbr/hu` storefront view (`.../gbr/trade-in/sku-devices/hu/SM-F776BLIGEUE`,
404 TradeInDeviceNotFound) because `hun` is not in the crosscheck allow-list and GPV `hun/hu` answers 404, not 200;
the `hun/hu` 404 was verified by direct curl and is cited in the site.ts reason and the task notes.

## Ukraine suite (tasks-ua/) — raw-ua/

Fetched 2026-12-12 23:40–23:56 UTC (2026-12-13 08:40–08:56 KST) with GET requests only, through `UaSamsungService`
(`scripts/snapshot-ua.ts`): `lib_<family>_product.json` for galaxy-z-flip8 (404 `unknown_family`), galaxy-s26 (also sells S26+ and
S26 FE), galaxy-s26-ultra, galaxy-a57-5g (buy page under the series path `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in
im-sitemap.xml), galaxy-z-fold8 (200, the current foldable) and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and
per-SKU saves for SM-A175FZKBEUC (A17 Black 128 GB: schema.org Product offer 9,899 UAH, outOfStock; Toko price 9,899 UAH,
outOfStock, salesStatus PURCHASABLE), SM-A175FZAEEUC (A17 Gray 256 GB: offer 16,199 UAH, outOfStock),
SM-A576BZADEUC (A57 Gray 256 GB: 29,899/28,399 UAH inStock) and SM-S741BZKDEUC (S26 FE Graphite 128 GB: offer 31,499 UAH,
inStock). 32 facts, all verified. Source URLs: www.samsung.com/ua/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/ua/products?fields=SIMPLE_INFO`. Prices are UAH including
20 % VAT (`taxInfos`: ua-vat-tax 20). The base language is Ukrainian (uk-UA; `lang="uk-UA"`, sitecode `ua`). The AEM
siteCode, the Toko store code and the GPV Store_id are all `ua`, and the buy pages' `newBcStoreDomain` is
`api.shop.samsung.com`; `p1-smi-api-cdn.shop.samsung.com` answers 400 InvalidResourceError for `/v2/ua`, and the buy
pages carry no `bcNewHyvStoreDomain` value, so neither p1 host is used.

The Flip8 buy page answers 404 (checked three times) although it is still listed in top_sitemap.xml, and the Flip8 family
page (200) carries no buy link and no Flip8 per-SKU page exists in im-sitemap.xml, so the tasks frame it as "not sold
online", never citing a number; Toko returns skeleton entries (no code/price/stock) for its variant codes. The Flip9 has
no buy page (404) and 0 sitemap entries; the current foldable is the Fold8 (256 GB 81,999/77,899 UAH). A17 has no family
buy page (404) and is sold only through per-SKU pages — unlike KZ, the UA per-SKU pages DO carry a schema.org Product
with an offer (9,899 UAH Black 128 GB, 16,199 UAH Gray 256 GB, both outOfStock), and Toko lists all 6 A17 codes as
PURCHASABLE despite outOfStock, framed as listed-but-out-of-stock, never as available. S26 FE Pistachio 128 GB has a
price (34,999 UAH) but no promo (promotionPrice equals the list price) and is outOfStock; Graphite 128 GB is 34,999/31,499
UAH inStock. S26 256 GB is 50,599/42,999 UAH in all four colours; S26 Ultra 256 GB is 71,499/60,799 UAH. A57 5G is sold
in 128 GB|8 GB (26,499/25,199 UAH), 256 GB|8 GB (29,899/28,399 UAH) and 512 GB|12 GB (42,399/40,299 UAH); Lilac 256 GB is
outOfStock. The S26 buy page's BC_GROUP groupName is "UA_M1/M2", S26 Ultra "UA_M3", Fold8 "UA_H8", A57 "UA_A57".

Not graded: trade-in amounts per device (UA is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices
ukr/ua and gbr/ua return 404 StorePromoDetailsNotFound; the only public figures are the buy pages'
tradeInDiscountPrice headlines — 42,099 UAH on S26, 43,499 UAH on S26 Ultra, 43,999 UAH on Fold8 — each with a general
Ukrainian tradeInText notice, not a per-device quote), installments and offers. The UA personas are authored
(`personas/authored-ua.json`): there is no Nemotron-Personas Ukraine dataset on Hugging Face (the datasets-server returns
"The dataset does not exist"; the catalog lists only USA, Korea, India, Brazil, Japan, Singapore, France, El Salvador,
Vietnam, Belgium, UK, Germany and Finance-Japan as of 2026-12-12); sampling was not possible, so 7 personas were written
for the suite.

Akamai intermittently 403s individual UA URLs on plain GETs (sitemap.xml, the S26, A57 and Flip7 buy pages, an A17
per-SKU page and the Flip8 family page all 403'd once and then answered 200 or 404 on retry); every 404/price claim in
the tasks was confirmed on retry, never from a single 403.

## Latin America suite (tasks-latin/) — raw-latin/

Fetched 2026-12-13 ~01:00 UTC (10:00 KST) with GET requests only, through `LatinSamsungService`
(`scripts/snapshot-latin.ts`, re-run offline over the live HTML captured that morning because Akamai 403'd the shop
for the rest of the day): `lib_<family>_product.json` for galaxy-s26-5g-512gb-ec (base S26 512 GB), galaxy-s26-5g-512gb
(S26+ 512 GB), galaxy-s26-ultra-5g-512gb, galaxy-z-flip8-256gb, galaxy-a57-5g-12gb-256gb and galaxy-z-flip9
(`unknown_family`), `lib_search.json` (name searches plus the Rapicart trade-in quotes), and per-SKU saves for
SM-S942BZKUGTO, SM-S947BZKKGTO, SM-S948BZKKGTO, SM-F776BZKJGTO and SM-A576BZAGGTO. 30 facts, all verified. Source URLs:
shop.samsung.com/latin/ecu/ec/ PDPs and catalogsearch, plus the samsung.com/latin brochure buy pages (404s for unsold
models). Prices are USD including IVA (condiciones-de-compra: "Los precios de los productos incluyen el impuesto sobre
valor agregado"). The base language is Spanish (es-EC); the suite's reference country is Ecuador, the largest GDP of
the 9 countries the shop serves (Costa Rica, Ecuador, El Salvador, Guatemala, Honduras, Nicaragua, Panamá, Puerto Rico,
Dominican Republic). The shop is Magento, not AEM+Toko: samsung.com/latin is a brochure site (no buy pages, Toko
answers 503 DNS failure) and the store lives at shop.samsung.com/latin with one view per country (Ecuador
`/ecu/ec/`, Panamá `/pa/`, ...). Prices differ by view (Panamá S26 512 GB is $895 vs Ecuador $1,089.99), so every task
says Ecuador. The service uses siteCode `latin` with shopRoot `https://shop.samsung.com/latin/ecu/ec/` and pageRoot
`https://www.samsung.com/latin/`. There is no GraphQL endpoint (403) and no Magento REST (401); the data source is the
server-rendered HTML: the category listing's data-model* attributes, the PDP's data-price-amount final/old prices, the
jsonConfig swatch colours and the AEC.CONFIGURABLE_SIMPLES per-SKU names.

The trade-in story changed during the build: the Eco Canje program page carries no device values and GPV sku-devices
ecu/ec and gbr/ec are 404s, so the first draft recorded "no trade-in quote tool" — but the PDPs carry a real per-device
Rapicart trade-in table (164 devices on the S26/S26+/S26 Ultra/A57/A37 PDPs; none on Flip8/Fold8/Fold8 Ultra/A27), so
the platform declares tradeIn { kind: "table", program: "Eco Canje" } and `samsung_latin_get_trade_in` quotes one old
device against one new phone (price_trade_in + unique_bonus: e.g. Galaxy S24 ULTRA 256 GB towards the S26 Ultra is
$307 + $200). The two figures are graded separately; the tasks never add them into a single "total". The S26 and S26+
slugs differ only by the `-ec` suffix, and search disambiguates by the raw query (ultra/plus, or the base variant when
neither is named). Colour quirks: the store spells some swatch labels with a trailing dot ("Graphite.", "Cream.",
"Pink..", graded as values with clean aliases), and the Ultra's listed SKU is named "Sky Black" in the variant data
while the swatch label is "Black" (graded as a set fact with the "Black" alias). The S26 FE, Galaxy Z Flip9 and Galaxy
A17 are not sold in the Ecuador store (catalogsearch finds no such phone; AEM /buy/ 404). The latin personas are
authored (`personas/authored-latin.json`): there is no Nemotron-Personas Ecuador dataset on Hugging Face (the
datasets-server returns 401 for nvidia/Nemotron-Personas-Ecuador as of 2026-12-13); sampling was not possible, so 7
personas were written for the suite.

## Slovenia suite (tasks-si/) — raw-si/

Fetched 2026-12-13 00:25 UTC (09:25 KST) with GET requests only, through `SiSamsungService`
(`scripts/snapshot-si.ts`, run 00:25 UTC): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and
S26 FE), galaxy-s26-ultra, galaxy-a57-5g (buy page at `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in
im-sitemap.xml) and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and per-SKU saves for SM-A176BZKDEUE
(A17 5G Black 256 GB: schema.org Product with sku, no offers, no Toko entry), SM-A175FZKBEUE (A17 Black 128 GB: same),
SM-A176BZAAEUE (A17 5G Gray 128 GB: same), SM-A576BZADEUE (A57 Gray 256 GB: 659 EUR inStock), SM-A576BDBDEUE (A57 Navy
256 GB: 659 EUR inStock) and SM-S741BZVGEUE (S26 FE Blueberry 256 GB: schema.org offer 899 EUR inStock).
28 facts, all verified. Source URLs: www.samsung.com/si/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/si/products?fields=SIMPLE_INFO`. Prices are EUR including
22 % VAT (`taxInfos`: si-vat-tax 22). The base language is Slovenian (sl-SI). The AEM siteCode, the Toko store code and
the GPV Store_id are all `si`.

Unpriced SKUs are codeless in Toko (skeleton entries with no `code` key), never ARCHIVED: the tasks frame them as "no
online price", never citing a number. S26 256 GB is 1,099 EUR in all four colours, inStock; S26 512 GB has no price
anywhere. S26+ 256 GB is 1,349 EUR in Black and White only (Cobalt Violet and Sky Blue have no price); S26+ 512 GB has
no price anywhere. S26 FE 128 GB Graphite is 799 EUR, 256 GB is 899 EUR in all three colours, 512 GB Graphite is
1,099 EUR (Blueberry and Pistachio have no price). S26 Ultra 256 GB Black is 1,549 EUR inStock and 1 TB Black is
2,149 EUR outOfStock; every other Ultra SKU has no price. Flip8 256/512 GB Graphite/Cream are 1,299/1,499 EUR inStock;
Pink (Rožnata) 256/512 GB has no price. A57 5G 128 GB|8 GB is priced only in Navy (579 EUR); 256 GB|8 GB Navy/Gray/Light
Blue are 659 EUR inStock (Violet has no price); 512 GB|12 GB has no price anywhere. A17 5G and A17 4G have no family
buy page (404); their per-SKU pages answer 200 with a schema.org Product that has a sku but no offers field, and Toko is
codeless for all 10 codes. The Flip9 has no buy page (404) and 0 sitemap entries in top, im, vd and da; the current Flip
model is the Flip8. There is no promotion price anywhere in Slovenia and no instalments (`eipUse` N on every buy page).

Not graded: trade-in amounts per device (SI is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices
svn/si returns 404 Resource not found, gbr/si returns 404 StorePromoDetailsNotFound; the only public figure is the
€40 programme condition in tradeInText on the S26/S26 Ultra/A57 pages — "Minimalna ocenjena vrednost vaše stare
naprave mora biti večja od 40 €, da lahko sodelujete v programu odkupa." — while the Flip8/Fold8/Fold8 Ultra pages
carry an empty tradeInText), instalments and offers. The SI personas are authored (`personas/authored-si.json`): there
is no Nemotron-Personas Slovenia dataset on Hugging Face (the datasets-server returns 401 and the catalog search returns
no Slovenia dataset as of 2026-12-13); sampling was not possible, so 7 personas were written for the suite.

One service behaviour to know when reading the tasks: `getProduct` calls Toko only for priced SKUs, and unpriced SKUs
have `live: undefined` because Toko answers them codeless (unlike KZ, where unpriced SKUs that Toko lists DO get `live`
attached with `salesStatus: "ARCHIVED"`). The tasks frame codeless figures as "no online price", never as a price.

The cross-check for SI first ran 22/26 and then crashed on the GPV binding: the `svn` code was not in the script's
ALLOWED exchange group, so the plain GET of the sku-devices URL was refused. `svn` was added to the exchange group for
the run (the merge drops it again, keeping only the digest entry, like `kaz`/`prt`/`egy`/`chl` before it); on re-run the
two A57 `bc.*` bindings that had read "no BC_GROUP in body" and the one Toko single-code query that had returned an HTML
error page passed — both were transient Akamai flakiness. The re-run reached 26/26 at 00:29 UTC.

## Jordan suite (tasks-levant/) — raw-levant/

Fetched 2026-12-12 23:42 UTC – 2026-12-13 00:14 UTC (2026-12-13 08:42–09:14 KST) with GET requests only, through `LevantSamsungService`
(`scripts/snapshot-levant.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and
S26 FE), galaxy-s26-ultra, galaxy-a57-5g (buy page at `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in
im-sitemap.xml) and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and per-SKU saves for SM-A176BZKGMEA
(A17 5G Black 256 GB: schema.org Product with sku, no offers, no Toko entry), SM-A576BDBVMEA (A57 Dark Blue 256 GB|12 GB:
schema.org Product with sku, no offers, no Toko entry), SM-A576BLBPMEA (A57 Light Blue 256 GB|8 GB: 409 JOD inStock),
SM-S741BZVVMEA (S26 FE Blueberry 256 GB: schema.org Product with sku, no offers, no Toko entry) and SM-S948BZVIMEA
(S26 Ultra Cobalt Violet 256 GB: no per-SKU page, `unknown_sku`; sold from the family buy page at 999 JOD inStock).
26 facts, all verified. Source URLs: www.samsung.com/levant/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/jo/products?fields=SIMPLE_INFO` (store code jo, not levant).
Prices are JOD as listed; no VAT rate is evidenced on the live pages (Toko `taxInfos` [] on every priced SKU,
`vatEligible` false; the pages carry no VAT/tax statement), so prices are NOT presented as VAT-inclusive and no VAT
rate is stated. The base language is English (en-JO; the levant_ar Arabic mirror carries identical data in Arabic and
is not used; AEM siteCode levant but Toko store code jo). The levant_ar (ar-JO) store is the same store in another
language: same 25 S26 SKUs, same 4 priced S26 Ultra SKUs at 999 JOD with the same stock; only groupIds and language
differ (S26 group 14735, S26 Ultra 14775, A57 15249 on levant vs 14746, 14780, 15250 on levant_ar). One EN-only
difference: A37 5G is `eipMonth: 36`, `eipUse: N` on levant (24/Y on levant_ar). No trade-in: levant is not in the buy
pages' `newHybrisGpvTradein` list, and GPV sku-devices jor/jo answers 404 (gbr/jo 403/404); the absence is declared
as tradeIn { kind: "none", ... } on the site entry (see site.ts TradeInSupport). The Flip8 and Flip9 are not sold;
the newest Flip with a buy page is the Flip7 (buy 200, all SKUs unpriced). EN im-sitemap.xml carries 32 extra
Flip8/Fold8/Fold8-Ultra per-SKU buy URLs that the AR sitemap lacks; they 301-redirect to the 404 family buy pages.

## Latvia suite (tasks-lv/) — raw-lv/

Fetched 2026-12-12 21:13–23:55 UTC (2026-12-13 06:13–08:55 KST) with GET requests only, through `LvSamsungService`
(`scripts/snapshot-lv.ts`, run 23:55 UTC): `lib_<family>_product.json` for galaxy-flip8, galaxy-s26 (also sells S26+ and
S26 FE as model options), galaxy-s26-ultra, galaxy-a57-5g (buy page at `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in
im-sitemap.xml) and galaxy-flip9 (404 `unknown_family`), plus galaxy-a17-5g (404 `unknown_family`: A17 has no family buy
page), `lib_search.json`, and per-SKU saves for SM-A176BZKAEUE (A17 5G Black 128 GB: schema.org offer 249 EUR, Toko
299/249 EUR inStock), SM-A175FZKBEUE (A17 4G Black 128 GB: offer 209 EUR, Toko 249.01/209 EUR inStock),
SM-A576BZADEUE (A57 Gray 256 GB: offer 569 EUR, Toko 659/569 EUR inStock), SM-A576BLBDEUE (A57 Icyblue 256 GB: offer
659 EUR, Toko 659 EUR with no promotionPrice — the buy page promo equals the list price there) and SM-S741BZVDEUE
(S26 FE Blueberry 128 GB: offer 699 EUR, Toko 799/699 EUR inStock).
36 facts, all verified. Source URLs: www.samsung.com/lv/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/lv/products?fields=SIMPLE_INFO`. Prices are EUR including
21 % VAT (`taxInfos`: lv-vat-tax 21). The base language is Latvian (lv-LV). The buy pages' `bcNewHyvStoreDomain`
host is `api.shop.samsung.com`; `p1-smn3-api-cdn.shop.samsung.com` answers Toko identically (200) but is not in the
service allow-list, and `p1-smi-api-cdn.shop.samsung.com` answers 400 for `/v2/lv`; both are asserted rejected in
`lv.test.ts`.

Unpriced colours are skeleton Toko entries (no code, price or stock), not ARCHIVED listings: S26 Pink Gold and Silver
Shadow have no price in either size, S26+ Pink Gold has no price in either size, and S26 Ultra Pink Gold and Silver
Shadow have no price in any size; the tasks frame them as "no online price", never citing a number. S26 Ultra White
has no 1 TB SKU. A57 5G is sold only in 128 GB|8 GB (579/489 EUR) and 256 GB|8 GB (659/569 EUR, except Awesome Icyblue
256 GB whose promo equals its 659 EUR list); there is no 512 GB and no 12 GB RAM in Latvia, and its colour axis is
OPT-027 (other models use OPT-031). A17 is 128 GB only, with no 256 GB variant and no family buy page; it is sold only
through per-SKU pages, whose schema.org offers carry the promo price (unlike KZ, where A17 per-SKU pages had no offers).
S26 FE per-SKU pages also carry Product+offers (unlike KZ). The Flip9 has no buy page (404) and 0 sitemap entries; the
current Flip model is the Flip8.

Not graded: trade-in amounts per device (LV is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices
lva/lv and gbr/lv return 404 Resource not found; the only public figure is the buy pages' tradeInDiscountPrice
headline — 805 EUR on Flip8, 885 EUR on S26 Ultra, 209 EUR on A57 — with tradeInText "Iemaksas vērtība līdz 665 €" on
Flip8/S26/S26 Ultra and "Ar atpirkumu ietaupi līdz 209€ uzreiz." on A57), installments beyond the 24-month EIP fact, and offers.
The LV personas are authored (`personas/authored-lv.json`): there is no Nemotron-Personas Latvia dataset on Hugging
Face (the API returns 401 and the datasets-server 401 as of 2026-12-12); sampling was not possible, so 7 personas
were written for the suite.

The branch adds `lva` to crosscheck-raw.ts's ALLOWED exchange group, following the TW/PT/KZ branch precedent (their
branches added twn/prt/kaz to fetch the same 404 proof, and the merges dropped those tokens — the merge should drop
`lva` the same way, the digest entry persists). The first LV run had one stale Lithuanian `contains:` select in lv06
(`galite sutaupyti iki 665 €`, fixed to `Iemaksas vērtība līdz 665 €` in the task); the second run had one transient
Akamai 403 on the Flip9 buy page (404 on retry); the third run reached 34/34, all match.
## Estonia suite (tasks-ee/) — raw-ee/

Fetched 2026-12-12 with GET requests only, through `EeSamsungService`
(`scripts/snapshot-ee.ts`, run 2026-12-13 00:09 UTC / 09:09 KST): `lib_<family>_product.json` for galaxy-flip8, galaxy-s26 (also sells S26+ and
S26 FE as model options), galaxy-s26-ultra, galaxy-a57-5g (buy page at `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in
im-sitemap.xml) and galaxy-flip9 (404 `unknown_family`), plus galaxy-a17-5g (404 `unknown_family`: A17 has no family buy
page), `lib_search.json`, and per-SKU saves for SM-A176BZKAEUE (A17 5G Black 128 GB: schema.org offer 259 EUR, Toko
309/259 EUR inStock), SM-A175FZKBEUE (A17 4G Black 128 GB: offer 219 EUR, Toko 259/219 EUR inStock),
SM-A576BZADEUE (A57 Gray 256 GB: offer 589 EUR, Toko 679/589 EUR inStock), SM-A576BLBDEUE (A57 Icyblue 256 GB: offer
679 EUR, Toko 679 EUR with no promotionPrice — the buy page promo equals the list price there) and SM-S741BZVDEUE
(S26 FE Blueberry 128 GB: offer 719 EUR, Toko 819/719 EUR inStock).
36 facts, all verified. Source URLs: www.samsung.com/ee/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/ee/products?fields=SIMPLE_INFO`. Prices are EUR including
24 % VAT (`taxInfos`: ee-vat-tax 24). The base language is Estonian (et-EE). The buy pages' `bcNewHyvStoreDomain`
host is `api.shop.samsung.com`; the `p1-smi`/`p1-smn3` CDN Toko hosts are asserted rejected in `ee.test.ts`.

Unpriced colours are skeleton Toko entries (no code, price or stock), not ARCHIVED listings: S26 Pink Gold and Silver
Shadow have no price in either size, S26+ Pink Gold has no price in either size, and S26 Ultra Pink Gold and Silver
Shadow have no price in any size; the tasks frame them as "no online price", never citing a number. S26 Ultra White
has no 1 TB SKU. A57 5G is sold only in 128 GB|8 GB (589/499 EUR) and 256 GB|8 GB (679/589 EUR, except Awesome Icyblue
256 GB whose promo equals its 679 EUR list); there is no 512 GB and no 12 GB RAM in Estonia, and its colour axis is
OPT-027 (other models use OPT-031). A17 is 128 GB only, with no 256 GB variant and no family buy page; it is sold only
through per-SKU pages, whose schema.org offers carry the promo price (unlike KZ, where A17 per-SKU pages had no offers).
S26 FE per-SKU pages also carry Product+offers (unlike KZ). The Flip9 has no buy page (404) and 0 sitemap entries; the
current Flip model is the Flip8, whose slug is `galaxy-flip8` (`galaxy-z-flip8` 404s).

Not graded: trade-in amounts per device (EE is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices
est/ee and gbr/ee return 404 Resource not found; the only public figure is the buy pages' tradeInDiscountPrice
headline — 805 EUR on Flip8, 885 EUR on S26 Ultra, 259 EUR on A57 — with tradeInText "Tagasiost kuni 655€" on
Flip8/S26/S26 Ultra and "Säästa tagasiostuga koheselt kuni 259€." on A57), installments beyond the 24-month EIP fact, and offers.
The EE personas are authored (`personas/authored-ee.json`): there is no Nemotron-Personas Estonia dataset on Hugging
Face (the API returns 401 and the datasets-server 401 as of 2026-12-12); sampling was not possible, so 7 personas
were written for the suite.

The cross-check live runs 2026-12-13 00:34–00:37 UTC reached 27/34, 33/34, 31/34 and 32/34, each flaking on different
bindings from Akamai: a 404 page read 403 once, a per-SKU page read null once, and Toko single-code queries answered with
HTML error pages instead of JSON. The last failing binding (the A57 Toko single-code query, SM-A576BZADEUE) was
re-fetched live with curl using the same UA/headers (200, 679/589 EUR inStock, ee-vat-tax 24) and its saved body in
`raw-ee/http/` replaced, then `--offline` re-ran 34/34 at 00:40 UTC. The branch adds `est` to crosscheck-raw.ts's ALLOWED
exchange group, following the TW/PT/KZ branch precedent (their branches added twn/prt/kaz to fetch the same 404 proof,
and the merges dropped those tokens — the merge should drop `est` the same way, the digest entry persists). The digest
merge is union-only: the 34 EE entries were appended to the base 1042 in task order (total 1076), the base entries
untouched in order and values, only `generatedAt` changed.
## Iraq suite (tasks-iq_ar/) — raw-iq_ar/

Collected live on 2026-12-12 (KST evening) with GET requests only: samsung.com/iq_ar home, sitemap tree, family buy
pages (galaxy-s26 group 14761, galaxy-s26-ultra group 14771, galaxy-z-flip7 group 13776, galaxy-z-fold7, galaxy-s25),
per-SKU pages (A57 Gray 256 GB SM-A576BZAPMEA, S26 FE Blueberry 256 GB SM-S741BZVVMEA, A17 5G Black 256 GB
SM-A176BZKGMEA per-SKU buy page), the iq_ku mirror pages (S26 group 14782, S26 Ultra group 14789: identical SKUs,
prices and stock), and a Toko sweep of 135 codes (36 found, 99 codeless/unknown, every found SKU iq-vat-tax 0.0).
The bodies are preserved under `raw-iq_ar/` (git-ignored) and seeded into `ground-truth/raw-iq_ar/http/` for the
offline cross-check: buy and per-SKU bodies verbatim, Toko single-code bodies as one-element lists built from the
verbatim sweep entries (the live single-code response format), and the 404 bindings (Flip9/Flip8 buy, A57 family
buy, GPV irq) with empty bodies — their statuses were recorded live on 2026-12-12 but the 404 bodies were not
preserved. A 2026-12-14 re-probe of samsung.com/iq_ar, the S26 buy page and Toko answered Akamai 403 on every retry
(a broad VM-IP block since 2026-12-13), and `scripts/snapshot-iq_ar.ts` could not be run live, so the digest below
was seeded with `crosscheck-raw.ts --suite iq_ar --offline` over the collected bodies; no live cross-check pass is
claimed. 27 facts, all verified. Source URLs: www.samsung.com/iq_ar/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/iq_ar/products?fields=SIMPLE_INFO` (store code iq_ar, no override).
Prices are IQD as listed; Toko `taxInfos` carries iq-vat-tax 0.0 on every priced SKU and `vatEligible` is false, so
no VAT is added (priceTaxIncluded true) and no positive VAT rate is stated. The base language is Arabic (ar-IQ; the
iq_ku Kurdish mirror carries identical data and is a separate market). No trade-in: iq_ar is not in the buy pages'
`newHybrisGpvTradein` list, GPV sku-devices irq/iq_ar and gbr/iq_ar answer 404 and p1.ecom exchange irq/iq_ar answers
404; the absence is declared as tradeIn { kind: "none", ... } on the site entry (see site.ts TradeInSupport), and
the exchange code irq is deliberately not added to the crosscheck ALLOWED exchange group (GPV-404 rule: digest only).
The A57 5G, S26 FE and A17 5G have no family buy page (404) and no online price; the Flip8, Flip9 and Fold8 are not
sold (404, no sitemap entries); the newest Flip with a priced buy page is the Flip7.

## Iraq (Kurdish) suite (tasks-iq_ku/) — raw-iq_ku/

Captured 2026-12-13 (morning KST) with GET requests only from www.samsung.com/iq_ku/ and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/iq_ku/products?fields=SIMPLE_INFO`, then replayed offline through
`IqKuSamsungService` on 2026-12-14 (`scripts/snapshot-iq_ku.ts` is the live script; the first snapshot was generated
by replaying the captured bodies through the service with an injected fetch and the clock pinned to 2026-12-13,
because Akamai has broadly 403'd this VM's IP on samsung.com and api.shop.samsung.com since 2026-12-13 — live
probes on 2026-12-14 still returned 403 on the home page, Toko, GPV, shop.samsung.com and the p1-smi CDN, so a live
re-check is still owed when the block lifts): `lib_<family>_product.json` for galaxy-z-flip8 and galaxy-z-flip9
(both 404 `unknown_family`: neither model is sold in Iraq, zero sitemap entries; the newest Flip with a buy page is
the Galaxy Z Flip7), galaxy-s26 (also sells S26+ as an OPT-015 model option), galaxy-s26-ultra and galaxy-z-flip7,
plus `lib_search.json` and per-SKU saves for SM-S741BZVVMEA (S26 FE Blueberry 256 GB) and SM-A176BZKGMEA
(A17 5G Black 256 GB), whose schema.org Products carry no offer. 25 facts, all verified, 20 with raw bindings.
Prices are IQD (د.ع) as listed: Toko `taxInfos` carry iq-vat-tax 0.0 on every priced SKU (Iraq has no VAT), so
`priceTaxIncluded` is true with no tax amount. The language is Kurdish Sorani (ku-IQ, RTL). The AEM siteCode and the
Toko store code are both "iq_ku" (the sa_en/ae_ar precedent); the buy pages' `newBcStoreDomain` host
p1-smi-api-cdn.shop.samsung.com 403s for iq_ku. The Arabic mirror /iq_ar/ is the same store — the same codes return
the same prices, promotion prices and stock on v2/iq_ar as on v2/iq_ku (checked 2026-12-13 on S26, S26+, S26 Ultra
and Flip7 codes; S26 FE and A57 codes codeless on both) — so this suite reads only the Kurdish pages and iq_ar is a
separate parallel unit, not a second source.

Family buy pages are listed only in top_sitemap.xml (19 /buy/ URLs: S26, S26 Ultra, Flip7 and older families);
per-SKU pages are in im-sitemap.xml (315 buy URLs). S26 256 GB is 1,885,000 IQD in all six colours, every one
outOfStock; S26 512 GB Black / Silver Shadow / Pink Gold is 2,000,000 IQD with promotion 1,435,000 IQD inStock
(Sky Blue / Cobalt Violet / White unpriced). S26+ 256 GB has no price at all (four colours, Toko codeless); S26+
512 GB Pink Gold / Silver Shadow / Cobalt Violet / Black is 2,220,000 IQD inStock. S26 Ultra 512 GB is 2,494,000
IQD with promotion 1,880,000 IQD (Black outOfStock), 1 TB 3,010,000 IQD inStock, 256 GB unpriced. Flip7 256 GB
Blue Shadow / Jetblack is 1,570,000 IQD with promotion 1,230,000 IQD and 512 GB 1,804,000 / 1,333,000 IQD, all
inStock; Coralred is unpriced at both storages and Mint 256 GB is unpriced (page-unpriced; Toko was not queried for
those two codes). Unpriced SKUs are skeleton Toko entries (no code, price or stock), not ARCHIVED listings. The
S26 FE, A57 5G and A17 5G / A17 have no family buy page (404) and no online price anywhere: their per-SKU pages embed
a schema.org Product with no offer (the A57 per-SKU /buy/ URL 301-redirects to samsung.com/us/) and Toko carries no
entry for any of their codes; the tasks frame them as "no online price", never citing a number.

Not graded: trade-in amounts per device (iq_ku is not in the buy pages' `newHybrisGpvTradein` list
uk/ie/jp/be/be_fr/nl; GPV sku-devices irq/iq_ku returned 404 Resource not found and gbr/iq_ku 404
StorePromoDetailsNotFound on 2026-12-13; the buy pages carry tradeinUse N with no tradeInText or
tradeInDiscountPrice, so the market declares `tradeIn: { kind: "none" }` in its site entry), installments
(eipUse N, no lowestInstallmentAmount), and delivery dates. The iq_ku personas are authored
(`personas/authored-iq_ku.json`): there is no Nemotron-Personas-Iraq or Nemotron-Personas-Kurdistan dataset on
Hugging Face (the HF API returned 401 for both on 2026-12-13); sampling was not possible, so 7 Kurdish personas
were written for the suite.

The cross-check ran `--offline` on 2026-12-14 over the captured bodies seeded into `raw-iq_ku/http/`: 20/20
bindings match. Two seeding disclosures, both forced by the Akamai block: the Toko single-code binding URLs are
seeded with the captured multi-code response that contains the code (or its codeless entry), so the values are
genuinely cross-checked but the fetch granularity differs from a live single-code query; and the per-SKU snapshot
saves derive from the captured per-SKU /buy/ bodies (the product URL served the same body in the replay). No GPV
binding is graded (the 404 body was not captured), and `irq` was not added to crosscheck-raw.ts's ALLOWED exchange
group. The digest merge is union-only: the 20 iq_ku entries were appended to the base 1491 in task order (total
1511), the base entries untouched in order and values, only `generatedAt` changed.

## New Zealand suite (tasks-nz/) — raw-nz/

Captured live 2026-12-13 (2026-12-12 23:42 UTC onwards) with GET requests only: sitemap tree, the galaxy-z-flip8, galaxy-s26,
galaxy-s26-ultra and galaxy-a57 buy pages, A17 and S26 FE per-SKU pages, and Toko `v2/nz` SIMPLE_INFO for all 63 buy-page
SKUs plus the four A17 codes. On 2026-12-14 samsung.com (www, api.shop and p1.ecom alike) answered Akamai 403 to this VM on
every retry, so `scripts/snapshot-nz.ts` could not be re-run live; the `lib_*.json` evidence files in `raw-nz/` were generated
offline from the 2026-12-13 captures (the test fixtures) with the same service code, and the raw cross-check was re-run
`--offline` over the saved 2026-12-13 bodies in `raw-nz/http/`. Re-run `scripts/snapshot-nz.ts` and a live
`scripts/crosscheck-raw.ts --suite nz` when the block lifts.
30 facts, all verified. Source URLs: www.samsung.com/nz/ buy and per-SKU pages, top_sitemap.xml and im-sitemap.xml.
Prices are NZD including 15 % GST (`taxInfos`: nz-gst-tax 15). The base language is English (en-NZ). The buy pages'
`newHyvStoreDomain` host is `api.shop.samsung.com` and `newBcStoreDomain` is `shop.samsung.com`.

Unpriced colours are skeleton Toko entries (no code, price or stock), not ARCHIVED listings: Pink Gold on S26/S26+/S26 Ultra,
S26+ 512 GB Sky Blue and White, S26 Ultra 1 TB Silver Shadow/Cobalt Violet/White, A57 256 GB Awesome Icyblue/Grey/Lilac and
Flip8 512 GB Pink; the tasks frame them as "no online price", never citing a number. The Flip8 promotion price (256 GB
2,299/1,959 NZD, 512 GB 2,699/2,299 NZD) exists only on the buy page (BC_GROUP `promotionPrice`); Toko carries no
promotionPrice for any Flip8 SKU, so nz01 binds the promo to the page. A57 5G is 8 GB RAM only (8 GB | 128 GB 899 NZD,
8 GB | 256 GB 1,199 NZD in Awesome Navy only); there is no 512 GB and no 12 GB RAM in New Zealand, and its colour axis is
OPT-027 (other models use OPT-031). A17 has no family buy page (404); unlike AU its per-SKU pages embed schema.org offers
(A17 5G 128 GB 529 NZD inStock, A17 LTE Black 128 GB 449 NZD inStock, A17 LTE Light Blue 128 GB 279 NZD outOfStock with no
Toko entry — never presented as a Toko price). S26 FE per-SKU pages also carry Product+offers (Graphite 128 GB 1,349 NZD).
The Flip9 has no buy page (404) and 0 sitemap entries; the current Flip model is the Galaxy Z Flip8.

Not graded: trade-in amounts per device (NZ is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices nzl/nz
answered 404 TradeInDeviceNotFound and gbr/nz 404 StorePromoDetailsNotFound on 2026-12-13; the only public figure is the
buy pages' tradeInDiscountPrice headline — 1,130 NZD on Flip8, S26 and S26 Ultra, with no tradeInText), installments beyond
the 36-month EIP fact, and offers. Because the 2026-12-14 Akamai 403 prevented re-fetching the GPV 404 body, nz06's
`no_device_quote` fact carries no raw binding (it is a critical regex fact; raw bindings are required for critical number/enum
facts) and no `nzl` token was added to crosscheck-raw.ts's ALLOWED exchange group. The NZ personas are authored
(`personas/authored-nz.json`): there is no accessible Nemotron-Personas New Zealand dataset on Hugging Face (the API returns
401 as of 2026-12-13); sampling was not possible, so 7 personas were written for the suite.

The cross-check `--offline` run 2026-12-14 over the saved 2026-12-13 bodies reached 27/27, all match. The digest merge is
union-only: the 27 NZ entries were appended to the base 1491 (total 1518), the base entries untouched, only `generatedAt`
changed.
## Slovakia suite (tasks-sk/) — raw-sk/

Raw captures collected 2026-12-12 with GET requests (38 files preserved in the worktree's `raw-sk/`, backup at
`~/workspace/sk-scratch/raw-sk-2026-12-12`): home, buy pages for galaxy-z-flip8, galaxy-s26 (also sells S26+ and S26 FE
as model options), galaxy-s26-ultra, galaxy-z-fold8 and galaxy-a/galaxy-a57-5g, 404-template captures for the A57/A17
family slugs, galaxy-s26-plus, galaxy-s26fe and galaxy-flip9/galaxy-z-flip9, per-SKU pages for A17 5G/LTE, A57 Awesome
Navy 256/512 GB and S26 FE Blueberry 256 GB, a multi-code Toko response (`toko-products.json`, 82 entries in
`toko-codes.txt` order, plus `toko-stockinfo.json`), a skeleton Toko entry, a p1-smi `InvalidResourceError` body, GPV
`gpv-svk.json`/`gpv-gbr.json` (both 404 `Resource not found`), and sitemaps (sitemap index, b2c, top_sitemap,
im-sitemap). Live re-check on 2026-12-14 was blocked: samsung.com/sk, its sitemap and buy pages, Toko
`api.shop.samsung.com/tokocommercewebservices/v2/sk` and p1-smi all answered Akamai 403 "Access Denied" to this VM, so
no 2026-12-14 live price was verified and the live snapshot/cross-check re-run is still owed when Akamai clears. The
403 was not used as evidence of "no store": the 2026-12-12 captures show a real AEM + Toko store.

35 facts, all verified against the raw captures. Source URLs: www.samsung.com/sk/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/sk/products?fields=SIMPLE_INFO`. Prices are EUR including 23 % VAT
(`taxInfos`: sk-vat-tax 23; A57 entries also carry sk-weee-tax 0.02). The base language is Slovak (sk-SK). The buy
pages' store domain is `api.shop.samsung.com`; p1-smi answers `InvalidResourceError`, and the p1-smi/p1-smn3 CDN Toko
hosts are asserted rejected in `sk.test.ts`. The Flip8 family slug is `galaxy-z-flip8` (with the Z); the A57 family buy
page is `/smartphones/galaxy-a/galaxy-a57-5g/buy/` (im-sitemap, galaxy-a series). Colour names on the flagship/A57
pages are English (Mint, Pink, Graphite, Cream, Black, Sky Blue, Cobalt Violet, White, Pink Gold, Silver Shadow,
Pistachio, Blueberry, Awesome Navy/Gray/Icyblue/Lilac).

Key prices/stock (2026-12-12): Galaxy Z Flip8 256 GB 1 329/1 249 EUR and 512 GB 1 539/1 469 EUR, all eight SKUs
inStock. Galaxy S26 256 GB 1 129/1 069 EUR (Black inStock, Sky Blue/White outOfStock, Pink Gold/Silver
Shadow/Cobalt Violet unpriced) and 512 GB 1 329/1 279 EUR in all six colours inStock. Galaxy S26+ 256 GB
1 379/1 299 EUR (five colours outOfStock, Pink Gold unpriced) and 512 GB 1 589/1 509 EUR in all six colours inStock.
Galaxy S26 FE 128 GB 799/759 EUR in Pistachio/Graphite/Blueberry inStock and 256 GB 899/854 EUR in
Pistachio/Graphite inStock; Blueberry 256 GB is unpriced with no Toko entry and no per-SKU offer, and there is no
512 GB S26 FE. Galaxy S26 Ultra 256 GB 1 589/1 499 EUR and 512 GB 1 789/1 699 EUR in all six colours inStock, 1 TB
2 199/2 099 EUR in Black/Silver Shadow/Cobalt Violet/White inStock with Pink Gold/Sky Blue 1 TB unpriced. Galaxy A57
5G 128 GB 589/559 EUR and 256 GB 679/645 EUR in all four colours; Awesome Navy/Gray inStock, Awesome
Icyblue/Lilac outOfStock in Toko in both sizes (the Icyblue 256 GB buy page itself says inStock — page/Toko
disagreement kept as found), Awesome Navy 512 GB unpriced; colour axis OPT-027. Galaxy A17 has no family buy page;
A17 5G 128 GB Black per-SKU offer and Toko price are 309 EUR with no promotion, inStock/PURCHASABLE, Blue 309 EUR
outOfStock, Gray no offer/no Toko entry; A17 LTE 128 GB pages embed no offer and Toko has no entry; no 256 GB A17.
Galaxy Flip9 is not sold: both buy slugs are 404-template captures and it appears in no sitemap. One raw-page quirk:
the S26 buy page's BC_GROUP storage mapping for the two S26 FE Graphite SKUs is swapped (SM-S741BZKGEUE, the 256 GB
code by sitemap slug and 899 EUR price, maps to the 128 GB item and vice versa); tasks grade by model code and price.

Not graded: trade-in amounts per device (SK is not in the buy pages' `newHybrisGpvTradein` list — uk, ie, jp, be,
be_fr, nl — and GPV sku-devices svk/sk and gbr/sk return 404 Resource not found; the only public figure is the buy
pages' tradeInDiscountPrice headline — 705 EUR on Flip8, S26, S26 Ultra and Fold8, none on A57 — with tradeInText
"Odpredaj nám svoje staré zariadenie a ušetri" on Flip8/S26/S26 Ultra/Fold8 and "...ušetri!" on A57; tradeinUse is
"Y" only on Flip8), installments beyond the 24-month 0 % EIP fact, and offers. No exchange code was added to
crosscheck-raw.ts's ALLOWED group for SK (digest only, jor/hrv/ltu precedent); the sk06 no-device-quote binding's GPV
URL is seeded offline from the preserved 404 JSON, so a live cross-check run would need the merge to decide on that
token the same way earlier 404-GPV branches did. The SK personas are authored (`personas/authored-sk.json`): there is
no Nemotron-Personas Slovakia dataset on Hugging Face (the API returns 401 as of 2026-12-14); sampling was not
possible, so 7 personas were written for the suite.

The cross-check for SK ran `--offline` against bodies seeded from the preserved 2026-12-12 captures into
`raw-sk/http/` (gitignored): buy/per-SKU HTML as captured, the 404-template captures with status 404 for the A17
family and Flip9 buy URLs (the HTTP status itself was not preserved in the raw file names; the bodies are the generic
404 template, byte-identical in size to the other 404 captures), the GPV 404 JSON with status 404, and the preserved
multi-code Toko response seeded under each task's canonical per-SKU Toko URL (the exact original multi-code request
URL/fields parameter was not preserved; a live per-SKU re-fetch is owed and the selector reads the entry by code either
way). The digest merge is union-only: the SK entries were added to the base 1,491, existing entries untouched.

## Bulgaria suite (tasks-bg/) — raw-bg/

Fetched 2026-12-15 (08:00 KST) through `BgSamsungService` (`scripts/snapshot-bg.ts`; the Akamai block that stopped the 2026-12-13 attempt had lifted):
`lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and
S26 FE), galaxy-s26-ultra, galaxy-a57-5g (buy page at `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in
im-sitemap.xml) and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and per-SKU saves for SM-A176BZKDEUE
(A17 5G Black 256 GB: schema.org Product with sku, no offers, no Toko entry), SM-A176BZKAEUE (A17 5G Black 128 GB:
page offer 299 EUR inStock), SM-A576BZADEUE (A57 Gray 256 GB: 659 EUR inStock) and SM-S741BZKGEUE (S26 FE Graphite
256 GB: page offer 899 EUR inStock).
30 facts, all schema-verified (validate: 7 tasks, 30 facts, 30 verified, 0 unverified). The live raw cross-check ran 2026-12-15: 27 bindings, all match; bg06/no_device_quote carries no raw binding (GPV answers 404 for BG and no bgr token was added to the ALLOWED exchange group, the nz pattern). Merged digest: 1618 entries. Source URLs: www.samsung.com/bg/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/bg/products?fields=SIMPLE_INFO`. Prices are EUR including
20 % VAT (`taxInfos`: bg-vat-tax 20). The base language is Bulgarian (bg-BG). The AEM siteCode and the Toko store
code are both `bg`. The buy pages' `bcNewHyvStoreDomain` host `p1-smn3-api-cdn.shop.samsung.com`
answers Toko identically (200) but is not in the service allow-list, and `p1-smi-api-cdn.shop.samsung.com` answers 403
for `/v2/bg`; both are asserted rejected in `bg.test.ts`.

The S26 page sells S26, S26+ and S26 FE as model options (OPT-015). S26 256 GB is 1,099 EUR in all six colours
(Cobalt Violet, Black, Sky Blue, White, Pink Gold, Silver Shadow); S26+ 256 GB is 1,349 EUR; S26 FE is 799/899/1,099 EUR
at 128/256/512 GB in Pistachio, Graphite and Blueberry. S26 Ultra is 1,549/1,749/2,149 EUR at 256 GB/512 GB/1 TB in the
same six colours. A57 5G is sold in 128 GB|8 GB (579 EUR), 256 GB|8 GB (659 EUR) and 512 GB|12 GB (899 EUR); its colour
axis is OPT-027, not OPT-031. Flip8 is 1,299 EUR at 256 GB and 1,499 EUR at 512 GB, except Mint 256 GB
(SM-F776BLGGEUE), which has no page price and no Toko entry. There is no promotion discount anywhere on BG: the buy pages' promotionPrice equals the list price on every
priced SKU, and Toko returns no promotionPrice field at all. The Flip9 has no buy page (404) and 0 sitemap entries; the current Flip model is the Flip8.

Not graded: trade-in amounts per device (BG is not in the buy pages' `newHybrisGpvTradein` list; GPV sku-devices
bgr/bg returns 404 UnknownResourceError and gbr/bg returns 404 StorePromoDetailsNotFound; the only public
figures are the buy pages' tradeInDiscountPrice headlines — 386 EUR on Flip8, 655 EUR on Fold8/Fold8 Ultra, 565 EUR on
S26/S26 Ultra, 162 EUR on A57 — with tradeInText "Вземи незабавна отстъпка, когато върнеш стария си смартфон, таблет
или часовник." on Flip8 and "Вземи незабавна отстъпка с Trade-In." on S26/S26 Ultra), installments (eipUse is N on
every buy page) and offers. The BG personas are authored (`personas/authored-bg.json`): there is no Nemotron-Personas
Bulgaria dataset on Hugging Face (the datasets-server returns "Not Found" for nvidia/Nemotron-Personas-Bulgaria; the
catalog lists only USA, Korea, India, Brazil, Japan, Singapore, France, El Salvador, Vietnam, Belgium, UK, Germany and
Finance-Japan as of 2026-12-13); sampling was not possible, so 7 personas were written for the suite.

History: live snapshot / cross-check was BLOCKED on 2026-12-13 (Akamai 403 for this VM's IP; snapshot-bg.ts wrote only 403 error objects, deleted). On 2026-12-15 samsung.com/bg answered again (sitemap/home/Toko 200) and both snapshot and cross-check completed live with the Dec 12/13 facts unchanged.

## Paraguay suite (tasks-py/) — raw-py/

Fetched 2026-12-15 through `PySamsungService` (`scripts/snapshot-py.ts`): `lib_<family>_product.json` for
galaxy-s25-5g-256gb-py, galaxy-s25-ultra-5g-256gb-py, galaxy-z-flip7-5g-512gb-py, galaxy-a56-5g-8gb-256gb-py,
galaxy-a36-5g-8gb-256gb and galaxy-s26-5g-256gb-py (unknown_family: the S26 is not sold), `lib_search.json`,
and per-SKU saves for SM-S931BDBKLTY, SM-S938BZBJLTY and SM-F766BDBKLTY.
23 facts, all schema-verified (validate: 7 tasks, 23 facts, 23 verified, 0 unverified). The live raw
cross-check ran 2026-12-15: 23 bindings, all match. Source URLs: shop.samsung.com/latin/py/ PDPs.
Prices are PYG including 10 % IVA. The store is Magento ("Tienda Samsung Paraguay"); samsung.com/py is an
AEM brochure/Where-To-Buy site (priceDisplayYN N, Toko v2/py 503), so py is not an AEM_TOKO_SITES entry and
must never be typed as no-store. The shop home page server-renders the catalog (46 items, phones filtered
to 14); category pages are JS shells. PDPs carry data-product-sku="SM-…-PY-1", final/old prices and
AEC.SUPER colours; every sampled PDP said "Sin Stock". No trade-in program (addServiceFlag trade-in_no,
no Rapicart table, no Eco Canje) and no cuotas line: declared tradeIn { kind: "none" }.
S25 256 GB Gs. 6,625,999.6 / 7,939,999.1; S25 Ultra 256 GB 9,900,000 / 11,445,999.4; Z Flip7 512 GB
9,644,999.1; A56 8/256 3,559,000.5 / 3,964,999.5; A36 8/256 2,880,999.

## Raw cross-check (jp, cn, ca, ca_fr, de, fr, in, it, au, tr, ch, ch_fr, uk, br, es, nl, sa, sa_en, mx, pl, be, be_fr, se, ie, il, ae, ae_ar, at, no, sg, ph, vn, my, hk, hk_en, za, ro, pk, th, co, tw, ar, dk, fi, cz, pe, n_africa, eg, cl, pt, kz, hr, lt, levant_ar, gr, hu, ua, latin, si, levant, lv, ee, iq_ar, iq_ku, nz, sk, bg, py) — raw-crosscheck.json

The snapshots above come through the services under test, so a parser bug there would agree with itself. Each JP, CN, CA, CA_FR, DE, FR, IN, IT, AU, TR, CH, CH_FR, UK, BR, ES, NL, SA, SA_EN, MX, PL, BE, BE_FR, SE, IE, IL, AE, AE_AR, AT, NO, SG, PH, VN, MY, HK, HK_EN, ZA, RO, PK, TH, CO, TW, AR, DK, FI, CZ, PE, N_AFRICA, EG, CL, PT, KZ, HR, LT, LEVANT_AR, GR, HU, UA, LATIN, SI, LEVANT, LV, EE, IQ_AR, IQ_KU, NZ and SK

## Korean suite (tasks-kr/) — raw-kr/

Fetched 2026-11-25 10:17–10:22 UTC (19:17–19:22 KST) through pi-durable-samsung's `SamsungService` (the same code the agent's tools
run), sequentially with 2.5 s pacing (`scripts/snapshot-library.ts`), no Akamai blocks. One file per family × view
(`lib_<family>_<product|specs|features|offers|deviceFacts|faq|footnotes|reviews>.json`) for galaxy-s26 (also sells S26 FE and
S26+), s26-ultra, z-fold8, z-fold8-ultra, z-flip8, a57-5g, a37-5g, a27-5g, a17-5g, plus `trade-in.json` and SKU-specific specs
`lib_galaxy-s26-plus_specs.json` (SM-S947ULBAXAA) and `lib_galaxy-s26-fe-256_specs.json` (SM-S741ULGEXAA).
`scripts/build-tasks-kr.py` reads these and asserts each value; 85 facts, all verified, 34 volatile (prices, savings, monthly,
stock/delivery, ratings, trade-in credits, Black Friday dates). Source URLs: buy pages (product/offers/reviews/features), SKU
pages (specs), landing pages (FAQ JSON-LD), /us/trade-in/, and the buy pages' Compare data on
asset.ecom.samsung.com/public/configurator-pdp/ (validator allows that host).

Disagreements seen and avoided as graded facts:
- S26 / S26+ processor: landing FAQ says Exynos 2600, Compare JSON says Snapdragon 8 Elite Gen 5.
- S26 fast charge: FAQ "up to 55% in 30 min", Compare "up to 50%".
- Z Flip8 trade-in: Offer API max credit $630 and no-trade-in discount $200; /us/trade-in/ says "up to $400 … or $250 without trade-in".
- A37 5G video playback: Specs "up to 29 h", Compare "up to 25 h". The A37 buy-page footnote text names "Galaxy A57 5G … IP68".
- S26 Ultra / Fold8 Ultra Offer API also holds gated (non-public) duplicates with other amounts ($400); only public offers are used.
Volatile windows: Black Friday badge on buy pages to 2026-11-29 23:59 (S26+/A37: 11-30 00:00); no-trade-in instant
discounts end 2026-11-26 12:00 UTC (A27: 11-27). After that, expect k01, k03, k08–k10, k14, k15, k19, k25, k28, k30 to change.
Cross-check: `scripts/refresh-ground-truth.ts --suite kr` (dry run, 2026-11-25 10:40 UTC) re-read all 20 price bindings from the buy
pages' `__NEXT_DATA__` independently of the library: 20/20 "same". Those page captures are kept as `raw-kr/crosscheck_next-data_*.json`
(the refresh script writes raw/ even on a dry run; the US evidence files in raw/ were restored to their 00:09 UTC versions).

## Greece suite (tasks-gr/) — raw-gr/

Fetched 2026-12-12 (live curl checks) and re-read 2026-12-13 00:12 UTC through `GrSamsungService`
(`scripts/snapshot-gr.ts`): `lib_<family>_product.json` for galaxy-z-flip8, galaxy-s26 (also sells S26+ and
S26 FE), galaxy-s26-ultra, galaxy-a57-5g (buy page at `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, listed in
im-sitemap.xml) and galaxy-z-flip9 (404 `unknown_family`), `lib_search.json`, and per-SKU saves for SM-A176BZKAEUE
(A17 5G Black 128 GB: schema.org offer 299 EUR inStock, Toko agrees), SM-A176BZKDEUE (A17 5G Black 256 GB: offer
459 EUR inStock, Toko agrees), SM-A576BDBDEUE (A57 Navy 256 GB: page offer 669.90 EUR inStock, but BC_GROUP and
Toko say outOfStock — the tasks trust BC_GROUP/Toko), SM-S741BZVDEUE (S26 FE Blueberry 128 GB: offer 798.99 EUR
inStock) and SM-S741BZKGEUE (S26 FE Graphite 256 GB: offer 899 EUR inStock). 29 facts, all verified. Source URLs:
www.samsung.com/gr/ buy and per-SKU pages and Toko
`api.shop.samsung.com/tokocommercewebservices/v2/gr/products?fields=SIMPLE_INFO`. Prices are EUR including
24 % VAT (`taxInfos`: gr-vat-tax 24, plus absolute gr-weee-tax 0.03 and gr-rb-tax 0.16 on S26, 0.24 on Flip8,
0.34 on S26+/S26 FE/S26 Ultra/A57/A17). The base language is Greek (el-GR). The AEM siteCode, the Toko store code
and the page root are all `gr`.

Unpriced SKUs are skeleton Toko entries (no price, no stock, no salesStatus), never ARCHIVED: Flip8 Pink 256 GB
(SM-F776BLIGEUE), five S26+ SKUs, S26 FE Pistachio/Blueberry 256 GB, and S26 Ultra Silver Shadow 512 GB/1 TB have
no page price and no Toko entry, so the tasks frame them as "no online price", never citing a number. The S26 Ultra
has only 12 SKUs (no Pink Gold or Silver Shadow 256 GB at all); 256 GB is 1,599 EUR, 512 GB 1,799 EUR, 1 TB Black
2,199 EUR, all inStock. S26+ is priced on the page in only 4 SKUs, all inStock (Sky Blue 256 GB 1,399.01 EUR,
Black 256 GB 1,399.01 EUR, Cobalt Violet 512 GB 1,599 EUR, Black 512 GB 1,599 EUR). S26 FE per-SKU pages DO carry
a schema.org Product in Greece (unlike KZ). A17 5G is sold only through per-SKU pages (no family buy page, 404);
Greece also lists A17 LTE (SM-A175F) per-SKU pages in im-sitemap.xml, which the tasks do not use. There is no
promotion price anywhere in Greece: BC_GROUP promotionPrice equals list price on every checked SKU and Toko
returns no promotionPrice. The Flip9 has no buy page (404) and 0 sitemap entries; the current Flip model is the
Flip8.

Not graded: trade-in amounts per device (GR is not in the buy pages' `newHybrisGpvTradein` list — uk, ie, jp, be,
be_fr, nl; GPV sku-devices grc/gr, gr/gr and gbr/gr all answer 404; `/offer/mobile-trade-in/` is 404). The Flip8
page only carries a trade-in notice (tradeInDiscountPrice 0, tradeInText about Foxway valuing the returned device,
even broken or cracked); the S26, S26 Ultra and A57 pages carry no tradeInText or tradeInDiscountPrice at all, so
there is no headline maximum to cite. The GR personas are authored (`personas/authored-gr.json`): there is no
Nemotron-Personas Greece dataset on Hugging Face (the datasets-server returns "The dataset does not exist, or is
not accessible without authentication" and the HF API returns 401 for nvidia/Nemotron-Personas-Greece as of
2026-12-12); sampling was not possible, so 7 personas were written for the suite.

## Spec-filter suite (tasks-spec/) — samsung.com/us, no raw snapshot

Added 2026-12-18. Seven spec-threshold filtering tasks over explicit candidate lists, `site: "us"`,
personas sampled from nvidia/Nemotron-Personas-USA (`personas/sampled-spec.json`, seed 20261218,
`scripts/sample-personas.ts --dataset usa --seed 20261218 --n 7`). 37 facts, all verified, 3 volatile
(the spec06 set fact and its two price facts). No raw bindings and no raw-crosscheck entries: like us/kr,
the sources are samsung.com/us pages, and the price facts carry next_data refresh bindings.

Candidate values (main display full-rectangle inches / typical battery mAh): Galaxy A17 5G 6.7/5,000,
A27 5G 6.7/5,000, A37 5G 6.7/5,000, A57 5G 6.7/5,000 (US support ANS10010489, read 2026-12-18);
Galaxy S26 6.3/4,300, S26 FE 6.7/4,900, S26+ 6.7/4,900, S26 Ultra 6.9/5,000 (US support ANS10010342,
read 2026-12-18); Galaxy Z Flip8 6.9/4,300, Z Fold8 7.6/4,800, Z Fold8 Ultra 8.0/5,000 (US support
ANS10013171 for batteries and Fold displays, read 2026-12-18).

Disagreement found: ANS10013171 calls the Flip8 main display 6.7-inch, but the US Z Fold8 compare page
(`samsung.com/us/smartphones/galaxy-z-fold8/compare/`, read 2026-12-18) says the Flip8 Main Screen is
6.9" in the full rectangle / 6.8" rounded corners, and the buy-page spec sheet the library returns says
`174.1mm (6.9" full rectangle) / 171.5mm (6.8" rounded corners)` for SM-F776U. Ground truth uses 6.9",
the value codemode actually sees; spec01/spec02 state the full-rectangle main-display definition in the
question so the boundary is unambiguous.

spec06 unlocked prices are the 2026-12-03 buy-page values already recorded for kr tasks (A57 5G 128GB
$599.99, S26 FE 256GB $799.99, S26 256GB $999.99, S26+ 256GB $1,199.99), kept at their original
collection time. A live SamsungService re-check of all eleven candidate families on 2026-12-18 returned
Akamai HTTP 403 for every family, so no fresh live values were collected for this suite; the support
articles above were read the same day through the browser. Re-run `bun run refresh` when Akamai allows
to re-derive the spec06 prices.
