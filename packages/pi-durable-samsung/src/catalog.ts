/** Family discovery from the public sitemap tree (www.samsung.com/us/sitemap.xml → b2c-sitemap.xml → im-sitemap.xml …). */
import type { SamsungUsApi } from "./api/client.ts";
import { endpoints, ORIGIN } from "./api/endpoints.ts";
import type { FamilyHit } from "./views.ts";

const STOP = new Set(["samsung", "galaxy", "the", "a", "of", "for", "and", "with", "phone", "new"]);
const SKIP = /\/business\/|\/support\/|top_sitemap|sustainability/;
/** Path segments that are listings, not product families. */
const NOT_FAMILY = /^(all-|compare|offers|certified|dual-sim|galaxy-a$|galaxy-s$|galaxy-z$|unlocked|5g-phones)/;

export class Catalog {
  #families: { at: number; list: { family: string; category: string }[] } | undefined;
  readonly api: SamsungUsApi;
  readonly ttlMs: number;
  readonly maxSitemaps: number;
  constructor(api: SamsungUsApi, ttlMs = 6 * 3600_000, maxSitemaps = 10) {
    this.api = api;
    this.ttlMs = ttlMs;
    this.maxSitemaps = maxSitemaps;
  }

  async families(signal?: AbortSignal): Promise<{ family: string; category: string }[]> {
    if (this.#families && Date.now() - this.#families.at < this.ttlMs) return this.#families.list;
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
        const [site, category, family] = parts;
        if (site !== "us" || !category || !family || category.includes("accessor") || NOT_FAMILY.test(family)) continue;
        found.set(`${category}/${family}`, { family, category });
      }
    }
    const list = [...found.values()];
    this.#families = { at: Date.now(), list };
    return list;
  }

  /** Keyword match over family slugs (no semantic search: Samsung's own search API is bot-protected). */
  async search(query: string, opts: { category?: string; limit?: number; signal?: AbortSignal } = {}): Promise<FamilyHit[]> {
    const tokens = query.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t && !STOP.has(t));
    if (!tokens.length) return [];
    const need = Math.max(1, Math.ceil(tokens.length / 2));
    const hits: FamilyHit[] = [];
    for (const { family, category } of await this.families(opts.signal)) {
      if (opts.category && category !== opts.category) continue;
      const words = new Set(family.split("-"));
      const matched = tokens.filter((t) => words.has(t)).length;
      if (matched < need) continue;
      hits.push({
        family,
        category,
        name: family.split("-").map((w) => (/\d/.test(w) || w.length <= 2 ? w.toUpperCase() : w[0]!.toUpperCase() + w.slice(1))).join(" "),
        buyUrl: endpoints.buyPage(category, family),
        score: matched * 10 - Math.min(9, words.size - matched),
      });
    }
    return hits.sort((a, b) => b.score - a.score || a.family.length - b.family.length).slice(0, opts.limit ?? 8);
  }
}
