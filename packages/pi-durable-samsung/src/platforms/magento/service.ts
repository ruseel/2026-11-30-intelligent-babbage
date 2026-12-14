/**
 * The read path every Magento storefront shares: find a product in the shop's smartphone category pages, read its
 * PDP page for the price/stock/installment/colour facts. There is no catalog API: the PDP HTML is the live source,
 * and the category listing is the index (10 phones in the Ecuador view). Fields keep the PDP's own names
 * (finalPrice, oldPrice, "Hasta N cuotas sin intereses de US$ X").
 */
import { SamsungHttpClient, type SamsungApiOptions } from "../../core/http.ts";
import { SamsungLookupError } from "../../core/errors.ts";
import { TtlCache, type Fetched } from "../../core/ttl-cache.ts";
import type { CacheLayer } from "../../core/observe.ts";
import { magentoAllowList, type MagentoSite } from "./site.ts";
import { parseListingItems, parsePdp, parseTradeIn, findTradeIn, productIndex, productPageUrl, searchProducts, storageOf, type MagentoPdp, type MagentoProductIndex, type MagentoSearch, type TradeInEntry } from "./products.ts";

/** What one market adds to the shared service: its site, page language, search aliases and page timeout. */
export type MagentoMarket = {
  site: MagentoSite;
  /** Currency of the storefront's prices (USD in Latin America). */
  currency: "USD" | "PYG";
  /** Prices are consumer prices with local taxes embedded (IVA included at the current rate, per the shop's
   *  condiciones-de-compra). Always true for Magento. */
  priceTaxIncluded: true;
  /** The trade-in program whose general notice the shop carries (Eco Canje in Latin America). */
  tradeInProgram: "Eco Canje" | null;
  acceptLanguage: string;
  /** Local model words mapped to slug words, e.g. plus → 512gb (the S26+ slug has no 'plus' word). */
  aliases: Readonly<Record<string, string>>;
  /** Default per-request timeout. PDP pages are 0.2–0.4 MB and can take 40 s. */
  timeoutMs: number;
};

export type MagentoServiceOptions = SamsungApiOptions & {
  /** Shared client; built from the market's allow-list when absent. */
  http?: SamsungHttpClient;
  /** TTL for PDP pages. Default 10 min. */
  pageTtlMs?: number;
  /** TTL for catalogsearch price/stock. Default 60 s. */
  liveTtlMs?: number;
  /** TTL for the crawled product list. Default 6 h. */
  productsTtlMs?: number;
};

/** One SKU (Magento configurable product): the listed model code is the default colour's SKU. */
export type MagentoSku = {
  itemId: string;
  modelCode: string;
  name: string;
  /** Colour of the listed SKU (the default colour), e.g. "Black" / "Graphite". */
  color?: string;
  /** Storage, e.g. "512 GB". */
  storage?: string;
  /** Final (promotion) price, what the store charges. */
  price: number;
  /** "Precio habitual" list price. */
  listPrice: number;
  availableQuantity: number;
  isAvailable: boolean;
  /** Longest interest-free installment plan (up to 15x in Ecuador). */
  installments?: { count: number; value: number };
};

/** The shop's Eco Canje trade-in table on a PDP: the program name and how many devices the table lists. */
export type MagentoProductTradeIn = { program: string; deviceCount?: number };

/** One old device's trade-in quote for one new phone, from the PDP's Rapicart table. */
export type MagentoTradeInQuote = {
  siteCode: string;
  family: string;
  productId: string;
  url: string;
  /** Old device, as the table names it, e.g. "Galaxy S24 ULTRA 256 GB". */
  device: string;
  brand: string;
  /** The old device's trade-in value in USD. */
  priceTradeIn: number;
  /** The extra bonus for this new phone in USD (varies by new phone and old-device tier). */
  uniqueBonus: number;
  currency: "USD" | "PYG";
  fetchedAt: string;
};

export type MagentoProduct = {
  siteCode: string;
  /** Product linkText, e.g. galaxy-s26-5g-512gb-ec (one product per storage variant). */
  family: string;
  productId: string;
  name: string;
  url: string;
  currency: "USD" | "PYG";
  /** Whether prices include tax: true, IVA is embedded in the price. */
  priceTaxIncluded: true;
  products: MagentoSku[];
  /** Colour names as the store's swatch config spells them (some carry a trailing dot, e.g. "Graphite."). */
  colors: string[];
  /** SKUs on the product, when a filter left out some. */
  skuCount?: number;
  /** The shop's general Eco Canje notice. Never a quote for a device. */
  tradeIn?: MagentoProductTradeIn;
  /** When the PDP page was fetched (ISO). */
  fetchedAt: string;
  /** When the category listing sent the price (ISO). */
  catalogFetchedAt?: string;
};

/** Narrows products[] to the SKU asked for. Matching ignores case and spaces. */
export type MagentoSkuFilter = {
  /** A modelCode or its prefix. */
  sku?: string;
  /** Part of a colour name (Black, graphite, pink). */
  color?: string;
};

/** One SKU page, as getSkuPage returns it: the PDP's price/stock for one model code. */
export type MagentoSkuPage = {
  siteCode: string;
  category: string;
  modelCode: string;
  url: string;
  name: string;
  colors: string[];
  offers: { price: number; priceCurrency: "USD" | "PYG"; availability: "InStock" | "OutOfStock" };
  installments?: { count: number; value: number };
  fetchedAt: string;
};

export class MagentoService {
  readonly http: SamsungHttpClient;
  readonly market: MagentoMarket;
  readonly #cache: TtlCache;
  readonly #now: () => number;
  readonly #pageTtl: number;
  readonly #liveTtl: number;
  readonly #productsTtl: number;

  constructor(market: MagentoMarket, options: MagentoServiceOptions = {}) {
    this.market = market;
    this.http = options.http ?? new SamsungHttpClient({ timeoutMs: market.timeoutMs, ...options, allow: magentoAllowList(market.site), acceptLanguage: market.acceptLanguage });
    const now = options.now;
    this.#now = now ? () => now().getTime() : Date.now;
    this.#cache = new TtlCache(this.#now);
    this.#pageTtl = options.pageTtlMs ?? 10 * 60_000;
    this.#liveTtl = options.liveTtlMs ?? 60_000;
    this.#productsTtl = options.productsTtlMs ?? 6 * 3600_000;
  }

  get site(): MagentoSite {
    return this.market.site;
  }

  protected cached<T>(layer: CacheLayer, key: string, ttl: "page" | "live" | "products", load: () => Promise<T>, signal?: AbortSignal): Promise<T> {
    const ms = ttl === "page" ? this.#pageTtl : ttl === "live" ? this.#liveTtl : this.#productsTtl;
    const { hit, value } = this.#cache.get(`${layer}:${key}`, ms, load, (e) => e instanceof SamsungLookupError, signal);
    this.http.observe?.({ type: "cache", layer, key, hit });
    return value;
  }

  /** The shop's listing page (Ecuador smartphones category; Paraguay shop home, phones only). */
  products(signal?: AbortSignal): Promise<MagentoProductIndex> {
    return this.cached("sitemap", "products", "products", async () => {
      const url = `${this.site.shopRoot}${this.site.indexPath}`;
      const { value } = await this.http.fetched(url, signal, "text/html,application/xhtml+xml");
      const items = parseListingItems(value, this.site);
      return productIndex(this.site.indexPhonesOnly ? items.filter((p) => /^galaxy-(?:s\d|z-?|a\d)/.test(p.linkText)) : items);
    }, signal);
  }

  /** Products by name words (Spanish, or the market's aliases) or by model-code prefix (SM-F776); `note` explains an empty result. */
  async search(query: string, opts: { limit?: number; signal?: AbortSignal } = {}): Promise<MagentoSearch> {
    const index = await this.products(opts.signal);
    return searchProducts(this.site, index, query, {
      aliases: this.market.aliases,
      ...(opts.limit ? { limit: opts.limit } : {}),
      lookupModelCode: async (code) => {
        const found = await this.cached("live", `refid:${code}`, "live", () => this.#lookupModelCode(code), opts.signal);
        return found ?? undefined;
      },
    });
  }

  async #lookupModelCode(code: string): Promise<{ linkText: string; productName: string } | null> {
    const url = `${this.site.shopRoot}catalogsearch/result/?q=${encodeURIComponent(code)}`;
    const { value } = await this.http.fetched(url, undefined, "text/html,application/xhtml+xml");
    const item = parseListingItems(value, this.site).find((p) => p.modelCode === code);
    return item ? { linkText: item.linkText, productName: item.name } : null;
  }

  /**
   * One product: its listed SKU with PDP prices and stock, plus the shop's general Eco Canje notice. A linkText the
   * category does not list is `unknown_family`. The PDP price is the live one; the listing price is kept as
   * catalogFetchedAt's source.
   */
  async getProduct(ref: { family: string }, opts: { signal?: AbortSignal; filter?: MagentoSkuFilter } = {}): Promise<MagentoProduct> {
    const family = ref.family;
    const index = await this.products(opts.signal);
    const listed = index.products.find((p) => p.linkText === family);
    if (!listed) {
      const near = index.products.filter((p) => p.linkText.startsWith(family.split("-").slice(0, 2).join("-"))).map((p) => p.linkText).slice(0, 5);
      throw new SamsungLookupError("unknown_family", `No product ${family} in the ${this.site.shopRoot} catalog`, near);
    }
    const page = await this.cached("page", listed.url, "page", () => this.#productPage(listed.url, listed.name), opts.signal);
    const all: MagentoSku[] = [
      {
        itemId: family,
        modelCode: page.value.modelCode,
        name: page.value.name,
        ...(page.value.defaultColor ? { color: page.value.defaultColor } : {}),
        ...(storageOf(listed.name) ? { storage: storageOf(listed.name) } : {}),
        price: page.value.price,
        listPrice: page.value.listPrice,
        availableQuantity: page.value.isAvailable ? 1 : 0,
        isAvailable: page.value.isAvailable,
        ...(page.value.installments ? { installments: page.value.installments } : {}),
      },
    ];
    const products = opts.filter ? filterSkus(all, opts.filter, page.value.colors, family) : all;
    const out: MagentoProduct = {
      siteCode: this.site.siteCode,
      family,
      productId: page.value.modelCode,
      name: page.value.name,
      url: listed.url,
      currency: this.market.currency,
      priceTaxIncluded: true,
      products,
      colors: page.value.colors,
      ...(products.length < all.length ? { skuCount: all.length } : {}),
      ...(this.market.tradeInProgram ? { tradeIn: { program: this.market.tradeInProgram, ...(page.tradeIn ? { deviceCount: page.tradeIn.length } : {}) } } : {}),
      fetchedAt: new Date(page.fetchedAt).toISOString(),
      catalogFetchedAt: new Date(page.fetchedAt).toISOString(),
    };
    return out;
  }

  /** The PDP page: its parsed price/stock/installment/colour facts and the Rapicart trade-in table, when present. */
  async #productPage(url: string, displayName: string): Promise<Fetched<MagentoPdp> & { tradeIn?: TradeInEntry[] }> {
    const { value, fetchedAt } = await this.http.fetched(url, undefined, "text/html,application/xhtml+xml");
    return { value: parsePdp(value, displayName), tradeIn: parseTradeIn(value), fetchedAt };
  }

  /**
   * One old device's trade-in quote for one new phone, from the new phone PDP's Rapicart table. A PDP without a
   * table (Flip8, Fold8, Fold8 Ultra, A27) is `no_data`; a device the table does not list is `unknown_sku` with
   * the closest listed models to retry with.
   */
  async getTradeIn(ref: { family: string; device: string }, opts: { signal?: AbortSignal } = {}): Promise<MagentoTradeInQuote> {
    if (this.site.tradeIn.kind === "none") throw new SamsungLookupError("no_data", `The ${this.site.shopRoot} store has no trade-in program: ${this.site.tradeIn.reason}`, []);
    const family = ref.family;
    const index = await this.products(opts.signal);
    const listed = index.products.find((p) => p.linkText === family);
    if (!listed) {
      const near = index.products.filter((p) => p.linkText.startsWith(family.split("-").slice(0, 2).join("-"))).map((p) => p.linkText).slice(0, 5);
      throw new SamsungLookupError("unknown_family", `No product ${family} in the ${this.site.shopRoot} catalog`, near);
    }
    const page = await this.cached("page", listed.url, "page", () => this.#productPage(listed.url, listed.name), opts.signal);
    if (!page.tradeIn) throw new SamsungLookupError("no_data", `The ${listed.name} PDP carries no trade-in table`, []);
    const entry = findTradeIn(page.tradeIn, ref.device);
    if (!entry) {
      const near = page.tradeIn.filter((e) => /samsung/i.test(e.brand)).map((e) => e.model).slice(0, 5);
      throw new SamsungLookupError("unknown_sku", `No trade-in device matching "${ref.device}" in the ${listed.name} table`, near);
    }
    return {
      siteCode: this.site.siteCode,
      family,
      productId: page.value.modelCode,
      url: listed.url,
      device: entry.model,
      brand: entry.brand,
      priceTradeIn: entry.priceTradeIn,
      uniqueBonus: entry.uniqueBonus,
      currency: this.market.currency,
      fetchedAt: new Date(page.fetchedAt).toISOString(),
    };
  }

  /**
   * One model code's PDP: the live price/stock for that SKU. A code the catalog does not know is `unknown_sku`
   * with the closest known codes to retry with.
   */
  async getSkuPage(modelCode: string, opts: { signal?: AbortSignal } = {}): Promise<MagentoSkuPage> {
    const index = await this.products(opts.signal);
    let ref = index.products.find((p) => p.modelCode === modelCode);
    if (!ref) {
      const found = await this.#lookupModelCode(modelCode);
      if (found) ref = index.products.find((p) => p.linkText === found.linkText) ?? { linkText: found.linkText, name: found.productName, url: productPageUrl(this.site, found.linkText), modelCode, price: 0 };
    }
    if (!ref) {
      const near = index.products.map((p) => p.modelCode).filter((c) => c.startsWith(modelCode.slice(0, 6))).slice(0, 5);
      throw new SamsungLookupError("unknown_sku", `No product with model code ${modelCode} in the ${this.site.shopRoot} catalog`, near);
    }
    const page = await this.cached("page", ref.url, "page", () => this.#productPage(ref.url, ref.name), opts.signal);
    return {
      siteCode: this.site.siteCode,
      category: "smartphones",
      modelCode,
      url: ref.url,
      name: page.value.name,
      colors: page.value.colors,
      offers: { price: page.value.price, priceCurrency: this.market.currency, availability: page.value.isAvailable ? "InStock" : "OutOfStock" },
      ...(page.value.installments ? { installments: page.value.installments } : {}),
      fetchedAt: new Date(page.fetchedAt).toISOString(),
    };
  }
}

function filterSkus(all: MagentoSku[], filter: MagentoSkuFilter, colors: string[], family: string): MagentoSku[] {
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, "");
  let out = all;
  if (filter.sku) out = out.filter((s) => s.modelCode.toUpperCase().startsWith(filter.sku!.toUpperCase()));
  if (filter.color) {
    const want = norm(filter.color);
    out = out.filter((s) => (s.color ? norm(s.color).includes(want) : colors.some((c) => norm(c).includes(want))));
  }
  if (!out.length) throw new SamsungLookupError("unknown_sku", `No SKU of ${family} matches the filter`, colors);
  return out;
}
