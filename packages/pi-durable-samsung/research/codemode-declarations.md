Find Samsung US product families by name keywords (e.g. 'galaxy s26 ultra', 'z flip'). Slug match only; returns family ids.

codemode tool declaration:
```ts
declare const tools: { samsung_search(args: {
  category?: string;
  // @integer @minimum 1 @maximum 20
  limit?: number;
  // @minLength 1 @maxLength 120
  query: string;
}): Promise<Array<{ buyUrl: string; category: string; family: string; name: string; score: number; }>>; };
```
Family overview: option axes, every variant of THIS family (SKU, color, storage, carrier, price, list price, savings, availability incl. 'Out of Stock', exclusive color, delivery), IP rating footnote, rating and review AI summary, relatedFamilies (sibling models on the same page).

codemode tool declaration:
```ts
declare const tools: { samsung_get_product(args: {
  // URL category, default smartphones (also tablets, watches, …)
  // @pattern ^[a-z0-9-]+$
  category?: string;
  // Family slug from the URL, e.g. galaxy-s26-ultra, galaxy-z-flip8, galaxy-a37-5g
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family: string;
  // Refresh price/stock from ecom-data (default true)
  live?: boolean;
  // Model code, e.g. SM-S948UZVEXAA. Default: the family's default SKU
  sku?: string;
}): Promise<{
  category: string;
  defaultSku: string;
  exclusiveColors: Array<string>;
  family: string;
  fetchedAt: string;
  groupId: string;
  keySummary?: Array<string>;
  name: string;
  // Option axis -> values, e.g. Storage -> [256GB, 512GB]
  options: { [key: string]: Array<string>; };
  outOfStockOptions: Array<string>;
  priceRange?: { currency: string; max: number; min: number; };
  // ecom-data (live) or buy-page-ssr
  priceSource: string;
  rating?: { average: number; count: number; recommendPercent?: number; };
  // Other models on the same page: different products, never mix with this family
  relatedFamilies?: Array<{
    family: string;
    name: string;
    // lowest unlocked price, USD
    priceFrom?: number;
  }>;
  reviewAiSummary?: string;
  reviewKeywords?: Array<string>;
  schemaId?: string;
  treatment?: string;
  url: string;
  variants: Array<{
    // In stock | Pre-order / limited | Out of stock online (in-store pickup) | Out of Stock
    availability?: string;
    // Merchandising badge, only inside its date window
    badge?: string;
    badgeEnds?: string;
    carrier?: string;
    color?: string;
    delivery?: string;
    // Strictly in stock online (status Y and sellable)
    inStock?: boolean;
    installmentTerm?: string;
    // MSRP USD, when different from price
    listPrice?: number;
    maxPurchasable?: number;
    monthlyPrice?: number;
    // Sale price USD
    price?: number;
    // Color sold only at Samsung.com and Samsung Experience Stores
    samsungComExclusive?: boolean;
    // listPrice - price, USD
    savings?: number;
    // samsung.com's rule: option can be picked (status != N, or sold in store). false = shown as 'Out of Stock'
    selectable?: boolean;
    sku: string;
    stockStatus?: string;
    storage?: string;
    title: string;
    url: string;
  }>;
  waterResistance?: {
    depthMeters?: number;
    minutes?: number;
    // Legal footnote text
    note: string;
    // e.g. IP68
    rating: string;
    source: string;
  };
}>; };
```
Full spec sheet of one SKU (groups like Processor, Display, Camera, Battery, Physical specification) plus 2 highlights.

codemode tool declaration:
```ts
declare const tools: { samsung_get_specs(args: {
  // URL category, default smartphones (also tablets, watches, …)
  // @pattern ^[a-z0-9-]+$
  category?: string;
  // Family slug from the URL, e.g. galaxy-s26-ultra, galaxy-z-flip8, galaxy-a37-5g
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family: string;
  // Model code, e.g. SM-S948UZVEXAA. Default: the family's default SKU
  sku?: string;
}): Promise<{
  fetchedAt: string;
  groups: Array<{ group: string; specs: Array<{ name: string; value: string; }>; }>;
  highlights: Array<{ name: string; value: string; }>;
  // This SKU's RAM, e.g. 16GB
  ram?: string;
  sku: string;
  // This SKU's storage, e.g. 1TB
  storage?: string;
  url: string;
}>; };
```
What's in the box, the product FAQ, and key-feature image URLs for one SKU (feature copy is in images; use samsung_get_product keySummary for text).

codemode tool declaration:
```ts
declare const tools: { samsung_get_features(args: {
  // URL category, default smartphones (also tablets, watches, …)
  // @pattern ^[a-z0-9-]+$
  category?: string;
  // Family slug from the URL, e.g. galaxy-s26-ultra, galaxy-z-flip8, galaxy-a37-5g
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family: string;
  // Model code, e.g. SM-S948UZVEXAA. Default: the family's default SKU
  sku?: string;
}): Promise<{ faq: Array<{ answer: string; question: string; }>; inTheBox: Array<string>; inTheBoxNote?: string; keyFeatureImages: Array<string>; sku: string; }>; };
```
Curated offers for one SKU on samsung.com/us: `summary` (quotable) and `groups` ranked instant_discount, trade_in, addon_deals (named, with price/listPrice/saves), app_perks, conditional (gated: not general prices). Items with valueUnknown have no stated saving. Pass `detail:true` only when the user asks for the fine print (adds the raw list as `details`).

codemode tool declaration:
```ts
declare const tools: { samsung_get_offers(args: {
  // Active campaign ids (offerCID) of the visitor; default none = anonymous
  campaigns?: Array<string>;
  // URL category, default smartphones (also tablets, watches, …)
  // @pattern ^[a-z0-9-]+$
  category?: string;
  // Default false. Pass true only when the user asks for the fine print: adds the raw offer list as `details`
  detail?: boolean;
  // Family slug from the URL, e.g. galaxy-s26-ultra, galaxy-z-flip8, galaxy-a37-5g
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family: string;
  // Default true; false drops gated offers
  includeGated?: boolean;
  // Model code, e.g. SM-S948UZVEXAA. Default: the family's default SKU
  sku?: string;
}): Promise<{
  // ISO time of this read
  asOf: string;
  details?: {
    // Mapped to the SKU but dropped by the page's rules
    excluded: Array<{ id: string; reason: string; }>;
    maxTradeInCredit?: number;
    offers: Array<{
      // Titles of this SKU's other offers it cannot be combined with (offer_id_restriction)
      cannotCombineWith?: Array<string>;
      category?: string;
      description?: string;
      gated?: {
        // Needs one of these campaign ids; not shown to anonymous visitors
        campaign?: Array<string>;
        // Carrier plan / bill-credit conditions
        carrierPlan?: Array<string>;
        couponCode?: boolean;
        customerTier?: Array<string>;
      };
      giftSku?: string;
      id: string;
      // TradeIn: highest instant credit (non-cracked device)
      maxCredit?: number;
      // false = gated (campaign / carrier / tier / coupon): do not present as a public price
      public: boolean;
      showCard: boolean;
      startsAt?: string;
      title: string;
      // Combo | TradeIn | Discount
      type: string;
      validUntil: string;
      value?: number;
    }>;
    sku: string;
    tradeInBrands: Array<string>;
  };
  dropped: { excludedByPageRules?: number; gatedHidden?: number; total: number; };
  // Offers mapped to the SKU but dropped by the page's rules
  excludedCount: number;
  groups: Array<{
    headline: string;
    items: Array<{
      // Whole US-Eastern calendar days from asOf to endsOn; 0 = ends today
      endsInDays?: number;
      // US Eastern calendar date the offer ends, YYYY-MM-DD
      endsOn?: string;
      // Public offers this one cannot be combined with (choose one)
      exclusiveWith?: Array<string>;
      // One sentence to say almost as-is; names are human, amounts are real
      headline: string;
      // Names of the items in a bundle
      includes?: Array<string>;
      // Add-on deals: list price (MSRP) of those items, USD
      listPrice?: number;
      // true: the data has no human name for the item
      nameUnknown?: boolean;
      // Percent off when stated by the title or common to several items
      percentOff?: number;
      // Add-on deals: price of the item(s) when added with the phone, USD
      price?: number;
      // 'up_to': saves is a maximum (trade-in)
      saveKind?: string;
      // USD saved; the maximum when saveKind is 'up_to'; vs standalonePrice when savesBasis is vs_standalone
      saves?: number;
      // vs_list | vs_standalone (saving is vs the current solo price, not vs list)
      savesBasis?: string;
      // [min, max] USD saving across several eligible items
      savesRange?: Array<number>;
      // Promotional SKU of the gift; only with nameUnknown
      sku?: string;
      // Current sold-alone price, only when savesBasis is vs_standalone
      standalonePrice?: number;
      // App perks: dollar value quoted in the offer's own terms
      value?: number;
      // 'title' or 'terms' when the number comes from offer text
      valueSource?: string;
      // true: no usable saving amount in the data. Say so; never estimate
      valueUnknown?: boolean;
    }>;
    // instant_discount | trade_in | addon_deals | app_perks | conditional, in rank order
    kind: string;
  }>;
  maxTradeInCredit?: number;
  // Offers that cannot be combined
  notes?: Array<string>;
  sku: string;
  // Almost quotable overview of the public offers
  summary: string;
  tradeInBrands: Array<string>;
}>; };
```
Rating statistics, AI review summary, secondary ratings and a page of customer reviews (BazaarVoice).

codemode tool declaration:
```ts
declare const tools: { samsung_get_reviews(args: {
  // URL category, default smartphones (also tablets, watches, …)
  // @pattern ^[a-z0-9-]+$
  category?: string;
  // Family slug from the URL, e.g. galaxy-s26-ultra, galaxy-z-flip8, galaxy-a37-5g
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family: string;
  // @integer @minimum 1 @maximum 20
  limit?: number;
  // @integer @minimum 1 @maximum 50
  page?: number;
  // Model code, e.g. SM-S948UZVEXAA. Default: the family's default SKU
  sku?: string;
}): Promise<{
  aiSummary?: string;
  average: number;
  count: number;
  distribution?: { [key: string]: number; };
  hasMore: boolean;
  hiddenReason?: string;
  recommendPercent?: number;
  reviews: Array<{ author?: string; date: string; rating: number; recommended?: boolean | null; text: string; title: string | null; }>;
  secondary?: Array<{ average: number; label: string; }>;
  // samsung.com hides reviews for pre-order/unstocked SKUs or when disabled
  shownOnSamsungCom: boolean;
  sku: string;
}>; };
```
Product-specific Q&A from the product landing page (FAQPage): S Pen support, colors and exclusivity, storage options, water resistance, battery, … Use `query` keywords (e.g. 's pen', 'storage') to keep only matching Q&As.

codemode tool declaration:
```ts
declare const tools: { samsung_get_faq(args: {
  // URL category, default smartphones (also tablets, watches, …)
  // @pattern ^[a-z0-9-]+$
  category?: string;
  // Family slug from the URL, e.g. galaxy-s26-ultra, galaxy-z-flip8, galaxy-a37-5g
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family: string;
  // Keywords; matches question or answer
  // @maxLength 120
  query?: string;
}): Promise<{ family: string; faq: Array<{ answer: string; question: string; }>; fetchedAt: string; total: number; url: string; }>; };
```
Curated Compare-table facts for the SKU's device: IP rating, S Pen support, colors, storage and RAM options, display, build, dimensions, camera, battery. Source of IP rating and S Pen yes/no.

codemode tool declaration:
```ts
declare const tools: { samsung_get_device_facts(args: {
  // URL category, default smartphones (also tablets, watches, …)
  // @pattern ^[a-z0-9-]+$
  category?: string;
  // Family slug from the URL, e.g. galaxy-s26-ultra, galaxy-z-flip8, galaxy-a37-5g
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family: string;
  // Model code, e.g. SM-S948UZVEXAA. Default: the family's default SKU
  sku?: string;
}): Promise<{
  battery?: string;
  colors: Array<string>;
  facts: Array<{ label: string; value: string; }>;
  // Compare-JSON device id
  family: string;
  fetchedAt: string;
  // e.g. IP68
  ipRating?: string;
  // Prefix of the US SKUs, e.g. SM-F976U
  modelCode: string;
  name: string;
  price?: string;
  ramOptions: Array<string>;
  sPen: { supported: boolean; text: string; };
  source: string;
  storageOptions: Array<string>;
  waterResistance?: string;
}>; };
```
Legal footnotes the buy page prints for one SKU (water-resistance depth/time, battery and screen-size claims, offer terms). `query` filters by keywords, e.g. 'water' or 'IP68'.

codemode tool declaration:
```ts
declare const tools: { samsung_get_footnotes(args: {
  // URL category, default smartphones (also tablets, watches, …)
  // @pattern ^[a-z0-9-]+$
  category?: string;
  // Family slug from the URL, e.g. galaxy-s26-ultra, galaxy-z-flip8, galaxy-a37-5g
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family: string;
  // @maxLength 120
  query?: string;
  // Model code, e.g. SM-S948UZVEXAA. Default: the family's default SKU
  sku?: string;
}): Promise<{ fetchedAt: string; footnotes: Array<{ mark?: string; text: string; }>; sku: string; total: number; url: string; waterResistance?: {
  depthMeters?: number;
  minutes?: number;
  // Legal footnote text
  note: string;
  // e.g. IP68
  rating: string;
  source: string;
}; }>; };
```
Samsung Trade-In program (samsung.com/us/trade-in): headline credits per device ('up to $800 instant credit or $350 without trade-in') with promo dates, the days to ship the old device before a charge-back, the deduction for a rejected device, and the program FAQ.

codemode tool declaration:
```ts
declare const tools: { samsung_get_trade_in(args: {}): Promise<{
  faq: Array<{ answer: string; question: string; }>;
  fetchedAt: string;
  keyTerms: Array<string>;
  promos: Array<{ device: string; discountWithoutTradeIn?: number; maxInstantCredit?: number; promoWindow?: string; text: string; }>;
  // USD deducted from the charge-back when the device does not qualify
  rejectedDeviceDeduction?: number;
  // Days to ship the old device before the credit is charged back
  shipBackWindowDays?: number;
  url: string;
}>; };
```
Compare 2-4 SKUs side by side: price, rating and every spec row (optionally only some spec groups).

codemode tool declaration:
```ts
declare const tools: { samsung_compare(args: {
  // @minItems 2 @maxItems 4
  products: Array<{
    // URL category, default smartphones (also tablets, watches, …)
    // @pattern ^[a-z0-9-]+$
    category?: string;
    // Family slug from the URL, e.g. galaxy-s26-ultra, galaxy-z-flip8, galaxy-a37-5g
    // @pattern ^[a-z0-9][a-z0-9-]*$
    family: string;
    // Model code, e.g. SM-S948UZVEXAA. Default: the family's default SKU
    sku?: string;
  }>;
  // e.g. ["Display","Camera","Battery"]
  specGroups?: Array<string>;
}): Promise<{ rows: Array<{ field: string; same: boolean; values: Array<string | null>; }>; skus: Array<string>; titles: Array<string>; }>; };
```
