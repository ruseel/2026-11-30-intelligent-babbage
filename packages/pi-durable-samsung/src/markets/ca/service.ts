/**
 * Samsung Canada, English store (samsung.com/ca): AEM buy pages, per-SKU product pages and Toko Commerce
 * (api.shop.samsung.com). Prices are CAD before sales tax (`taxInfos` is empty; tax depends on the province).
 * Flagships (S26, S26 Ultra, Z Flip8, Z Fold8) have a family /buy/ page with BC_GROUP; Galaxy A and S FE phones are sold
 * from per-SKU pages only (no BC_GROUP), read here through their schema.org Product.
 * There is no trade-in price map: CA trade-in values are only served by Toko's servicesv2, which robots.txt disallows.
 */
import { SamsungApiError } from "../../core/http.ts";
import { SamsungLookupError } from "../../core/errors.ts";
import { AemTokoService, pickLive, type AemLive, type AemTokoMarket, type AemTokoServiceOptions } from "../../platforms/aem-toko/service.ts";
import { familyName, queryTokens, type AemSkuPage } from "../../platforms/aem-toko/families.ts";
import { parseSkuPage, type SkuPageOffer } from "../../platforms/aem-toko/sku-page.ts";
import { AEM_TOKO_SITES } from "../../platforms/aem-toko/site.ts";

/** English query words that differ from slug words. */
export const EN_CA_ALIASES: Readonly<Record<string, string>> = {
  tablet: "tab",
  earbuds: "buds",
};

export const CA_MARKET: AemTokoMarket = { site: AEM_TOKO_SITES.ca, acceptLanguage: "en-CA,en;q=0.9", aliases: EN_CA_ALIASES, timeoutMs: 45_000 };

export type CaSamsungServiceOptions = AemTokoServiceOptions;

/** A per-SKU page from the sitemap. `name` comes from the URL slug (model, colour, size), e.g. "Galaxy A57 5G Awesome Navy 8GB". */
export type CaSkuPageHit = { category: string; family?: string; modelCode: string; url: string; name: string; score: number };

/** One SKU from its own page: the page's schema.org Product, plus Toko's live fields when Toko knows the SKU. */
export type CaSkuPage = {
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

export class CaSamsungService extends AemTokoService {
  constructor(options: CaSamsungServiceOptions = {}) {
    super(CA_MARKET, options);
  }

  /** Per-SKU pages by name words (galaxy a57, s26 fe) or model-code prefix (SM-A576W), best match first. */
  async searchSkuPages(query: string, opts: { category?: string; limit?: number; signal?: AbortSignal } = {}): Promise<CaSkuPageHit[]> {
    const { skuPages } = await this.families(opts.signal);
    const seen = new Set<string>();
    // The sitemap and home page can list one SKU twice (also as …/buy/); keep its first page.
    const pages = skuPages.filter((p) => (!opts.category || p.category === opts.category) && !seen.has(p.modelCode) && seen.add(p.modelCode));
    const code = query.normalize("NFKC").trim().toUpperCase();
    const hits: CaSkuPageHit[] = [];
    if (/^SM-[A-Z0-9]{3,}/.test(code)) {
      for (const p of pages) if (p.modelCode.startsWith(code)) hits.push(hit(p, 100));
    } else {
      const tokens = queryTokens(query, this.market.aliases);
      if (!tokens.length) return [];
      const need = Math.max(1, Math.ceil(tokens.length / 2));
      const numeric = tokens.filter((t) => /[a-z]\d/.test(t));
      for (const p of pages) {
        const words = new Set(slugOf(p).split("-"));
        const matched = tokens.filter((t) => words.has(t)).length;
        if (matched >= need && numeric.every((t) => words.has(t))) hits.push(hit(p, matched * 10 - Math.min(9, words.size - matched)));
      }
    }
    return hits.sort((a, b) => b.score - a.score || a.modelCode.localeCompare(b.modelCode)).slice(0, opts.limit ?? 20);
  }

  /** One SKU's own page and its live Toko fields (unless `live` is false). */
  async getSkuPage(modelCode: string, opts: { live?: boolean; signal?: AbortSignal } = {}): Promise<CaSkuPage> {
    const code = modelCode.normalize("NFKC").trim().toUpperCase();
    const { skuPages } = await this.families(opts.signal);
    const page = skuPages.find((p) => p.modelCode === code);
    if (!page) {
      const near = skuPages.map((p) => p.modelCode).filter((c) => c.startsWith(code.slice(0, 8)));
      throw new SamsungLookupError("unknown_sku", `No product page for ${code} in the samsung.com/ca sitemap`, [...new Set(near)].slice(0, 8));
    }
    const loaded = await this.cached("page", page.url, "page", async () => {
      const { value, fetchedAt } = await this.http.fetched(page.url, opts.signal, "text/html,application/xhtml+xml");
      return { value: parseSkuPage(value, page.url), fetchedAt };
    });
    const out: CaSkuPage = {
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
      if (opts.signal?.aborted || !(e instanceof SamsungApiError)) throw e;
      out.liveError = e.message;
    }
    return out;
  }
}

const slugOf = (p: AemSkuPage) => p.url.split("/").filter(Boolean).pop()!;

function hit(p: AemSkuPage, score: number): CaSkuPageHit {
  const slug = slugOf(p).replace(/-sm-[a-z0-9]+$/, "");
  return { category: p.category, ...(p.family ? { family: p.family } : {}), modelCode: p.modelCode, url: p.url, name: familyName(slug), score };
}
