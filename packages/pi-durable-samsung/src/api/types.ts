/**
 * Response models for samsung.com/us endpoints, written from real samples in research/live (captured 2026-11-25 KST
 * with headless Chrome) and research/samples (Wayback Machine copies of the same endpoints).
 *
 * Conventions:
 * - Only fields seen in samples are declared. Objects are open (more fields exist); we declare what we use or saw
 *   consistently.
 * - `?` = absent in some samples. `| null` = seen as null. `/** UNCERTAIN *\/` = meaning inferred, not documented.
 * - Nothing here is an official contract; Samsung can change any of it without notice.
 */

// ───────────────────────────── Buy page SSR state (__NEXT_DATA__) ─────────────────────────────
// GET https://www.samsung.com/us/{category}/{family}/buy/  (HTML, Next.js "buy-spa"; redirects to a SKU URL)

export interface NextData {
  page: string; // "/[...slug]"
  query: { slug: string[] };
  buildId: string;
  props: { pageProps: BuyPageProps };
}

export interface BuyPageProps {
  storeType: "B2C" | "B2B" | string;
  type: string; // "smartphones"
  category: string; // "phones"
  urlCategory: string;
  family: string; // "galaxy-s26-ultra"
  /** Product family id. Used as `group_id` by every bridge endpoint. */
  groupId: string;
  buySpaUrl: string;
  templateType?: string; // "MX" for mobile
  productData: BuyProductData;
  /** BazaarVoice data rendered server-side: stats + first page of reviews. */
  initialReviewsData?: InitialReviewsData | null;
  /** ~400 KB of UI copy / config (labels, trade-in steps, promo copy). Mostly not product data. */
  staticData: StaticData;
  /** A/B bucket, e.g. "connectivity_reordering-A". */
  treatment?: string;
}

/** The slice of `pageProps.staticData` (~400 KB of UI config) the library reads. */
export interface StaticData extends Record<string, unknown> {
  currency?: string;
  relation?: {
    /** SKUs whose color is Samsung.com-exclusive ("Only available at Samsung.com and Samsung Experience Stores"). */
    applicableSKUsExclusiveColor?: string[];
    exclusiveColorText?: string;
    exclusiveColorSubCopy?: string;
    [k: string]: unknown;
  };
  /** Feature flags: enablePreorderReviews, disableReviews, rewardTiers (null in the US today), … */
  features?: Record<string, unknown> & { rewardTiers?: string[] | null; enablePreorderReviews?: boolean; disableReviews?: boolean };
  taxonomyLevelData?: TaxonomyLevel[];
  /** SKU -> taxonomy_path; selects the content fragment (and its legal footnotes) for a SKU. */
  skuTaxonomyMapping?: Record<string, string>;
  contentFragment?: { items: ContentFragmentItem[] };
}
export interface TaxonomyLevel {
  taxonomy_path: string;
  skuList?: string[];
  contentFragment?: { items: ContentFragmentItem[] };
}
export interface ContentFragmentItem {
  /** "master" or a lower-cased SKU. */
  _variation: string;
  modelCode?: string;
  skuVariation?: string[];
  /** Legal footnotes. `plaintext` is HTML-ish text with <br>/<p>/<sup> markers. */
  disclaimer?: { description?: { plaintext?: string } };
}

export interface BuyProductData {
  products: SsrProduct[];
  /** Option tree (Storage > Color > Carrier) the configurator renders. */
  relation: RelationGroup[];
  buySpaId: string; // == groupId
  defaultModelCode: string;
  category?: string; // "mobile"
  subCategory?: string; // "phones"
  type?: string; // "galaxy-s"
  subType?: string; // family slug
  taxonomy_path?: string; // "mobile/smartphones/galaxy-s/galaxy-s26-ultra"
  bizProductFamily?: string;
  templateType?: string;
  paymentsInfo?: unknown; // payment-plan copy (large); not modelled
}

/** One purchasable SKU (color × storage × carrier). */
export interface SsrProduct {
  modelCode: string; // "SM-S948UZVEXAA"
  modelName: string; // "SM-S948U"
  productTitle: string; // "Galaxy S26 Ultra 512GB (Unlocked)"
  pagePath: string; // SKU buy URL path
  buySpaUrl?: string;
  consumerUrl?: string;
  defaultImage?: string;
  gallery?: { type: string; url: string; thumbnailUrl?: string; desc?: string; name?: string }[];
  reviews?: { starRating: string; reviewCount: string }; // numbers as strings
  /** e.g. { Color: "Cobalt Violet", Storage: "512GB", Carrier: "Unlocked" } */
  attributes: Record<string, string>;
  keySummary?: { desc: string; iconUrl?: string }[]; // absent on some families (A37)
  seoTitle?: string;
  seoDescription?: string;
  /** Merchandising badge, e.g. "BLACK FRIDAY", with uiFlagStartDate / uiFlagEndDate. */
  uiFlag?: string;
  uiFlagStartDate?: string;
  uiFlagEndDate?: string;
  familyMktName?: string;
  familyId?: string;
  /** Spec schema for /bridge/cacheable/spec?schemaId=…, e.g. "SGL_MOBILE_01_EXP_SET". */
  schemaId?: string;
  taxonomy_path?: string;
  bizProductType?: string; // "Mobile Phone"
  isAccessory?: "Y" | "N";
  /** Same meaning as ecom-data; the client overwrites these from ecom-data (bundle map: currentPrice ← pricing.current_price). */
  msrpPrice?: number;
  currentPrice?: number;
  stockFlag?: "Y" | "N" | string;
  ecomFlag?: boolean;
  /** "Also sold in store": a SKU that is out of stock online stays selectable when this is true (UI rule, research/FILTERING.md F4). */
  online_to_offline?: boolean;
  max_purchasable_limit?: number;
  deliveryDate?: string; // "Get it by Nov. 27 "
  fulfillmentInfo?: {
    delivery_methods?: unknown[];
    earliest_delivery_date?: string;
    edd_custom_stock_message?: string;
    esd_custom_stock_message?: string;
    earliest_ship_date?: string;
  };
  network_carrier?: NetworkCarrier;
  is_ngc_eligible?: boolean;
  max_quantity_allowed?: number;
  paymentOptions?: unknown[];
}

export interface RelationGroup {
  name: string; // family name
  id: string; // groupId
  taxonomy_id?: string;
  product: string[]; // all SKUs
  options: RelationOption[];
}

export interface RelationOption {
  option: string; // "Storage" | "Color" | "Carrier" | …
  item: string; // "512GB"
  product: string[]; // SKUs under this choice
  modelCode: string; // representative SKU
  b2bB2cFlg?: string;
  backgroundColor?: string; // color swatch hex, on Color options
  options?: RelationOption[]; // next level
}

// ───────────────────────────── /us/gapi/v1/bridge/cacheable/ecom-data ─────────────────────────────
// ?group_id=…&component=catalog,inventory,pricing,paymentOptions&site_id=0&store_type=B2C&version=v2

export interface EcomDataResponse {
  data: EcomSku[];
}

export interface NetworkCarrier {
  is_mandatory_activation: boolean;
  service_sku: string;
  id: string; // "ATT" | "VERIZON" | "" (unlocked)
}

export interface EcomSku {
  sku: string;
  catalog: {
    ecom_flag: boolean;
    ha_deliver_flag?: boolean;
    online_to_offline?: boolean;
    max_purchasable_limit?: number;
    /** "PURCHASABLE" seen; other values UNCERTAIN. */
    salesStatus?: string;
    available_services?: string[]; // ["TRADE_IN","INSURANCE","ACCESSORIES"]
    network_carrier?: NetworkCarrier;
    is_ngc_eligible?: boolean;
  };
  inventory: {
    /** "Y" in stock, "N" out of stock; "P" seen (UNCERTAIN: pre-order / limited). */
    status: string;
    edd_custom_stock_message: string | null; // "Get it by Nov. 27 "
    esd_custom_stock_message: string | null;
    earliest_delivery_date: string | null;
    earliest_ship_date: string | null;
    delivery_methods?: unknown[] | null;
    white_glove_enabled?: boolean | null;
    delivery_service_skus?: Record<string, string[]> | null;
    max_quantity_allowed: number;
  };
  pricing: {
    msrp_price: number;
    current_price: number;
    currency: string; // "USD"
    monthly_price?: number;
    installment_term?: string; // "24 MONTHLY"
    eppDiscountPercent: number | null;
    eppDiscountValue: number | null;
    irValue?: number; // UNCERTAIN: instant rebate value
  };
  paymentOptions?: unknown[];
}

// ───────────────────────────── /us/gapi/v1/bridge/cacheable/bridge-data ─────────────────────────────
// ?data_type=<Type>&store_type=B2C&group_id=…[&modelCode=…]&version=v2

/** data_type=Specs&modelCode=<any SKU of the family>: returns specs for ALL SKUs of the family (~0.1–0.9 MB). */
export type SpecsResponse = SkuSpecs[];
export interface SkuSpecs {
  modelCode: string;
  /** Two headline specs shown above the spec table. `name`/`desc` missing in some (older) samples. */
  specHighlights?: { name?: string; value: string; desc?: string }[];
  fullSpecs: { groupName: string; specList: { name: string; value: string; schm_att_key?: string }[] }[];
}

/** data_type=FeatureBenefits&modelCode=…: AEM content fragment for key features, in-box, FAQ. */
export interface FeatureBenefitsResponse {
  data: {
    buyingConfiguratorList: {
      items: {
        _path?: string;
        featureSectionTitle?: string;
        keyFeatureLabel?: string;
        keyFeatureDisplay?: string;
        keyFeatures?: { title?: string; description?: string; bgImage?: string; bgImageAltText?: string; [k: string]: unknown }[];
        whatsInTheBoxTitle?: string;
        whatIsInTheBox?: { terms?: string[]; disclaimer?: string };
        faqTitle?: string;
        faq?: { question: string; answer: { plaintext?: string; html?: string } }[];
      }[];
    };
  };
}

/** data_type=Offer,ExchangeDevices (one request, both keys). Offers = gifts, bundles, carrier deals, trade-in deals. */
export interface OfferExchangeResponse {
  Offer: { offers: Offer[]; skuOfferIdMapping: Record<string, string[]> };
  ExchangeDevices: ExchangeBrand[];
}

export interface Offer {
  /** Seen: "Combo" | "TradeIn" | "Discount". */
  type: string;
  offer_id: string;
  title: string; // may contain HTML (<sup>)
  description?: string; // HTML
  disclaimer?: string; // HTML
  start_date?: string; // ISO
  end_date: string; // ISO
  priority: number;
  ruleGroup?: string;
  /** Combo subtype, seen: "Gift" | "Freebies" | "EcertLooseIt" | GALAXY_CLUB. */
  comboCategory?: string;
  promotionalSku?: string;
  bundleSkus?: string[];
  /** Per phone SKU (`modelCode`): price of the gift/bundle item(s) in `bundleSkusConsidered` when added with that phone. */
  bundlePricing?: {
    modelCode: string;
    currentPrice: number;
    msrpPrice: number;
    bundleSkusConsidered?: string[];
    bundleSkusPrices?: { modelCode: string; currentPrice: number; msrpPrice: number }[];
  }[];
  discount_description?: { type: string; value: number; skus?: string[] }[];
  /** Carrier deals carry trigger_tags / carfin_trigger / applicableCarrier ("AT&T", "T-Mobile"; absent on Verizon and on the bill-credit Discounts). */
  applicableCarrier?: string[];
  trigger_tags?: string[];
  /** Carrier plan code the credit needs ("GO5GPLUS", "UNLIMITEDPREMIUM", "SIMPLICITY", "ALL"). */
  plan?: string;
  /** Carrier financing plan ids; the term is in the id ("TMO_EIP_24_mo_phone", "…_36MO"). */
  carfin_trigger?: { plan_ids?: string[] };
  /** TradeIn offers: Samsung's own top credit across devices. */
  max_offer_price?: number;
  /** Audience tiers; only enforced by the page for tiers listed in `staticData.features.rewardTiers`. */
  customer_tiers?: string[];
  /** Campaign ids, comma-separated string or array (`?offerCID=` / bs_offerCID cookie). Empty = public; "publicPreorder" = public. */
  campaignId?: string | string[];
  /** Offer ids this one cannot be combined with (the page de-duplicates mutually exclusive ones). */
  offer_id_restriction?: string[];
  disableOnWeb?: boolean;
  applicable_sites?: (string | number)[];
  exclude_sites?: (string | number)[];
  /** Coupon-code / microsegment offers (seen on "Closed loop" rule groups). UNCERTAIN: treated as gated. */
  coupon_code_triggered?: boolean;
  default?: boolean;
  category?: string;
  discountCategory?: string;
  /** TradeIn offers: credit per device id (`<id>-CRACKED` = cracked device). */
  price?: Record<string, number>;
  /** Store variants the offer applies to ("us", "us_education", …). */
  multistores?: string[];
  showOfferCard?: boolean;
  imageURL?: string;
  /** Discount offers: the instant credit given when NO trade-in is used (`noTradeIn`). */
  noTradeIn?: boolean;
  /** Combo offers: gift/bundle products with their family name and option tree (names of the gift SKUs). */
  bundleInfo?: { familyName?: string; options?: Record<string, { modelCode?: string; product?: string[] }[]> }[];
  /** Combo offers: variants of the gift products (`modelCode`, `pdpFamilyName`). */
  familyInfo?: { modelCode?: string; pdpFamilyName?: string }[];
  /** Top-level Discount value (USD), mirrors the `value` entry of `discount_description`. */
  value?: number;
}

export interface ExchangeBrand {
  name: string; // "Samsung" | "Apple" | …
  tradeIn: { category: string; devices: { name: string; id: string; model_code?: string; stylus_available?: string }[] }[];
}

/** data_type=PricingPromotion: per SKU, prices of attachable services (Samsung Care+ SKUs). NOT the phone's sale price. */
export type PricingPromotionResponse = {
  modelCode: string;
  /** UNCERTAIN: equals MSRP in samples, differs from the sale price. Do not show as price. */
  currentPrice: number;
  promotion: { modelCode: string; currentPrice: number; msrpPrice: number }[];
}[];

/** data_type=AddOnData: recommended accessories with prices. */
export interface AddOnDataResponse {
  addons: {
    name: string;
    modelCode: string;
    msrpPrice: number;
    currentPrice?: number;
    itemName?: string;
    familyName?: string;
    /** Other variants (colors/sizes) of the same family. */
    familyInfo?: { modelCode: string; itemName?: string; msrpPrice?: number; currentPrice?: number }[];
    tabName?: string;
    pagePath?: string;
    stockFlag?: string;
  }[];
  skuAddonMapping: Record<string, string[]>;
}

// ───────────────────────────── BazaarVoice proxy: /us/gapi/v1/bridge/cacheable/bv/* ─────────────────────────────
// statistics?productId=<SKU>&locale=en_US ; reviews?productId=<SKU>&locale=en_US&page=1&limit=8&sort=relevancy:a1
// Same shapes appear in BuyPageProps.initialReviewsData (statistics, reviewsData, photosData, keywordsData).

export interface BvStatistics {
  productId: string;
  averageRating: number;
  totalReviewCount: number;
  notRecommendedCount?: number;
  recommendationPercentage?: number;
  ratingDistribution?: { RatingValue: number; Count: number; Percent?: number }[];
  secondaryRatings?: { Id: string; Label: string; AverageRating: number }[];
  aiSummary?: { summary: string; disclaimer?: string; createdAt?: string } | null;
}

export interface BvReview {
  id: string;
  productId: string;
  rating: number;
  title: string | null;
  text: string;
  authorNickname?: string;
  submissionTime: string;
  isRecommended?: boolean | null;
  isSyndicated?: boolean;
  helpfulVotes?: number;
  userLocation?: string | null;
  originalProductName?: string | null;
  secondaryRatings?: { Id: string; Label: string; Value: number }[];
}

export interface BvReviewsResponse {
  reviews: BvReview[];
  totalResults: number;
  offset: number;
  limit: number;
  hasMore: boolean;
}

export interface InitialReviewsData {
  statistics: BvStatistics;
  reviewsData: BvReviewsResponse;
  photosData?: BvReviewsResponse;
  /** e.g. ["Battery","Camera","Display","Durability","Performance"] */
  keywordsData?: string[];
}

// ───────────────────────────── Compare iframe data (asset.ecom.samsung.com) ─────────────────────────────
// GET https://asset.ecom.samsung.com/public/configurator-pdp/features/<category>.json  (~250 KB, 97 smartphone devices).
// The curated spec table of the buy page's Compare section (research/FILTERING.md F15).

export interface CompareFeatures {
  features: { id: string; uiType: string; name?: string }[];
  devices: CompareDevice[];
  deviceOrdering?: Record<string, string[]>;
}
export interface CompareDevice {
  /** Slug, not always the buy-page family: "galaxy-a57" (family galaxy-a57-5g), "-galaxy-s26+" (family galaxy-s26-plus). */
  id: string;
  features: {
    deviceInfo?: { brand?: string; modelName?: string; /** "SM-F976U": prefix of the US SKUs */ modelCode?: string; productImage?: string };
    colors?: { name: string; code: string }[];
    price?: { text?: string };
    battery?: { text?: string };
    storageOptions?: { option: string; label: string }[];
    ramOptions?: { option: string; label: string }[];
    /** "N/A" when the device has no S Pen. */
    sPen?: { text?: string; hasFeature?: boolean };
    stylus?: { text?: string; hasFeature?: boolean };
    /** Text cells are HTML with <br/> line breaks. */
    [id: string]: { text?: unknown; hasFeature?: boolean } | unknown;
  };
}

// ───────────────────────────── bridge-data?data_type=BuySpaIds (~3.6 MB) ─────────────────────────────
// Global mapping of modelCode <-> familySkus <-> BuySpaId (== groupId) <-> buySpaUrl across B2C/B2B.

export interface BuySpaIdEntry {
  modelCode: string;
  familySkus?: string[] | null;
  BuySpaId: string;
  buySpaUrl: string;
  buySpaBaseUrl?: string | null;
  eol_flag?: string;
  taxonomyLevels?: { taxonomyLevel1?: string; taxonomyLevel2?: string; taxonomyLevel3?: string };
  isSecure?: boolean;
  domain?: string;
  taxonomy_path?: string;
}

// ───────────────────────────── Toko Commerce getEddForProductsAndDeliveryModes ─────────────────────────────
// GET https://p1-smu-api-cdn.shop.samsung.com/tokocommercewebservices/v2/us/products/getEddForProductsAndDeliveryModes
//     ?productCodes=<sku1,sku2>&postCode=<5-digit-zip>&journey=CART

export interface EddDeliveryMode {
  code?: string;
  name?: string;
  cost?: string | number;
  availableDate?: string | null;
  storePickupAvailable?: boolean;
  isWalkout?: boolean;
  isDigitalDelivery?: boolean;
}

export interface EddDeliveryService {
  code?: string;
  name?: string;
  serviceType?: string;
  price?: { currencyIso?: string; value?: number; formattedValue?: string };
  deliveryServiceCost?: { currencyIso?: string; value?: number; formattedValue?: string };
}

export interface EddProductResponse {
  product: string;
  message?: string | null;
  availabilityMessage?: string | null;
  limitedQtyMessage?: string | null;
  availableDate?: string | null;
  formattedAvailableDate?: string | null;
  deliveryDate?: string | null;
  pickupStore?: string | null;
  storeId?: string | null;
  city?: string | null;
  distance?: { unit?: string; value?: number } | null;
  deliveryName?: (EddDeliveryMode | string)[] | null;
  availableDeliveryServices?: EddDeliveryService[] | null;
  supportedAvailableServices?: string[] | null;
  isHomeDelivery?: boolean;
  isStorePickup?: boolean;
}
