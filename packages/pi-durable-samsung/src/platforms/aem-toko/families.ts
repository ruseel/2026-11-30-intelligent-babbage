/**
 * Product families of an AEM storefront, found the way the US catalog finds them: the sitemap tree
 * (sitemap.xml → b2c-sitemap.xml → im-sitemap.xml) plus the home page navigation. The home page is needed because the
 * JP and CN im-sitemaps leave out the current flagship pages (Z Flip8, Z Fold8, S26 had no /buy/ entry on 2026-12-11).
 */
import type { SamsungHttpClient } from "../../core/http.ts";
import type { AemTokoSite } from "./site.ts";

/** One model family: the second path segment under a product category, as in /jp/smartphones/galaxy-z-flip8/buy/. */
export type AemFamily = {
  category: string;
  family: string;
  /** True when some crawled URL is the family's /buy/ page itself; a family seen only as a landing or review page may still have one. */
  listedBuyPage: boolean;
};
/** A per-SKU product page (…/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576qzaasjp/), for model-code search. */
export type AemSkuPage = { category: string; family?: string; modelCode: string; url: string };
export type AemFamilyIndex = { families: AemFamily[]; skuPages: AemSkuPage[] };
export type AemFamilyHit = AemFamily & { name: string; buyUrl: string; score: number; modelCodes?: string[] };

export const AEM_PRODUCT_CATEGORIES = ["smartphones", "tablets", "watches", "audio-sound", "rings"] as const;
/** Listing pages that sit where a family would: all-smartphones, compare, others, series pages like galaxy-z or galaxy-tab-s. */
const NOT_FAMILY = /^(?:all-|compare$|others$|galaxy-(?:tab-)?[a-z]$)/;
/** Child sitemaps worth reading, relative to the page root: the B2C index and the IM (mobile) urlset. Business, support, TV and appliance maps are skipped. */
const FOLLOW = /^(?:b2c-sitemap|im-sitemap)\.xml$/;

export function buyPageUrl(site: AemTokoSite, category: string, family: string): string {
  return `${site.pageRoot}${category}/${family}/buy/`;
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
    const [category, family, page] = parts;
    if (!category || !family || !categories.has(category)) continue;
    const sku = parts.length === 3 && page ? /-(sm-[a-z0-9]+)$/.exec(page) : null;
    if (sku) {
      skus.push({ category, slug: page!, modelCode: sku[1]!.toUpperCase(), url }); // under a series page such as galaxy-a
      continue;
    }
    if (NOT_FAMILY.test(family) || /[^a-z0-9-]/.test(family) || parts.length > 3 || (page && /\d/.test(page))) continue; // a sub-page with digits names another model
    const key = `${category}/${family}`;
    const prev = families.get(key);
    const listedBuyPage = (prev?.listedBuyPage ?? false) || page === "buy";
    families.set(key, { category, family, listedBuyPage });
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

/**
 * Keyword match over family slugs (s26, fold8 and other model numbers must match), or, for a query that looks like a
 * model code (SM-F776…), a prefix match over the SKU pages in the sitemap.
 */
export function searchFamilies(site: AemTokoSite, index: AemFamilyIndex, query: string, opts: { aliases?: Readonly<Record<string, string>>; category?: string; limit?: number } = {}): AemFamilyHit[] {
  const limit = opts.limit ?? 8;
  const inCategory = (c: string) => !opts.category || c === opts.category;
  const hit = (f: AemFamily, score: number, modelCodes?: string[]): AemFamilyHit => ({
    ...f,
    name: familyName(f.family),
    buyUrl: buyPageUrl(site, f.category, f.family),
    score,
    ...(modelCodes ? { modelCodes } : {}),
  });
  const code = query.normalize("NFKC").trim().toUpperCase();
  if (/^SM-[A-Z0-9]{3,}/.test(code)) {
    const byFamily = new Map<string, string[]>();
    for (const p of index.skuPages) if (p.family && inCategory(p.category) && p.modelCode.startsWith(code)) byFamily.set(`${p.category}/${p.family}`, [...(byFamily.get(`${p.category}/${p.family}`) ?? []), p.modelCode]);
    return index.families.filter((f) => byFamily.has(`${f.category}/${f.family}`)).map((f) => hit(f, 100, byFamily.get(`${f.category}/${f.family}`)!)).slice(0, limit);
  }
  const tokens = queryTokens(query, opts.aliases);
  if (!tokens.length) return [];
  const need = Math.max(1, Math.ceil(tokens.length / 2));
  const numeric = tokens.filter((t) => /[a-z]\d/.test(t));
  const hits: AemFamilyHit[] = [];
  for (const f of index.families) {
    if (!inCategory(f.category)) continue;
    const words = new Set(f.family.split("-"));
    const matched = tokens.filter((t) => words.has(t)).length;
    if (matched < need || !numeric.every((t) => words.has(t))) continue;
    hits.push(hit(f, matched * 10 - Math.min(9, words.size - matched)));
  }
  return hits.sort((a, b) => b.score - a.score || Number(b.listedBuyPage) - Number(a.listedBuyPage) || a.family.length - b.family.length).slice(0, limit);
}
