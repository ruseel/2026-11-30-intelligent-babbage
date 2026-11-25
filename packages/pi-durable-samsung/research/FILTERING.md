# What the samsung.com/us buy-spa hides, filters, or re-derives from bridge / `__NEXT_DATA__`

Checked 2026-11-25 10:40–11:10 KST. The build id is `1793778488186`, the same as the bundles saved in `bundles/`.
Citations are `bundles-pretty/<file>:<line>`, which is `prettier` output of the minified chunk in `bundles/`.
Evidence files are in `filtering/`.

Traffic used: about 12 headless-Chrome page loads of 2 buy pages plus 4 modified-response experiments, about 15 curl fetches,
and no tarpit. Nothing under the robots-disallowed `/us/api/` was requested. The compare bundle references `/us/api/v4/...`,
but it never ran.

## 0. Verdict on the benchmark observations

| Observation | Finding |
|---|---|
| **Fold8 Ultra 1TB in structured data but not on the rendered page** | **Not reproducible in a real browser.** The 1TB tile is in the SSR HTML (`Storage 256GB 512GB 1TB`) and in the hydrated DOM (`<… an-la="storage:1tb" data-modelcode="sm-f976udgfxaa">`, text `1TB was: $2699.99 $2,349.99`, not disabled). All 5 1TB SKUs have `inventory.status:"Y"`, `ecom_flag:true`, `salesStatus:PURCHASABLE`. The bench's "rendered page" was a WebFetch excerpt (`webfetch_galaxy-z-fold8-ultra_buy_excerpt.md`). That excerpt is a condensed summary that also drops the Connectivity tiles and every price, so it is not evidence of hiding. The only UI mechanism that would hide the 1TB SKU's availability is the out-of-stock rule in §F4, and even then the tile stays visible and says "Out of Stock". |
| **A57 IP68 / 1.5 m** | Not in the Specs bridge response (A57: 15 groups, no water or dust row). It is **in the page**: the buy page prints it as legal footnote ¹¹ (`a57-full-text.txt:353`), sourced from `staticData…contentFragment.items[].disclaimer.description.plaintext` (§F14). It is also in the Compare-iframe JSON (`build.text = "IP68 dust & water resistance"`, §F15). The library ignores both. |
| **Green Shadow is a Samsung.com-exclusive color** | Not on any product object. `products[].exclusiveColor` does not exist. It comes from `staticData.relation.applicableSKUsExclusiveColor` = `["SM-F976UDGAXAA","SM-F976UDGEXAA","SM-F976UDGFXAA"]` (§F9). The "Online Exclusive – Only available at Samsung.com and Samsung Experience Stores" label above the Green Shadow tile is rendered from it. The library does not read `staticData`. |
| **"Does Galaxy Z Fold8 Ultra support S Pen? No"** | Not on the buy page and not in any bridge payload. The buy-page FAQ is the 11 generic buying questions (`FeatureBenefits.faq`, all 11 rendered). The S Pen answer is in the **landing page** `/us/smartphones/galaxy-z-fold8-ultra/`: a `FAQPage` JSON-LD with 28 Q&As plus the HTML `features-faq` list (`fold8-landing.html`). The Compare JSON also has `sPen: "N/A"` for the device (§F13, §F15). |

So the library missed these because it **reads only 4 of the data sources the page uses**. It does not read the page's `staticData` or the Compare JSON, or the landing page. It is not that the page filters them out of the bridge data.

## 1. Where the filters are

All data enters through `pageProps` (`productData`, `staticData`, `initialReviewsData`, `ssrFeatureBenefits`) and bridge XHRs.
The bridge payloads are stored in Redux and read via selectors.
Live filtering is **mostly "disable + label"**, not "remove". Only a few paths remove entries.

### F1. URL SKU must exist in `products` (page validity)
`_app:8929` (`yQ`), used at `_app:7762`.
```js
T = (e, t) => !!e && t?.some((t) => t.modelCode.toUpperCase() === e.toString().toUpperCase())
// validation: products.length>=1 && relation.length>=1 && yQ(sku, products) else "INVALID_DATA"
```
- **Field:** `productData.products[].modelCode`, `productData.relation`.
- **Effect:** an unknown SKU in the URL (`…/buy/<slug>-sku-<sku>`) makes the page error.
- **Library:** already throws on an unknown SKU.

### F2. `ecom_flag:false` forces the SKU out of stock
`_app:10462` (the ecom-data → product merge in `O()`).
```js
catalog?.ecom_flag || (e.stockFlag = "N", e.ecomFlag = false, e.online_to_offline = false)
```
- **Field:** `ecom-data[].catalog.ecom_flag`.
- **Verified:** with `ecom_flag=false` injected for the 5 1TB SKUs, the 1TB tile became `DeviceTile_disabled…`, text `1TB Out of Stock` (`experiment-noecom.json`).
- **Real data:** all `ecom_flag:true` today, on 4 families.

### F3. Purchase limit
`_app:10464`.
```js
g = catalog?.max_purchasable_limit;  void 0 !== i && void 0 !== g && (e.stockFlag = g < i ? "N" : e.stockFlag)
```
- `i` is `dependentThreshold`, an argument of `O()`. I did not trace its source. It looks like the cart quantity.
- **Real data:** `max_purchasable_limit` is 150 for Fold8 (SSR and ecom-data) and is not hit.
- **Uncertain:** the origin of `i`.

### F4. A tile is selectable iff `stockFlag !== "N" || online_to_offline`. Otherwise it is disabled and labelled "Out of Stock". It is not removed.
- Predicate: `_app:7801` (`f`, `UV`) and `_app:7781-7835`.
  ```js
  f = (e, t) => … !!r && (r.stockFlag !== "N" || r.online_to_offline)
  ```
- Tile data: `5022:2054` `inStock: lT == cvP ? CF(lR, n) : uE(lR, n) || false`. `uE` is `c` at `_app:7841`, which is `option.product.some(sku => f(products, sku))`. So an option tile is enabled if **any** SKU under it is available.
- Render: `7404:2062-2072` gives class `disabled` when `!(inStock || o) || S`. `7404:2280-2290` renders red text `"Out of Stock"` when the tile is not selected and not in stock.
- **Fields:** `ecom-data[].inventory.status` (Y/N/P), `ecom-data[].catalog.online_to_offline`. The SSR values are `products[].stockFlag` and `.online_to_offline`, overwritten by ecom-data client-side.
- **Verified by modifying the ecom-data response in the browser (all 5 1TB SKUs):**

  | injected | 1TB tile |
  |---|---|
  | `inventory.status="N"` only | **still enabled**, price shown (because `online_to_offline:true` means pick up in store) |
  | `status="N"` and `online_to_offline=false` | `…_disabled…`, text **`1TB Out of Stock`** |
  | `ecom_flag=false` | the same disabled "Out of Stock" |

  `experiment-oos.json`, `experiment-oos-no-o2o.json`, `experiment-noecom.json`.
- **Real data:** `online_to_offline` is mixed. Fold8: 12 true, 19 false. S26 Ultra: 17 true, 28 false. A37: 2 true, 5 false.
- **Library:** `inStock = status === "Y"` (service.ts:229) differs from the UI. The UI treats `P` (pre-order) and `online_to_offline` as selectable. Expose `selectable` (the UI rule) alongside `inStock`.

### F5. Default SKU and tile re-resolution prefer in-stock SKUs
- `_app:8013` (`b`/`Rq`) sorts by `minPrice` and picks the first in-stock SKU (used when no SKU is in the URL).
- `5022:1573-1600`: each tile re-resolves to a SKU that is in stock and matches the other selected options.
  ```js
  o = lT === cvP || e ? [...lb.filter((l) => l.stock)] : [...lb]  // lb = flat relation
  ```
- **Effect:** a tile's `data-modelcode` may differ from `relation.…modelCode`. For Fold8 `defaultModelCode` is SM-F976UDGEXAA (512GB), which is not the cheapest, so the server picks it.
- **Library:** use `defaultModelCode` (already done). Choosing a SKU for a (storage, color, carrier) tile should prefer in-stock matches.

### F6. Only band/watch relations remove out-of-stock tiles
`5022:1196-1204`.
```js
(j===eg||j===e_||j===eh) && ep && (w = w.filter(l => l.hasOwnProperty("stock") ? l.stock : l.inStock))
```
- `eg/e_/eh` = `relation.bandAttributes` (Band Type/Color/Size), so watches only.
- Also `5022:1160` removes `item==="StudioSelect"`, and `5022:760-771` drops band SKUs whose `stockFlag==="N"`.
- **Not relevant to phones.**

### F7. Carrier tiles: missing combinations are added back as disabled placeholders
`5022:304` (`q`) and `5022:V` (`5022:1166`, applied for the Carrier/Connectivity option) behind feature flag `enableMissingCarriers` (`_app:767`, `staticData.features.enableMissingCarriers = true` for US).
```js
q = (l) => ({ item: l, option: "Carrier", modelCode: "", inStock: false, isCarrierUnavailableForVariant: true, … })
```
- **Effect:** the page lists every carrier for every storage/color. Unavailable ones are greyed out (additive, not a filter).
- **Library:** `relation` only lists existing combinations, so expose "carriers not offered for this variant" if needed.

### F8. Header summary string drops axes in `hideSpecFamilyTypes`
`8859:2383` (`mj`). Config: `staticConfig.hideSpecFamilyTypes` = `{default:["Device"], "galaxy-z-series":["Family","Device"], "galaxy-s-series":["Family","Device"], …}`.
- **Effect:** the title line `512GB | Green Shadow | Unlocked` omits the Device/Family axes. This is display only.

### F9. Exclusive color
`_app:7869` (`QM`) and `5022:2067`.
```js
exclusiveColor: QM(products, n.modelCode || ll, staticData.relation.applicableSKUsExclusiveColor || [])
QM = (e,t,r=[]) => … i?.exclusiveColor === "Y" || (r && r.includes(t))
```
- `7404:1349` groups the tiles with `exclusiveColor` under the label `relation.onlineExclusivesLabel` and `exclusiveColorSubCopy`.
- **Fields:** `staticData.relation.applicableSKUsExclusiveColor` (SKU list), `exclusiveColorText` ("Exclusive color "), `exclusiveColorSubCopy` ("Only available at Samsung.com and Samsung Experience Stores").
- **Real data:** Fold8 Ultra = the three `SM-F976UDG*` SKUs (Green Shadow). S26 Ultra = six `SM-S948UZD*/UZS*` SKUs. Z Flip8 = `SM-F776ULGAXAA`, `SM-F776ULGEXAA`. A57 and A37: no list.
- **Library:** read `pageProps.staticData.relation.applicableSKUsExclusiveColor` and flag variants and colors `samsungComExclusive`.

### F10. Badge window (`uiFlag`)
`5041:574` `tl = Ti(uiFlagStartDate, uiFlagEndDate)` → `isTagApplicable`. `_app:11860` `Ti`: `now >= start && now <= end`, using the client clock. The badge text is `products[].uiFlag`.
- **Real data:** "BLACK FRIDAY", `2026-11-16T09:00:00`→`2026-11-29T23:59:00`.
- **Library:** only report `badge` when now is inside the window (it currently reports it unconditionally).

### F11. Specs: shown for the selected SKU only; no group or row whitelist
`4179:460`: `z.filter(e => e.modelCode === Y)` → `fullSpecs` of that SKU. `4179:164-185` only attaches tooltips from the schema (`generalSpecAttributeDesc`) and never removes rows.
- **Verified:** Fold8 SKU SM-F976UDGEXAA has 69 rows in 15 groups in the response, and **69/69 appear in the opened Specs accordion** (`fold8-accordions.json`).
- **Gotchas:**
  - The Specs response holds **75 SKUs for Fold8 (the US page has 31)**, including non-US SKUs (e.g. `SM-F976UZKACCT`, `…CHA`, `…GFI`, `…XAG`). Always select by SKU.
  - Rows differ per SKU (storage and RAM, Available Storage, carrier bands). For Fold8, 1TB has `Storage (GB)` and `Memory (GB)` rows different from 512GB.
  - There is **no** water-resistance or IP row for A57, and none for Fold8 Ultra. `compareSNO`/`pvicompareSNO` in the schema only order the compare table.
- **Library:** `getSpecs` already selects by SKU. Filter out SKUs that are not in `products`, and merge the IP/stylus facts from F14/F15.

### F12. Reviews are shown only if the selected SKU has `stockFlag`, is not pre-order (unless a flag allows it), and reviews are not disabled
`4179:539-549` (also `4179:549`).
```js
ed?.stockFlag && (ed.stockFlag !== "P" || v6(enablePreorderReviews)) && !v6(disableReviews) ? <Reviews initialReviewsData/> : ""
```
- **Flags (US today):** `enablePreorderReviews:true`, `disableReviews:false`, `doNotUseSamsungBvReviews:false`.
- **Data:** `pageProps.initialReviewsData`. Page 2+ goes to `bv/reviews`.

### F13. FAQ and "What's in the box"
- Buy page: `FeatureBenefits.data.buyingConfiguratorList.items[0].faq`. All 11 items were rendered (category tabs All/General/Samsung benefits/Orders & account/Payments & financing). **No S Pen item**: the buy-page FAQ is generic and the same for A57 and Fold8.
- Product-specific FAQ is only on the **AEM landing page**: JSON-LD `FAQPage` (Fold8 Ultra: 28 Q&As). It includes "Does Galaxy Z Fold8 Ultra support S Pen? – No…", "What colors… Exclusive color. We also offer a Samsung.com only color in Green Shadow…", "What storage options… three: 1 TB, 512 GB and 256 GB" (`fold8-landing.html`, 4.3 MB; fetched once).
- **Library:** add the landing-page JSON-LD parser (`FAQPage`, `Product.aggregateRating`) as a separate, cached source.

### F14. Legal footnotes and per-SKU content fragments (`staticData`)
`_app:858-905` (`Wu`/`c`, `f`, `p`):
```js
f = (e,t) => { const {skuTaxonomyMapping:n, taxonomyLevelData:i} = e; …
   l = i.find(t => t.taxonomy_path === n[t.toUpperCase()]) … }   // pick the content fragment for this SKU's taxonomy
```
- `4179:910`: `Wu(p,a).disclaimer.description.plaintext` → footnote text.
- **Data:** `pageProps.staticData.taxonomyLevelData[].contentFragment.items[].disclaimer.description.plaintext`, plus `skuTaxonomyMapping`. The `_variation`/`skuVariation` fields select a variant (falling back to `master`).
- **Real data:** A57: footnote ¹¹ "Galaxy A57 5G is rated as IP68. Based on lab test conditions for submersion in up to 1.5 meters of freshwater for up to 30 minutes. Not recommended for beach or pool use…". It is in the rendered page (`a57-full-text.txt:353`).
- **Library:** expose `disclaimers: string[]` per product, and extract IP rating by regexp.

### F15. Compare accordion is an iframe with a *curated* spec set
- `4179` mounts `/us/comparepop/compare/?categories=smartphones&familyType=<family>` (document request seen live). That app (`https://www.samsung.com/us/compare_assets/configurator/main.<hash>.js`, saved as `bundles-compare/`) fetches
  `https://asset.ecom.samsung.com/public/configurator-pdp/features/<category>.json` (`bundles-compare/main.pretty.js:8857`). The same file's `getDerivedStateFromProps` (~26723) picks devices by `deviceOrdering` / `familyType`.
- The JSON (400 KB, 97 devices) has a fixed feature whitelist: deviceInfo, colors, **exclusiveColors**, price, display, **build** (materials + **IP rating**), dimensionsWeight, camera, ai, performance, battery, storageAndRam, **stylus**, connectivity, biometrics.
- **Real data:** `galaxy-a57.build.text` = "…IP68 dust & water resistance". `galaxy-z-fold8-ultra.build.text` = "…IP48 water resistance"; `stylus` = "-"; `sPen` = "N/A"; `storageOptions` 256 GB / 512 GB / 1 TB; `colors` lists 4 colors (`exclusiveColors` is the *feature slot*, with no per-color flag in this device record).
- `asset.ecom.samsung.com/robots.txt` returns AccessDenied (403), so there is no robots file. It is a public S3/CDN asset path.
- **Library:** a good source for IP rating and S Pen: `getCompareFacts(family)`.

### F16. Offer filtering (`Offer,ExchangeDevices`)
`_app:12105-12130` (`p()`), `_app:12255-12290` (`A()`, platform/multistore/site rules; `disableOnWeb` at 12271), `_app:12175` (`m/y/h`), `_app:7741` (`_y`), `_app:12301` (`T`, mutual exclusion).
```js
offers.filter(e => offersBySku.includes(e.offer_id)                       // skuOfferIdMapping[sku]
  && (type/comboCategory/showOfferCard/default/category/discountCategory match)
  && (now > start_date || !e.start_date) && RC(new Date(e.end_date)).totalRemainingMinutes > 0
  && _y(activeCampaign, e.campaignId)                                      // campaign gate
  && audience: customer_tiers ∩ userTier  ||  trigger_tags ∩ userTag)       // only for tiers listed in feature `rewardTiers`
// then, per store:  multistores ∌ store → drop; applicable_sites ∌ site → drop; exclude_sites ∋ site → drop;  disableOnWeb → drop
// then T(): offers whose offer_id_restriction names another present offer are de-duplicated (mutually exclusive)
```
- Offer *cards* additionally need `showOfferCard === true` and `comboCategory === "Gift"`, with no `trigger_child_skus`. `comboCategory` in `[Freebies, MyShelf, Gift, GalaxyClub]` is excluded from the general benefits list (`SO`, `_app:12721`).
- `_y(e,t)` = `!t || publicPreorder ∈ t || (active offerCID campaigns ∩ t)`. The active campaign comes from `?offerCID=` / the `bs_offerCID` cookie (`_app:8956`).
- **Real data, Fold8 SM-F976UDGEXAA:** 24 offers mapped, **5 are campaign-gated** (`HHPLAG`, `AppReserve,…`, `FTOapp`) and invisible to an anonymous visitor. 0 are expired, 0 not started, all `multistores` include `us`. Carrier-bill-credit offers carry `trigger_tags` (e.g. `VZW_CARFIN_UNLIMITEDULTIMATE_AAL`) and apply only to a matching carrier plan.
- **Library today** (service.ts `getOffers`): `skuOfferIdMapping` + `end_date` + `multistores` only. It lacks start_date, campaignId, trigger_tags/customer_tiers, disableOnWeb, applicable/exclude_sites, offer_id_restriction.

### F17. Feature flags (`staticData.features`, 106 flags, plus `globalConfiguration`)
They are set through `tv()`/`v6()` (`_app:775`) and read all over. The ones that change what's shown (US Fold8, today): `enableMissingCarriers:true`, `enablePreorderReviews:true`, `disableReviews:false`, `disableCompareSection:false`, `showDelayedDeliveryMsg:true` ("Due to high demand…"), `isB7Q7MXDesign:true` (current tile design), `thresholdAmount:99`, `flagShipSkus:[…]`, `checkEligibilityForExclusiveOffer:true`, `hideStorageUpgradeCredit:false`.
- **A/B:** `pageProps.treatment` = `connectivity_reordering-A`. It changes the order of the Connectivity tiles, not their presence.

## 2. What the library should do

| Priority | Change | Source |
|---|---|---|
| 1 | Add `selectable` = `stockFlag !== "N" \|\| online_to_offline` (the UI rule) and keep `inStock`. Show out-of-stock SKUs as `"Out of Stock"` rather than dropping them. | F2–F4 |
| 1 | Read `staticData` from the page props: `samsungComExclusive` per color/SKU, `disclaimers[]` for the SKU, and an IP rating from the footnote. | F9, F14 |
| 1 | Expose the landing-page FAQ and facts (`FAQPage` JSON-LD) as `samsung_get_faq(family)`: S Pen, colors and exclusivity, storage list. | F13 |
| 2 | Add the Compare JSON (`configurator-pdp/features/<category>.json`) as a cached source for IP/build, S Pen, stylus, display, storage and RAM options. | F15 |
| 2 | Offers: add the `start_date`, `campaignId`, `trigger_tags`/`customer_tiers`, `disableOnWeb`, `applicable/exclude_sites` and `offer_id_restriction` rules from F16. Return `gated: {campaign?:string[], carrierPlan?:string[]}` so the agent can say "available with…" and not claim it is public. | F16 |
| 2 | Specs: select by SKU and ignore SKUs not in `products` (non-US). Return per-SKU RAM/storage. | F11 |
| 3 | Badge only inside the `uiFlagStart/End` window. | F10 |
| 3 | Reviews: honor the `stockFlag`/pre-order gate. | F12 |
| 3 | Surface `treatment` and key feature flags in the debug output so a surprising difference can be explained. | F17 |

## 3. Uncertain / not traced
- The origin of `dependentThreshold` (F3).
- `bundles-compare/main.js` is a separate 1.2 MB app. Only the data fetch and device selection were read. The device card renderer was not traced.
- The page was observed for a US anonymous session without a ZIP. Behavior with a ZIP, a logged-in user, EPP or a `?offerCID=` campaign was not run.
- SSR already applies some server-side filtering (e.g. the relation tree contains only `b2bB2cFlg:"B2C"` items, and non-US SKUs are absent), which cannot be observed from the client code.
- I did not find any client code path that hides a *whole storage tier* for a phone. If TED sees a 1TB-less page, check the time (ecom-data `status`/`ecom_flag`) and the ZIP; use `tools/experiment.mjs` to reproduce.

## 4. Files
- `filtering/fold8-NEXT_DATA.json`, `a57-NEXT_DATA.json`: full SSR state (live).
- `filtering/fold8-{ecom-data,specs,featurebenefits,offer}.json`, `a57-specs.json`: bridge responses.
- `filtering/fold8-rendered*.html|txt`, `*-accordions.json`, `a57-full-text.txt`: rendered DOM evidence.
- `filtering/experiment-*.json`: the modified-response experiments. `filtering/tools/*.mjs`: the Playwright scripts.
- `filtering/configurator-features-smartphones.json`: the Compare JSON. `filtering/fold8-landing.html`: landing page with JSON-LD FAQ.
- `bundles-pretty/`: readable chunks (the lazily loaded ones are included). `bundles-compare/`: the compare iframe app.

## 4. Implemented (2026-11-25)

All rows of §2 except the `treatment`/flags debug dump (only `product.treatment` is exposed) are in the library; see README
"What the page hides, and what the library does about it". Differences from the plan:

- `selectable`/`availability`/`outOfStockOptions`, `samsungComExclusive`/`exclusiveColors`, `waterResistance` (+ `samsung_get_footnotes`),
  `samsung_get_faq`, `samsung_get_device_facts` (Compare JSON), `samsung_get_trade_in` (`/us/trade-in/`, not in the plan), per-SKU
  Specs with non-US SKUs ignored and `storage`/`ram`, badge window, reviews gate (`shownOnSamsungCom`).
- Offers: start/expiry/`disableOnWeb`/store/site rules drop an offer (listed in `excluded`); campaign/carrier/tier/coupon gates mark it
  `public:false` + `gated`. The page's `offer_id_restriction` de-duplication (`T`) is **not** applied: its input list is unknown, and
  applied to every mapped offer it hides the public $350 no-trade-in discount. `cannotCombineWith` reports the restriction instead.
- `max_purchasable_limit` is exposed (`maxPurchasable`) but not used for availability (origin of `dependentThreshold` still untraced).
- The attribute axis is called `Connectivity` on newer pages (`Carrier` on older); both map to `variant.carrier`.
