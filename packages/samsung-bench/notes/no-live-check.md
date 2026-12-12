# NO live check — 2026-12-12 (samsung.com/no)

All fetched with a browser User-Agent via curl. Akamai intermittently returns
403/404 for individual URLs (the Flip8 buy page answered 403, then 404, then
200 within minutes); a retry answers 200, so a single 403/404 is not evidence
a URL is gone.

## Store shape

- AEM + Toko, like EU markets. Home `https://www.samsung.com/no/` 200.
- `sitemap.xml` is an index: b2c-sitemap.xml, top_sitemap.xml, business/*, support/*.
- `b2c-sitemap.xml` is an index: vd, da, im, memory, assorted sitemaps.
- `im-sitemap.xml` lists per-SKU pages (incl. A17 5G
  `galaxy-a17-5g-black-128gb-sm-a176bzkaeub/` and the S26 FE per-SKU pages)
  and the A57 family buy page
  `smartphones/galaxy-a/galaxy-a57-5g/buy/` — but NOT the Flip8 / S26 /
  S26 Ultra family buy pages. Those are only in `top_sitemap.xml`, so NO
  needs `extraSitemaps: ["top_sitemap.xml"]` like IT/UK/DE/FR/IN/AU.
- `/no/robots.txt` is a 404; the root `samsung.com/robots.txt` applies.
- Toko robots (`api.shop.samsung.com/robots.txt`) disallows `/*/servicesv2`,
  carts, checkout — same as other markets.
- Buy pages: `newHybrisGpvTradein = ["uk", "ie", "jp", "be", "be_fr", "nl"]` —
  no is NOT in it.

## Toko

- `https://api.shop.samsung.com/tokocommercewebservices/v2/no/products?productCodes=…&fields=SIMPLE_INFO`
  answers 200 (same host as EU, unlike IN's CDN host;
  `p1-smi-api-cdn.shop.samsung.com` answers 400 InvalidResourceError for
  `/v2/no`).
- Currency NOK; `taxInfos` carry `no-vat-tax 25` (VAT 25 % included).
  Formatted prices use space thousands, e.g. `15 490,00 kr`.
- Unknown codes come back as skeleton entries with no `code` (same as other
  markets).
- No `promotionPrice` on any checked NO SKU; `shippingETA` is empty for every
  checked SKU.

## Trade-in

- No trade-in tool. GPV `sku-devices nor/no` for SM-F776BZKGEUB is a 404
  (first probe 403, retry 404 — transient Akamai); `gbr/no` is a 404.
  Trade-in values only come from servicesv2 (robots-disallowed). The buy
  pages do carry a headline `tradeInDiscountPrice = "1749"` (Flip8) and
  `"7812"` (S26 page), i.e. "up to 1 749 kr" general notice, not a
  per-device quote. The pages carry no `tradeInText`.

## Products (BC_GROUP on the buy pages + Toko SIMPLE_INFO)

Model-code suffixes (per variant, not per market — do not assume): A17 128 GB
ends `AEUB`, A57 128 GB ends `BEUB`, A57 256 GB ends `DEUB`, Flip8/S26 256 GB
ends `GEUB`, Flip8/S26 512 GB ends `HEUB`.

### Galaxy Z Flip8 — family buy page `/smartphones/galaxy-z-flip8/buy/`, groupId 15690, groupName "NO_B8"

- 8 SKUs (Mint/Pink/Graphite/Cream × 256/512 GB). 256 GB 15 490 kr in all
  four colours (Mint inStock 46, Graphite 27, Pink 13, Cream outOfStock 0);
  512 GB 17 990 kr except Mint 512 GB, which has no page price and no Toko
  entry. No promotion price anywhere on the page.
- `tradeInDiscountPrice = "1749"`.

### Galaxy S26 — family buy page `/smartphones/galaxy-s26/buy/`, groupId 14941, groupName "NO_M1/M2"

- S26 (SM-S942…): 256 GB 13 490 kr, 512 GB 15 990 kr (White 512, Pink Gold
  and Silver Shadow at either storage have no price).
- S26+ (SM-S947…): 256 GB 16 490 kr, 512 GB 18 990 kr (White, Pink Gold,
  Silver Shadow have no price; Black 512 lowStock 4, Sky Blue 256 lowStock 2,
  Cobalt Violet 512 lowStock 4).
- S26 FE (SM-S741…, sold as OPT-015 model option of this page):
  128 GB 9 490 kr, 256 GB 10 690 kr, all three colours
  (Pistachio, Graphite, Blueberry) in stock; no 512 GB version.
- `tradeInDiscountPrice = "7812"`.

### Galaxy S26 Ultra — family buy page `/smartphones/galaxy-s26-ultra/buy/`, groupId 14949, groupName "NO_M3"

- 256 GB 18 990 kr, 512 GB 21 490 kr (Cobalt Violet 512 no price),
  1 TB 24 990 kr (Pink Gold, Silver Shadow, White 1 TB no price).

### Galaxy A57 5G — family buy page `/smartphones/galaxy-a/galaxy-a57-5g/buy/`, groupId 15166, groupName "NO_A57"

- 128 GB 6 490 kr (Gray, Navy, Lilac; Icyblue 128 GB has no price),
  256 GB 7 490 kr, all four colours in stock.
- Storage axis display "128GB | 8GB" / "256GB | 8GB"; colour axis OPT-031
  (Awesome Gray, Awesome Navy, Awesome Lilac, Awesome Icyblue).

### Galaxy A17 5G — per-SKU pages only, NO family buy page (404); online price EXISTS (unlike DE/IT/AU)

- 128 GB 3 490 kr, all three colours (Black lowStock 1, Gray inStock 30,
  Blue inStock 5). The per-SKU page `…/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/`
  embeds schema.org Product with `sku: SM-A176BZKAEUB` and an offer
  (3.490 kr, inStock in the page JSON-LD; live Toko says lowStock — live wins).
- 256 GB has no online price (no page offer, no Toko entry).
- Per-SKU search returns 12 codes (six A17 4G `SM-A175F…` first, then six
  A17 5G `SM-A176B…`).

### Galaxy Z Flip9 — NOT sold in NO

- No flip9 URL in any sitemap (top, b2c/im). `/smartphones/galaxy-z-flip9/buy/`
  answers 404; the service's GET (snapshot-no.ts, 2026-12-12 05:58 UTC)
  answers HTTP 404 (`unknown_family`, didYouMean galaxy-z-flip8).
