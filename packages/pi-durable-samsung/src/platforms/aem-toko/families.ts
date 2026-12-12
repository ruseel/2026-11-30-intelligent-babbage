/**
 * Product families of an AEM storefront, found the way the US catalog finds them: the sitemap tree
 * (sitemap.xml → b2c-sitemap.xml → im-sitemap.xml) plus the home page navigation. The home page is needed because the
 * JP and CN im-sitemaps leave out the current flagship pages (Z Flip8, Z Fold8, S26 had no /buy/ entry on 2026-12-11).
 */
import type { SamsungHttpClient } from "../../core/http.ts";
import type { AemTokoSite } from "./site.ts";

/**
 * One model family: the second path segment under a product category, as in /jp/smartphones/galaxy-z-flip8/buy/, or the
 * third under a series page, as in /de/smartphones/galaxy-a/galaxy-a57-5g/buy/ (series "galaxy-a").
 */
export type AemFamily = {
  category: string;
  family: string;
  series?: string;
  /** True when some crawled URL is the family's /buy/ page itself; a family seen only as a landing or review page may still have one. */
  listedBuyPage: boolean;
};
/** A per-SKU product page (…/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576qzaasjp/), for model-code search. */
export type AemSkuPage = { category: string; family?: string; modelCode: string; url: string };
export type AemFamilyIndex = { families: AemFamily[]; skuPages: AemSkuPage[] };
export type AemFamilyHit = AemFamily & { name: string; buyUrl: string; score: number; modelCodes?: string[] };
/** Search hits, best first. With no hit, `note` says why and `didYouMean` lists family slugs that share some words. */
export type AemSearch = { hits: AemFamilyHit[]; note?: string; didYouMean?: string[] };
/** A model code seen on a buy page already read: finds a family whose SKUs have no per-SKU page in the sitemap (JP S26 Ultra). */
export type AemKnownCode = { modelCode: string; category: string; family: string };

export const AEM_PRODUCT_CATEGORIES = ["smartphones", "tablets", "watches", "audio-sound", "rings"] as const;
/** Listing pages that sit where a family would: all-smartphones, compare, others, series pages like galaxy-z or galaxy-tab-s. */
const NOT_FAMILY = /^(?:all-|compare$|others$|galaxy-(?:tab-)?[a-z]$|rewarded-|[a-z]*reviews)/;
/** Series pages that can hold family pages one level down (DE: /smartphones/galaxy-a/galaxy-a57-5g/buy/). */
const SERIES = /^galaxy-(?:tab-)?[a-z]$/;
/** Child sitemaps worth reading, relative to the page root: the B2C index and the IM (mobile) urlset. Business, support, TV and appliance maps are skipped. */
const FOLLOW = /^(?:b2c-sitemap|im-sitemap)\.xml$/;

export function buyPageUrl(site: AemTokoSite, category: string, family: string, series?: string): string {
  return `${site.pageRoot}${category}/${series ? `${series}/` : ""}${family}/buy/`;
}

/** The `<loc>`s of a sitemap or sitemap index, and whether it is an index. */
export function parseSitemap(xml: string): { index: boolean; locs: string[] } {
  const locs = [...xml.matchAll(/<loc>\s*(?:<!\[CDATA\[)?\s*([^<\]\s]+)/g)].map((m) => m[1]!.replaceAll("&amp;", "&"));
  return { index: /<sitemapindex[\s>]/.test(xml), locs };
}

/** Absolute page URLs of the `href`s in an HTML page, resolved against `base`. */
export function pageLinks(html: string, base: string): string[] {
  const out = new Set<string>();
  for (const m of html.matchAll(/href\s*=\s*"([^"#?]+)/g)) {
    try {
      out.add(new URL(m[1]!, base).href);
    } catch {}
  }
  return [...out];
}

/** Families and SKU pages among `urls`; URLs outside the site's page root are ignored. */
export function familyIndex(site: AemTokoSite, urls: Iterable<string>): AemFamilyIndex {
  const families = new Map<string, AemFamily>();
  const skus: { category: string; slug: string; modelCode: string; url: string }[] = [];
  const categories = new Set<string>(AEM_PRODUCT_CATEGORIES);
  for (const url of urls) {
    if (!url.startsWith(site.pageRoot)) continue;
    const parts = url.slice(site.pageRoot.length).split(/[?#]/)[0]!.split("/").filter(Boolean);
    let [category, family, page] = parts;
    if (!category || !family || !categories.has(category)) continue;
    const sku = parts.length === 3 && page ? /-(sm-[a-z0-9]+)$/.exec(page) : null;
    if (sku) {
      skus.push({ category, slug: page!, modelCode: sku[1]!.toUpperCase(), url }); // under a series page such as galaxy-a
      continue;
    }
    let series: string | undefined;
    if (SERIES.test(family) && page && parts.length <= 4) {
      if (/-sm-?[a-z0-9]+|\d+(?:gb|tb)\b/.test(page)) continue; // a SKU's /buy/ page or a bundle page (…-512gb-galaxy-buds4-…-smf776wzwe14, or …-mit-buds4-pro-…-sm-a576g-bun)
      [series, family, page] = [family, page, parts[3]]; // a family under a series page
    } else if (parts.length > 3) continue;
    if (NOT_FAMILY.test(family) || /[^a-z0-9-]/.test(family) || (page && /\d/.test(page))) continue; // a sub-page with digits names another model
    const key = `${category}/${family}`;
    const prev = families.get(key);
    const listedBuyPage = (prev?.listedBuyPage ?? false) || page === "buy";
    series ??= prev?.series;
    families.set(key, { category, family, ...(series ? { series } : {}), listedBuyPage });
  }
  const list = [...families.values()];
  const skuPages = skus.map(({ category, slug, modelCode, url }) => {
    // The longest family slug the SKU slug starts with: galaxy-a57-5g-awesome-gray-… belongs to galaxy-a57-5g.
    const owner = list.filter((f) => f.category === category && slug.startsWith(`${f.family}-`)).sort((a, b) => b.family.length - a.family.length)[0];
    return { category, ...(owner ? { family: owner.family } : {}), modelCode, url };
  });
  return { families: list, skuPages };
}

/** Walks the sitemap tree from `${pageRoot}sitemap.xml` and reads the home page, then indexes every URL found. */
export async function crawlFamilies(http: SamsungHttpClient, site: AemTokoSite, opts: { maxSitemaps?: number; signal?: AbortSignal } = {}): Promise<AemFamilyIndex> {
  const follow = (rel: string) => FOLLOW.test(rel) || (site.extraSitemaps?.includes(rel) ?? false);
  const urls: string[] = [];
  const queue = [`${site.pageRoot}sitemap.xml`];
  const seen = new Set(queue);
  let fetched = 0;
  while (queue.length && fetched++ < (opts.maxSitemaps ?? 6)) {
    const { index, locs } = parseSitemap(await http.text(queue.shift()!, opts.signal, "application/xml"));
    for (const loc of locs) {
      if (!index) urls.push(loc);
      else if (loc.startsWith(site.pageRoot) && follow(loc.slice(site.pageRoot.length)) && !seen.has(loc)) (seen.add(loc), queue.push(loc));
    }
  }
  urls.push(...pageLinks(await http.text(site.pageRoot, opts.signal, "text/html"), site.pageRoot));
  return familyIndex(site, urls);
}

const STOP = new Set(["samsung", "galaxy", "the", "a", "of", "for", "and", "with", "phone", "new"]);

/**
 * Query words: NFKC-folded (full-width ＳＭ－Ａ５７６ → SM-A576), with the market's alias words mapped to slug words
 * (フリップ → flip, 小折叠 → flip), and a word followed by a bare number joined to it ("flip 8" → flip8).
 */
export function queryTokens(query: string, aliases: Readonly<Record<string, string>> = {}): string[] {
  let q = query.normalize("NFKC").toLowerCase().replace(/\+/g, " plus ");
  for (const [word, slug] of Object.entries(aliases).sort((a, b) => b[0].length - a[0].length)) q = q.replaceAll(word.toLowerCase(), ` ${slug} `);
  const raw = q.split(/[^a-z0-9]+/).filter(Boolean);
  const joined: string[] = [];
  for (let i = 0; i < raw.length; i++) {
    const t = raw[i]!;
    const next = raw[i + 1];
    if (/^[a-z]+$/.test(t) && next && /^\d+$/.test(next)) (joined.push(t + next), i++);
    else joined.push(t);
  }
  return joined.filter((t) => !STOP.has(t));
}

export const familyName = (family: string) => family.split("-").map((w) => (/\d/.test(w) || w.length <= 2 ? w.toUpperCase() : w[0]!.toUpperCase() + w.slice(1))).join(" ");

/** Query words that name a distinct model: a family without one is another model (Galaxy S25 FE is not galaxy-s25 or galaxy-s25-ultra). */
const VARIANT = new Set(["fe", "plus", "ultra", "edge", "pro", "classic", "mini", "max", "lite", "slim", "fold", "flip", "trifold"]);

/** A query word matches a slug word exactly, or as its stem when the rest is a model number (flip → flip8, fold → fold8). */
const wordMatches = (t: string, w: string) => w === t || (/^[a-z]{3,}$/.test(t) && w.startsWith(t) && /^\d+$/.test(w.slice(t.length)));

/** How close a query word is to a slug word: 2 when it matches, 1 for another number of a named model line (flip9 ~ flip8; not s25 ~ s26). */
const nearness = (t: string, w: string) => (wordMatches(t, w) ? 2 : /^[a-z]{3,}\d+$/.test(t) && t.replace(/\d+$/, "") === w.replace(/\d+$/, "") && /\d$/.test(w) ? 1 : 0);

/**
 * Score of slug words `words` for query words `tokens`, or undefined when they do not match: half of the words must match,
 * model numbers (s26, a57) must match exactly, and a variant word (fe, ultra, plus, …) the slug lacks rules it out.
 * Unmatched query words cost 3 each, slug words the query did not ask for 1 each (up to 9).
 */
export function scoreWords(tokens: readonly string[], words: readonly string[]): number | undefined {
  const ok = (t: string) => words.some((w) => wordMatches(t, w));
  const matched = tokens.filter(ok).length;
  const missed = tokens.filter((t) => !ok(t));
  if (matched < Math.max(1, Math.ceil(tokens.length / 2))) return undefined;
  if (tokens.some((t) => /[a-z]\d/.test(t) && !words.includes(t))) return undefined;
  if (missed.some((t) => VARIANT.has(t))) return undefined;
  const extra = words.filter((w) => !tokens.some((t) => wordMatches(t, w))).length;
  return matched * 10 - missed.length * 3 - Math.min(9, extra);
}

/** "SM-A576", "SM A576", "SMA576", "ｓｍ－ａ５７６" → "SM-A576"; undefined when the query is not a model code. */
export function modelCodeQuery(query: string): string | undefined {
  const m = /^SM[-\s]?([A-Z]\d{3}[A-Z0-9]*)$/.exec(query.normalize("NFKC").trim().toUpperCase());
  return m ? `SM-${m[1]}` : undefined;
}

/**
 * Keyword match over family slugs (see `scoreWords`), or, for a model-code query (SM-F776…), a prefix match over the sitemap's
 * SKU pages and the `known` codes of buy pages already read; when no code has the whole prefix, the model prefix (SM-S948) is tried.
 */
export function searchFamilies(
  site: AemTokoSite,
  index: AemFamilyIndex,
  query: string,
  opts: { aliases?: Readonly<Record<string, string>>; category?: string; limit?: number; known?: Iterable<AemKnownCode> } = {},
): AemSearch {
  const limit = opts.limit ?? 8;
  const inCategory = (c: string) => !opts.category || c === opts.category;
  const hit = (f: AemFamily, score: number, modelCodes?: string[]): AemFamilyHit => ({
    ...f,
    name: familyName(f.family),
    buyUrl: buyPageUrl(site, f.category, f.family, f.series),
    score,
    ...(modelCodes ? { modelCodes } : {}),
  });
  const code = modelCodeQuery(query);
  if (code) {
    const codes = [...index.skuPages, ...(opts.known ?? [])].filter((p): p is AemKnownCode => p.family !== undefined && inCategory(p.category));
    for (let len = code.length; len >= "SM-A123".length; len--) {
      const prefix = code.slice(0, len);
      const byFamily = new Map<string, Set<string>>();
      for (const p of codes) if (p.modelCode.startsWith(prefix)) byFamily.set(`${p.category}/${p.family}`, (byFamily.get(`${p.category}/${p.family}`) ?? new Set()).add(p.modelCode));
      const families = new Map(index.families.map((f) => [`${f.category}/${f.family}`, f]));
      for (const k of byFamily.keys()) if (!families.has(k)) families.set(k, { category: k.split("/")[0]!, family: k.split("/")[1]!, listedBuyPage: false });
      const hits = [...byFamily].map(([k, set]) => hit(families.get(k)!, 100, [...set])).slice(0, limit);
      if (hits.length) return len === code.length ? { hits } : { hits, note: `No known model code starts with ${code}; these families have codes starting with ${prefix}.` };
    }
    return { hits: [], note: `No SKU page in the sitemap, and no buy page read so far, has a model code starting with ${code}. Search by model name (e.g. galaxy s26 ultra); get_product lists every SKU code of a family.` };
  }
  const tokens = queryTokens(query, opts.aliases);
  if (!tokens.length) return { hits: [], note: `"${query}" has no model words this store's family slugs use. Use a Galaxy model name (galaxy z flip8, s26 ultra) or a model code (SM-F776); samsung.com sells Samsung products only.` };
  const hits: AemFamilyHit[] = [];
  for (const f of index.families) {
    if (!inCategory(f.category)) continue;
    const score = scoreWords(tokens, f.family.split("-"));
    if (score !== undefined) hits.push(hit(f, score));
  }
  hits.sort((a, b) => b.score - a.score || Number(b.listedBuyPage) - Number(a.listedBuyPage) || a.family.length - b.family.length);
  if (hits.length) return { hits: hits.slice(0, limit) };
  // A model sold as an option of another family's page (S26 FE on galaxy-s26) has per-SKU pages named after it.
  const skuMatches = index.skuPages.filter((p) => inCategory(p.category) && scoreWords(tokens, p.url.split("/").filter(Boolean).pop()!.replace(/-sm-[a-z0-9]+$/, "").split("-")) !== undefined);
  const owners = [...new Set(skuMatches.flatMap((p) => (p.family ? [p.family] : [])))];
  const near = index.families
    .filter((f) => inCategory(f.category))
    .map((f) => ({ f, n: tokens.reduce((n, t) => n + Math.max(0, ...f.family.split("-").map((w) => nearness(t, w))), 0) }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n || a.f.family.length - b.f.family.length || b.f.family.localeCompare(a.f.family, "en", { numeric: true }))
    .map((x) => x.f.family);
  const didYouMean = [...new Set([...owners, ...near])].slice(0, 5);
  const skuNote = skuMatches.length
    ? ` ${skuMatches.length} per-SKU pages match it (search_sku_pages lists them)${owners.length ? `; their slugs start with ${owners.join(", ")}, whose buy page may sell it as a model option (buyingOptions OPT-015)` : ""}.`
    : "";
  return { hits: [], note: `No ${site.pageRoot} family matches every model word of "${query}"${near.length ? "; didYouMean lists families that share some of them" : ""}.${skuNote}`, ...(didYouMean.length ? { didYouMean } : {}) };
}
