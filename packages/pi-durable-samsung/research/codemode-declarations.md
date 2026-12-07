Find Samsung US product families by name keywords (e.g. 'galaxy s26 ultra', 'z flip'). Slug match only; returns family ids.

codemode tool declaration:
```ts
declare const tools: { samsung_search(args: {
  category?: string;
  // @integer @minimum 1 @maximum 20
  limit?: number;
  // @minLength 1 @maxLength 120
  query: string;
}): Promise<Array<{ buyUrl: string; category: string; family: string; name: string; score: number; }> | { error: { code: string; didYouMean?: Array<string>; message: string; }; }>; };
```
Family overview: option axes, every variant of THIS family (SKU, color, storage, carrier, price, list price, savings, availability incl. 'Out of Stock', exclusive color, delivery), IP rating footnote, rating and review AI summary, relatedFamilies (sibling models on the same page).

codemode tool declaration:
```ts
declare const tools: { samsung_get_product(args: {
  // URL category, default smartphones. Audio uses a two-level path such as audio-devices/soundbar.
  // @pattern ^[a-z0-9][a-z0-9-]*(?:/[a-z0-9][a-z0-9-]*)*$
  category?: string;
  // Family slug from samsung_search hits[].family or product.relatedFamilies; never guessed
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family: string;
  // Refresh price/stock from ecom-data (default true)
  live?: boolean;
  // Model code from product.variants[].sku. Default: the family's default SKU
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
  priceSource: "ecom-data" | "buy-page-ssr";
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
    source: "buy-page-footnote";
  };
} | { error: { code: string; didYouMean?: Array<string>; message: string; }; }>; };
```
Full spec sheet of one SKU (groups like Processor, Display, Camera, Battery, Physical specification; for TVs/appliances also Dimensions, Weight, Energy, Warranty, Accessibility) plus 2 highlights. TVs and appliances need the sku (no /buy/ page).

codemode tool declaration:
```ts
declare const tools: { samsung_get_specs(args: {
  // URL category, default smartphones. Audio uses a two-level path such as audio-devices/soundbar.
  // @pattern ^[a-z0-9][a-z0-9-]*(?:/[a-z0-9][a-z0-9-]*)*$
  category?: string;
  // Family slug from samsung_search hits[].family or product.relatedFamilies; never guessed
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family: string;
  // Model code from product.variants[].sku. Default: the family's default SKU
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
} | { error: { code: string; didYouMean?: Array<string>; message: string; }; }>; };
```
What's in the box, the product FAQ, and key-feature image URLs for one SKU (feature copy is in images; use samsung_get_product keySummary for text).

codemode tool declaration:
```ts
declare const tools: { samsung_get_features(args: {
  // URL category, default smartphones. Audio uses a two-level path such as audio-devices/soundbar.
  // @pattern ^[a-z0-9][a-z0-9-]*(?:/[a-z0-9][a-z0-9-]*)*$
  category?: string;
  // Family slug from samsung_search hits[].family or product.relatedFamilies; never guessed
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family: string;
  // Model code from product.variants[].sku. Default: the family's default SKU
  sku?: string;
}): Promise<{ faq: Array<{ answer: string; question: string; }>; inTheBox: Array<string>; inTheBoxNote?: string; keyFeatureImages: Array<string>; sku: string; } | { error: { code: string; didYouMean?: Array<string>; message: string; }; }>; };
```
Curated offers for one SKU on samsung.com/us: `summary` (quotable) and `groups` ranked instant_discount, trade_in, addon_deals (named, with price/listPrice/saves), app_perks, conditional (gated: not general prices). Items with valueUnknown have no stated saving. Pass `detail:true` only when the user asks for the fine print (adds the raw list as `details`).

codemode tool declaration:
```ts
declare const tools: { samsung_get_offers(args: {
  // Active campaign ids (offerCID) of the visitor; default none = anonymous
  campaigns?: Array<string>;
  // URL category, default smartphones. Audio uses a two-level path such as audio-devices/soundbar.
  // @pattern ^[a-z0-9][a-z0-9-]*(?:/[a-z0-9][a-z0-9-]*)*$
  category?: string;
  // Default false. Pass true only when the user asks for the fine print: adds the raw offer list as `details`
  detail?: boolean;
  // Family slug from samsung_search hits[].family or product.relatedFamilies; never guessed
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family: string;
  // Default true; false drops gated offers
  includeGated?: boolean;
  // Model code from product.variants[].sku. Default: the family's default SKU
  sku?: string;
}): Promise<{
  // ISO time of this read
  asOf: string;
  // Gated carrier bill credits for this SKU (monthly credits on a carrier plan, not instant). Empty on unlocked SKUs
  carrierCredits: Array<{
    // AT&T | Verizon | T-Mobile (as Samsung labels the offer); absent if the data does not say
    carrier?: string;
    // The offer's own wording: plan, line type, device condition
    condition: string;
    // true: the offers list says this credit cannot be combined with Samsung's instant trade-in credit (choose one)
    excludesInstantTradeIn: boolean;
    // USD, the most the offer pays in total. Paid as monthly bill credits over `months`, never at checkout
    maxCredit: number;
    // Number of monthly bill credits; leaving the plan early forfeits the rest
    months?: number;
    offerId: string;
    // Carrier plan the credit needs, as Samsung codes it (e.g. GO5GPLUS, UNLIMITEDPREMIUM, SIMPLICITY; ALL = any eligible plan)
    plan?: string;
    // true: the credit needs an eligible trade-in shipped to the carrier. false: no trade-in needed (new line, switch or upgrade)
    requiresTradeIn: boolean;
    title: string;
    validUntil: string;
  }>;
  details?: {
    // Gated carrier bill credits for this SKU (not instant, not public prices), carrier then amount order. Empty on unlocked SKUs
    carrierCredits: Array<{
      // AT&T | Verizon | T-Mobile (as Samsung labels the offer); absent if the data does not say
      carrier?: string;
      // The offer's own wording: plan, line type, device condition
      condition: string;
      // true: the offers list says this credit cannot be combined with Samsung's instant trade-in credit (choose one)
      excludesInstantTradeIn: boolean;
      // USD, the most the offer pays in total. Paid as monthly bill credits over `months`, never at checkout
      maxCredit: number;
      // Number of monthly bill credits; leaving the plan early forfeits the rest
      months?: number;
      offerId: string;
      // Carrier plan the credit needs, as Samsung codes it (e.g. GO5GPLUS, UNLIMITEDPREMIUM, SIMPLICITY; ALL = any eligible plan)
      plan?: string;
      // true: the credit needs an eligible trade-in shipped to the carrier. false: no trade-in needed (new line, switch or upgrade)
      requiresTradeIn: boolean;
      title: string;
      validUntil: string;
    }>;
    // Mapped to the SKU but dropped by the page's rules
    excluded: Array<{ id: string; reason: string; }>;
    // Samsung's public instant trade-in: highest credit, non-cracked device, any carrier, applied at checkout. Excludes gated carrier bill credits
    maxInstantTradeInCredit?: number;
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
      // Samsung instant TradeIn only: highest credit (non-cracked device). Carrier credits are in carrierCredits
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
      nameUnknown?: true;
      // Percent off when stated by the title or common to several items
      percentOff?: number;
      // Add-on deals: price of the item(s) when added with the phone, USD
      price?: number;
      // 'up_to': saves is a maximum (trade-in)
      saveKind?: "up_to";
      // USD saved; the maximum when saveKind is 'up_to'; vs standalonePrice when savesBasis is vs_standalone
      saves?: number;
      // vs_list | vs_standalone (saving is vs the current solo price, not vs list)
      savesBasis?: "vs_list" | "vs_standalone";
      // [min, max] USD saving across several eligible items
      // @minItems 2
      savesRange?: Array<never>;
      // Promotional SKU of the gift; only with nameUnknown
      sku?: string;
      // Current sold-alone price, only when savesBasis is vs_standalone
      standalonePrice?: number;
      // App perks: dollar value quoted in the offer's own terms
      value?: number;
      // 'title' or 'terms' when the number comes from offer text
      valueSource?: string;
      // true: no usable saving amount in the data. Say so; never estimate
      valueUnknown?: true;
    }>;
    // in this rank order
    kind: "instant_discount" | "trade_in" | "addon_deals" | "app_perks" | "conditional";
  }>;
  // Samsung's public instant trade-in: highest credit, non-cracked device, any carrier, applied at checkout. Excludes carrier bill credits
  maxInstantTradeInCredit?: number;
  // Offers that cannot be combined
  notes?: Array<string>;
  sku: string;
  // Almost quotable overview of the public offers
  summary: string;
  tradeInBrands: Array<string>;
} | { error: { code: string; didYouMean?: Array<string>; message: string; }; }>; };
```
Rating statistics, AI review summary, secondary ratings and a page of customer reviews (BazaarVoice).

codemode tool declaration:
```ts
declare const tools: { samsung_get_reviews(args: {
  // URL category, default smartphones. Audio uses a two-level path such as audio-devices/soundbar.
  // @pattern ^[a-z0-9][a-z0-9-]*(?:/[a-z0-9][a-z0-9-]*)*$
  category?: string;
  // Family slug from samsung_search hits[].family or product.relatedFamilies; never guessed
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family: string;
  // @integer @minimum 1 @maximum 20
  limit?: number;
  // @integer @minimum 1 @maximum 50
  page?: number;
  // Model code from product.variants[].sku. Default: the family's default SKU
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
} | { error: { code: string; didYouMean?: Array<string>; message: string; }; }>; };
```
Product or series-page Q&A from FAQPage JSON-LD (S Pen, colors, storage, soundbar subwoofer inclusion, …). `query` keeps matching Q&As. Series pages (e.g. S-Series soundbars) also return `listedProducts` (model name + url).

codemode tool declaration:
```ts
declare const tools: { samsung_get_faq(args: {
  // URL category, default smartphones. Audio uses a two-level path such as audio-devices/soundbar.
  // @pattern ^[a-z0-9][a-z0-9-]*(?:/[a-z0-9][a-z0-9-]*)*$
  category?: string;
  // Family slug from samsung_search hits[].family or product.relatedFamilies; never guessed
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family: string;
  // Keywords; matches question or answer
  // @maxLength 120
  query?: string;
}): Promise<{
  family: string;
  faq: Array<{ answer: string; question: string; }>;
  fetchedAt: string;
  // ItemList on a series/landing page (e.g. each S-Series soundbar)
  listedProducts?: Array<{ name: string; url: string; }>;
  total: number;
  url: string;
} | { error: { code: string; didYouMean?: Array<string>; message: string; }; }>; };
```
Curated Compare-table facts for the SKU's device: IP rating, S Pen support, colors, storage and RAM options, display, build, dimensions, camera, battery. Source of IP rating and S Pen yes/no.

codemode tool declaration:
```ts
declare const tools: { samsung_get_device_facts(args: {
  // URL category, default smartphones. Audio uses a two-level path such as audio-devices/soundbar.
  // @pattern ^[a-z0-9][a-z0-9-]*(?:/[a-z0-9][a-z0-9-]*)*$
  category?: string;
  // Family slug from samsung_search hits[].family or product.relatedFamilies; never guessed
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family: string;
  // Model code from product.variants[].sku. Default: the family's default SKU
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
} | { error: { code: string; didYouMean?: Array<string>; message: string; }; }>; };
```
Legal footnotes the buy page prints for one SKU (water-resistance depth/time, battery and screen-size claims, offer terms). `query` filters by keywords, e.g. 'water' or 'IP68'.

codemode tool declaration:
```ts
declare const tools: { samsung_get_footnotes(args: {
  // URL category, default smartphones. Audio uses a two-level path such as audio-devices/soundbar.
  // @pattern ^[a-z0-9][a-z0-9-]*(?:/[a-z0-9][a-z0-9-]*)*$
  category?: string;
  // Family slug from samsung_search hits[].family or product.relatedFamilies; never guessed
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family: string;
  // @maxLength 120
  query?: string;
  // Model code from product.variants[].sku. Default: the family's default SKU
  sku?: string;
}): Promise<{ fetchedAt: string; footnotes: Array<{ mark?: string; text: string; }>; sku: string; total: number; url: string; waterResistance?: {
  depthMeters?: number;
  minutes?: number;
  // Legal footnote text
  note: string;
  // e.g. IP68
  rating: string;
  source: "buy-page-footnote";
}; } | { error: { code: string; didYouMean?: Array<string>; message: string; }; }>; };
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
} | { error: { code: string; didYouMean?: Array<string>; message: string; }; }>; };
```
Look up a named old device (e.g. 'iPhone SE') in this SKU's Samsung instant trade-in price map and in each gated carrier TradeIn offer's eligible-device list. instantCredit is that device's credit, not the SKU maximum. listed:false on a carrier quote means the device is not in that offer's list: do not assume it gets the offer maximum. An empty matches list means the catalog does not name that device (including a generation that is not listed).

codemode tool declaration:
```ts
declare const tools: { samsung_get_trade_in_quote(args: {
  // URL category, default smartphones. Audio uses a two-level path such as audio-devices/soundbar.
  // @pattern ^[a-z0-9][a-z0-9-]*(?:/[a-z0-9][a-z0-9-]*)*$
  category?: string;
  // Family slug from samsung_search hits[].family or product.relatedFamilies; never guessed
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family: string;
  // Default true; false drops gated carrier quotes
  includeGated?: boolean;
  // Old device name, e.g. 'iPhone SE' or 'iPhone SE (3rd Generation)'
  // @minLength 1 @maxLength 120
  query: string;
  // Model code from product.variants[].sku. Default: the family's default SKU
  sku?: string;
}): Promise<{
  // ISO time of this read
  asOf: string;
  // Named devices in ExchangeDevices that match query (phrase first, then whole-word tokens). Empty if the catalog does not list that device
  matches: Array<{
    brand: string;
    carrierQuotes: Array<{
      carrier?: string;
      condition?: string;
      // This device's credit under the carrier offer; absent if not listed. Do not assume the offer max
      credit?: number;
      excludesInstantTradeIn: boolean;
      // true if this device is in the carrier offer's eligible-device price map
      listed: boolean;
      months?: number;
      // The offer's own maximum, not this device's credit
      offerMaxCredit: number;
      plan?: string;
      requiresTradeIn: boolean;
      // Offer disclaimer, HTML stripped
      terms?: string;
      validUntil: string;
    }>;
    // Samsung instant credit USD for a cracked device; absent if no cracked price is listed (not the same as $0)
    instantCrackedCredit?: number;
    // Samsung instant credit USD for a non-cracked device; absent if not listed
    instantCredit?: number;
    // true if this device is in Samsung's public instant trade-in price map for the SKU
    listedInInstant: boolean;
    name: string;
  }>;
  // Samsung's public instant max for the SKU (best device), not the matched device's credit
  maxInstantTradeInCredit?: number;
  query: string;
  sku: string;
  tradeInBrands: Array<string>;
} | { error: { code: string; didYouMean?: Array<string>; message: string; }; }>; };
```
Samsung.com purchase policies as sections. topic 'returns': return window, time to ship back, restocking fee by product category (phones, appliances, TVs), damage/defect reporting deadline. topic 'care_plus': Samsung Care+ / Care+ with Theft and Loss (cracked-screen repair fee, theft/loss deductible and claim limit, eligible devices, when you can buy it). topic 'tv_trade_in': TV trade-in haul-away and recycling terms (old TV picked up at delivery, factory reset, one TV per purchase, no return of the old TV). `query` filters sections by keywords.

codemode tool declaration:
```ts
declare const tools: { samsung_get_policy(args: {
  // @maxLength 120
  query?: string;
  topic: "returns" | "care_plus" | "tv_trade_in";
}): Promise<{
  fetchedAt: string;
  // Matching sections (all when no query)
  sections: Array<{
    heading: string;
    // Section text; table rows as 'cell | cell' lines
    text: string;
  }>;
  title?: string;
  // returns | care_plus | tv_trade_in
  topic: string;
  // Sections on the page
  total: number;
  url: string;
} | { error: { code: string; didYouMean?: Array<string>; message: string; }; }>; };
```
Samsung Galaxy Card (Samsung's credit card, issued by Barclays on Visa; samsung.com/us/samsung-card): cash-reward rates by category, the sign-up bonus (spend and days), annual fee, APR range and other fees, how cash rewards are redeemed and where, the VIP Advantage perk, pre-qualify link, and the application/benefits FAQ.

codemode tool declaration:
```ts
declare const tools: { samsung_get_galaxy_card(args: {}): Promise<{
  // USD
  annualFee?: number;
  applyUrl?: string;
  apr?: {
    // percent
    cashAdvance?: number;
    // USD per month when interest is charged
    minimumInterestCharge?: number;
    // high end, percent (depends on creditworthiness; varies with the Prime Rate)
    purchasesMax: number;
    // Variable APR for purchases and balance transfers, low end, percent
    purchasesMin: number;
  };
  faq: Array<{
    answer: string;
    question: string;
    // Support answer URL
    source: string;
  }>;
  fees: { balanceTransfer?: string; cashAdvance?: string; foreignTransaction?: string; };
  fetchedAt: string;
  // Card issuer, e.g. Barclays Bank Delaware (not Synchrony)
  issuer?: string;
  minAge?: number;
  // Payment network, e.g. Visa
  network?: string;
  // The page says pre-qualifying does not affect the credit score
  prequalifyNoCreditImpact: boolean;
  redemption: Array<{ method: string; where: Array<string>; }>;
  rewards: Array<{
    category: string;
    // Cash rewards percent
    ratePct: number;
  }>;
  terms: Array<string>;
  // Landing page (samsung.com/us/samsung-card/)
  url: string;
  vipAdvantage?: {
    // Percent off when paying with the card
    cardDiscountPct?: number;
    // Annual membership, USD
    price?: number;
    // Cash rewards percent on buying/renewing it
    rewardsPct?: number;
  };
  welcomeBonus?: {
    // USD cash rewards
    amount: number;
    // From account opening
    days: number;
    // USD
    minSpend: number;
  };
} | { error: { code: string; didYouMean?: Array<string>; message: string; }; }>; };
```
Compare 2-4 SKUs side by side: price, rating and every spec row (optionally only some spec groups).

codemode tool declaration:
```ts
declare const tools: { samsung_compare(args: {
  // @minItems 2 @maxItems 4
  products: Array<{
    // URL category, default smartphones. Audio uses a two-level path such as audio-devices/soundbar.
    // @pattern ^[a-z0-9][a-z0-9-]*(?:/[a-z0-9][a-z0-9-]*)*$
    category?: string;
    // Family slug from samsung_search hits[].family or product.relatedFamilies; never guessed
    // @pattern ^[a-z0-9][a-z0-9-]*$
    family: string;
    // Model code from product.variants[].sku. Default: the family's default SKU
    sku?: string;
  }>;
  // e.g. ["Display","Camera","Battery"]
  specGroups?: Array<string>;
}): Promise<{
  errors?: Array<{ code: string; didYouMean?: Array<string>; family: string; index: number; message: string; }>;
  rows: Array<{ field: string; same: boolean; values: Array<string | null>; }>;
  // null where that product failed (see errors)
  skus: Array<string | null>;
  titles: Array<string | null>;
} | { error: { code: string; didYouMean?: Array<string>; message: string; }; }>; };
```
Resolve a B2C SKU (modelCode, e.g. 'SM-S948UZVEXAA') to its model family, BuySpaId (== groupId), sibling families sharing that groupId (e.g. S26/S26+/S26 FE), URL, and all group SKUs, from the cached BuySpaIds table.

codemode tool declaration:
```ts
declare const tools: { samsung_lookup_sku(args: {
  // Model code, e.g. SM-S948UZVEXAA
  // @minLength 2 @maxLength 60
  sku: string;
}): Promise<{
  // Base /buy/ URL of the group, when present
  buyUrl?: string;
  // URL category, e.g. smartphones, tvs
  category?: string;
  // true when eol_flag === 'Y'
  eol: boolean;
  // This SKU's model family slug, e.g. galaxy-s26-plus
  family?: string;
  familySkus: Array<string>;
  fetchedAt: string;
  groupFamilies: Array<string>;
  // BuySpaId (== group_id for bridge-data / ecom-data)
  groupId: string;
  // SKU-level URL slug without -sku-<code>, e.g. galaxy-s26-ultra-256gb-at-t
  productSlug?: string;
  // true when this groupId hosts more than one model family on one buy page
  sharedBuyPage: boolean;
  // Model code, e.g. SM-S948UZVEXAA
  sku: string;
  // Total number of SKUs in this group
  skuCount: number;
  taxonomyPath?: string;
  // Full samsung.com URL for this SKU or buy page
  url: string;
} | { error: { code: string; didYouMean?: Array<string>; message: string; }; }>; };
```
List all model families (note: some groupIds host multiple models like S26/S26+/S26 FE while S26 Ultra/Fold8/Flip8 have separate groupIds) and every SKU belonging to a B2C BuySpaId (== groupId), from the cached BuySpaIds table.

codemode tool declaration:
```ts
declare const tools: { samsung_get_group_skus(args: {
  // BuySpaId / group_id, e.g. 579584
  // @minLength 1 @maxLength 40
  groupId: string;
}): Promise<{
  // Primary slug from buySpaBaseUrl
  baseFamily?: string;
  buyUrl?: string;
  category?: string;
  eol: boolean;
  families: Array<string>;
  fetchedAt: string;
  // BuySpaId (== group_id for bridge-data / ecom-data)
  groupId: string;
  // true when >1 model family shares this groupId
  sharedBuyPage: boolean;
  skuCount: number;
  skus: Array<string>;
  taxonomyPath?: string;
} | { error: { code: string; didYouMean?: Array<string>; message: string; }; }>; };
```
Live delivery methods, shipping costs, estimated delivery dates, nearest store pickup, and installation/haul-away/white-glove service fees. Pass zipCode (5-digit US ZIP) + sku/skus/family for ZIP-specific options (Toko EDD API); without zipCode, returns group-level defaults from ecom-data.

codemode tool declaration:
```ts
declare const tools: { samsung_get_delivery_options(args: {
  // URL category, default smartphones. Audio uses a two-level path such as audio-devices/soundbar.
  // @pattern ^[a-z0-9][a-z0-9-]*(?:/[a-z0-9][a-z0-9-]*)*$
  category?: string;
  // Family slug from samsung_search hits[].family or product.relatedFamilies; never guessed
  // @pattern ^[a-z0-9][a-z0-9-]*$
  family?: string;
  // BuySpaId / group_id, e.g. 579584
  // @minLength 1 @maxLength 40
  groupId?: string;
  // Single SKU (e.g. SM-S948UZVEXAA, RF18A5101S9/AA, QN65QN1EHAFXZA)
  // @minLength 2 @maxLength 60
  sku?: string;
  // Multiple SKUs to query together for one zipCode
  // @minItems 1 @maxItems 10
  skus?: Array<string>;
  // 5-digit US ZIP code (e.g. '90001', '60601', '77056') for ZIP-specific delivery modes, dates, pickup store, and service prices
  // @pattern ^[0-9]{5}$
  zipCode?: string;
}): Promise<{
  fetchedAt: string;
  // BuySpaId / group_id (when source === 'ecom-data')
  groupId?: string;
  items: Array<{
    availableServices?: Array<string>;
    // Customer-facing EDD/ESD message, e.g. 'Get it by Dec. 3'
    deliveryMessage?: string;
    // Optional service SKU codes from ecom-data
    deliveryServiceSkus?: { [key: string]: Array<string>; };
    // ISO delivery date, e.g. 2026-12-03T00:00:00
    earliestDeliveryDate?: string;
    earliestShipDate?: string;
    // catalog.ha_deliver_flag
    homeDelivery?: boolean;
    // Strictly in stock online (from ecom-data)
    inStock?: boolean;
    // Store pickup eligible / available for this SKU or ZIP
    inStorePickup?: boolean;
    maxQuantityAllowed?: number;
    modes?: Array<{
      // e.g. 'Get it Dec. 3', 'Get it tomorrow', 'Get it today'
      availableDate?: string;
      code?: string;
      // Shipping cost in USD (0 = free)
      cost: number;
      // e.g. 2nd Day Air, Next Day Air, Schedule Delivery, Standard, Store Pickup
      name: string;
      storePickup: boolean;
    }>;
    pickupCity?: string;
    pickupDistanceKm?: number;
    // e.g. 'Get it today'
    pickupMessage?: string;
    // Nearest pickup store name, e.g. 'Samsung Experience Store - Americana'
    pickupStore?: string;
    salesStatus?: string;
    services?: Array<{
      code?: string;
      formattedPrice?: string;
      // e.g. Installation Service, Haul Away Old Appliance, Professional TV Mounting
      name: string;
      // Service fee in USD
      price?: number;
      // e.g. INSTALLATION, HAULAWAY, WHITEGLOVE
      serviceType: string;
    }>;
    sku: string;
    // Y (in stock) | P (pre-order/limited) | N (out of stock)
    stockStatus?: string;
    whiteGloveEnabled?: boolean;
  }>;
  // toko-edd (ZIP-specific delivery modes/services) or ecom-data (group-level default)
  source: "toko-edd" | "ecom-data";
  // 5-digit US ZIP queried (when source === 'toko-edd')
  zipCode?: string;
} | { error: { code: string; didYouMean?: Array<string>; message: string; }; }>; };
```
