/**
 * The read path every VTEX storefront shares: find a product in the shop sitemap, read its PDP page for the VTEX
 * productId and the Troca Smart notice, and refresh its SKUs from the public catalog search API. Fields keep the
 * catalog API's own names (Price, ListPrice, AvailableQuantity, IsAvailable); markets add their own extras on top.
 */
import { SamsungHttpClient, type SamsungApiOptions } from "../../core/http.ts";
import { SamsungLookupError } from "../../core/errors.ts";
import { TtlCache, type Fetched } from "../../core/ttl-cache.ts";
import type { CacheLayer } from "../../core/observe.ts";
import { getCatalogProduct, getCatalogProductByModelCode, type VtexCatalogProduct, type VtexOffer } from "./catalog.ts";
import { crawlProducts, productPageUrl, searchProducts, type VtexProductIndex, type VtexSearch } from "./products.ts";
import { vtexAllowList, type VtexSite } from "./site.ts";

/** What one market adds to the shared service: its site, page language, search aliases and page timeout. */
export type VtexMarket = {
  site: VtexSite;
  /** Prices are BRL consumer prices with Brazilian taxes embedded (no VAT-style breakdown). Always true for VTEX. */
  priceTaxIncluded: true;
  acceptLanguage: string;
  /** Local model words mapped to slug words, e.g. dobrável → flip. */
  aliases: Readonly<Record<string, string>>;
  /** Default per-request timeout. PDP pages are 0.2–1.2 MB and can take 40 s. */
  timeoutMs: number;
};

export type VtexServiceOptions = SamsungApiOptions & {
  /** Shared client; built from the market's allow-list when absent. */
  http?: SamsungHttpClient;
  /** TTL for PDP pages. Default 10 min. */
  pageTtlMs?: number;
  /** TTL for catalog price/stock. Default 60 s. */
  liveTtlMs?: number;
  /** TTL for the crawled product list. Default 6 h. */
  productsTtlMs?: number;
  maxSitemaps?: number;
};

/** One SKU (VTEX item): the model code is the catalog's RefId, the colour is the `Cor` variation. */
export type VtexSku = {
  itemId: string;
  modelCode: string;
  name: string;
  ean?: string;
  /** Colour name (the `Cor` variation), e.g. "Rosa". */
  color?: string;
  /** Storage (the `Memória` variation), e.g. "512 GB". */
  storage?: string;
  /** Card/installment price in BRL (what the store charges; below ListPrice during a promotion). */
  price: number;
  /** List price in BRL. */
  listPrice: number;
  availableQuantity: number;
  isAvailable: boolean;
  /** Pix at sight, 10 % below Price when the SKU is in stock. */
  pixPrice?: number;
  /** Longest interest-free card installment plan. */
  installments?: { count: number; value: number };
};

/** The PDP's general Troca Smart notice: a maximum, not a quote for a device. */
export type VtexTradeIn = { program: "Troca Smart"; maxValue: number; currency: "BRL" };

export type VtexProduct = {
  siteCode: string;
  /** Product linkText, e.g. galaxy-z-flip8-512gb (one product per storage variant). */
  family: string;
  productId: string;
  name: string;
  url: string;
  currency: "BRL";
  /** Whether prices include tax: true, Brazilian taxes are embedded in the price. */
  priceTaxIncluded: true;
  products: VtexSku[];
  /** SKUs on the product, when a filter left out some. */
  skuCount?: number;
  /** The PDP's general Troca Smart notice, when the page carries one. */
  tradeIn?: VtexTradeIn;
  /** When the PDP page was fetched (ISO). */
  fetchedAt: string;
  /** When the catalog sent the price/stock fields (ISO); absent when the catalog lookup failed. */
  catalogFetchedAt?: string;
};

/** Narrows products[] to the SKUs asked for. Matching ignores case and spaces. */
export type VtexSkuFilter = {
  /** A modelCode or its prefix. */
  sku?: string;
  /** Part of a colour name, local or English (Rosa, rosa, pink). */
  color?: string;
};

export class VtexService {
  readonly http: SamsungHttpClient;
  readonly market: VtexMarket;
  readonly #cache: TtlCache;
  readonly #now: () => number;
  readonly #pageTtl: number;
  readonly #liveTtl: number;
  readonly #productsTtl: number;
  readonly #maxSitemaps: number | undefined;

  constructor(market: VtexMarket, options: VtexServiceOptions = {}) {
    this.market = market;
    this.http = options.http ?? new SamsungHttpClient({ timeoutMs: market.timeoutMs, ...options, allow: vtexAllowList(market.site), acceptLanguage: market.acceptLanguage });
    const now = options.now;
    this.#now = now ? () => now().getTime() : Date.now;
    this.#cache = new TtlCache(this.#now);
    this.#pageTtl = options.pageTtlMs ?? 10 * 60_000;
    this.#liveTtl = options.liveTtlMs ?? 60_000;
    this.#productsTtl = options.productsTtlMs ?? 6 * 3600_000;
    this.#maxSitemaps = options.maxSitemaps;
  }

  get site(): VtexSite {
    return this.market.site;
  }

  protected cached<T>(layer: CacheLayer, key: string, ttl: "page" | "live" | "products", load: () => Promise<T>, signal?: AbortSignal): Promise<T> {
    const ms = ttl === "page" ? this.#pageTtl : ttl === "live" ? this.#liveTtl : this.#productsTtl;
    const { hit, value } = this.#cache.get(`${layer}:${key}`, ms, load, (e) => e instanceof SamsungLookupError, signal);
    this.http.observe?.({ type: "cache", layer, key, hit });
    return value;
  }

  products(signal?: AbortSignal): Promise<VtexProductIndex> {
    return this.cached("sitemap", "products", "products", () => crawlProducts(this.http, this.site, this.#maxSitemaps ? { maxSitemaps: this.#maxSitemaps } : {}), signal);
  }

  /** Products by name words (Portuguese, or the market's aliases) or by model-code prefix (SM-F776); `note` explains an empty result. */
  async search(query: string, opts: { limit?: number; signal?: AbortSignal } = {}): Promise<VtexSearch> {
    const index = await this.products(opts.signal);
    return searchProducts(this.site, index, query, {
      aliases: this.market.aliases,
      ...(opts.limit ? { limit: opts.limit } : {}),
      lookupModelCode: async (code) => {
        const found = await this.cached("live", `refid:${code}`, "live", () => getCatalogProductByModelCode(this.http, this.site, code), opts.signal);
        return found.value ? { linkText: found.value.linkText, productName: found.value.productName } : undefined;
      },
    });
  }

  /**
   * One product: its SKUs (all, or those matching `filter`) with catalog prices and stock, plus the PDP's general
   * Troca Smart notice when the page carries one. A linkText the sitemap does not list is `unknown_family`.
   */
  async getProduct(ref: { family: string }, opts: { signal?: AbortSignal; filter?: VtexSkuFilter } = {}): Promise<VtexProduct> {
    const family = ref.family;
    const index = await this.products(opts.signal);
    const listed = index.products.find((p) => p.linkText === family);
    if (!listed) {
      const near = index.products.filter((p) => p.linkText.startsWith(family.split("-").slice(0, 2).join("-"))).map((p) => p.linkText).slice(0, 5);
      throw new SamsungLookupError("unknown_family", `No product ${family} in the ${this.site.shopRoot} sitemap`, near);
    }
    const page = await this.cached("page", listed.url, "page", () => this.#productPage(listed.url), opts.signal);
    const catalog = await this.cached("live", `product:${page.productId}`, "live", () => this.#catalog(page.productId), opts.signal);
    const all = catalog.value.items.map(sku);
    const products = opts.filter ? filterSkus(all, opts.filter, family) : all;
    const out: VtexProduct = {
      siteCode: this.site.siteCode,
      family,
      productId: page.productId,
      name: catalog.value.productName,
      url: listed.url,
      currency: "BRL",
      priceTaxIncluded: true,
      products,
      ...(products.length < all.length ? { skuCount: all.length } : {}),
      ...(page.tradeIn ? { tradeIn: page.tradeIn } : {}),
      fetchedAt: new Date(page.fetchedAt).toISOString(),
      catalogFetchedAt: new Date(catalog.fetchedAt).toISOString(),
    };
    return out;
  }

  /** The PDP page: its VTEX productId (from the `__RUNTIME__` Product key) and the Troca Smart max value, when present. */
  async #productPage(url: string): Promise<{ productId: string; tradeIn?: VtexTradeIn; fetchedAt: number }> {
    const parts = url.split("/").filter(Boolean);
    const linkText = parts[parts.length - 2]!;
    const { value, fetchedAt } = await this.http.fetched(url, undefined, "text/html,application/xhtml+xml");
    const id = new RegExp(`"Product:${escapeRegExp(linkText)}"\\s*:\\s*\\{[^}]{0,400}?"productId"\\s*:\\s*"(\\d+)"`).exec(value)?.[1];
    if (!id) throw new SamsungLookupError("no_data", `No VTEX productId in the PDP page ${url}`, []);
    const max = /"trocafoneMaxValue"\s*:\s*"(\d+)"/.exec(value)?.[1];
    return {
      productId: id,
      ...(max ? { tradeIn: { program: "Troca Smart", maxValue: Number(max), currency: "BRL" } } : {}),
      fetchedAt,
    };
  }

  /** Catalog product for `productId`, cached for the live TTL. */
  async #catalog(productId: string): Promise<Fetched<VtexCatalogProduct>> {
    const { value, fetchedAt } = await getCatalogProduct(this.http, this.site, productId);
    if (!value) throw new SamsungLookupError("no_data", `VTEX catalog has no product ${productId}`, []);
    return { value, fetchedAt };
  }
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function sku(item: VtexCatalogProduct["items"][number]): VtexSku {
  const offer: VtexOffer = item.offer;
  // VTEX omits the Cor variation for exclusive colours (Verde Menta has no Cor value, only its name); the item name
  // is the colour then. The Memória variation names the storage.
  const color = item.variations.Cor?.[0] ?? item.name;
  return {
    itemId: item.itemId,
    modelCode: item.modelCode,
    name: item.name,
    ...(item.ean ? { ean: item.ean } : {}),
    ...(color ? { color } : {}),
    ...(item.variations["Memória"]?.[0] ? { storage: item.variations["Memória"][0] } : {}),
    price: offer.price,
    listPrice: offer.listPrice,
    availableQuantity: offer.availableQuantity,
    isAvailable: offer.isAvailable,
    ...(offer.pixPrice !== undefined ? { pixPrice: offer.pixPrice } : {}),
    ...(offer.installments ? { installments: { count: offer.installments.count, value: offer.installments.value } } : {}),
  };
}

const fold = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[\s|｜/・,.-]+/g, "");

function filterSkus(all: VtexSku[], filter: VtexSkuFilter, family: string): VtexSku[] {
  let out = all;
  const code = filter.sku && fold(filter.sku);
  if (code) {
    out = out.filter((p) => fold(p.modelCode).startsWith(code));
    if (!out.length) throw new SamsungLookupError("unknown_sku", `No SKU of ${family} has a model code starting with ${filter.sku}`, all.map((p) => p.modelCode).slice(0, 12));
  }
  const want = filter.color && fold(filter.color);
  if (want) {
    const kept = out.filter((p) => [p.color, p.name].filter(Boolean).some((n) => fold(n!).includes(want)));
    if (!kept.length) {
      const values = [...new Set(all.map((p) => p.color).filter((c): c is string => !!c))];
      throw new SamsungLookupError("unknown_sku", `No SKU of ${family}${filter.sku ? ` ${filter.sku}` : ""} has color "${filter.color}"; didYouMean lists the product's colors`, values);
    }
    out = kept;
  }
  return out;
}

export { getCatalogProduct, type VtexCatalogProduct };
