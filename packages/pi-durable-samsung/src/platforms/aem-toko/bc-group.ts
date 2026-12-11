/**
 * `var BC_GROUP = {…}`: the product group an AEM buy page (bp-g-buying-tool) embeds as JSON, with its own field names.
 * Prices and counts are strings in the page. Option `typeCode`s seen on JP/CN phones: OPT-015 model, OPT-007 storage,
 * OPT-031 color, OPT-002 sales site (JP: Samsung.com, au, docomo, Rakuten Mobile, SoftBank).
 */
import { SamsungApiError } from "../../core/http.ts";
import { SamsungLookupError } from "../../core/errors.ts";

export type YN = "Y" | "N";

export type BcOptionMapping = { typeCode: string; itemId: string };
export type BcOptionItem = { itemId: string; displayName: string; englishName?: string; modelCode?: string; price?: string; promotionPrice?: string; priceCurrency?: string; stockLevelStatus?: string };
export type BcBuyingOption = { typeCode: string; displayName: string; optionItems: BcOptionItem[] };
export type BcService = { serviceType: string; displayName?: string; serviceDescription?: string; carrierYn?: YN; leaseYn?: YN; optionItems?: { title?: string; description?: string }[] };
/** Per-SKU extra panels, e.g. SUM-WIB = what's in the box. */
export type BcSkuOption = { optionType: string; optionTitle?: string; optionDesc?: string };

/**
 * One SKU, keyed by `modelCode` in `products`. SKUs sold on Samsung.com carry the price fields; carrier SKUs (JP docomo, au,
 * SoftBank, Rakuten) have none, because they are sold on the carrier's site.
 */
export type BcProduct = {
  modelCode: string;
  modelName: string;
  pimModelCode?: string;
  displayCode?: string;
  spModelYn: YN;
  presetYn?: YN;
  displayYn: YN;
  optionMappings: BcOptionMapping[];
  price?: string;
  priceDisplay?: string;
  promotionPrice?: string;
  promotionPriceDisplay?: string;
  priceCurrency?: string;
  stockLevelStatus?: string;
  familyCode?: string;
  reviewStarScore?: string;
  reviewCount?: string;
  skuOptions?: BcSkuOption[];
};

export type BcGroup = {
  groupId: string;
  groupName: string;
  storeType?: string;
  tradeinUse?: YN;
  presetModel?: string;
  preSelectedSkuList?: string[];
  groupCategoryType?: string;
  /** Shipping notes for the whole page, as HTML that may be entity-encoded twice (JP: no shipping on weekends, holidays and the year end). */
  deliveryMsg?: string;
  /** Trade-in conditions shown above the trade-in step (JP S26 Ultra: credit card or Samsung Credit only). */
  tradeInText?: string;
  /** Headline trade-in amount of the page, a string. */
  tradeInDiscountPrice?: string;
  /** Installments (EIP) offered, and over how many months. */
  eipUse?: YN;
  eipMonth?: string;
  /** Label the page shows for an out-of-stock SKU. */
  outOfStockMsg?: string;
  buyingOptions: BcBuyingOption[];
  services: BcService[];
  products: Record<string, BcProduct>;
};

/**
 * Throws `no_data` when the page has no BC_GROUP (not an AEM buy page) or one without products, and SamsungApiError
 * (an outage, worth retrying) when the object is cut off or not JSON, as a truncated download is.
 * The fields the service reads are made safe here: SKUs without a modelCode are dropped, a missing optionMappings,
 * buyingOptions, optionItems or services becomes an empty list, and option items without a displayName are dropped.
 */
export function parseBcGroup(html: string, url = ""): BcGroup {
  const m = /var\s+BC_GROUP\s*=\s*/.exec(html);
  if (!m) throw new SamsungLookupError("no_data", `${url} has no BC_GROUP (not an AEM buy page)`);
  const json = objectAt(html, m.index + m[0].length);
  let group: Partial<BcGroup> | undefined;
  try {
    group = json ? (JSON.parse(json) as Partial<BcGroup>) : undefined;
  } catch {}
  if (!group) throw new SamsungApiError("BC_GROUP is cut off or not JSON", url);
  if (typeof group.groupId !== "string" || !group.products || typeof group.products !== "object")
    throw new SamsungLookupError("no_data", `${url} has a BC_GROUP without groupId or products`);
  const products: Record<string, BcProduct> = {};
  for (const [code, p] of Object.entries(group.products as Record<string, Partial<BcProduct> | null>)) {
    if (typeof p?.modelCode !== "string") continue;
    products[code] = { ...p, modelName: typeof p.modelName === "string" ? p.modelName : p.modelCode, optionMappings: list(p.optionMappings).filter((m) => typeof m?.typeCode === "string" && typeof m.itemId === "string") } as BcProduct;
  }
  const buyingOptions = list(group.buyingOptions)
    .filter((o) => typeof o?.typeCode === "string")
    .map((o) => ({ ...o, optionItems: list(o.optionItems).filter((i) => typeof i?.itemId === "string" && typeof i.displayName === "string") }));
  return { ...group, buyingOptions, services: list(group.services).filter((s) => typeof s?.serviceType === "string"), products } as BcGroup;
}

const list = <T>(v: T[] | undefined | null): T[] => (Array.isArray(v) ? v : []);

/** The JSON object that starts at `start`, or undefined if it never closes. */
function objectAt(text: string, start: number): string | undefined {
  if (text[start] !== "{") return undefined;
  let depth = 0;
  let inString = false;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (inString) {
      if (c === "\\") i++;
      else if (c === '"') inString = false;
    } else if (c === '"') inString = true;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return text.slice(start, i + 1);
  }
  return undefined;
}
