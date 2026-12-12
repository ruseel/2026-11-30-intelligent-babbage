# PH live check — 2026-12-12 (samsung.com/ph)

All fetched with a browser User-Agent via curl, plus Toko GETs. Akamai intermittently returns
403 "Access Denied" for individual URLs (a single-code Toko request once; the missing A17 /buy/ and
Flip9 /buy/ pages sometimes answer 403 instead of 404); a retry answers 200/404, so a single 403 is
not evidence a URL is gone. Unpriced SKUs are stable, not transient: re-fetching the Flip8 and S26
buy pages gave identical price/promo/stock per SKU.

## Store shape

- AEM + Toko, like EU markets. Home `https://www.samsung.com/ph/` 200.
- `sitemap.xml` is an index: b2c-sitemap.xml, top_sitemap.xml, business/top, business/b2b,
  support/sitemap, support/help_content, support/top.
- `b2c-sitemap.xml` is an index: assorted, da, vd, im (no memory-sitemap).
- `im-sitemap.xml` (~1.2 MB) lists per-SKU pages (A17 5G, A57 5G, S26 FE) and the A57 family
  buy page `smartphones/galaxy-a57/buy/` — but NOT the Flip8 / S26 / S26 Ultra family buy
  pages. Those are only in `top_sitemap.xml` (~5.4 MB), so PH needs
  `extraSitemaps: ["top_sitemap.xml"]` like IT/UK/DE/FR/IN.
- `/ph/robots.txt` is a 404; the root `samsung.com/robots.txt` applies.
- Toko robots (`api.shop.samsung.com/robots.txt`) disallows `/*/servicesv2`,
  carts, checkout — same as other markets.
- Buy pages: `siteCode = "ph"`, `newBcStoreDomain = https://api.shop.samsung.com`
  (EU Toko host, not the p1-smi CDN); `newHybrisGpvTradein = ["uk", "ie", "jp", "be",
  "be_fr", "nl"]` — ph is NOT in it; `countryIsoCode = "PHL"`;
  `gpvStoreDomain = https://p1.ecom.samsung.com`.
- BC_GROUP group names are real model names (unlike NL store codes): Flip8 groupId 15532
  "Galaxy Z Flip8", S26 groupId 14744 "Galaxy S26", A57 groupId 15398 "Galaxy A57 5G".
- EIP on all three pages: `eipUse Y`, `eipMonth 12`, `eipRate 0`, `eipMinValue 3000`.
- `deliveryMsg` is absent (None) on all three PH buy pages.

## Toko

- `https://api.shop.samsung.com/tokocommercewebservices/v2/ph/products?productCodes=…&fields=SIMPLE_INFO`
  answers 200 (same host as EU, unlike IN's CDN host).
- Currency PHP; `taxInfos` carry `ph-vat-tax 12` (VAT 12 % included) — the full taxInfos
  object (appliedValue, isocode, hasInsurance, hasSim, replacement, additionalFee), unlike
  NL's trimmed one.
- Unknown/unpriced codes come back as skeleton entries with no `code` (same as other
  markets).
- No `shippingETA` for the checked PH SKUs.

## Trade-in

- No trade-in tool. GPV `sku-devices phl/ph` for SM-F776BLIAPHL is a 404
  (`TradeInDeviceNotFound`); `gbr/ph` is a 404 (`StorePromoDetailsNotFound`).
  Trade-in values only come from servicesv2 (robots-disallowed). The buy pages do carry
  headline `tradeInDiscountPrice` values (Flip8 "51100", S26 "39725", A57 "10355") and
  `tradeinUse = "Y"`, i.e. general notices, not per-device quotes. Note the A57 page's
  text says "save up to ₱9,985" while its `tradeInDiscountPrice` is 10355.
- Trade-in notices: Flip8 "up to 50% … instant value assessment"; S26 "save up to ₱39,725 …
  ₱6,000 Guaranteed Trade-In value on Galaxy S26+ and ₱5,000 … on Galaxy S26";
  A57 "save up to ₱9,985 … Promo valid until September 30, 2026".

## Products (BC_GROUP on the buy pages + Toko SIMPLE_INFO)

Model-code suffixes: Flip8 256 GB ends `APHL`, 512 GB ends `EPHL`; S26 256 GB ends `CPHL`,
512 GB ends `QPHL`; S26+ 256 GB ends `BPHL`, 512 GB ends `CPHL`; S26 FE 128 GB ends `BPHL`,
256 GB ends `CPHL`, 512 GB ends `HPHL`; A57 128 GB ends `QPHL`, 256 GB ends `SPHL`,
512 GB ends `UPHL`; A17 128 GB ends `HPHL`, 256 GB ends `KPHL`. Suffixes are per-variant,
not per-market — do not assume.

### Galaxy Z Flip8 — family buy page `/smartphones/galaxy-z-flip8/buy/`

- 8 SKUs (Mint/Pink/Graphite/Cream × 256/512 GB). Priced 256 GB: Pink, Graphite, Cream
  ₱77,990 list / ₱67,990 promo, inStock (Toko qty 18/4/11). Mint 256 GB has no price
  (page + Toko skeleton). Priced 512 GB: Mint ₱91,990 / ₱81,990 (qty 121) and Pink
  ₱91,990 / ₱81,990 (qty 40); Graphite and Cream 512 GB have no price.
- Colour axis OPT-031; storage display "256 GB｜12 GB" / "512 GB｜12 GB".
- `tradeInDiscountPrice = "51100"`.

### Galaxy S26 — family buy page `/smartphones/galaxy-s26/buy/`, groupName "Galaxy S26"

- 39 BC_GROUP products: S26 10 + S26+ 10 + S26 FE 9 + 10 F- Watch9 bundles (all bundles
  unpriced).
- S26 (SM-S942…): all 256 GB and all 512 GB except Silver Shadow unpriced. Only Silver
  Shadow 512 GB `SM-S942BZSQPHL`: ₱82,990 / ₱74,691, inStock (qty 6).
- S26+ (SM-S947…): same pattern. Only Silver Shadow 512 GB `SM-S947BZSCPHL`: ₱98,990 /
  ₱89,091, inStock (qty 1).
- S26 FE (SM-S741…, sold as OPT-015 model option of this page): 128 GB Graphite
  ₱46,990 and Blueberry ₱46,990 inStock (qty 1/12), Pistachio 128 unpriced; 256 GB only
  Pistachio ₱53,990 inStock (qty 61), Graphite/Blueberry 256 unpriced; 512 GB all three
  ₱67,990 inStock (Pistachio 308, Graphite 104, Blueberry 99). No promo price on any
  S26 FE SKU (page promotionPrice = price; Toko promotionPrice absent).
- Colour display names contain `<br />` (e.g. "Silver <br />Shadow"); the service's
  `pageText(..., oneLine=true)` turns it into a space.
- `tradeInDiscountPrice = "39725"`.

### Galaxy A57 5G — family buy page `/smartphones/galaxy-a57/buy/` (NOT under /galaxy-a/, family slug `galaxy-a57`)

- 12 SKUs (Awesome Navy/Icyblue/Gray/Lilac × 128/256/512 GB). Priced 128 GB: Icyblue
  ₱31,290 and Lilac ₱31,290, both outOfStock; Navy/Gray 128 unpriced. Priced 256 GB:
  Navy ₱35,690, Gray ₱35,690, Lilac ₱35,690, all outOfStock on the page; Icyblue 256
  unpriced. Priced 512 GB: Lilac ₱49,190 / ₱39,352 promo, outOfStock (Toko qty −1);
  Navy/Icyblue/Gray 512 unpriced.
- The page marks every priced A57 SKU outOfStock, but Toko reports Navy 256 GB
  `SM-A576BDBSPHL` inStock with 1 left — the one page-vs-Toko stock discrepancy found.
  It is documented, not graded (ph03 grades Gray 256 GB, where page and Toko agree).
- Storage axis display is RAM-first: "8 GB | 128 GB", "8 GB | 256 GB", "12 GB | 512 GB",
  so the storage filter matches the option name's start, not "128"/"256". Colour axis
  is OPT-027 (not OPT-031 like Flip8/S26).
- `tradeInDiscountPrice = "10355"` (text says ₱9,985).

### Galaxy A17 5G — per-SKU pages only, WITH an online price (unlike DE/IT/AU)

- No family buy page: `/smartphones/galaxy-a/galaxy-a17-5g/buy/` is a 404. Five per-SKU
  pages in im-sitemap: Black 128 `SM-A176BZKHPHL`, Black 256 `SM-A176BZKKPHL`, Blue 256
  `SM-A176BZBKPHL`, Gray 128 `SM-A176BZAHPHL`, Gray 256 `SM-A176BZAKPHL` (no Blue 128).
- Black 128 GB: ₱16,490, inStock (Toko qty 4); the per-SKU page embeds a schema.org
  Product offer (₱16,490, PHP, inStock) that `parseSkuPage` reads.
- Gray 128 GB: ₱16,490, outOfStock. Gray 256 GB: ₱19,889.99, outOfStock. Black 256 GB
  and Blue 256 GB: Toko skeletons, no price.

### Galaxy S26 FE per-SKU pages — schema.org quirk

- The Pistachio 256 GB page `SM-S741BLGCPHL` ("Samsung Galaxy S26 FE 256GB Pistachio",
  no offers) has its Product block concatenated after the Organization object in the same
  `<script type="application/ld+json">` tag, so `JSON.parse` fails on the whole block and
  `parseSkuPage` skips it; the only other Product block is a Bazaarvoice review block with
  no name/sku/offers. `getSkuPage` therefore throws `no_data` for it. Claim checked only
  on Pistachio 256 GB. The shared parser was not changed; the quirk is asserted in
  `test/ph.test.ts`.

### Galaxy Z Flip9 — NOT sold in PH

- No flip9 URL in any sitemap (top, b2c/im). `/smartphones/galaxy-z-flip9/buy/` answers
  404 to the service (Akamai sometimes returns 403 to a plain fetch instead). Either way
  there is no Flip9 buy page. The ph07 not_found fact is therefore bound to the sitemap
  (`contains:galaxy-z-flip9` is false), not to a status code — same as AU.

## Personas

There is no `nvidia/Nemotron-Personas-Philippines` dataset on Hugging Face (the catalog
lists only USA, Korea, India, Brazil, Japan, Singapore, France, El Salvador, Vietnam,
Belgium, UK, Germany, Finance-Japan), so the 7 personas are authored
(`personas/authored-ph.json`).
