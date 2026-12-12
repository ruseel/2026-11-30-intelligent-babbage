/**
 * The read path every Samsung Shop storefront shares: find a product in the shop sitemap, read its per-variant page
 * for the schema.org Product JSON-LD (price, currency, availability, SKU) and the price block (Was/Save/Now,
 * cashback, trade-in maximum, Humm finance plans, colour and memory selectors). Fields keep the page's own names;
 * markets add their own extras on top.
 */
import { SamsungHttpClient, type SamsungApiOptions } from "../../core/http.ts";
import { SamsungLookupError } from "../../core/errors.ts";
import { TtlCache, type Fetched } from "../../core/ttl-cache.ts";
import type { CacheLayer } from "../../core/observe.ts";
import { crawlProducts, productPageUrl, searchProducts, type ShopProductIndex, type ShopSearch } from "./products.ts";
import { shopAllowList, type ShopSite } from "./site.ts";

/** What one market adds to the shared service: its site, page language, search aliases and page timeout. */
export type ShopMarket = {
  site: ShopSite;
  /** Prices are EUR consumer prices including VAT (23 % in Ireland). Always true for Shop. */
  priceTaxIncluded: true;
  acceptLanguage: string;
  /** Local model words mapped to slug words, e.g. earbuds → buds. */
  aliases: Readonly<Record<string, string>>;
  /** Default per-request timeout. PDP pages are 0.35–0.5 MB and can take 40 s. */
  timeoutMs: number;
};

export type ShopServiceOptions = SamsungApiOptions & {
  /** Shared client; built from the market's allow-list when absent. */
  http?: SamsungHttpClient;
  /** TTL for PDP pages. Default 10 min. */
  pageTtlMs?: number;
  /** TTL for the crawled product list. Default 6 h. */
  productsTtlMs?: number;
  maxSitemaps?: number;
};

/** One SKU: the page is one colour × one storage variant, so a product has exactly one SKU. */
export type ShopSku = {
  modelCode: string;
  name: string;
  /** Colour name from the page's Colour selector (e.g. "Mint", "Awesome Navy"), when the page carries one. */
  color?: string;
  /** Storage from the page's Select Memory selector (e.g. "256GB", "128 GB"), when the page carries one. */
  storage?: string;
  /** The price the store charges (schema.org price; the "Now" price when a promotion runs). */
  price: number;
  /** The "Was" price when the page carries one, else the price. */
  listPrice: number;
  /** "Save €X" amount when the page carries one. */
  save?: number;
  /** "Claim €N Cashback" amount when the page carries one (claimed off-site after purchase, not a discount). */
  cashback?: number;
  /** The page's "After Cashback" price when it carries one. */
  cashbackPrice?: number;
  isAvailable: boolean;
  /** Longest 0 % APR finance plan (Humm). */
  installments?: { count: number; value: number };
};

/** The page's general trade-in notice: a maximum, not a quote for a device. */
export type ShopTradeIn = { program: "Trade-in"; maxValue: number; currency: "EUR" };

/** A sibling variant from the page's Colour / Select Memory selector. Colours carry no price or stock in the selector. */
export type ShopVariant = { name: string; url: string; price?: number; inStock?: boolean };

export type ShopProduct = {
  siteCode: string;
  /** Product slug, e.g. galaxy-z-flip8-mint-256gb (one product per colour × storage variant). */
  family: string;
  name: string;
  url: string;
  currency: "EUR";
  /** Whether prices include tax: true, VAT is included in the EUR price. */
  priceTaxIncluded: true;
  products: ShopSku[];
  /** Colour options for this storage, from the page's Colour selector (current colour first). */
  colors?: ShopVariant[];
  /** Memory options for this colour, from the page's Select Memory selector (current storage first). */
  storages?: ShopVariant[];
  /** The page's general trade-in notice, when the page carries one. */
  tradeIn?: ShopTradeIn;
  /** When the PDP page was fetched (ISO). */
  fetchedAt: string;
};

const euro = (s: string): number => Number(s.replace(/,/g, ""));

function jsonLdProduct(html: string): { name?: string; offers?: { price?: string | number; priceCurrency?: string; availability?: string }; sku?: string | string[] } | undefined {
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1]!) as { "@type"?: unknown };
      if (j["@type"] === "Product") return j as never;
    } catch {}
  }
  return undefined;
}

/** The page's own fields, without fetchedAt. Throws no_data when the page carries no Product JSON-LD. */
export function parseShopPage(html: string, url: string, siteCode: string): Omit<ShopProduct, "fetchedAt"> {
  const ld = jsonLdProduct(html);
  if (!ld?.offers?.price) throw new SamsungLookupError("no_data", `No Product JSON-LD with a price in the shop page ${url}`, []);
  const price = Number(ld.offers.price);
  if (!Number.isFinite(price)) throw new SamsungLookupError("no_data", `Product JSON-LD price is not a number in the shop page ${url}`, []);
  const sku = Array.isArray(ld.sku) ? ld.sku[0] : ld.sku;
  if (typeof sku !== "string" || !sku) throw new SamsungLookupError("no_data", `Product JSON-LD has no SKU in the shop page ${url}`, []);
  const name = typeof ld.name === "string" && ld.name ? ld.name : url.split("/").filter(Boolean).pop()!;
  const availability = typeof ld.offers.availability === "string" ? ld.offers.availability.split("/").pop() : undefined;
  const old = /id="product-price-old"[\s\S]{0,300}?€([\d,]+\.\d{2})/.exec(html)?.[1];
  const save = /Save <span class="saveVal">€([\d,]+\.\d{2})</.exec(html)?.[1];
  const cashback = /Claim €([\d,]+) Cashback/.exec(html)?.[1];
  const cashbackPrice = /id="product-price-cashback"[^>]*>€([\d,]+\.\d{2})</.exec(html)?.[1];
  const tradeInMax = /Get up to\s*<span>€([\d,]+\.\d{2})<\/span>\s*off when you trade in/.exec(html)?.[1];
  const installments = [...html.matchAll(/financePerMonth"><strong>€([\d,]+\.\d{2})<\/strong>[\s\S]{0,300}?for (\d+) Months 0% APR/g)]
    .map((m) => ({ count: Number(m[2]), value: euro(m[1]!) }))
    .sort((a, b) => b.count - a.count)[0];
  const colors = parseColors(html, url);
  const storages = parseStorages(html, url);
  const color = colors[0]?.name;
  const storage = storages[0]?.name ?? /(\d+)\s*(GB|TB)\s*$/.exec(name)?.[0];
  return {
    siteCode,
    family: url.split("/").filter(Boolean).pop()!,
    name,
    url,
    currency: "EUR",
    priceTaxIncluded: true,
    products: [
      {
        modelCode: sku,
        name,
        ...(color ? { color } : {}),
        ...(storage ? { storage } : {}),
        price,
        listPrice: old ? euro(old) : price,
        ...(save ? { save: euro(save) } : {}),
        ...(cashback ? { cashback: Number(cashback.replace(/,/g, "")) } : {}),
        ...(cashbackPrice ? { cashbackPrice: euro(cashbackPrice) } : {}),
        isAvailable: availability === "InStock",
        ...(installments ? { installments } : {}),
      },
    ],
    ...(colors.length ? { colors } : {}),
    ...(storages.length ? { storages } : {}),
    ...(tradeInMax ? { tradeIn: { program: "Trade-in", maxValue: euro(tradeInMax), currency: "EUR" } } : {}),
  };
}

/** The block from `start` to the next selector block (or the trade-in widget / add-to-cart area). */
function selectorBlock(html: string, start: string): string {
  const i = html.indexOf(start);
  if (i < 0) return "";
  const rest = html.slice(i);
  const ends = ["radioBox2", "w-product-trade", "w-product-buttons", "trade-in-discount"].map((m) => rest.indexOf(m, start.length)).filter((x) => x > 0);
  return rest.slice(0, ends.length ? Math.min(...ends) : rest.length);
}

/** Colour options for this storage: the current colour first, then the linked siblings. */
function parseColors(html: string, url: string): ShopVariant[] {
  const current = /<span class="title">Colour:<\/span>\s*<span class="value">([^<]+)<\/span>/.exec(html)?.[1]?.trim();
  if (!current) return [];
  const block = selectorBlock(html, "Colour:");
  const out: ShopVariant[] = [];
  for (const m of block.matchAll(/(?:<a\s+href="([^"]+)">\s*)?<div class="containerBlock ([^"]*)" title="[^"]*">[\s\S]{0,900}?<div class="val2">\s*([^<]+?)\s*(?:<span class="color_price">\(€([\d,]+\.\d{2})\)<\/span>)?\s*<\/div>/g)) {
    const name = m[3]!.trim();
    if (out.some((v) => v.name === name)) continue;
    const cls = m[2]!;
    out.push({
      name,
      url: m[1] ?? url,
      ...(m[4] ? { price: euro(m[4]) } : {}),
      ...(cls.includes("in-stock") ? { inStock: true } : cls.includes("out-stock") ? { inStock: false } : {}),
    });
  }
  if (!out.some((v) => v.name === current)) out.unshift({ name: current, url });
  else out.sort((a, b) => (a.name === current ? -1 : b.name === current ? 1 : 0));
  return out;
}

/** Memory options for this colour: the current storage first, then the linked siblings, with price and stock. */
function parseStorages(html: string, url: string): ShopVariant[] {
  const current = /<span class="title">Select Memory:<\/span>\s*<span class="value">([^<]+)<\/span>/.exec(html)?.[1]?.trim();
  if (!current) return [];
  const block = selectorBlock(html, "Select Memory:");
  const out: ShopVariant[] = [];
  for (const m of block.matchAll(/(?:<a\s+href="([^"]+)">\s*)?<div class="containerBlock ([^"]*)" title="[^"]*">\s*<div class="val1">([^<]+)<\/div>\s*<div class="val2">\s*€([\d,]+\.\d{2})\s*<\/div>/g)) {
    const name = m[3]!.trim();
    if (!/^\d+\s*(GB|TB)$/i.test(name)) continue; // the model option (val1 "Galaxy Z Flip8") is not a storage
    if (out.some((v) => v.name === name)) continue;
    const cls = m[2]!;
    out.push({ name, url: m[1] ?? url, price: euro(m[4]!), ...(cls.includes("in-stock") ? { inStock: true } : cls.includes("out-stock") ? { inStock: false } : {}) });
  }
  if (!out.some((v) => v.name === current)) out.unshift({ name: current, url });
  else out.sort((a, b) => (a.name === current ? -1 : b.name === current ? 1 : 0));
  return out;
}

export class ShopService {
  readonly http: SamsungHttpClient;
  readonly market: ShopMarket;
  readonly #cache: TtlCache;
  readonly #now: () => number;
  readonly #pageTtl: number;
  readonly #productsTtl: number;
  readonly #maxSitemaps: number | undefined;

  constructor(market: ShopMarket, options: ShopServiceOptions = {}) {
    this.market = market;
    this.http = options.http ?? new SamsungHttpClient({ timeoutMs: market.timeoutMs, ...options, allow: shopAllowList(market.site), acceptLanguage: market.acceptLanguage });
    const now = options.now;
    this.#now = now ? () => now().getTime() : Date.now;
    this.#cache = new TtlCache(this.#now);
    this.#pageTtl = options.pageTtlMs ?? 10 * 60_000;
    this.#productsTtl = options.productsTtlMs ?? 6 * 3600_000;
    this.#maxSitemaps = options.maxSitemaps;
  }

  get site(): ShopSite {
    return this.market.site;
  }

  protected cached<T>(layer: CacheLayer, key: string, ttl: "page" | "products", load: () => Promise<T>, signal?: AbortSignal): Promise<T> {
    const ms = ttl === "page" ? this.#pageTtl : this.#productsTtl;
    const { hit, value } = this.#cache.get(`${layer}:${key}`, ms, load, (e) => e instanceof SamsungLookupError, signal);
    this.http.observe?.({ type: "cache", layer, key, hit });
    return value;
  }

  products(signal?: AbortSignal): Promise<ShopProductIndex> {
    return this.cached("sitemap", "products", "products", () => crawlProducts(this.http, this.site, this.#maxSitemaps ? { maxSitemaps: this.#maxSitemaps } : {}), signal);
  }

  /** Products by name words (English, or the market's aliases). `note` explains an empty result. */
  async search(query: string, opts: { limit?: number; signal?: AbortSignal } = {}): Promise<ShopSearch> {
    const index = await this.products(opts.signal);
    return searchProducts(this.site, index, query, {
      aliases: this.market.aliases,
      ...(opts.limit ? { limit: opts.limit } : {}),
    });
  }

  /**
   * One product: its single SKU with the page's price, stock, cashback and trade-in maximum, plus the colour and
   * memory options of its selectors. A slug the sitemap does not list is `unknown_family`.
   */
  async getProduct(ref: { family: string }, opts: { signal?: AbortSignal } = {}): Promise<ShopProduct> {
    const family = ref.family;
    const index = await this.products(opts.signal);
    const listed = index.products.find((p) => p.slug === family);
    if (!listed) {
      const near = index.products.filter((p) => p.slug.startsWith(family.split("-").slice(0, 2).join("-"))).map((p) => p.slug).slice(0, 5);
      throw new SamsungLookupError("unknown_family", `No product ${family} in the ${this.site.shopRoot} sitemap`, near);
    }
    const { product, fetchedAt } = await this.cached("page", listed.url, "page", () => this.#productPage(listed.url), opts.signal);
    return { ...product, fetchedAt: new Date(fetchedAt).toISOString() };
  }

  /** The product page, parsed. */
  async #productPage(url: string): Promise<{ product: Omit<ShopProduct, "fetchedAt">; fetchedAt: number }> {
    const { value, fetchedAt } = await this.http.fetched(url, undefined, "text/html,application/xhtml+xml");
    return { product: parseShopPage(value, url, this.site.siteCode), fetchedAt };
  }
}
