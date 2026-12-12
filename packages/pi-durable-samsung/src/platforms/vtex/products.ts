/**
 * The shop's product list, from its sitemap tree (`/sitemap.xml` → `product-*.xml`), and keyword search over it.
 * One product per storage variant (galaxy-z-flip8 is 256 GB, galaxy-z-flip8-512gb is 512 GB); bundle products
 * (`…-mais-…`, a phone plus another item) are not products of their own and are left out of the index. Scoring reuses
 * the AEM slug scorer: a query word matches a slug word exactly or as its stem before a model number (flip → flip8),
 * model numbers must match exactly, and a variant word (fe, ultra, plus) the slug lacks rules it out.
 */
import type { SamsungHttpClient } from "../../core/http.ts";
import { familyName, modelCodeQuery, parseSitemap, queryTokens, scoreWords } from "../aem-toko/families.ts";
import type { VtexSite } from "./site.ts";

/** One VTEX product as the sitemap lists it: its linkText is the family slug the service and tools use. */
export type VtexProductRef = { linkText: string; name: string; url: string };
export type VtexProductIndex = { products: VtexProductRef[] };
export type VtexProductHit = VtexProductRef & { score: number; modelCodes?: string[] };
/** Search hits, best first. With no hit, `note` says why and `didYouMean` lists linkTexts that share some words. */
export type VtexSearch = { hits: VtexProductHit[]; note?: string; didYouMean?: string[] };

export function productPageUrl(site: VtexSite, linkText: string): string {
  return `${site.shopRoot}${linkText}/p`;
}

/** Bundle products (a phone plus another item, `…-mais-…`) are not products of their own. */
export function productIndex(urls: Iterable<string>, site: VtexSite): VtexProductIndex {
  const products = new Map<string, VtexProductRef>();
  for (const url of urls) {
    // Sitemap URLs may omit the country segment (AR lists `shop.samsung.com/<linkText>/p`, which itself 503s);
    // the service always fetches the shopRoot form, which answers 200.
    const m = /^https:\/\/shop\.samsung\.com\/(?:[a-z]{2}\/)?([a-z0-9][a-z0-9-]*)\/p\/?$/.exec(url);
    if (!m) continue;
    const linkText = m[1]!;
    if (linkText.includes("-mais-")) continue;
    products.set(linkText, { linkText, name: familyName(linkText), url: productPageUrl(site, linkText) });
  }
  return { products: [...products.values()].sort((a, b) => a.linkText.localeCompare(b.linkText)) };
}

/** Walks the sitemap tree from `${shopRoot}sitemap.xml` and reads the product sitemaps only (brand/category maps are skipped).
 *  Product-sitemap locs are rewritten to the shopRoot form: AR's index lists them under the bare shop host
 *  (`shop.samsung.com/sitemap/product-0.xml`, 503) while the working copy lives under the shopRoot
 *  (`shop.samsung.com/ar/sitemap/product-0.xml`); for BR the rewrite is the identity. */
export async function crawlProducts(http: SamsungHttpClient, site: VtexSite, opts: { maxSitemaps?: number; signal?: AbortSignal } = {}): Promise<VtexProductIndex> {
  const urls: string[] = [];
  const queue = [`${site.shopRoot}sitemap.xml`];
  const seen = new Set(queue);
  let fetched = 0;
  while (queue.length && fetched++ < (opts.maxSitemaps ?? 6)) {
    const { index, locs } = parseSitemap(await http.text(queue.shift()!, opts.signal, "application/xml"));
    for (const loc of locs) {
      if (!index) urls.push(loc);
      else {
        const m = /\/sitemap\/(product-\d+\.xml)$/.exec(loc);
        if (m && !seen.has(`${site.shopRoot}sitemap/${m[1]}`)) (seen.add(`${site.shopRoot}sitemap/${m[1]}`), queue.push(`${site.shopRoot}sitemap/${m[1]}`));
      }
    }
  }
  return productIndex(urls, site);
}

/** Products sharing the most query words (a token matches a slug word, or its stem before a model number: flip9 ~ flip8). */
function nearProducts(index: VtexProductIndex, tokens: readonly string[]): string[] {
  const stem = (w: string) => w.replace(/\d+$/, "");
  const scored = index.products
    .map((p) => ({ linkText: p.linkText, n: tokens.reduce((sum, t) => sum + (p.linkText.split("-").some((w) => w === t || (stem(w) === stem(t) && stem(t).length >= 3)) ? 1 : 0), 0) }))
    .filter((x) => x.n > 0);
  return scored.sort((a, b) => b.n - a.n || a.linkText.length - b.linkText.length || b.linkText.localeCompare(a.linkText, "en", { numeric: true })).slice(0, 5).map((x) => x.linkText);
}

/**
 * Keyword match over product linkTexts (see `scoreWords`), or, for a model-code query (SM-F776…), an exact
 * `fq=alternateIds_RefId:` catalog lookup, whose product becomes the hit. A model code the catalog does not know
 * reports the closest known codes as a note.
 */
export async function searchProducts(
  site: VtexSite,
  index: VtexProductIndex,
  query: string,
  opts: { limit?: number; aliases?: Readonly<Record<string, string>>; lookupModelCode?: (code: string) => Promise<{ linkText: string; productName: string } | undefined> } = {},
): Promise<VtexSearch> {
  const limit = opts.limit ?? 8;
  const code = modelCodeQuery(query);
  if (code) {
    if (opts.lookupModelCode) {
      const found = await opts.lookupModelCode(code);
      if (found) return { hits: [{ linkText: found.linkText, name: familyName(found.linkText), url: productPageUrl(site, found.linkText), score: 100, modelCodes: [code] }] };
    }
    return { hits: [], note: `No product in the ${site.shopRoot} catalog has the model code ${code}. Search by model name (e.g. galaxy z flip8); get_product lists every SKU code of a product.` };
  }
  const tokens = queryTokens(query, opts.aliases ?? {});
  if (!tokens.length) return { hits: [], note: `"${query}" has no model words this store's product slugs use. Use a Galaxy model name (galaxy z flip8, s26 ultra) or a model code (SM-F776); samsung.com sells Samsung products only.` };
  const hits: VtexProductHit[] = [];
  for (const p of index.products) {
    const score = scoreWords(tokens, p.linkText.split("-"));
    if (score !== undefined) hits.push({ ...p, score });
  }
  hits.sort((a, b) => b.score - a.score || a.linkText.length - b.linkText.length);
  if (hits.length) return { hits: hits.slice(0, limit) };
  const didYouMean = nearProducts(index, tokens).slice(0, 5);
  return { hits: [], note: `No ${site.shopRoot} product matches every model word of "${query}"${didYouMean.length ? "; didYouMean lists products that share some of them" : ""}.`, ...(didYouMean.length ? { didYouMean } : {}) };
}
