# samsung.com/us mobile PDP: network and rendering analysis

Captured 2026-11-25 (KST) from this box.

## How the data was collected

| Source | What | Where |
| --- | --- | --- |
| **Live capture**: headless Chrome 156 via Playwright, desktop UA, images/fonts blocked, page scrolled to the end | Buy pages: Galaxy S26 Ultra, Galaxy Z Flip8, Galaxy A37 5G; landing page: Galaxy S26 Ultra | `raw/requests-capture-2026-11-25.json` (every XHR/fetch: URL, method, POST body, headers (cookies redacted), status); bodies in `raw/*.txt`; normalized copies in `live/` (+ `live/INDEX.json`) |
| SSR state | `__NEXT_DATA__` of each buy page | `live/*__NEXT_DATA__.json` |
| JS bundles | buy-spa Next.js chunks (`asset.ecom.samsung.com/public/buy-spa/_next/…`, build `1793778488186`). Downloaded from the Wayback Machine while samsung.com was blocking this IP | `bundles/` |
| Archived responses | Wayback Machine copies of the same `/us/gapi/…` XHRs (May–Nov 2026), incl. BazaarVoice endpoints I did not see live | `samples/` |
| Plain-fetch check | Node `fetch` (no browser, no cookies): buy page, ecom-data, Specs for `galaxy-a37-5g` | worked (HTTP 200, same shapes) |

## Page architecture

- **Landing page** (`/us/smartphones/galaxy-s26-ultra/`) is an AEM marketing page. Its only data XHRs were the 3D viewer assets
  `/samsung/resources/global/<family>/common/viewer/product/{key.json,<family>.json}`. There is no price on it.
  It has a JSON-LD `Product` (name, sku) without offers.
- **Buy page** (`/us/smartphones/<family>/buy/`) is a Next.js app ("buy-spa"). `/buy/` renders the family's default SKU
  (`defaultModelCode`). Per-SKU URLs are `/buy/<slug>-sku-<model-code>`. The server renders `__NEXT_DATA__.props.pageProps` with:
  - `groupId` (family id, e.g. `579584`). Every bridge call is keyed by it.
  - `productData.products[]`: one entry per SKU (color × storage × carrier) with title, attributes, gallery, SSR price/stock,
    `schemaId`, `uiFlag` badge, `keySummary`.
  - `productData.relation[0].options`: the option tree (Storage → Color → Carrier) with swatch colors.
  - `initialReviewsData`: BazaarVoice statistics (rating, distribution, secondary ratings, **AI summary**), first page of
    reviews and photos, and review keywords.
  - `staticData`: about 400 KB of UI copy and config (labels, trade-in steps, promo copy).
  
  The client then calls the bridge endpoints below and **overwrites** price and stock with ecom-data. The bundle map is in
  `bundles/slug-7c4bf3529805bed7.js` (module 43555): `currentPrice ← pricing.current_price`, `msrpPrice ← pricing.msrp_price`,
  `stockFlag ← inventory.status`, `ecomFlag ← catalog.ecom_flag`, `max_quantity_allowed ← inventory.max_quantity_allowed`.

## Endpoint catalog (observed live unless marked)

Base: `https://www.samsung.com/us/gapi/v1/bridge/cacheable/…`. All are GET, unauthenticated, JSON, `cache-control: public, max-age=190–900`.
The browser sent cookies (Akamai/analytics), but the plain fetch without cookies also worked.

| # | Endpoint (exact params as captured) | Provides | Size (S26U) | UI section |
|---|---|---|---|---|
| 1 | `GET /us/<cat>/<family>/buy/` (HTML) | `__NEXT_DATA__` (above) | 1.7 MB | Everything at first paint: title, gallery, option pickers, badge, SSR price, reviews block |
| 2 | `ecom-data?group_id=<g>&component=catalog,inventory,pricing,paymentOptions&site_id=0&store_type=B2C&version=v2` | Per SKU: `pricing{msrp_price,current_price,monthly_price,installment_term}`, `inventory{status Y/N/P, edd_custom_stock_message, max_quantity_allowed}`, `catalog{salesStatus, network_carrier, available_services}`, paymentOptions | 282 KB | **Price block** (sale/strike-through/monthly), **stock / "Get it by…"**, carrier activation, payment options |
| 3 | `bridge-data?data_type=Specs&store_type=B2C&group_id=<g>&modelCode=<sku>&version=v2` | **All SKUs** of the family: `specHighlights[2]` + `fullSpecs[{groupName, specList[{name,value}]}]` (about 17 groups, about 70 rows) | 900 KB | **Specs** section (`#specs`) and the spec details overlay |
| 4 | `spec?schemaId=SGL_MOBILE_01_EXP_SET` (`schemaId` from product) | Spec schema: attribute keys, group names, order | 96 KB | Orders and labels the spec table (joins on `schm_att_key`) |
| 5 | `bridge-data?data_type=FeatureBenefits&store_type=B2C&group_id=<g>&modelCode=<sku>&version=v2` | AEM fragment: key-feature cards (images), what's in the box, FAQ | 13 KB | **Key features**, **What's in the box**, **FAQ** |
| 6 | `bridge-data?data_type=Offer,ExchangeDevices&store_type=B2C&group_id=<g>&version=v2` | `Offer.offers[]` (types `Combo` (gift / freebie / e-cert), `TradeIn`, `Discount` carrier bill credits; dates, multistores, bundle pricing), `skuOfferIdMapping`, `ExchangeDevices` (trade-in brand → category → devices) | 660 KB | **Offers / gifts** cards, **Trade-in** picker, carrier deals |
| 7 | `bridge-data?data_type=Promotions&store_type=B2C&group_id=<g>&version=v2` | Samsung Care+ plans (copy, terms) + `skuPromotionsMapping` | 39 KB | **Samsung Care+** step |
| 8 | `bridge-data?data_type=PricingPromotion&store_type=B2C&group_id=<g>&site_id=us&channel_code=Web&version=v2&multistore=us` | Per SKU: prices of attachable Care+ SKUs. Its `currentPrice` equals MSRP, **not** the sale price | 19 KB | Care+ prices |
| 9 | `bridge-data?data_type=AddOnData&store_type=B2C&group_id=<g>&version=v2` | Recommended accessories with prices + `skuAddonMapping` | 225 KB | **Add-ons** step (cases, buds, watch) |
| 10 | `bridge-data?data_type=EppHeader&…&group_id=<g>` | `{}` for public users | 2 B | EPP (employee/education) banner |
| 11 | `bridge-data?data_type=GNB&store_type=B2C&version=v5`, `…data_type=Footer…` | Navigation and footer | 69 KB / 13 KB | Header / footer |
| 12 | `features` | Feature flags (`CBCC`, `REWARDS`, `UPDATE_POSTALCODE`) | 188 B | Config |
| 13 | `GET /us/gapi/v1/bridge/auth-status` | `{isLoggedIn:false}` | | Account state |
| 14 | `POST /us/gapi/v1/bridge/postal-code` body `{"latitude","longitude","partner":"US"}` (after Google geolocation) | `{postal_code}` | | Delivery estimate ZIP |
| 15 | `p1-smu-api-cdn.shop.samsung.com/tokocommercewebservices/v2/us/multistore`, `/minicart/totalProducts` | Store list, cart count | | Header cart, store switcher |
| A | *(Wayback only)* `bv/statistics?productId=<sku>&locale=en_US` | Same shape as `initialReviewsData.statistics` | 2 KB | Reviews header |
| B | *(Wayback only)* `bv/reviews?productId=<sku>&locale=en_US&page=1&limit=8&sort=relevancy:a1` (also `hasPhotos=true`, `offset=`) | Reviews page | 8 KB | Reviews list pagination and filters |
| C | *(Wayback only)* `bv/keywords?productId=<sku>&locale=en_US` | Keyword chips | | Review filters |

Endpoints that appear only in the bundles and were never observed. They are **not used** by the library:
- Writes and personalization: `/us/api/v4/price-engine/arbitrate/line-items` (POST), `/us/api/v4/identity/*`, `/us/api/v1/sso/*`.
  Note that `/us/api/` is **disallowed by robots.txt**.
- Inventory: `www.samsung.com/v4/fulfillment/inventory/status` (POST).
- Trade-in valuation: `p1.ecom.samsung.com/v1/exchange/api/usa/*`.
- Cart and checkout: `tokocommercewebservices/v2/{store}/users/current/*`, `addToCart*`.
- Promo copy: `asset.ecom.samsung.com/public/buy-spa/assets/promo/{FAMILY}.json`.

The bundle's data-type enum (`bundles/_app-1ac4b78eb607f595.js`) also lists `TradeIn`, `TmoExchangeDevices`, `PricingAddon`, `PricingBezel`,
`InformationOverlay`, `MatchingProducts`, `FAQ`, `RelatedModels`, `LegalDisclaimer`. These are used by other templates and families.

## UI section → data mapping (mobile buy page)

| UI section | Data |
|---|---|
| Title, SEO title, breadcrumb | `productData.products[sku].productTitle / seoTitle`, `taxonomy_path` |
| Gallery | `products[sku].gallery[]`, `defaultImage` |
| Badge ("BLACK FRIDAY") | `products[sku].uiFlag`, `uiFlagColorHexCode`, start/end dates |
| Storage / Color / Carrier pickers | `productData.relation[0].options` tree. The swatch is `backgroundColor`, and a choice resolves to `modelCode` |
| Price, strike-through, monthly | ecom-data `pricing.current_price / msrp_price / monthly_price / installment_term`. SSR `currentPrice` is shown until ecom-data arrives |
| Stock, delivery promise | ecom-data `inventory.status`, `edd_custom_stock_message` (ZIP from postal-code) |
| Key summary icons (e.g. "Privacy Display") | `products[sku].keySummary` |
| Offers / gifts / instant credit | Offer,ExchangeDevices `Offer.offers` filtered by `skuOfferIdMapping[sku]`, multistore `us`, date window |
| Trade-in | `ExchangeDevices` (brands/devices) + `TradeIn` offers. Valuation uses the `exchange/api` POSTs (not used here) |
| Samsung Care+ | Promotions + PricingPromotion |
| Add-ons | AddOnData |
| Key features, in the box, FAQ | FeatureBenefits. The key-feature copy is inside the images |
| Specs | Specs (`fullSpecs`) ordered by `spec?schemaId` |
| Reviews (rating, distribution, AI summary, list) | `initialReviewsData` (SSR), then `bv/*` for pagination and filters |

## Caveats

- **Akamai rate limiting / tarpit.** After a burst of about 150 requests (sitemaps + one 4-page browser run), every
  `*.samsung.com` host stopped responding from this IP for about 3–5 minutes (TCP timeouts, not 403s). It happened twice.
- **No auth needed** for any endpoint used. EPP and multistore prices need a signed-in or affiliated session and are not covered.
- **Undocumented.** Response shapes, `version=v2` and `data_type` names can change without notice. The buy-spa build id was `1793778488186`.
- **Payload size.** Specs and Offer return the whole family (up to about 0.9 MB). Cache per `group_id` and use the `max-age` hints.
- **Price semantics.** Use ecom-data `pricing.current_price` (it matched JSON-LD and the rendered page). Do not use PricingPromotion `currentPrice`.
- **Robots.** All `/us/gapi/…` endpoints used and the buy pages are allowed. The library uses nothing under `/us/api/` or `/*/search/`.
  Archived copy: `robots.txt`.
