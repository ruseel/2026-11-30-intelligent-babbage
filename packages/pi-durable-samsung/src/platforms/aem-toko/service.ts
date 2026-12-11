/**
 * The read path every AEM + Toko storefront shares: find a family, read its /buy/ page's BC_GROUP and refresh the
 * Samsung.com-sold SKUs from Toko. Fields keep the page's and the API's own names; markets add their own extras on top.
 */
import { SamsungApiError, SamsungHttpClient, type SamsungApiOptions } from "../../core/http.ts";
import { SamsungLookupError } from "../../core/errors.ts";
import { TtlCache, type Fetched } from "../../core/ttl-cache.ts";
import type { CacheLayer } from "../../core/observe.ts";
import { parseBcGroup, type BcBuyingOption, type BcOptionMapping, type BcProduct, type BcService, type YN } from "./bc-group.ts";
import { buyPageUrl, crawlFamilies, searchFamilies, type AemFamilyIndex, type AemKnownCode, type AemSearch } from "./families.ts";
import { aemTokoAllowList, type AemTokoSite } from "./site.ts";
import { getTokoProducts, type TokoProduct } from "./toko.ts";

/** What one market adds to the shared service: its site, page language, search aliases and page timeout. */
export type AemTokoMarket = {
  site: AemTokoSite;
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

/** Toko's live fields for one SKU, under Toko's names. */
export type AemLive = Pick<
  TokoProduct,
  "stock" | "price" | "salesStatus" | "isComingSoon" | "taxInfos" | "lowestInstallmentAmount" | "lowestInstallmentAmountTenure" | "lowestInstallmentInterest" | "availableCoupons" | "shippingETA" | "aemAdditionalInfoTypes" | "supportedAvailableServices"
>;
const LIVE_KEYS = ["stock", "price", "salesStatus", "isComingSoon", "taxInfos", "lowestInstallmentAmount", "lowestInstallmentAmountTenure", "lowestInstallmentInterest", "availableCoupons", "shippingETA", "aemAdditionalInfoTypes", "supportedAvailableServices"] as const satisfies readonly (keyof AemLive)[];

/** A BC_GROUP SKU; each option mapping also carries the option item's displayName (tags such as <br /> removed), and Samsung.com-sold SKUs carry `live`. */
export type AemSku = Omit<BcProduct, "optionMappings"> & { optionMappings: (BcOptionMapping & { displayName?: string })[]; live?: AemLive };

export type AemProduct = {
  siteCode: string;
  category: string;
  family: string;
  url: string;
  groupId: string;
  groupName: string;
  storeType?: string;
  tradeinUse?: YN;
  presetModel?: string;
  buyingOptions: BcBuyingOption[];
  services: BcService[];
  /** Every SKU of the group in page order. Carrier SKUs (JP docomo/au/SoftBank/Rakuten) have no price: they are sold on the carrier's site. */
  products: AemSku[];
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

  /** The family's /buy/ page group with every SKU; Samsung.com-priced SKUs refreshed from Toko unless `live` is false. */
  async getProduct(ref: AemProductRef, opts: { live?: boolean; signal?: AbortSignal } = {}): Promise<AemProduct> {
    const category = ref.category ?? "smartphones";
    const url = buyPageUrl(this.site, category, ref.family);
    const page = await this.cached("page", url, "page", () => this.#buyPage(url, ref.family), opts.signal);
    const group = page.value;
    for (const code of Object.keys(group.products)) this.#known.set(code, { modelCode: code, category, family: ref.family });
    const products: AemSku[] = Object.values(group.products).map((p) => ({ ...p, optionMappings: p.optionMappings.map((m) => withDisplayName(group.buyingOptions, m)) }));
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
      buyingOptions: group.buyingOptions,
      services: group.services,
      products,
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

  /** The page's BC_GROUP. A 404 is `unknown_family`; a redirect off the family's /buy/ path (end of sale) is `discontinued`. */
  async #buyPage(url: string, family: string) {
    const near = async () => {
      const index = await this.families().catch(() => undefined);
      return index ? nearFamilies(index, family) : [];
    };
    let got;
    try {
      got = await this.http.fetched(url, undefined, "text/html,application/xhtml+xml");
    } catch (e) {
      if (!(e instanceof SamsungApiError && e.status === 404)) throw e;
      throw new SamsungLookupError("unknown_family", `No buy page for ${family} at ${url} (HTTP 404)`, await near());
    }
    if (!new URL(got.url).pathname.startsWith(new URL(url).pathname))
      throw new SamsungLookupError("discontinued", `${url} redirects to ${got.url}: ${family} is no longer sold on ${this.site.pageRoot}`, await near());
    return { value: parseBcGroup(got.value, url), fetchedAt: got.fetchedAt };
  }
}

function withDisplayName(options: BcBuyingOption[], m: BcOptionMapping): BcOptionMapping & { displayName?: string } {
  const item = options.find((o) => o.typeCode === m.typeCode)?.optionItems.find((i) => i.itemId === m.itemId);
  return item ? { ...m, displayName: item.displayName.replace(/<[^>]*>/g, "").trim() } : { ...m };
}

/** Toko's live fields that a tool returns, nulls dropped. */
export function pickLive(t: TokoProduct): AemLive {
  const out: Record<string, unknown> = {};
  for (const k of LIVE_KEYS) if (t[k] !== undefined && t[k] !== null) out[k] = t[k];
  return out as AemLive;
}

/** Known families sharing the longest slug prefix with `family` (galaxy-z-flip9 → galaxy-z-flip8, galaxy-z-flip7), past "galaxy-". */
function nearFamilies(index: AemFamilyIndex, family: string): string[] {
  const common = (a: string) => {
    let i = 0;
    while (i < a.length && a[i] === family[i]) i++;
    return i;
  };
  const scored = [...new Set(index.families.map((f) => f.family))].filter((f) => f !== family).map((f) => [f, common(f)] as const).filter(([, n]) => n > "galaxy-".length);
  return scored.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5).map(([f]) => f);
}
