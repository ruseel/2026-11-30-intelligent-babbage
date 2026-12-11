/** Family discovery from the public sitemap tree (www.samsung.com/us/sitemap.xml → b2c-sitemap.xml → im-sitemap.xml …). */
import type { SamsungUsApi } from "./api/client.ts";
import { endpoints, ORIGIN, NESTED_DEPARTMENTS } from "./api/endpoints.ts";
import type { FamilyHit } from "./views.ts";
import { TtlCache } from "./core/ttl-cache.ts";

const STOP = new Set(["samsung", "galaxy", "the", "a", "of", "for", "and", "with", "phone", "new"]);
const SKIP = /\/business\/|\/support\/|top_sitemap|sustainability/;
/** Path segments that are listings, not product families. */
const NOT_FAMILY = /^(all-|compare|offers|certified|dual-sim|galaxy-a$|galaxy-s$|galaxy-z$|unlocked|5g-phones)/;

/** Query words that name a model but are not slug words in the same spelling: "+" is "plus"; common Korean model words map to slug words. */
const KO: Record<string, string> = { 플러스: "plus", 울트라: "ultra", 에프이: "fe", 폴드: "fold", 플립: "flip", 엣지: "edge", 탭: "tab", 워치: "watch", 버즈: "buds", 노트: "note", 에스: "s" };
export function queryTokens(query: string): string[] {
  let q = query.toLowerCase().replace(/\+/g, " plus ");
  for (const [ko, en] of Object.entries(KO)) q = q.replaceAll(ko, ` ${en} `);
  return q.split(/[^a-z0-9]+/).filter((t) => t && !STOP.has(t));
}

export class Catalog {
  /** The crawled family list; parallel searches on a cold catalog share one crawl. */
  readonly #families = new TtlCache(() => Date.now());
  readonly api: SamsungUsApi;
  readonly ttlMs: number;
  readonly maxSitemaps: number;
  constructor(api: SamsungUsApi, ttlMs = 6 * 3600_000, maxSitemaps = 10) {
    this.api = api;
    this.ttlMs = ttlMs;
    this.maxSitemaps = maxSitemaps;
  }

  async families(signal?: AbortSignal): Promise<{ family: string; category: string }[]> {
    const { hit, value } = this.#families.get("families", this.ttlMs, () => this.#crawl(signal));
    this.api.observe?.({ type: "cache", layer: "sitemap", key: "families", hit });
    return value;
  }

  async #crawl(signal?: AbortSignal): Promise<{ family: string; category: string }[]> {
    const queue = [endpoints.sitemap()];
    const seen = new Set(queue);
    const found = new Map<string, { family: string; category: string }>();
    let fetched = 0;
    while (queue.length && fetched++ < this.maxSitemaps) {
      const xml = await this.api.text(queue.shift()!, signal, "application/xml");
      for (const m of xml.matchAll(/<loc>\s*(?:<!\[CDATA\[)?\s*([^<\]\s]+)/g)) {
        const loc = m[1]!;
        if (SKIP.test(loc)) continue;
        if (loc.endsWith(".xml")) {
          if (!seen.has(loc) && loc.startsWith(`${ORIGIN}/us/`)) (seen.add(loc), queue.push(loc));
          continue;
        }
        const parts = new URL(loc).pathname.split("/").filter(Boolean); // us, category, family, …
        const [site, dept, mid, nestedFamily] = parts;
        if (site !== "us" || !dept) continue;
        // Audio (and similar) live at /us/<dept>/<kind>/<family>/; phones stay /us/<category>/<family>/.
        const nested = NESTED_DEPARTMENTS.has(dept) && mid && nestedFamily && nestedFamily !== "buy";
        const category = nested ? `${dept}/${mid}` : dept;
        const family = nested ? nestedFamily : mid;
        if (!family || category.includes("accessor") || mid?.includes("accessor") || /buying-guide/.test(category) || NOT_FAMILY.test(family)) continue;
        found.set(`${category}/${family}`, { family, category });
      }
    }
    return [...found.values()];
  }

  /**
   * Keyword match over family slugs (no semantic search: Samsung's own search API is bot-protected). `extra` adds families the
   * sitemap lacks (e.g. galaxy-s26-plus, which only exists as a SKU path on the shared S26 buy page).
   */
  async search(query: string, opts: { category?: string; limit?: number; signal?: AbortSignal; extra?: { family: string; category: string; name?: string }[] } = {}): Promise<FamilyHit[]> {
    const tokens = queryTokens(query);
    if (!tokens.length) return [];
    const need = Math.max(1, Math.ceil(tokens.length / 2));
    const numeric = tokens.filter((t) => /[a-z]\d/.test(t)); // model codes like s26, fold8 (not a bare "8")
    const hits: FamilyHit[] = [];
    const seen = new Set<string>();
    const known = [...(await this.families(opts.signal)), ...(opts.extra ?? [])];
    for (const { family, category, name } of known as { family: string; category: string; name?: string }[]) {
      if (opts.category && category !== opts.category) continue;
      if (seen.has(`${category}/${family}`)) continue;
      seen.add(`${category}/${family}`);
      const words = new Set(family.split("-"));
      const matched = tokens.filter((t) => words.has(t)).length;
      if (matched < need || !numeric.every((t) => words.has(t))) continue; // model numbers (s26, fold8) must match
      hits.push({
        family,
        category,
        name: name ?? family.split("-").map((w) => (/\d/.test(w) || w.length <= 2 ? w.toUpperCase() : w[0]!.toUpperCase() + w.slice(1))).join(" "),
        buyUrl: endpoints.buyPage(category, family),
        score: matched * 10 - Math.min(9, words.size - matched),
      });
    }
    return hits.sort((a, b) => b.score - a.score || a.family.length - b.family.length).slice(0, opts.limit ?? 8);
  }
}
