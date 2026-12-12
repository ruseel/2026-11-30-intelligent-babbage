# AU live check — 2026-12-12 (samsung.com/au)

All fetched with a browser User-Agent via curl. Akamai intermittently returns
403 "Access Denied" for individual URLs (sitemap.xml, A17 /buy/ once); a retry
answers 200, so a single 403 is not evidence a URL is gone.

## Store shape

- AEM + Toko, like EU markets. Home `https://www.samsung.com/au/` 200.
- `sitemap.xml` is an index: b2c-sitemap.xml, top_sitemap.xml, business/*, support/*.
- `b2c-sitemap.xml` is an index: vd, da, im, memory, assorted sitemaps.
- `im-sitemap.xml` (1.2 MB, 1820 locs) lists per-SKU pages (incl. A17 5G
  `galaxy-a17-5g-black-128gb-sm-a176bzkcats/` + `/buy/`) and the A57 family
  buy page `smartphones/galaxy-a57/buy/` — but NOT the Flip8 / S26 / S26 Ultra
  family buy pages. Those are only in `top_sitemap.xml` (447 locs), so AU
  needs `extraSitemaps: ["top_sitemap.xml"]` like IT/UK/DE/FR/IN.
- `/au/robots.txt` is a 404; the root `samsung.com/robots.txt` applies.
- Toko robots (`api.shop.samsung.com/robots.txt`) disallows `/*/servicesv2`,
  carts, checkout — same as other markets.
- Buy pages: `newBcStoreDomain = https://shop.samsung.com`;
  `newHybrisGpvTradein = ["uk", "ie", "jp", "be", "be_fr", "nl"]` — au is NOT
  in it; `countryIsoCode = ""`; `gpvStoreDomain =
  https://aep1-org.ecom.samsung.com`.

## Toko

- `https://api.shop.samsung.com/tokocommercewebservices/v2/au/products?productCodes=…&fields=SIMPLE_INFO`
  answers 200 (same host as EU, unlike IN's CDN host).
- Currency AUD; `taxInfos` carry `au-gst-tax 10` (GST 10 % included).
- Unknown codes come back as skeleton entries with no `code` (same as other
  markets).

## Trade-in

- No trade-in tool. GPV `sku-devices aus/au` for SM-F776BLGAATS is a 404
  (first probe 403, retry 404 — transient Akamai); `gbr/au` is a 404.
  Trade-in values only come from servicesv2 (robots-disallowed). The buy
  pages do carry a headline `tradeInDiscountPrice = "870"` (Flip8, S26) and
  `tradeinUse = Y`, i.e. "up to $870" general notice, not a per-device quote.
  A57 page has `tradeinUse = N` and no trade-in fields.

## Products (BC_GROUP on the buy pages + Toko SIMPLE_INFO)

Model-code suffixes: 256 GB variants end `ATS`, 512 GB variants end `EATS`
(Flip8), S26 FE 512 GB ends `FATS`, A57 128 GB ends `OATS`, 256 GB ends
`IATS`. Suffixes are per-variant, not per-market — do not assume.

### Galaxy Z Flip8 — family buy page `/smartphones/galaxy-z-flip8/buy/`

- 8 SKUs (Mint/Pink/Graphite/Cream × 256/512 GB). Only ONE has a page price:
  SM-F776BLGAATS Mint 256 GB, $1,949, Toko lowStock (6). The other 7 SKUs
  have no page price and Toko returns skeletons for them — incl. Mint 512 GB
  (SM-F776BLGEATS). No promotion price anywhere on the page.
- `tradeInDiscountPrice = "870"`.

### Galaxy S26 — family buy page `/smartphones/galaxy-s26/buy/`, groupName "Galaxy S26"

- S26+ (SM-S947…): 256 GB $1,949 inStock (Silver Shadow unpriced),
  512 GB $2,249 inStock (Silver Shadow unpriced). No promo.
- S26 (SM-S942…): 256 GB $1,649 list / $1,249 promo, inStock (White
  unpriced); 512 GB $1,949 / $1,549, inStock (Cobalt Violet, Black unpriced).
- S26 FE (SM-S741…, sold as OPT-015 model option of this page):
  128 GB $1,149 inStock (Pistachio/Graphite/Blueberry);
  256 GB Blueberry $1,299 inStock (Toko stock 138), Pistachio + Graphite
  unpriced; 512 GB Graphite $1,599 lowStock (Toko 10).
- `tradeInDiscountPrice = "870"`.

### Galaxy A57 5G — family buy page `/smartphones/galaxy-a57/buy/` (NOT under /galaxy-a/, family slug `galaxy-a57`)

- 4 SKUs, all inStock: Navy/Lilac × 128 GB $849 list / $699 promo
  (SM-A576BDBOATS / SM-A576BZVOATS), 256 GB $949 / $799
  (SM-A576BDBIATS / SM-A576BZVIATS).
- Storage axis display "8 GB | 128 GB" / "8 GB | 256 GB"; colour axis OPT-027
  (Awesome Navy, Awesome Lilac). `tradeinUse = N`.

### Galaxy A17 5G — per-SKU pages only, NO online price (like IT/DE)

- Per-SKU page `…/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkcats/` embeds
  schema.org Product with `sku: SM-A176BZKCATS` and NO `offers`; the page
  shows no `$` price at all. Toko does not list SM-A176BZKCATS (skeleton).
- Its `/buy/` page exists (title "Buy Galaxy A17 5G Black 128 GB |
  Samsung Australia") but embeds NO `BC_GROUP` (buying-tool section present,
  data loads another way) — so it is not a BC_GROUP buy page.

### Galaxy Z Flip9 — NOT sold in AU

- No flip9 URL in any sitemap (top, b2c/im). `/smartphones/galaxy-z-flip9/`
  answers 403; `/smartphones/galaxy-z-flip9/buy/` answers 200 with an error
  page (title "error | Samsung Australia") to a plain curl, but the service's
  GET (snapshot-au.ts, 2026-12-12 04:45 UTC) answers HTTP 404
  (`unknown_family`, didYouMean galaxy-z-flip8). Akamai serves the two
  inconsistently; either way there is no Flip9 buy page. The au07 not_found
  fact is therefore bound to the sitemap (`contains:galaxy-z-flip9` is false),
  not to a status code.
