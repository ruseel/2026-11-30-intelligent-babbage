/**
 * The read path every AEM + Toko storefront shares: find a family, read its /buy/ page's BC_GROUP and refresh the
 * Samsung.com-sold SKUs from Toko. Fields keep the page's and the API's own names; markets add their own extras on top.
 */
import { SamsungApiError, SamsungHttpClient, type SamsungApiOptions } from "../../core/http.ts";
import { SamsungLookupError } from "../../core/errors.ts";
import { TtlCache, type Fetched } from "../../core/ttl-cache.ts";
import type { CacheLayer } from "../../core/observe.ts";
import { parseBcGroup, type BcGroup, type BcOptionItem, type BcOptionMapping, type BcProduct, type BcService, type YN } from "./bc-group.ts";
import { buyPageUrl, crawlFamilies, familyName, modelCodeQuery, queryTokens, scoreWords, searchFamilies, type AemFamilyIndex, type AemKnownCode, type AemSearch, type AemSkuPage } from "./families.ts";
import { parseSkuPage, type SkuPageOffer } from "./sku-page.ts";
import { aemTokoAllowList, type AemTokoSite } from "./site.ts";
import { getTokoProducts, type TokoProduct } from "./toko.ts";

/** What one market adds to the shared service: its site, page language, search aliases, page timeout and tax display. */
export type AemTokoMarket = {
  site: AemTokoSite;
  /** Whether the store's prices include tax (JP 税込, CN 含税, DE inkl. MwSt.; CA prices are before provincial sales tax). */
  priceTaxIncluded: boolean;
  acceptLanguage: string;
  /** Local model words mapped to slug words, e.g. フリップ → flip. */
  aliases: Readonly<Record<string, string>>;
  /** Default per-request timeout. JP buy pages are 4–5 MB and can take 40 s. */
  timeoutMs: number;
};

export type AemTokoServiceOptions = SamsungApiOptions & {
  /** Shared client; built from the market's allow-list when absent. */
  http?: SamsungHttpClient;
  /** TTL for buy pages. Default 10 min. */
  pageTtlMs?: number;
  /** TTL for Toko price/stock and trade-in lists. Default 60 s. */
  liveTtlMs?: number;
  /** TTL for the crawled family list. Default 6 h. */
  familiesTtlMs?: number;
  maxSitemaps?: number;
};

const LIVE_KEYS = [
  "stock",
  "price",
  "promotionPrice",
  "salesStatus",
  "isComingSoon",
  "timeSalePromotion",
  "taxInfos",
  "lowestInstallmentAmount",
  "lowestInstallmentAmountTenure",
  "lowestInstallmentInterest",
  "availableCoupons",
  "shippingETA",
  "aemAdditionalInfoTypes",
  "availableServices",
  "supportedAvailableServices",
  "buyBackPrice",
  "freeMonths",
] as const satisfies readonly (keyof TokoProduct)[];
/** Toko's live fields for one SKU, under Toko's names. */
export type AemLive = Pick<TokoProduct, (typeof LIVE_KEYS)[number]>;

/** The BC_GROUP fields a SKU keeps; per-SKU buyingOptions, optionGallery, skuOptions and category codes are left out (they repeat the group's). */
const SKU_KEYS = ["modelCode", "modelName", "displayYn", "spModelYn", "price", "priceDisplay", "promotionPrice", "promotionPriceDisplay", "priceCurrency", "stockLevelStatus", "reviewStarScore", "reviewCount"] as const satisfies readonly (keyof BcProduct)[];
export type AemOptionMapping = BcOptionMapping & { displayName?: string };
/** A BC_GROUP SKU; each option mapping also carries the option item's displayName as text, and Samsung.com-sold SKUs carry `live`. */
export type AemSku = Pick<BcProduct, (typeof SKU_KEYS)[number]> & { optionMappings: AemOptionMapping[]; live?: AemLive };

/** Page-wide notices, under BC_GROUP's names, as plain text (entities decoded, tags removed). */
const NOTICE_KEYS = ["deliveryMsg", "tradeInText", "tradeInDiscountPrice", "eipUse", "eipMonth", "outOfStockMsg"] as const satisfies readonly (keyof BcGroup)[];
export type AemNotices = Partial<Pick<BcGroup, (typeof NOTICE_KEYS)[number]>>;

export type AemOptionItem = Pick<BcOptionItem, "itemId" | "displayName" | "englishName" | "modelCode" | "price" | "promotionPrice" | "priceCurrency" | "stockLevelStatus">;
export type AemBuyingOption = { typeCode: string; displayName: string; optionItems: AemOptionItem[] };

/** Narrows products[] (and the Toko lookup) to the SKUs asked for. Matching ignores case, width and spaces. */
export type AemSkuFilter = {
  /** A modelCode or its prefix. */
  sku?: string;
  /** Part of a colour option's name, local or English (ミント, mint, Sky Blue). */
  color?: string;
  /** Start of a storage option's name (256GB, 1TB). */
  storage?: string;
};

export type AemProduct = AemNotices & {
  siteCode: string;
  category: string;
  family: string;
  url: string;
  groupId: string;
  groupName: string;
  storeType?: string;
  tradeinUse?: YN;
  presetModel?: string;
  /** Whether prices (page and live.price) include tax. */
  priceTaxIncluded: boolean;
  buyingOptions: AemBuyingOption[];
  services: BcService[];
  /** The group's SKUs in page order (only the matching ones when filtered). Carrier SKUs (JP docomo/au/SoftBank/Rakuten) have no price: they are sold on the carrier's site. */
  products: AemSku[];
  /** SKUs on the page, when a filter left out some. */
  skuCount?: number;
  /** When samsung.com sent the buy page (ISO). */
  fetchedAt: string;
  /** When Toko sent the live fields (ISO); absent when live was off or failed. */
  liveFetchedAt?: string;
  /** Priced SKUs Toko does not know. */
  liveUnknown?: string[];
  /** Why the live refresh failed; the page fields are still valid. */
  liveError?: string;
};

export type AemProductRef = { family: string; category?: string };

/** A per-SKU page from the sitemap or home page. `name` comes from the URL slug (model, colour, size), e.g. "Galaxy A57 5G Awesome Navy 8GB". */
export type AemSkuPageHit = { category: string; family?: string; modelCode: string; url: string; name: string; score: number };

/** One SKU from its own page: the page's schema.org Product (with its offer when the store embeds one), plus Toko's live fields. */
export type AemSkuPageProduct = {
  siteCode: string;
  category: string;
  modelCode: string;
  url: string;
  name: string;
  offers?: SkuPageOffer;
  fetchedAt: string;
  live?: AemLive;
  liveFetchedAt?: string;
  liveError?: string;
};

const TOKO_BATCH = 20;

export class AemTokoService {
  readonly http: SamsungHttpClient;
  readonly market: AemTokoMarket;
  readonly #cache: TtlCache;
  readonly #now: () => number;
  readonly #pageTtl: number;
  readonly #liveTtl: number;
  readonly #familiesTtl: number;
  readonly #maxSitemaps: number | undefined;
  /** Model codes of the buy pages read so far, for model-code search. */
  readonly #known = new Map<string, AemKnownCode>();

  constructor(market: AemTokoMarket, options: AemTokoServiceOptions = {}) {
    this.market = market;
    this.http = options.http ?? new SamsungHttpClient({ timeoutMs: market.timeoutMs, ...options, allow: aemTokoAllowList(market.site), acceptLanguage: market.acceptLanguage });
    const now = options.now;
    this.#now = now ? () => now().getTime() : Date.now;
    this.#cache = new TtlCache(this.#now);
    this.#pageTtl = options.pageTtlMs ?? 10 * 60_000;
    this.#liveTtl = options.liveTtlMs ?? 60_000;
    this.#familiesTtl = options.familiesTtlMs ?? 6 * 3600_000;
    this.#maxSitemaps = options.maxSitemaps;
  }

  get site(): AemTokoSite {
    return this.market.site;
  }

  /**
   * Cached load; a lookup error (404, not a buy page) is an answer and is cached too. `load` is shared by concurrent callers,
   * so it gets no caller's signal: `signal` only stops this caller's wait.
   */
  protected cached<T>(layer: CacheLayer, key: string, ttl: "page" | "live" | "families", load: () => Promise<T>, signal?: AbortSignal): Promise<T> {
    const ms = ttl === "page" ? this.#pageTtl : ttl === "live" ? this.#liveTtl : this.#familiesTtl;
    const { hit, value } = this.#cache.get(`${layer}:${key}`, ms, load, (e) => e instanceof SamsungLookupError, signal);
    this.http.observe?.({ type: "cache", layer, key, hit });
    return value;
  }

  families(signal?: AbortSignal): Promise<AemFamilyIndex> {
    return this.cached("sitemap", "families", "families", () => crawlFamilies(this.http, this.site, this.#maxSitemaps ? { maxSitemaps: this.#maxSitemaps } : {}), signal);
  }

  /** Families by name words (English, or the market's aliases) or by model-code prefix (SM-F776); `note` explains an empty result. */
  async search(query: string, opts: { category?: string; limit?: number; signal?: AbortSignal } = {}): Promise<AemSearch> {
    const index = await this.families(opts.signal);
    return searchFamilies(this.site, index, query, { aliases: this.market.aliases, known: this.#known.values(), ...(opts.category ? { category: opts.category } : {}), ...(opts.limit ? { limit: opts.limit } : {}) });
  }

  /**
   * The family's /buy/ page group: its SKUs (all, or those matching `filter`), option axes, services and notices;
   * Samsung.com-priced SKUs refreshed from Toko unless `live` is false. A family whose buy page sits under a series page
   * (DE: /smartphones/galaxy-a/galaxy-a57-5g/buy/) is found through the family index after the flat URL's 404.
   */
  async getProduct(ref: AemProductRef, opts: { live?: boolean; signal?: AbortSignal; filter?: AemSkuFilter } = {}): Promise<AemProduct> {
    const category = ref.category ?? "smartphones";
    const page = await this.cached("page", buyPageUrl(this.site, category, ref.family), "page", () => this.#buyPage(category, ref.family), opts.signal);
    const { url } = page;
    const group = page.value;
    for (const code of Object.keys(group.products)) this.#known.set(code, { modelCode: code, category, family: ref.family });
    const buyingOptions = group.buyingOptions.map((o) => ({ typeCode: o.typeCode, displayName: pageText(o.displayName ?? "", true), optionItems: o.optionItems.map(optionItem) }));
    const all = Object.values(group.products).map((p) => sku(p, buyingOptions));
    const products = opts.filter ? filterSkus(all, buyingOptions, opts.filter, ref.family) : all;
    const product: AemProduct = {
      siteCode: this.site.siteCode,
      category,
      family: ref.family,
      url,
      groupId: group.groupId,
      groupName: group.groupName,
      ...(group.storeType !== undefined ? { storeType: group.storeType } : {}),
      ...(group.tradeinUse !== undefined ? { tradeinUse: group.tradeinUse } : {}),
      ...(group.presetModel !== undefined ? { presetModel: group.presetModel } : {}),
      ...notices(group),
      priceTaxIncluded: this.market.priceTaxIncluded,
      buyingOptions,
      services: group.services.map(service),
      products,
      ...(products.length < all.length ? { skuCount: all.length } : {}),
      fetchedAt: new Date(page.fetchedAt).toISOString(),
    };
    const priced = products.filter((p) => p.price !== undefined).map((p) => p.modelCode);
    if (opts.live === false || !priced.length) return product;
    try {
      const live = await this.liveProducts(priced, opts.signal);
      const byCode = new Map(live.value.found.map((t) => [t.code.toUpperCase(), t]));
      for (const p of products) {
        const t = byCode.get(p.modelCode.toUpperCase());
        if (t) p.live = pickLive(t);
      }
      product.liveFetchedAt = new Date(live.fetchedAt).toISOString();
      if (live.value.unknown.length) product.liveUnknown = live.value.unknown;
    } catch (e) {
      if (opts.signal?.aborted) throw e;
      product.liveError = e instanceof Error ? e.message : String(e); // the page fields stand on their own
    }
    return product;
  }

  /** Toko SIMPLE_INFO for `codes`, in batches, cached for the live TTL. */
  async liveProducts(codes: string[], signal?: AbortSignal): Promise<Fetched<{ found: TokoProduct[]; unknown: string[] }>> {
    const batches: string[][] = [];
    for (let i = 0; i < codes.length; i += TOKO_BATCH) batches.push(codes.slice(i, i + TOKO_BATCH));
    const parts = await Promise.all(batches.map((b) => this.cached("live", `toko:${b.join(",")}`, "live", () => getTokoProducts(this.http, this.site, b), signal)));
    return { value: { found: parts.flatMap((p) => p.value.found), unknown: parts.flatMap((p) => p.value.unknown) }, fetchedAt: Math.min(...parts.map((p) => p.fetchedAt)) };
  }

  /**
   * The page's BC_GROUP. A 404 on the flat URL tries the family's series page (from the family index); a 404 there too is
   * `unknown_family`; a redirect off the family's /buy/ path (end of sale) is `discontinued`.
   */
  async #buyPage(category: string, family: string) {
    const index = () => this.families().catch(() => undefined);
    const near = async () => {
      const i = await index();
      return i ? nearFamilies(i, family) : [];
    };
    const get = async (url: string) => {
      try {
        return { url, got: await this.http.fetched(url, undefined, "text/html,application/xhtml+xml") };
      } catch (e) {
        if (e instanceof SamsungApiError && e.status === 404) return { url };
        throw e;
      }
    };
    let res = await get(buyPageUrl(this.site, category, family));
    if (!res.got) {
      const series = (await index())?.families.find((f) => f.category === category && f.family === family && f.series)?.series;
      if (series) res = await get(buyPageUrl(this.site, category, family, series));
    }
    const { url, got } = res;
    if (!got) throw new SamsungLookupError("unknown_family", `No buy page for ${family} at ${url} (HTTP 404)`, await near());
    if (!new URL(got.url).pathname.startsWith(new URL(url).pathname))
      throw new SamsungLookupError("discontinued", `${url} redirects to ${got.url}: ${family} is no longer sold on ${this.site.pageRoot}`, await near());
    return { value: parseBcGroup(got.value, url), fetchedAt: got.fetchedAt, url };
  }

  /** Per-SKU product pages (models a store sells without a family buy page) by name words or model-code prefix (SM-A576), best match first. */
  async searchSkuPages(query: string, opts: { category?: string; limit?: number; signal?: AbortSignal } = {}): Promise<AemSkuPageHit[]> {
    const { skuPages } = await this.families(opts.signal);
    const seen = new Set<string>();
    // The sitemap and home page can list one SKU twice (also as …/buy/); keep its first page.
    const pages = skuPages.filter((p) => (!opts.category || p.category === opts.category) && !seen.has(p.modelCode) && seen.add(p.modelCode));
    const code = modelCodeQuery(query);
    const hits: AemSkuPageHit[] = [];
    if (code) {
      for (const p of pages) if (p.modelCode.startsWith(code)) hits.push(skuHit(p, 100));
    } else {
      const tokens = queryTokens(query, this.market.aliases);
      if (!tokens.length) return [];
      for (const p of pages) {
        const score = scoreWords(tokens, slugOf(p).split("-"));
        if (score !== undefined) hits.push(skuHit(p, score));
      }
    }
    return hits.sort((a, b) => b.score - a.score || a.modelCode.localeCompare(b.modelCode)).slice(0, opts.limit ?? 20);
  }

  /** One SKU's own page and its live Toko fields (unless `live` is false). */
  async getSkuPage(modelCode: string, opts: { live?: boolean; signal?: AbortSignal } = {}): Promise<AemSkuPageProduct> {
    const code = modelCode.normalize("NFKC").trim().toUpperCase();
    const { skuPages } = await this.families(opts.signal);
    const page = skuPages.find((p) => p.modelCode === code);
    if (!page) {
      const near = skuPages.map((p) => p.modelCode).filter((c) => c.startsWith(code.slice(0, 8)));
      throw new SamsungLookupError("unknown_sku", `No product page for ${code} in the ${this.site.pageRoot} sitemap or home page`, [...new Set(near)].slice(0, 8));
    }
    const loaded = await this.cached(
      "page",
      page.url,
      "page",
      async () => {
        const { value, fetchedAt } = await this.http.fetched(page.url, undefined, "text/html,application/xhtml+xml");
        return { value: parseSkuPage(value, page.url), fetchedAt };
      },
      opts.signal,
    );
    const out: AemSkuPageProduct = {
      siteCode: this.site.siteCode,
      category: page.category,
      modelCode: code,
      url: page.url,
      name: loaded.value.name,
      ...(loaded.value.offers ? { offers: loaded.value.offers } : {}),
      fetchedAt: new Date(loaded.fetchedAt).toISOString(),
    };
    if (opts.live === false) return out;
    try {
      const live = await this.liveProducts([code], opts.signal);
      const t = live.value.found.find((p) => p.code.toUpperCase() === code);
      if (t) out.live = pickLive(t);
      out.liveFetchedAt = new Date(live.fetchedAt).toISOString();
    } catch (e) {
      if (opts.signal?.aborted) throw e;
      out.liveError = e instanceof Error ? e.message : String(e);
    }
    return out;
  }
}

const slugOf = (p: AemSkuPage) => p.url.split("/").filter(Boolean).pop()!;

function skuHit(p: AemSkuPage, score: number): AemSkuPageHit {
  const slug = slugOf(p).replace(/-sm-[a-z0-9]+$/, "");
  return { category: p.category, ...(p.family ? { family: p.family } : {}), modelCode: p.modelCode, url: p.url, name: familyName(slug), score };
}

/**
 * Page HTML as plain text: entities decoded (twice, as deliveryMsg is encoded twice), <br> and </p> as line breaks, other
 * tags removed, runs of spaces and blank lines collapsed. `oneLine` (option and service names) turns line breaks into spaces.
 */
export function pageText(html: string, oneLine = false): string {
  let s = html;
  for (let i = 0; i < 2 && /&(?:lt|gt|amp|quot|nbsp|#\d+|#x[0-9a-f]+);/i.test(s); i++) s = decodeEntities(s);
  s = s.replace(/<sup>[\s\d*¹²³,]*<\/sup>/gi, ""); // footnote markers ("Smartwatches.<sup>1</sup>")
  if (oneLine) return s.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  return s
    .replace(/<br\s*\/?>|<\/p>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .split("\n")
    .map((l) => l.replace(/[ \t\u00a0]+/g, " ").trim())
    .filter((l, i, a) => l || (i > 0 && a[i - 1]))
    .join("\n")
    .trim();
}

const ENTITIES: Record<string, string> = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'", nbsp: " " };
const decodeEntities = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) =>
    e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTITIES[e.toLowerCase()] ?? m),
  );

function notices(group: BcGroup): AemNotices {
  const out: AemNotices = {};
  for (const k of NOTICE_KEYS) {
    const v = group[k];
    // IL serves its headline trade-in amount as a JSON number (4440), not a string: surface it as text too.
    if (typeof v === "number" && Number.isFinite(v)) {
      (out as Record<string, string>)[k] = String(v);
      continue;
    }
    if (typeof v !== "string" || !v || v === "null") continue;
    const text = pageText(v);
    if (text) (out as Record<string, string>)[k] = text;
  }
  return out;
}

const optionItem = (i: BcOptionItem): AemOptionItem => {
  const out: AemOptionItem = { itemId: i.itemId, displayName: pageText(i.displayName, true) };
  for (const k of ["englishName", "modelCode", "price", "promotionPrice", "priceCurrency", "stockLevelStatus"] as const) if (typeof i[k] === "string") out[k] = i[k];
  return out;
};

const service = (s: BcService): BcService => ({
  serviceType: s.serviceType,
  ...(s.displayName ? { displayName: pageText(s.displayName, true) } : {}),
  ...(s.serviceDescription ? { serviceDescription: pageText(s.serviceDescription) } : {}),
  ...(s.carrierYn ? { carrierYn: s.carrierYn } : {}),
  ...(s.leaseYn ? { leaseYn: s.leaseYn } : {}),
  ...(Array.isArray(s.optionItems)
    ? { optionItems: s.optionItems.map((o) => ({ ...(o.title ? { title: pageText(o.title, true) } : {}), ...(o.description ? { description: pageText(o.description) } : {}) })) }
    : {}),
});

function sku(p: BcProduct, options: AemBuyingOption[]): AemSku {
  const out = { optionMappings: p.optionMappings.map((m) => ({ typeCode: m.typeCode, itemId: m.itemId, ...nameOf(options, m) })) } as AemSku;
  for (const k of SKU_KEYS) if (p[k] !== undefined) (out as Record<string, unknown>)[k] = p[k];
  return out;
}

const itemOf = (options: AemBuyingOption[], m: BcOptionMapping) => options.find((o) => o.typeCode === m.typeCode)?.optionItems.find((i) => i.itemId === m.itemId);
const nameOf = (options: AemBuyingOption[], m: BcOptionMapping) => {
  const item = itemOf(options, m);
  return item ? { displayName: item.displayName } : {};
};

/** Storage is OPT-007. Colour is whichever other axis is not model (OPT-015) or sales site (OPT-002): OPT-031 on most pages, OPT-027 on the JP A57. */
const NOT_COLOR = new Set(["OPT-015", "OPT-007", "OPT-002"]);
const onAxis = (axis: "color" | "storage", typeCode: string) => (axis === "storage" ? typeCode === "OPT-007" : !NOT_COLOR.has(typeCode));
const fold = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[\s|｜/・,.-]+/g, "");

function filterSkus(all: AemSku[], options: AemBuyingOption[], filter: AemSkuFilter, family: string): AemSku[] {
  let out = all;
  const code = filter.sku && fold(filter.sku);
  if (code) {
    out = out.filter((p) => fold(p.modelCode).startsWith(code));
    if (!out.length) throw new SamsungLookupError("unknown_sku", `No SKU of ${family} has a model code starting with ${filter.sku}`, all.map((p) => p.modelCode).slice(0, 12));
  }
  for (const axis of ["color", "storage"] as const) {
    const want = filter[axis] && fold(filter[axis]);
    if (!want) continue;
    const names = (p: AemSku) =>
      p.optionMappings.filter((m) => onAxis(axis, m.typeCode)).flatMap((m) => {
        const item = itemOf(options, m);
        return [item?.displayName, item?.englishName].filter((n): n is string => !!n).map(fold);
      });
    const kept = out.filter((p) => names(p).some((n) => (axis === "storage" ? n.startsWith(want) : n.includes(want))));
    if (!kept.length) {
      const values = options.filter((o) => onAxis(axis, o.typeCode)).flatMap((o) => o.optionItems.map((i) => (i.englishName && i.englishName !== i.displayName ? `${i.displayName} (${i.englishName})` : i.displayName)));
      throw new SamsungLookupError("unknown_sku", `No SKU of ${family}${filter.sku ? ` ${filter.sku}` : ""} has ${axis} "${filter[axis]}"; didYouMean lists the page's ${axis} options`, values);
    }
    out = kept;
  }
  return out;
}

/** Toko's live fields that a tool returns, nulls dropped. */
export function pickLive(t: TokoProduct): AemLive {
  const out: Record<string, unknown> = {};
  for (const k of LIVE_KEYS) if (t[k] !== undefined && t[k] !== null) out[k] = t[k];
  return out as AemLive;
}

/** Known families sharing the longest slug prefix with `family` (galaxy-z-flip9 → galaxy-z-flip8, galaxy-z-flip7), past "galaxy-"; newest-looking first on ties. */
function nearFamilies(index: AemFamilyIndex, family: string): string[] {
  const common = (a: string) => {
    let i = 0;
    while (i < a.length && a[i] === family[i]) i++;
    return i;
  };
  const scored = [...new Set(index.families.map((f) => f.family))].filter((f) => f !== family).map((f) => [f, common(f)] as const).filter(([, n]) => n > "galaxy-".length);
  return scored.sort((a, b) => b[1] - a[1] || b[0].localeCompare(a[0], "en", { numeric: true })).slice(0, 5).map(([f]) => f);
}
