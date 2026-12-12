# IL live check — 2026-12-12 (samsung.com/il)

All fetched with a browser User-Agent via curl. Akamai intermittently returns
403 "Access Denied" for individual URLs (the A57 buy page, the S26 FE Pistachio
512 GB per-SKU page); a retry answers 200, so a single 403 is not evidence a
URL is gone.

## Store shape

- AEM + Toko, like EU markets. Home `https://www.samsung.com/il/` 200, Hebrew,
  RTL, `lang="he-IL"`.
- `sitemap.xml` is an index: b2c-sitemap.xml, top_sitemap.xml, business/*,
  support/*. `b2c-sitemap.xml` is an index: vd, assorted, im, da sitemaps.
  `lastmod` 2026-12-12T07:03:00+09:00.
- `top_sitemap.xml` lists the Flip8 / S26 / S26 Ultra / Fold8 family buy pages,
  Watch9 and Buds4 Pro buy pages — so IL needs
  `extraSitemaps: ["top_sitemap.xml"]` like IT/UK/DE/FR/IN.
- `im-sitemap.xml` lists the A57 family buy page
  `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, the A17 per-SKU pages, the A57
  per-SKU pages and the S26 FE per-SKU pages.
- Buy pages: `siteCode = "il"`; `newBcStoreDomain =
  https://shop.samsung.com`; `newHybrisGpvTradein = ["uk", "ie", "jp", "be",
  "be_fr", "nl"]` — il is NOT in it; `gpvStoreDomain` empty.
- Toko robots (`api.shop.samsung.com/robots.txt`) disallows `/*/servicesv2`,
  carts, checkout — same as other markets.

## Toko

- `https://api.shop.samsung.com/tokocommercewebservices/v2/il/products?productCodes=…&fields=SIMPLE_INFO`
  answers 200 (same host as EU, unlike IN/TR's CDN host; the p1-smi CDN host
  answers the same content).
- Currency ILS; `taxInfos` carry `il-vat-tax 18` (VAT 18 % included).
- Unknown codes come back as skeleton entries with no `code` (same as other
  markets).
- No `shippingETA` on any checked IL SKU (unlike TR's same-day shipping text).

## Trade-in

- No trade-in tool. GPV `sku-devices isr/il` for SM-F776BZKGMEC is a 404
  ("Resource not found"); `gbr/il` is a 404 ("StorePromoDetailsNotFound").
  Trade-in values only come from servicesv2 (robots-disallowed). The Flip8
  buy page carries `tradeinUse = N` and `tradeInDiscountPrice = 4440` (a JSON
  number, not a string — the shared `notices()` now surfaces numbers as text),
  i.e. the general "up to 4,440 ₪ for the old device" notice, not a
  per-device quote. The A17 page's OfferCatalog separately mentions up to
  ₪3,800. `https://www.samsung.com/il/trade-in/` is a 404.

## Products (BC_GROUP on the buy pages + Toko SIMPLE_INFO)

Model-code suffix is `MEC` for all IL SKUs. Storage display names carry
left-to-right marks (e.g. `‎256 GB｜12 GB‎`); S26+ display name wraps the `+`
in LRM marks (`Galaxy S26‎+‎`).

### Galaxy Z Flip8 — family buy page `/smartphones/galaxy-z-flip8/buy/`

- 8 SKUs (Mint/Pink/Graphite/Cream × 256/512 GB). Six have a page price:
  256 GB 3,999 ₪, 512 GB 4,749 ₪, all inStock. Pink 256 GB
  (SM-F776BLIGMEC) and Pink 512 GB (SM-F776BLIHMEC) have no page price and no
  Toko entry. Colours are Hebrew on the store: Mint = ירוק, Pink = ורוד,
  Graphite = שחור, Cream = קרם. No promotion price anywhere.

### Galaxy S26 — family buy page `/smartphones/galaxy-s26/buy/`

- Sells Galaxy S26, Galaxy S26+ and Galaxy S26 FE as OPT-015 model options
  (33 SKUs). S26: 256 GB 3,249 ₪, 512 GB 3,749 ₪. S26+: 256 GB 3,699 ₪,
  512 GB 4,299 ₪. S26 FE: 128 GB 2,299 ₪, 256 GB 2,649 ₪, 512 GB 3,299 ₪ —
  except Pistachio 128 GB (SM-S741BLGDMEC) and Pistachio 512 GB
  (SM-S741BLGIMEC), which have no page price and no Toko entry. S26 FE
  colours: Pistachio (פיסטוק), Graphite (אפור כהה), Blueberry (סגול כהה).
- The S26 FE per-SKU pages carry schema.org Product offers (Blueberry 256 GB
  2,649 ₪ inStock). The sitemap briefly listed a wrong code for that page
  (SM-S741BZVGTUR, HTTP 404) and now lists SM-S741BZVGMEC.

### Galaxy A57 5G — family buy page `/smartphones/galaxy-a/galaxy-a57-5g/buy/`

- 8 SKUs (Dark Blue / Light Blue / Gray / Violet × 128/256 GB), all priced
  and inStock: 128 GB 1,749 ₪, 256 GB 1,999 ₪. Colour axis is OPT-027 (not
  OPT-031); storage display is `128GB | 8GB`. The Gray 128 GB per-SKU page
  embeds a schema.org Product offer (1,749 ILS, inStock).

### Galaxy A17 5G — per-SKU pages only, no online price

- IL model is SM-A175F…MEC (not the EU SM-A176B…). Six variants (Black /
  Gray / Light Blue × 128/256 GB) in im-sitemap. No family buy page. The
  Black 128 GB and 256 GB per-SKU pages embed a schema.org Product with a
  sku but no offers; Toko lists none of the six codes. So, like DE/IT and
  unlike TR, the A17 5G has no Samsung.com IL online price at all.

### Galaxy Z Flip9 — not sold

- Zero `flip9` hits in top/im sitemaps; `/smartphones/galaxy-z-flip9/buy/`
  answers 404. Current model is the Galaxy Z Flip8.
