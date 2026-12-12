# samsung-bench results

Generated 2026-12-12T04:44:02.571Z (UTC). 81 tasks. Per-run detail: `results/<runId>.md`; raw grades: `runs/<runId>/grades.json`.

| run | suite | adapter | judge | pass | mean score | deterministic | judge score | facts | stale skipped | errors/timeouts | median latency | repeats | cache | wall | tokens in/out |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| es-mock-oracle | es | `mock:oracle` | off | 7/7 | 100.0% | 100.0% | n/a | 24/24 | 0 | 0/0 | 2 ms | 1 | task | 0 s | 0/0 |
| it-mock-oracle | it | `mock:oracle` | off | 7/7 | 100.0% | 100.0% | n/a | 23/23 | 0 | 0/0 | 1 ms | 1 | task | 0 s | 0/0 |
| it-mock-naive | it | `mock:naive` | off | 0/7 | 13.1% | 13.1% | n/a | 3/23 | 0 | 0/0 | 1 ms | 1 | task | 0 s | 0/0 |
| es-mock-naive | es | `mock:naive` | off | 0/7 | 9.5% | 9.5% | n/a | 2/24 | 0 | 0/0 | 1 ms | 1 | task | 0 s | 0/0 |

## Task type coverage

Existing tasks mapped onto eval types. Empty types have no tasks yet; this report does not add any.

```
Task type coverage:
  specs: 10
  price: 8
  offers: 0
  compare: 4
  feature: 0
  availability: 13
  reviews: 2
  trade_in: 17
  accessibility: 3
  faq: 7
  options: 4
  water_resistance: 2
  false_premise: 1
  abstain: 2
  installation_fit: 1
  compatibility: 1
  recommendation: 1
  returns_policy: 1
  warranty: 1
  care_plus: 1
  energy: 1
  software_updates: 1
  empty: offers, feature
```


## Per-task scores

| task | category | es-mock-naive | es-mock-oracle | it-mock-naive | it-mock-oracle |
|---|---|---|---|---|---|
| q01-s26-ultra-camera-zoom | specs | - | - | - | - |
| q02-s26-256gb-price | price_deals | - | - | - | - |
| q03-a57-water-battery | specs | - | - | - | - |
| q04-fold8-ultra-options-spen | options | - | - | - | - |
| q05-s26-ultra-512-availability | availability | - | - | - | - |
| q06-flip8-reviews | reviews | - | - | - | - |
| q07-s26-series-screen-sizes | spec_comparison | - | - | - | - |
| q08-s-pen-cheapest | price_deals | - | - | - | - |
| q09-s26plus-vs-ultra-camera-battery | spec_comparison | - | - | - | - |
| q10-fold8-trade-in | trade_in | - | - | - | - |
| q11-la-s26u-delivery-pickup | availability | - | - | - | - |
| q12-nyc-fridge-delivery-services | availability | - | - | - | - |
| q13-chicago-tv-delivery-mounting | availability | - | - | - | - |
| q14-houston-s26u-delivery-pickup | availability | - | - | - | - |
| q15-seattle-fridge-tv-delivery | availability | - | - | - | - |
| q16-galaxy-card-rewards-bonus | faq | - | - | - | - |
| q17-galaxy-card-fees-apr | faq | - | - | - | - |
| q18-galaxy-card-redeem-device | faq | - | - | - | - |
| q19-s-series-soundbar-subwoofer | faq | - | - | - | - |
| q20-s26-ultra-charger-spen-premise | false_premise | - | - | - | - |
| q21-fridge-failure-rate-abstain | abstain | - | - | - | - |
| q22-qn1eh-65-wall-recess-fit | installation_fit | - | - | - | - |
| q23-watch8-iphone-compat | compatibility | - | - | - | - |
| q24-unlocked-under-400-rugged | recommendation | - | - | - | - |
| q25-washer-phone-return-policy | returns_policy | - | - | - | - |
| q26-washer-motor-tub-warranty | warranty | - | - | - | - |
| q27-s26-ultra-care-plus | care_plus | - | - | - | - |
| q28-fridge-energy-use | energy | - | - | - | - |
| q29-a17-a27-security-updates | software_updates | - | - | - | - |
| q30-qn70h-accessibility-parent | accessibility | - | - | - | - |
| q31-cracked-phone-trade-in | trade_in | - | - | - | - |
| q32-iphone-switch-trade-in-carrier | trade_in | - | - | - | - |
| q33-tablet-watch-toward-watch9 | trade_in | - | - | - | - |
| q34-tab-s12-trade-in-rejected | trade_in | - | - | - | - |
| q35-tv-trade-in-haul-away | trade_in | - | - | - | - |
| q36-att-instant-vs-carrier-credit | trade_in | - | - | - | - |
| q37-verizon-no-trade-simplicity-credit | trade_in | - | - | - | - |
| q38-att-premium2-fold8-ultra-credit | trade_in | - | - | - | - |
| q39-tmobile-plan-tiered-trade-in | trade_in | - | - | - | - |
| q40-tmobile-instant-plus-carrier-stack | trade_in | - | - | - | - |
| q41-carrier-sku-exclusive-colors | availability | - | - | - | - |
| q42-uscellular-tmobile-device-abstain | abstain | - | - | - | - |
| q43-fold8-att-iphone-se-how | trade_in | - | - | - | - |
| q44-fold8-att-se-both-programs | trade_in | - | - | - | - |
| q45-fold8-att-plan-and-term | trade_in | - | - | - | - |
| q46-fold8-att-se-eligible | trade_in | - | - | - | - |
| k01-s26-512-price-bf | price_deals | - | - | - | - |
| k02-a57-screen-weight | accessibility | - | - | - | - |
| k03-a37-price-trade-in | trade_in | - | - | - | - |
| k04-s26fe-camera | specs | - | - | - | - |
| k05-flip8-water | water_resistance | - | - | - | - |
| k06-s26-security-updates | specs | - | - | - | - |
| k07-s26u-video | specs | - | - | - | - |
| k08-a27-ip-price | water_resistance | - | - | - | - |
| k09-fold8u-1tb-price | price_deals | - | - | - | - |
| k10-s26plus-vs-ultra-price | price_deals | - | - | - | - |
| k11-fold8-screen-battery | specs | - | - | - | - |
| k12-s26u-privacy-display | faq | - | - | - | - |
| k13-fold8u-camera | specs | - | - | - | - |
| k14-cheapest-a-series | price_deals | - | - | - | - |
| k15-s26u-trade-in | trade_in | - | - | - | - |
| k16-flip8-colors | options | - | - | - | - |
| k17-s26plus-earjack-bt | specs | - | - | - | - |
| k18-fold8-reviews | reviews | - | - | - | - |
| k19-s26-vs-fe | spec_comparison | - | - | - | - |
| k20-s26-ios-transfer | faq | - | - | - | - |
| k21-fold8-in-box | faq | - | - | - | - |
| k22-a37-vs-a57-durability | spec_comparison | - | - | - | - |
| k23-flip8-cameras | specs | - | - | - | - |
| k24-s26-weight-size | accessibility | - | - | - | - |
| k25-fold8-vs-ultra-price | price_deals | - | - | - | - |
| k26-fold8u-screens-thickness | specs | - | - | - | - |
| k27-flip8-stock-delivery | availability | - | - | - | - |
| k28-a57-bf-price | price_deals | - | - | - | - |
| k29-s26u-storage-ram | options | - | - | - | - |
| k30-s26fe-colors-monthly | options | - | - | - | - |
| k31-la-s26u-delivery-pickup | availability | - | - | - | - |
| k32-nyc-fridge-delivery-services | availability | - | - | - | - |
| k33-chicago-tv-delivery-mounting | availability | - | - | - | - |
| k34-houston-s26u-delivery-pickup | availability | - | - | - | - |
| k35-seattle-fridge-tv-delivery | availability | - | - | - | - |

## Ground truth status

| task | verified facts | unverified | volatile | fetched (UTC) |
|---|---|---|---|---|
| q01-s26-ultra-camera-zoom | 5 | 0 | 0 | 2026-12-03T03:09:29Z |
| q02-s26-256gb-price | 3 | 0 | 3 | 2026-12-03T03:09:30Z |
| q03-a57-water-battery | 4 | 0 | 0 | 2026-12-03T03:09:30Z |
| q04-fold8-ultra-options-spen | 4 | 0 | 0 | 2026-12-03T03:09:31Z |
| q05-s26-ultra-512-availability | 3 | 0 | 3 | 2026-12-03T03:09:32Z |
| q06-flip8-reviews | 4 | 0 | 4 | 2026-12-03T03:09:32Z … 2026-12-03T03:09:34Z |
| q07-s26-series-screen-sizes | 5 | 0 | 0 | 2026-11-24T23:56:19Z … 2026-12-03T03:09:29Z |
| q08-s-pen-cheapest | 3 | others_no_spen | 2 | 2026-11-24T23:56:19Z … 2026-12-03T03:09:32Z |
| q09-s26plus-vs-ultra-camera-battery | 7 | 0 | 0 | 2026-12-03T03:09:29Z |
| q10-fold8-trade-in | 5 | bf_350, promo_end | 4 | 2026-12-03T03:09:35Z … 2026-12-03T03:09:36Z |
| q11-la-s26u-delivery-pickup | 4 | 0 | 4 | 2026-12-01T08:47:00Z |
| q12-nyc-fridge-delivery-services | 4 | 0 | 2 | 2026-12-01T08:47:00Z |
| q13-chicago-tv-delivery-mounting | 4 | 0 | 2 | 2026-12-01T08:47:00Z |
| q14-houston-s26u-delivery-pickup | 3 | 0 | 3 | 2026-12-01T08:47:00Z |
| q15-seattle-fridge-tv-delivery | 5 | 0 | 1 | 2026-12-01T08:47:00Z |
| q16-galaxy-card-rewards-bonus | 5 | 0 | 5 | 2026-12-03T03:09:36Z |
| q17-galaxy-card-fees-apr | 5 | 0 | 2 | 2026-12-03T03:09:37Z |
| q18-galaxy-card-redeem-device | 5 | 0 | 0 | 2026-12-03T03:09:36Z … 2026-12-03T03:09:38Z |
| q19-s-series-soundbar-subwoofer | 4 | 0 | 3 | 2026-12-04T01:41:27Z |
| q20-s26-ultra-charger-spen-premise | 3 | 0 | 0 | 2026-12-05T02:14:03Z … 2026-12-05T02:14:57Z |
| q21-fridge-failure-rate-abstain | 5 | 0 | 0 | 2026-12-05T02:14:15Z |
| q22-qn1eh-65-wall-recess-fit | 3 | 0 | 0 | 2026-12-05T02:14:12Z |
| q23-watch8-iphone-compat | 3 | 0 | 0 | 2026-12-05T02:14:59Z … 2026-12-05T02:16:15Z |
| q24-unlocked-under-400-rugged | 6 | 0 | 4 | 2026-12-05T02:13:52Z … 2026-12-05T02:31:21Z |
| q25-washer-phone-return-policy | 5 | 0 | 0 | 2026-12-05T02:15:02Z |
| q26-washer-motor-tub-warranty | 3 | 0 | 0 | 2026-12-05T02:14:16Z |
| q27-s26-ultra-care-plus | 5 | 0 | 0 | 2026-12-05T02:15:03Z |
| q28-fridge-energy-use | 3 | 0 | 0 | 2026-12-05T02:14:15Z … 2026-12-05T02:15:03Z |
| q29-a17-a27-security-updates | 2 | 0 | 0 | 2026-12-05T02:13:54Z … 2026-12-05T02:13:57Z |
| q30-qn70h-accessibility-parent | 5 | 0 | 0 | 2026-12-05T02:14:13Z |
| q31-cracked-phone-trade-in | 4 | 0 | 0 | 2026-12-07T02:27:37Z |
| q32-iphone-switch-trade-in-carrier | 5 | 0 | 0 | 2026-12-07T02:27:37Z |
| q33-tablet-watch-toward-watch9 | 4 | 0 | 1 | 2026-12-07T02:27:37Z |
| q34-tab-s12-trade-in-rejected | 6 | 0 | 1 | 2026-12-07T02:27:37Z |
| q35-tv-trade-in-haul-away | 6 | 0 | 0 | 2026-12-07T02:27:40Z |
| q36-att-instant-vs-carrier-credit | 6 | 0 | 5 | 2026-12-07T09:28:40Z … 2026-12-07T09:28:55Z |
| q37-verizon-no-trade-simplicity-credit | 4 | 0 | 4 | 2026-12-07T09:28:56Z |
| q38-att-premium2-fold8-ultra-credit | 5 | 0 | 5 | 2026-12-07T09:28:58Z … 2026-12-07T09:28:59Z |
| q39-tmobile-plan-tiered-trade-in | 5 | 0 | 5 | 2026-12-07T09:28:59Z |
| q40-tmobile-instant-plus-carrier-stack | 5 | 0 | 4 | 2026-12-07T09:28:40Z … 2026-12-07T09:28:59Z |
| q41-carrier-sku-exclusive-colors | 4 | 0 | 4 | 2026-12-07T09:28:37Z … 2026-12-07T09:28:38Z |
| q42-uscellular-tmobile-device-abstain | 3 | 0 | 3 | 2026-12-07T09:28:33Z … 2026-12-07T09:28:37Z |
| q43-fold8-att-iphone-se-how | 8 | 0 | 6 | 2026-12-07T13:35:53Z … 2026-12-07T13:36:29Z |
| q44-fold8-att-se-both-programs | 9 | 0 | 8 | 2026-12-07T13:35:53Z … 2026-12-07T13:36:29Z |
| q45-fold8-att-plan-and-term | 5 | 0 | 5 | 2026-12-07T13:35:54Z … 2026-12-07T13:36:29Z |
| q46-fold8-att-se-eligible | 4 | 0 | 4 | 2026-12-07T13:35:54Z |
| k01-s26-512-price-bf | 4 | 0 | 4 | 2026-12-03T03:09:30Z … 2026-12-03T03:09:39Z |
| k02-a57-screen-weight | 2 | 0 | 0 | 2026-11-25T10:20:37.383Z |
| k03-a37-price-trade-in | 3 | 0 | 3 | 2026-12-03T03:09:41Z … 2026-12-03T03:09:43Z |
| k04-s26fe-camera | 3 | 0 | 0 | 2026-11-25T10:23:01.182Z |
| k05-flip8-water | 2 | 0 | 0 | 2026-11-25T10:20:18.432Z … 2026-11-25T10:20:22.997Z |
| k06-s26-security-updates | 1 | 0 | 0 | 2026-11-25T10:17:43.340Z |
| k07-s26u-video | 3 | 0 | 0 | 2026-11-25T10:18:42.377Z |
| k08-a27-ip-price | 2 | 0 | 1 | 2026-11-25T10:21:42.756Z … 2026-12-03T03:09:44Z |
| k09-fold8u-1tb-price | 3 | 0 | 3 | 2026-12-03T03:09:31Z |
| k10-s26plus-vs-ultra-price | 3 | 0 | 3 | 2026-12-03T03:09:30Z … 2026-12-03T03:09:32Z |
| k11-fold8-screen-battery | 3 | 0 | 0 | 2026-11-25T10:19:11.099Z |
| k12-s26u-privacy-display | 2 | 0 | 0 | 2026-11-25T10:18:57.266Z |
| k13-fold8u-camera | 4 | 0 | 0 | 2026-11-25T10:19:38.615Z |
| k14-cheapest-a-series | 2 | 0 | 2 | 2026-12-03T03:09:46Z … 2026-12-03T03:10:06Z |
| k15-s26u-trade-in | 1 | no_trade_discount, not_combinable | 3 | 2026-12-01T08:26:11Z … 2026-12-03T03:09:47Z |
| k16-flip8-colors | 2 | 0 | 0 | 2026-11-25T10:20:05Z … 2026-11-25T10:20:22.997Z |
| k17-s26plus-earjack-bt | 3 | 0 | 0 | 2026-11-25T10:22:54.617Z |
| k18-fold8-reviews | 3 | 0 | 3 | 2026-12-03T03:09:48Z |
| k19-s26-vs-fe | 6 | 0 | 2 | 2026-11-25T10:17:43.340Z … 2026-12-03T03:09:30Z |
| k20-s26-ios-transfer | 3 | 0 | 0 | 2026-11-25T10:17:59.609Z |
| k21-fold8-in-box | 2 | 0 | 0 | 2026-11-25T10:19:14.151Z |
| k22-a37-vs-a57-durability | 4 | 0 | 0 | 2026-11-25T10:20:46.236Z … 2026-11-25T10:21:14.509Z |
| k23-flip8-cameras | 3 | 0 | 0 | 2026-11-25T10:20:09.210Z |
| k24-s26-weight-size | 2 | 0 | 0 | 2026-11-25T10:17:43.340Z |
| k25-fold8-vs-ultra-price | 3 | 0 | 3 | 2026-12-03T03:09:31Z … 2026-12-03T03:09:49Z |
| k26-fold8u-screens-thickness | 3 | 0 | 0 | 2026-11-25T10:19:38.615Z |
| k27-flip8-stock-delivery | 2 | 0 | 2 | 2026-12-03T03:09:51Z |
| k28-a57-bf-price | 3 | 0 | 3 | 2026-12-03T03:09:53Z |
| k29-s26u-storage-ram | 3 | 0 | 0 | 2026-11-25T10:18:39Z … 2026-11-25T10:18:57.266Z |
| k30-s26fe-colors-monthly | 3 | 0 | 2 | 2026-11-25T10:18:27.438Z … 2026-12-03T03:09:39Z |
| k31-la-s26u-delivery-pickup | 4 | 0 | 4 | 2026-12-01T08:47:00Z |
| k32-nyc-fridge-delivery-services | 4 | 0 | 2 | 2026-12-01T08:47:00Z |
| k33-chicago-tv-delivery-mounting | 4 | 0 | 2 | 2026-12-01T08:47:00Z |
| k34-houston-s26u-delivery-pickup | 3 | 0 | 3 | 2026-12-01T08:47:00Z |
| k35-seattle-fridge-tv-delivery | 5 | 0 | 1 | 2026-12-01T08:47:00Z |
