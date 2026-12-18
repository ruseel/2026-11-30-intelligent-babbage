/** Tool `structuredOutputSchema` definitions. View types in src/views.ts are `Static` of these schemas. */
import { arr, bool, lit, map, nullable, num, obj, oneOf, opt, str, tuple } from "@earendil-works/pi-schema";

export const familyHitSchema = obj({ family: str(), category: str(), name: str(), buyUrl: str(), score: num() });

export const variantSchema = obj({
  sku: str(),
  title: str(),
  color: opt(str()),
  storage: opt(str()),
  carrier: opt(str()),
  price: opt(num({ description: "Sale price USD" })),
  listPrice: opt(num({ description: "MSRP USD, when different from price" })),
  monthlyPrice: opt(num()),
  installmentTerm: opt(str()),
  savings: opt(num({ description: "listPrice - price, USD" })),
  inStock: opt(bool({ description: "Strictly in stock online (status Y and sellable)" })),
  selectable: opt(bool({ description: "samsung.com's rule: option can be picked (status != N, or sold in store). false = shown as 'Out of Stock'" })),
  availability: opt(str({ description: "In stock | Pre-order / limited | Out of stock online (in-store pickup) | Out of Stock" })),
  stockStatus: opt(str()),
  maxPurchasable: opt(num()),
  samsungComExclusive: opt(bool({ description: "Color sold only at Samsung.com and Samsung Experience Stores" })),
  delivery: opt(str()),
  badge: opt(str({ description: "Merchandising badge, only inside its date window" })),
  badgeEnds: opt(str()),
  url: str(),
});

export const waterResistanceSchema = obj({
  rating: str({ description: "e.g. IP68" }),
  depthMeters: opt(num()),
  minutes: opt(num()),
  note: str({ description: "Legal footnote text" }),
  source: lit("buy-page-footnote"),
});

export const footnoteSchema = obj({ mark: opt(str()), text: str() });

export const productSchema = obj({
  family: str(),
  category: str(),
  name: str(),
  groupId: str(),
  defaultSku: str(),
  schemaId: opt(str()),
  options: map(arr(str()), { description: "Option axis -> values, e.g. Storage -> [256GB, 512GB]" }),
  variants: arr(variantSchema),
  relatedFamilies: opt(arr(obj({ family: str(), name: str(), priceFrom: opt(num({ description: "lowest unlocked price, USD" })) }), { description: "Other models on the same page: different products, never mix with this family" })),
  priceRange: opt(obj({ min: num(), max: num(), currency: str() })),
  exclusiveColors: arr(str({ description: "Samsung.com-exclusive colors" })),
  outOfStockOptions: arr(str({ description: "Option values with no selectable variant (shown as Out of Stock on samsung.com)" })),
  waterResistance: opt(waterResistanceSchema),
  treatment: opt(str()),
  rating: opt(obj({ average: num(), count: num(), recommendPercent: opt(num()) })),
  reviewAiSummary: opt(str()),
  reviewKeywords: opt(arr(str())),
  keySummary: opt(arr(str())),
  priceSource: oneOf(["ecom-data", "buy-page-ssr"], { description: "ecom-data (live) or buy-page-ssr" }),
  url: str(),
  fetchedAt: str(),
});

export const specSheetSchema = obj({
  sku: str(),
  storage: opt(str({ description: "This SKU's storage, e.g. 1TB" })),
  ram: opt(str({ description: "This SKU's RAM, e.g. 16GB" })),
  highlights: arr(obj({ name: str(), value: str() })),
  groups: arr(obj({ group: str(), specs: arr(obj({ name: str(), value: str() })) })),
  url: str(),
  fetchedAt: str(),
});

export const featureSheetSchema = obj({
  sku: str(),
  keyFeatureImages: arr(str()),
  inTheBox: arr(str()),
  inTheBoxNote: opt(str()),
  faq: arr(obj({ question: str(), answer: str() })),
});

export const offerGateSchema = obj({
  campaign: opt(arr(str(), { description: "Needs one of these campaign ids; not shown to anonymous visitors" })),
  carrierPlan: opt(arr(str(), { description: "Carrier plan / bill-credit conditions" })),
  customerTier: opt(arr(str())),
  couponCode: opt(bool()),
});

export const carrierCreditSchema = obj({
  offerId: str(),
  title: str(),
  carrier: opt(str({ description: "AT&T | Verizon | T-Mobile (as Samsung labels the offer); absent if the data does not say" })),
  requiresTradeIn: bool({ description: "true: the credit needs an eligible trade-in shipped to the carrier. false: no trade-in needed (new line, switch or upgrade)" }),
  maxCredit: num({ description: "USD, the most the offer pays in total. Paid as monthly bill credits over `months`, never at checkout" }),
  months: opt(num({ description: "Number of monthly bill credits; leaving the plan early forfeits the rest" })),
  plan: opt(str({ description: "Carrier plan the credit needs, as Samsung codes it (e.g. GO5GPLUS, UNLIMITEDPREMIUM, SIMPLICITY; ALL = any eligible plan)" })),
  condition: str({ description: "The offer's own wording: plan, line type, device condition" }),
  excludesInstantTradeIn: bool({ description: "true: the offers list says this credit cannot be combined with Samsung's instant trade-in credit (choose one)" }),
  validUntil: str(),
});

export const offerSummarySchema = obj({
  sku: str(),
  offers: arr(
    obj({
      id: str(),
      type: str({ description: "Combo | TradeIn | Discount" }),
      category: opt(str()),
      title: str(),
      description: opt(str()),
      startsAt: opt(str()),
      validUntil: str(),
      value: opt(num()),
      giftSku: opt(str()),
      maxCredit: opt(num({ description: "Samsung instant TradeIn only: highest credit (non-cracked device). Carrier credits are in carrierCredits" })),
      public: bool({ description: "false = gated (campaign / carrier / tier / coupon): do not present as a public price" }),
      gated: opt(offerGateSchema),
      showCard: bool(),
      cannotCombineWith: opt(arr(str(), { description: "Titles of this SKU's other offers it cannot be combined with (offer_id_restriction)" })),
    }),
  ),
  excluded: arr(obj({ id: str(), reason: str() }), { description: "Mapped to the SKU but dropped by the page's rules" }),
  maxInstantTradeInCredit: opt(num({ description: "Samsung's public instant trade-in: highest credit, non-cracked device, any carrier, applied at checkout. Excludes gated carrier bill credits" })),
  carrierCredits: arr(carrierCreditSchema, { description: "Gated carrier bill credits for this SKU (not instant, not public prices), carrier then amount order. Empty on unlocked SKUs" }),
  tradeInBrands: arr(str()),
});

export const offerItemSchema = obj({
  headline: str({ description: "One sentence to say almost as-is; names are human, amounts are real" }),
  saves: opt(num({ description: "USD saved; the maximum when saveKind is 'up_to'; vs standalonePrice when savesBasis is vs_standalone" })),
  saveKind: opt(lit("up_to", { description: "'up_to': saves is a maximum (trade-in)" })),
  savesBasis: opt(oneOf(["vs_list", "vs_standalone"], { description: "vs_list | vs_standalone (saving is vs the current solo price, not vs list)" })),
  standalonePrice: opt(num({ description: "Current sold-alone price, only when savesBasis is vs_standalone" })),
  savesRange: opt(tuple([num(), num()], { description: "[min, max] USD saving across several eligible items" })),
  percentOff: opt(num({ description: "Percent off when stated by the title or common to several items" })),
  price: opt(num({ description: "Add-on deals: price of the item(s) when added with the phone, USD" })),
  listPrice: opt(num({ description: "Add-on deals: list price (MSRP) of those items, USD" })),
  value: opt(num({ description: "App perks: dollar value quoted in the offer's own terms" })),
  valueSource: opt(str({ description: "'title' or 'terms' when the number comes from offer text" })),
  valueUnknown: opt(lit(true, { description: "true: no usable saving amount in the data. Say so; never estimate" })),
  includes: opt(arr(str(), { description: "Names of the items in a bundle" })),
  sku: opt(str({ description: "Promotional SKU of the gift; only with nameUnknown" })),
  nameUnknown: opt(lit(true, { description: "true: the data has no human name for the item" })),
  endsOn: opt(str({ description: "US Eastern calendar date the offer ends, YYYY-MM-DD" })),
  endsInDays: opt(num({ description: "Whole US-Eastern calendar days from asOf to endsOn; 0 = ends today" })),
  exclusiveWith: opt(arr(str(), { description: "Public offers this one cannot be combined with (choose one)" })),
});

export const offerGroupSchema = obj({
  kind: oneOf(["instant_discount", "trade_in", "addon_deals", "app_perks", "conditional"], { description: "in this rank order" }),
  headline: str(),
  items: arr(offerItemSchema),
});

export const offerGuideSchema = obj({
  sku: str(),
  asOf: str({ description: "ISO time of this read" }),
  summary: str({ description: "Almost quotable overview of the public offers" }),
  groups: arr(offerGroupSchema),
  notes: opt(arr(str(), { description: "Offers that cannot be combined" })),
  maxInstantTradeInCredit: opt(num({ description: "Samsung's public instant trade-in: highest credit, non-cracked device, any carrier, applied at checkout. Excludes carrier bill credits" })),
  carrierCredits: arr(carrierCreditSchema, { description: "Gated carrier bill credits for this SKU (monthly credits on a carrier plan, not instant). Empty on unlocked SKUs" }),
  tradeInBrands: arr(str()),
  excludedCount: num({ description: "Offers mapped to the SKU but dropped by the page's rules" }),
  dropped: obj({
    total: num(),
    excludedByPageRules: opt(num()),
    gatedHidden: opt(num()),
  }),
  details: opt(offerSummarySchema),
});

export const reviewSummarySchema = obj({
  sku: str(),
  average: num(),
  count: num(),
  recommendPercent: opt(num()),
  distribution: opt(map(num())),
  secondary: opt(arr(obj({ label: str(), average: num() }))),
  aiSummary: opt(str()),
  reviews: arr(obj({ rating: num(), title: nullable(str()), text: str(), date: str(), author: opt(str()), recommended: opt(nullable(bool())) })),
  hasMore: bool(),
  shownOnSamsungCom: bool({ description: "samsung.com hides reviews for pre-order/unstocked SKUs or when disabled" }),
  hiddenReason: opt(str()),
});

/** A failed call's value (src/core/errors.ts ToolError): `{ error }` instead of a rejected promise. */
// `code` is a plain string in the schema (ToolErrorCode in src/core/errors.ts): it is repeated in every tool's declaration, every turn.
export const toolErrorSchema = obj({ code: str(), message: str(), didYouMean: opt(arr(str())) });

export const comparisonSchema = obj({
  skus: arr(nullable(str()), { description: "null where that product failed (see errors)" }),
  titles: arr(nullable(str())),
  rows: arr(obj({ field: str(), values: arr(nullable(str())), same: bool() })),
  errors: opt(arr(obj({ index: num(), family: str(), code: str(), message: str(), didYouMean: opt(arr(str())) }))),
});

const qa = arr(obj({ question: str(), answer: str() }));

export const faqSheetSchema = obj({
  family: str(),
  url: str(),
  faq: qa,
  total: num(),
  listedProducts: opt(arr(obj({ name: str(), url: str() }), { description: "ItemList on a series/landing page (e.g. each S-Series soundbar)" })),
  fetchedAt: str(),
});

export const deviceFactsSchema = obj({
  family: str({ description: "Compare-JSON device id" }),
  name: str(),
  modelCode: str({ description: "Prefix of the US SKUs, e.g. SM-F976U" }),
  price: opt(str()),
  colors: arr(str()),
  storageOptions: arr(str()),
  ramOptions: arr(str()),
  sPen: obj({ supported: bool(), text: str() }),
  ipRating: opt(str({ description: "e.g. IP68" })),
  waterResistance: opt(str()),
  battery: opt(str()),
  facts: arr(obj({ label: str(), value: str() })),
  source: str(),
  fetchedAt: str(),
});

export const footnoteSheetSchema = obj({
  sku: str(),
  footnotes: arr(footnoteSchema),
  total: num(),
  waterResistance: opt(waterResistanceSchema),
  url: str(),
  fetchedAt: str(),
});

export const tradeInDeviceQuoteSchema = obj({
  brand: str(),
  name: str(),
  listedInInstant: bool({ description: "true if this device is in Samsung's public instant trade-in price map for the SKU" }),
  instantCredit: opt(num({ description: "Samsung instant credit USD for a non-cracked device; absent if not listed" })),
  instantCrackedCredit: opt(num({ description: "Samsung instant credit USD for a cracked device; absent if no cracked price is listed (not the same as $0)" })),
  carrierQuotes: arr(obj({
    carrier: opt(str()),
    requiresTradeIn: bool(),
    plan: opt(str()),
    months: opt(num()),
    offerMaxCredit: num({ description: "The offer's own maximum, not this device's credit" }),
    listed: bool({ description: "true if this device is in the carrier offer's eligible-device price map" }),
    credit: opt(num({ description: "This device's credit under the carrier offer; absent if not listed. Do not assume the offer max" })),
    condition: opt(str()),
    terms: opt(str({ description: "Offer disclaimer, HTML stripped" })),
    excludesInstantTradeIn: bool(),
    validUntil: str(),
  })),
});

export const tradeInQuoteSchema = obj({
  sku: str(),
  asOf: str({ description: "ISO time of this read" }),
  query: str(),
  matches: arr(tradeInDeviceQuoteSchema, { description: "Named devices in ExchangeDevices that match query (phrase first, then whole-word tokens). Empty if the catalog does not list that device" }),
  maxInstantTradeInCredit: opt(num({ description: "Samsung's public instant max for the SKU (best device), not the matched device's credit" })),
  tradeInBrands: arr(str()),
});

export const tradeInInfoSchema = obj({
  url: str(),
  fetchedAt: str(),
  promos: arr(obj({ device: str(), text: str(), maxInstantCredit: opt(num()), discountWithoutTradeIn: opt(num()), promoWindow: opt(str()) })),
  shipBackWindowDays: opt(num({ description: "Days to ship the old device before the credit is charged back" })),
  rejectedDeviceDeduction: opt(num({ description: "USD deducted from the charge-back when the device does not qualify" })),
  keyTerms: arr(str()),
  faq: qa,
});

export const galaxyCardSchema = obj({
  url: str({ description: "Landing page (samsung.com/us/samsung-card/)" }),
  fetchedAt: str(),
  issuer: opt(str({ description: "Card issuer, e.g. Barclays Bank Delaware (not Synchrony)" })),
  network: opt(str({ description: "Payment network, e.g. Visa" })),
  annualFee: opt(num({ description: "USD" })),
  apr: opt(
    obj({
      purchasesMin: num({ description: "Variable APR for purchases and balance transfers, low end, percent" }),
      purchasesMax: num({ description: "high end, percent (depends on creditworthiness; varies with the Prime Rate)" }),
      cashAdvance: opt(num({ description: "percent" })),
      minimumInterestCharge: opt(num({ description: "USD per month when interest is charged" })),
    }),
  ),
  fees: obj({ balanceTransfer: opt(str()), cashAdvance: opt(str()), foreignTransaction: opt(str()) }),
  welcomeBonus: opt(obj({ amount: num({ description: "USD cash rewards" }), minSpend: num({ description: "USD" }), days: num({ description: "From account opening" }) })),
  rewards: arr(obj({ ratePct: num({ description: "Cash rewards percent" }), category: str() })),
  vipAdvantage: opt(obj({ price: opt(num({ description: "Annual membership, USD" })), cardDiscountPct: opt(num({ description: "Percent off when paying with the card" })), rewardsPct: opt(num({ description: "Cash rewards percent on buying/renewing it" })) })),
  redemption: arr(obj({ method: str(), where: arr(str({ description: "Channels: Samsung Wallet, Samsung.com, Samsung Shop App, Barclays Servicing, ..." })) })),
  applyUrl: opt(str()),
  prequalifyNoCreditImpact: bool({ description: "The page says pre-qualifying does not affect the credit score" }),
  minAge: opt(num()),
  terms: arr(str({ description: "Legal footnotes of the landing page" })),
  faq: arr(obj({ question: str(), answer: str(), source: str({ description: "Support answer URL" }) })),
});

export const financingSchema = obj({
  url: str({ description: "Financing landing page (samsung.com/us/financing/)" }),
  buyPageUrl: str({ description: "Buy page the payment plans and TD Bank disclaimers were read from (terms are select-products)" }),
  fetchedAt: str(),
  howItWorks: obj({
    steps: arr(str({ description: "Apply/checkout sentences from the landing page, verbatim" })),
    advertisedTermsUpToMonths: opt(num({ description: "Landing page headline term; buy pages may show longer Affirm plans" })),
    chooseAtCheckout: bool(),
    applyInSeconds: bool(),
    monthlyStatements: bool(),
  }),
  affirm: obj({
    payOverTimeAprMinPct: opt(num({ description: "Affirm pay-over-time APR range, low end, percent (0% is not guaranteed)" })),
    payOverTimeAprMaxPct: opt(num({ description: "high end, percent" })),
    payIn4AprPct: opt(num({ description: "Affirm Pay in 4 APR, percent" })),
    eligibilityCheck: bool(),
    mayNotBeAvailableEverywhere: bool(),
    downPaymentMayBeRequired: bool(),
    example: opt(
      obj({
        purchasePrice: num({ description: "USD, Samsung's worked example, not a personal quote" }),
        downPayment: num({ description: "USD due today in the example" }),
        monthlyPayments: num(),
        monthlyAmount: num({ description: "USD per month in the example" }),
        aprPct: num(),
        payIn4Payments: num(),
        payIn4Amount: num({ description: "USD per Pay in 4 payment in the example" }),
        payIn4EveryWeeks: num(),
      }),
    ),
    terms: arr(str({ description: "Affirm footnote sentences, verbatim" })),
  }),
  samsungFinancingAccount: opt(
    obj({
      issuer: opt(str({ description: "Account issuer, e.g. TD Bank, N.A." })),
      subjectToCreditApproval: bool(),
      standardPurchaseAprPct: opt(num({ description: "Percent; applies when a deferred-interest offer is not paid in full in time" })),
      minimumInterestCharge: opt(num({ description: "USD" })),
      equalPayments: arr(
        obj({
          aprPct: num(),
          termsMonths: arr(num()),
          repaymentFactors: arr(obj({ months: num(), factor: num({ description: "Monthly payment = purchase amount x factor" }) })),
          text: str({ description: "Disclaimer text, verbatim" }),
        }),
      ),
      deferredInterest: arr(obj({ termsMonths: arr(num()), text: str({ description: "Disclaimer text, verbatim" }) })),
    }),
  ),
  plans: arr(
    obj({
      group: str({ description: "Payment group, e.g. Samsung Financing (Pay Monthly) or Pay in 4" }),
      label: opt(str()),
      planId: opt(str()),
      paymentModeCode: opt(str()),
      termMonths: opt(num()),
      aprPct: opt(num()),
      text: opt(str({ description: "Plan copy template, e.g. {monthlyPrice}/mo for {terms} mos at 0% APR" })),
    }),
  ),
  payIn4: arr(obj({ provider: str(), excludedStates: arr(str()), text: opt(str()) })),
  terms: arr(str({ description: "Legal disclaimer texts from the buy page and landing page, verbatim" })),
});

export const policySectionSchema = obj({ heading: str(), text: str({ description: "Section text; table rows as 'cell | cell' lines" }) });

export const policyPageSchema = obj({
  topic: str({ description: "returns | care_plus | tv_trade_in" }),
  title: opt(str()),
  url: str(),
  fetchedAt: str(),
  sections: arr(policySectionSchema, { description: "Matching sections (all when no query)" }),
  total: num({ description: "Sections on the page" }),
});

export const skuInfoSchema = obj({
  sku: str({ description: "Model code, e.g. SM-S948UZVEXAA" }),
  groupId: str({ description: "BuySpaId (== group_id for bridge-data / ecom-data)" }),
  category: opt(str({ description: "URL category, e.g. smartphones, tvs" })),
  family: opt(str({ description: "This SKU's model family slug, e.g. galaxy-s26-plus" })),
  groupFamilies: arr(str({ description: "All model families sharing this groupId (e.g. S26/S26+/S26 FE share one group)" })),
  sharedBuyPage: bool({ description: "true when this groupId hosts more than one model family on one buy page" }),
  productSlug: opt(str({ description: "SKU-level URL slug without -sku-<code>, e.g. galaxy-s26-ultra-256gb-at-t" })),
  url: str({ description: "Full samsung.com URL for this SKU or buy page" }),
  buyUrl: opt(str({ description: "Base /buy/ URL of the group, when present" })),
  taxonomyPath: opt(str()),
  eol: bool({ description: "true when eol_flag === 'Y'" }),
  skuCount: num({ description: "Total number of SKUs in this group" }),
  familySkus: arr(str({ description: "All SKUs belonging to this group" })),
  fetchedAt: str(),
});

export const groupInfoSchema = obj({
  groupId: str({ description: "BuySpaId (== group_id for bridge-data / ecom-data)" }),
  category: opt(str()),
  baseFamily: opt(str({ description: "Primary slug from buySpaBaseUrl" })),
  families: arr(str({ description: "All model families hosted under this groupId" })),
  sharedBuyPage: bool({ description: "true when >1 model family shares this groupId" }),
  buyUrl: opt(str()),
  taxonomyPath: opt(str()),
  eol: bool(),
  skuCount: num(),
  skus: arr(str()),
  fetchedAt: str(),
});

export const skuDeliveryOptionSchema = obj({
  sku: str(),
  inStock: opt(bool({ description: "Strictly in stock online (from ecom-data)" })),
  stockStatus: opt(str({ description: "Y (in stock) | P (pre-order/limited) | N (out of stock)" })),
  salesStatus: opt(str()),
  deliveryMessage: opt(str({ description: "Customer-facing EDD/ESD message, e.g. 'Get it by Dec. 3'" })),
  earliestDeliveryDate: opt(str({ description: "ISO delivery date, e.g. 2026-12-03T00:00:00" })),
  earliestShipDate: opt(str()),
  inStorePickup: opt(bool({ description: "Store pickup eligible / available for this SKU or ZIP" })),
  pickupStore: opt(str({ description: "Nearest pickup store name, e.g. 'Samsung Experience Store - Americana'" })),
  pickupCity: opt(str()),
  pickupMessage: opt(str({ description: "e.g. 'Get it today'" })),
  pickupDistanceKm: opt(num()),
  modes: opt(arr(obj({
    code: opt(str()),
    name: str({ description: "e.g. 2nd Day Air, Next Day Air, Schedule Delivery, Standard, Store Pickup" }),
    cost: num({ description: "Shipping cost in USD (0 = free)" }),
    availableDate: opt(str({ description: "e.g. 'Get it Dec. 3', 'Get it tomorrow', 'Get it today'" })),
    storePickup: bool(),
  }))),
  services: opt(arr(obj({
    code: opt(str()),
    serviceType: str({ description: "e.g. INSTALLATION, HAULAWAY, WHITEGLOVE" }),
    name: str({ description: "e.g. Installation Service, Haul Away Old Appliance, Professional TV Mounting" }),
    price: opt(num({ description: "Service fee in USD" })),
    formattedPrice: opt(str()),
  }))),
  homeDelivery: opt(bool({ description: "catalog.ha_deliver_flag" })),
  whiteGloveEnabled: opt(bool()),
  deliveryServiceSkus: opt(map(arr(str()), { description: "Optional service SKU codes from ecom-data" })),
  maxQuantityAllowed: opt(num()),
  availableServices: opt(arr(str({ description: "e.g. TRADE_IN, INSURANCE, INSTALLATION, HAULAWAY, WHITEGLOVE" }))),
});

export const deliveryOptionsSchema = obj({
  source: oneOf(["toko-edd", "ecom-data"], { description: "toko-edd (ZIP-specific delivery modes/services) or ecom-data (group-level default)" }),
  zipCode: opt(str({ description: "5-digit US ZIP queried (when source === 'toko-edd')" })),
  groupId: opt(str({ description: "BuySpaId / group_id (when source === 'ecom-data')" })),
  fetchedAt: str(),
  items: arr(skuDeliveryOptionSchema),
});
