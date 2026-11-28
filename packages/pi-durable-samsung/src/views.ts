/** Normalized, JSON-only outputs returned to tools / codemode scripts. Built from src/api/types.ts responses. */
import type { ToolError } from "./errors.ts";

export type FamilyHit = {
  /** e.g. "galaxy-s26-ultra"; pass with `category` to the other calls. */
  family: string;
  category: string; // "smartphones", "tablets", "watches", …
  name: string; // from the slug
  buyUrl: string;
  score: number;
};

export type Variant = {
  sku: string;
  title: string;
  color?: string;
  storage?: string;
  carrier?: string;
  /** Sale price and list price, USD. From ecom-data when fetched live, else the buy page's SSR values. */
  price?: number;
  listPrice?: number;
  monthlyPrice?: number;
  installmentTerm?: string;
  /** `list - price`, USD (only when both are known and the SKU is discounted). */
  savings?: number;
  /** Strictly in stock online: status "Y" and the SKU is sellable on samsung.com. */
  inStock?: boolean;
  /**
   * The page's own rule for whether the option tile can be picked: `status !== "N" || online_to_offline`, and never when
   * `ecom_flag` is false. When false, samsung.com shows the tile disabled with "Out of Stock" (it is not removed).
   */
  selectable?: boolean;
  /** "In stock" | "Pre-order / limited" | "Out of stock online (in-store pickup)" | "Out of Stock". */
  availability?: string;
  /** Raw inventory.status ("Y" | "N" | "P"…). */
  stockStatus?: string;
  maxPurchasable?: number;
  /** Color sold only on Samsung.com / Samsung Experience Stores (`staticData.relation.applicableSKUsExclusiveColor`). */
  samsungComExclusive?: boolean;
  delivery?: string;
  /** Merchandising badge, only while inside its start/end window. */
  badge?: string;
  badgeEnds?: string;
  url: string;
};

export type WaterResistance = {
  /** "IP68" */
  rating: string;
  depthMeters?: number;
  minutes?: number;
  /** The legal footnote text, e.g. "Not recommended for beach or pool use…". */
  note: string;
  source: "buy-page-footnote";
};

export type Footnote = { mark?: string; text: string };

export type ProductOverview = {
  family: string;
  category: string;
  name: string;
  groupId: string;
  defaultSku: string;
  schemaId?: string;
  /** Option axes with their values, e.g. { Storage: ["256GB","512GB","1TB"], Color: [...], Carrier: [...] }. */
  options: Record<string, string[]>;
  variants: Variant[];
  /** Other models served by the same buy page (e.g. S26+ / S26 FE next to S26). Not in `variants`; mention only as labeled alternatives. */
  relatedFamilies?: { family: string; name: string; priceFrom?: number }[];
  priceRange?: { min: number; max: number; currency: string };
  /** Colors that are Samsung.com-exclusive for this family (also flagged per variant). */
  exclusiveColors: string[];
  /** Option values (e.g. "1TB") that no selectable variant has: samsung.com shows them as "Out of Stock". */
  outOfStockOptions: string[];
  /** IP rating etc. for `selectedSku`, from the buy page's legal footnotes (Specs have no water-resistance row). */
  waterResistance?: WaterResistance;
  /** Page A/B bucket (affects tile order only). */
  treatment?: string;
  rating?: { average: number; count: number; recommendPercent?: number };
  reviewAiSummary?: string;
  reviewKeywords?: string[];
  keySummary?: string[];
  priceSource: "ecom-data" | "buy-page-ssr";
  url: string;
  fetchedAt: string;
};

export type SpecSheet = {
  sku: string;
  /** Per-SKU memory from the "Storage/Memory" group (storage and RAM differ by SKU). */
  storage?: string;
  ram?: string;
  highlights: { name: string; value: string }[];
  groups: { group: string; specs: { name: string; value: string }[] }[];
  url: string;
  fetchedAt: string;
};

export type FeatureSheet = {
  sku: string;
  /** Key feature cards are images on samsung.com (text baked in); URLs only. */
  keyFeatureImages: string[];
  inTheBox: string[];
  inTheBoxNote?: string;
  faq: { question: string; answer: string }[];
};

export type OfferGate = {
  /** Needs one of these campaign ids (`?offerCID=` / app / email campaigns). Not shown to an anonymous visitor. */
  campaign?: string[];
  /** Carrier plan / bill-credit offers (`trigger_tags`, carrier bill credit). Only with that carrier plan. */
  carrierPlan?: string[];
  /** Customer tier / Samsung Rewards audience. */
  customerTier?: string[];
  /** Coupon-code / microsegment offer. */
  couponCode?: boolean;
};

export type OfferSummary = {
  sku: string;
  offers: {
    id: string;
    type: string;
    category?: string;
    title: string;
    description?: string;
    startsAt?: string;
    validUntil: string;
    value?: number;
    giftSku?: string;
    /** TradeIn offers: the highest instant credit across accepted devices (non-cracked). */
    maxCredit?: number;
    /** false when the offer is gated: do not present it as a public price. */
    public: boolean;
    gated?: OfferGate;
    /** The offer card UI (`showOfferCard`). */
    showCard: boolean;
    /** Titles of other offers of this SKU it cannot be combined with (`offer_id_restriction`), e.g. a "no trade-in" discount vs the trade-in credit. */
    cannotCombineWith?: string[];
  }[];
  /** Offers mapped to the SKU but dropped by the page's rules (not started, expired, web-disabled, other store/site). */
  excluded: { id: string; reason: string }[];
  /** Highest instant trade-in credit among the SKU's TradeIn offers. */
  maxTradeInCredit?: number;
  tradeInBrands: string[];
};

export type ReviewSummary = {
  sku: string;
  average: number;
  count: number;
  recommendPercent?: number;
  distribution?: Record<string, number>;
  secondary?: { label: string; average: number }[];
  aiSummary?: string;
  reviews: { rating: number; title: string | null; text: string; date: string; author?: string; recommended?: boolean | null }[];
  hasMore: boolean;
  /** samsung.com shows reviews only for a SKU with stock status (not pre-order unless enabled) and when reviews are not disabled. */
  shownOnSamsungCom: boolean;
  hiddenReason?: string;
};

export type Comparison = {
  /** null where that product could not be read (see errors) */
  skus: (string | null)[];
  titles: (string | null)[];
  rows: { field: string; values: (string | null)[]; same: boolean }[];
  /** Products that failed, by position in the request; the others are still compared. */
  errors?: ({ index: number; family: string } & ToolError)[];
};

export type FaqSheet = {
  family: string;
  /** Landing page the Q&A came from. */
  url: string;
  faq: { question: string; answer: string }[];
  /** Number of Q&A on the page before `query` filtering. */
  total: number;
  fetchedAt: string;
};

export type DeviceFacts = {
  /** Compare-JSON device id (differs from the buy-page family for some phones: "galaxy-a57", "-galaxy-s26+"). */
  family: string;
  name: string;
  /** "SM-F976U": prefix of the US SKUs. */
  modelCode: string;
  price?: string;
  colors: string[];
  /** e.g. ["256GB","512GB","1TB"] (the Compare table lists every storage option, available or not). */
  storageOptions: string[];
  ramOptions: string[];
  sPen: { supported: boolean; text: string };
  /** "IP68" / "IP48", from the Build row. */
  ipRating?: string;
  waterResistance?: string;
  battery?: string;
  /** Curated rows: Display, Build, Dimensions & Weight, Camera, Performance, Battery & Charging, Storage & RAM, Stylus, … */
  facts: { label: string; value: string }[];
  source: string;
  fetchedAt: string;
};

export type FootnoteSheet = {
  sku: string;
  footnotes: Footnote[];
  /** Number of footnotes before `query` filtering. */
  total: number;
  waterResistance?: WaterResistance;
  url: string;
  fetchedAt: string;
};

export type TradeInInfo = {
  url: string;
  fetchedAt: string;
  /** Headline promos on /us/trade-in/ ("Get up to $800 instant trade-in credit or $350 without trade-in"). */
  promos: { device: string; text: string; maxInstantCredit?: number; discountWithoutTradeIn?: number; promoWindow?: string }[];
  /** Days to ship the old device before the credit is charged back (the 15-day rule). */
  shipBackWindowDays?: number;
  /** Deducted from the charge-back when the device is received but does not qualify. */
  rejectedDeviceDeduction?: number;
  keyTerms: string[];
  faq: { question: string; answer: string }[];
};

/** One buyer-facing offer in an OfferGuide group. Amounts are USD and come from real data (`valueSource`); never estimated. */
export type OfferItem = {
  /** One sentence the model can say almost as-is; names are human (internal codes like "SCOM-119017 - GW8 BMSM" are resolved from the gift SKU's catalog name). */
  headline: string;
  /** Dollars saved (or, for `saveKind:"up_to"`, the maximum). Against `standalonePrice` when `savesBasis` is "vs_standalone", otherwise against list. */
  saves?: number;
  saveKind?: "up_to";
  /** vs_list = saving vs the bundle list/MSRP; vs_standalone = saving vs the item's current sold-alone price (use this; do not quote the larger list gap as the saving). */
  savesBasis?: "vs_list" | "vs_standalone";
  /** Current sold-alone price from AddOnData, only when savesBasis is "vs_standalone". */
  standalonePrice?: number;
  /** Several eligible items: saving range in USD (the headline carries one real example). */
  savesRange?: [number, number];
  /** Percent off, only when it is not already in the headline's price line (title-stated percent, or a common percent over several items). */
  percentOff?: number;
  /** Add-on deals: price of the item(s) when added with the phone and their list price, USD. listPrice is left out when savesBasis is "vs_standalone" (the saving is not measured against it). */
  price?: number;
  listPrice?: number;
  /** Free-app perks only: dollar value quoted in the offer's own terms. */
  value?: number;
  /** Set only when the number comes from text rather than price data: "title" | "terms". */
  valueSource?: string;
  /** true: the data gives no usable saving amount. Say so; do not estimate. */
  valueUnknown?: true;
  /** Names of the items in a bundle, when known. */
  includes?: string[];
  /** Promotional SKU of the gift; only set with nameUnknown. */
  sku?: string;
  /** true: the data has no human name for this item (the headline says so). */
  nameUnknown?: true;
  /** US Eastern calendar date the offer ends (YYYY-MM-DD). Not the UTC date: a 04:59 UTC end is still the previous US day. */
  endsOn?: string;
  /** Whole US-Eastern calendar days from asOf to endsOn (0 = ends today). Stable in caches. */
  endsInDays?: number;
  /** Titles of public offers this one cannot be combined with (choose one). Alongside top-level `notes`. */
  exclusiveWith?: string[];
};

export type OfferGroup = {
  /** instant_discount | trade_in | addon_deals | app_perks | conditional (in this rank order). */
  kind: "instant_discount" | "trade_in" | "addon_deals" | "app_perks" | "conditional";
  headline: string;
  items: OfferItem[];
};

/** `samsung_get_offers` output: a curated, ranked view. The raw per-offer list is `details`, only with `detail:true`. */
export type OfferGuide = {
  sku: string;
  /** ISO time the offers were fetched from samsung.com (a cache hit keeps the original fetch time). */
  asOf: string;
  /** Almost quotable overview of the public offers. */
  summary: string;
  groups: OfferGroup[];
  /** Pairs that cannot be combined. */
  notes?: string[];
  maxTradeInCredit?: number;
  tradeInBrands: string[];
  /** Offers mapped to the SKU but dropped by the page's rules (not started, expired, web-disabled, other site). */
  excludedCount: number;
  /** How many offers were folded away of the raw set. `total` is the count; extra keys appear only when non-zero. */
  dropped: { total: number; excludedByPageRules?: number; gatedHidden?: number };
  /** The raw OfferSummary (every offer with ids, dates, gates), only when `detail:true`. */
  details?: OfferSummary;
};
