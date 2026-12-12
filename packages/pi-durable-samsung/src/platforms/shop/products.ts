/**
 * The shop's product list, from its sitemap tree (`/sitemap.xml` → `xmlsitemap/products1`, `xmlsitemap/products2`),
 * and keyword search over it. One product per variant (galaxy-z-flip8-mint-256gb is one colour × one storage);
 * accessories (cases, films) are products too and stay in the index. Scoring reuses the AEM slug scorer: a query
 * word matches a slug word exactly or as its stem before a model number (flip → flip8), model numbers must match
 * exactly, and a variant word (fe, ultra, plus) the slug lacks rules it out.
 */
import type { SamsungHttpClient } from "../../core/http.ts";
import { familyName, modelCodeQuery, parseSitemap, queryTokens, scoreWords } from "../aem-toko/families.ts";
import type { ShopSite } from "./site.ts";

/** One shop product as the sitemap lists it: its slug is the family the service and tools use. */
export type ShopProductRef = { slug: string; name: string; url: string };
export type ShopProductIndex = { products: ShopProductRef[] };
export type ShopProductHit = ShopProductRef & { score: number; modelCodes?: string[] };
/** Search hits, best first. With no hit, `note` says why and `didYouMean` lists slugs that share some words. */
export type ShopSearch = { hits: ShopProductHit[]; note?: string; didYouMean?: string[] };

export function productPageUrl(site: ShopSite, slug: string): string {
  return `${site.shopRoot}${slug}`;
}

/** Product sitemaps only (`xmlsitemap/products<N>`); categories, pages, other and blog maps are skipped. */
const PRODUCT_SITEMAP = /\/xmlsitemap\/products\d+$/;

export function productIndex(site: ShopSite, urls: Iterable<string>): ShopProductIndex {
  const products = new Map<string, ShopProductRef>();
  for (const url of urls) {
    const m = new RegExp(`^${escapeRegExp(site.shopRoot)}([a-z0-9][a-z0-9-]*)$`).exec(url);
    if (!m) continue;
    const slug = m[1]!;
    products.set(slug, { slug, name: familyName(slug), url: `${site.shopRoot}${slug}` });
  }
  return { products: [...products.values()].sort((a, b) => a.slug.localeCompare(b.slug)) };
}

/** Walks the sitemap tree from `${shopRoot}sitemap.xml` and reads the product sitemaps only. */
export async function crawlProducts(http: SamsungHttpClient, site: ShopSite, opts: { maxSitemaps?: number; signal?: AbortSignal } = {}): Promise<ShopProductIndex> {
  const urls: string[] = [];
  const queue = [`${site.shopRoot}sitemap.xml`];
  const seen = new Set(queue);
  let fetched = 0;
  while (queue.length && fetched++ < (opts.maxSitemaps ?? 6)) {
    const { index, locs } = parseSitemap(await http.text(queue.shift()!, opts.signal, "application/xml"));
    for (const loc of locs) {
      if (!index) urls.push(loc);
      else if (loc.startsWith(site.shopRoot) && PRODUCT_SITEMAP.test(loc) && !seen.has(loc)) (seen.add(loc), queue.push(loc));
    }
  }
  return productIndex(site, urls);
}

/** Products sharing the most query words (a token matches a slug word, or its stem before a model number: flip9 ~ flip8). */
function nearProducts(index: ShopProductIndex, tokens: readonly string[]): string[] {
  const stem = (w: string) => w.replace(/\d+$/, "");
  const scored = index.products
    .map((p) => ({ slug: p.slug, n: tokens.reduce((sum, t) => sum + (p.slug.split("-").some((w) => w === t || (stem(w) === stem(t) && stem(t).length >= 3)) ? 1 : 0), 0) }))
    .filter((x) => x.n > 0);
  return scored.sort((a, b) => b.n - a.n || a.slug.length - b.slug.length || b.slug.localeCompare(a.slug, "en", { numeric: true })).slice(0, 5).map((x) => x.slug);
}

/**
 * Keyword match over product slugs (see `scoreWords`). A model-code query (SM-F776…) cannot be answered from the
 * sitemap: it lists product pages without model codes, and the shop has no catalog API to resolve one — search by
 * model name instead; get_product lists the SKU code of a product.
 */
export async function searchProducts(
  site: ShopSite,
  index: ShopProductIndex,
  query: string,
  opts: { limit?: number; aliases?: Readonly<Record<string, string>> } = {},
): Promise<ShopSearch> {
  const limit = opts.limit ?? 8;
  const code = modelCodeQuery(query);
  if (code) {
    return { hits: [], note: `No shop product can be found by the model code ${code}: the ${site.shopRoot} sitemap lists product pages without model codes, and the shop has no catalog API. Search by model name (e.g. galaxy z flip8); get_product lists the SKU code of a product.` };
  }
  const tokens = queryTokens(query, opts.aliases ?? {});
  if (!tokens.length) return { hits: [], note: `"${query}" has no model words this store's product slugs use. Use a Galaxy model name (galaxy z flip8, s26 ultra) or a model code (SM-F776); samsung.com sells Samsung products only.` };
  const hits: ShopProductHit[] = [];
  for (const p of index.products) {
    const score = scoreWords(tokens, p.slug.split("-"));
    if (score !== undefined) hits.push({ ...p, score });
  }
  hits.sort((a, b) => b.score - a.score || a.slug.length - b.slug.length);
  if (hits.length) return { hits: hits.slice(0, limit) };
  const didYouMean = nearProducts(index, tokens).slice(0, 5);
  return { hits: [], note: `No ${site.shopRoot} product matches every model word of "${query}"${didYouMean.length ? "; didYouMean lists products that share some of them" : ""}.`, ...(didYouMean.length ? { didYouMean } : {}) };
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
