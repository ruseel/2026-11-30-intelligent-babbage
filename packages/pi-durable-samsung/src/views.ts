/** Agent-facing view types. Each alias is `Static` of the matching schema in src/schemas.ts. Do not redeclare the shapes here. */
import type { Static } from "@earendil-works/pi-schema";
import {
  carrierCreditSchema,
  comparisonSchema,
  deliveryOptionsSchema,
  deviceFactsSchema,
  familyHitSchema,
  faqSheetSchema,
  featureSheetSchema,
  footnoteSchema,
  footnoteSheetSchema,
  financingSchema,
  galaxyCardSchema,
  policyPageSchema,
  policySectionSchema,
  groupInfoSchema,
  offerGateSchema,
  offerGroupSchema,
  offerGuideSchema,
  offerItemSchema,
  offerSummarySchema,
  productSchema,
  reviewSummarySchema,
  skuDeliveryOptionSchema,
  skuInfoSchema,
  specSheetSchema,
  tradeInDeviceQuoteSchema,
  tradeInQuoteSchema,
  tradeInInfoSchema,
  variantSchema,
  waterResistanceSchema,
} from "./schemas.ts";

/** A sitemap search hit. `buyUrl` is the family's /buy/ page. */
export type FamilyHit = Static<typeof familyHitSchema>;

/** One buy-page SKU: options, live or SSR price, and availability. */
export type Variant = Static<typeof variantSchema>;

/** Water-resistance footnote taken from the buy page's legal text, not the spec table. */
export type WaterResistance = Static<typeof waterResistanceSchema>;

export type Footnote = Static<typeof footnoteSchema>;

/** `samsung_get_product` output: variants, prices, stock, related models, and fetch time. */
export type ProductOverview = Static<typeof productSchema>;

export type SpecSheet = Static<typeof specSheetSchema>;

export type FeatureSheet = Static<typeof featureSheetSchema>;

export type OfferGate = Static<typeof offerGateSchema>;

/** A carrier bill credit for one SKU: paid monthly on a carrier plan, gated, and separate from Samsung's instant trade-in credit. */
export type CarrierCredit = Static<typeof carrierCreditSchema>;

/** Raw per-offer list (`getOffers`, or `details` on an OfferGuide when `detail:true`). */
export type OfferSummary = Static<typeof offerSummarySchema>;

/** One buyer-facing offer in an OfferGuide group. Amounts come from real data (`valueSource`); never estimated. */
export type OfferItem = Static<typeof offerItemSchema>;

export type OfferGroup = Static<typeof offerGroupSchema>;

/** `samsung_get_offers` output: a curated, ranked view. The raw per-offer list is `details`, only with `detail:true`. */
export type OfferGuide = Static<typeof offerGuideSchema>;

export type ReviewSummary = Static<typeof reviewSummarySchema>;

/** `samsung_compare` output. Failed products are null in `skus`/`titles` and listed in `errors`. */
export type Comparison = Static<typeof comparisonSchema>;

export type FaqSheet = Static<typeof faqSheetSchema>;

export type DeviceFacts = Static<typeof deviceFactsSchema>;

export type FootnoteSheet = Static<typeof footnoteSheetSchema>;

export type TradeInInfo = Static<typeof tradeInInfoSchema>;

/** Per-device trade-in quote (`getTradeInQuote`): instant and carrier price-map lookup for a named old device. */
export type TradeInQuote = Static<typeof tradeInQuoteSchema>;
export type TradeInDeviceQuote = Static<typeof tradeInDeviceQuoteSchema>;

/** `samsung_get_galaxy_card` output: Samsung Galaxy Card (Barclays Visa) rewards, bonus, fees/APR, redemption and FAQ. */
export type GalaxyCard = Static<typeof galaxyCardSchema>;

/** `samsung_get_financing` output: Samsung Financing / Affirm / Pay in 4 terms, TD Bank account disclaimers and buy-page payment plans. */
export type Financing = Static<typeof financingSchema>;

/** `samsung_lookup_sku` output: product info, groupId (BuySpaId), and sibling SKUs from the cached BuySpaIds table. */
export type SkuInfo = Static<typeof skuInfoSchema>;

/** `samsung_get_group_skus` output: product info and every SKU belonging to a BuySpaId (groupId). */
export type GroupInfo = Static<typeof groupInfoSchema>;

export type SkuDeliveryOption = Static<typeof skuDeliveryOptionSchema>;

/** `samsung_get_delivery_options` output: live delivery, pickup, white-glove/installation and stock info from ecom-data. */
export type DeliveryOptions = Static<typeof deliveryOptionsSchema>;
export type PolicySection = Static<typeof policySectionSchema>;
export type PolicyPage = Static<typeof policyPageSchema>;
