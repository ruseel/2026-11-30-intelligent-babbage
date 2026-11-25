/**
 * Parsers for the non-API sources: landing/trade-in page JSON-LD, buy-page legal footnotes, the Compare iframe JSON.
 * All pure functions over strings / parsed JSON (no I/O) so they run in Workers and are unit-testable on fixtures.
 */
import type { CompareDevice, CompareFeatures, ContentFragmentItem, StaticData } from "./api/types.ts";
import { decodeEntities, htmlLines, htmlToText, stripHtml } from "./text.ts";
import type { DeviceFacts, Footnote, TradeInInfo, WaterResistance } from "./views.ts";

// ───────────────────────────── Time ─────────────────────────────

/**
 * The buy page's `uiFlagStartDate`/`EndDate` ("2026-11-16T09:00:00") carry no zone; the page compares them with the browser clock.
 * We read them as America/New_York wall time (Samsung US) unless they carry an explicit offset.
 */
export function parseSamsungTime(s: string | undefined): number | undefined {
  if (!s) return undefined;
  if (/(Z|[+-]\d\d:?\d\d)$/i.test(s)) {
    const t = Date.parse(s);
    return Number.isNaN(t) ? undefined : t;
  }
  const asUtc = Date.parse(`${s}Z`);
  if (Number.isNaN(asUtc)) return undefined;
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(new Date(asUtc));
  const g = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const wall = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second"));
  return asUtc - (wall - asUtc);
}

// ───────────────────────────── JSON-LD FAQPage ─────────────────────────────

/** Every `application/ld+json` block of an HTML page, parsed (bad JSON is skipped). */
export function jsonLdBlocks(html: string): unknown[] {
  const out: unknown[] = [];
  const re = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    try {
      const j: unknown = JSON.parse(m[1]!);
      for (const x of Array.isArray(j) ? j : [j]) {
        const g = (x as { "@graph"?: unknown[] } | null)?.["@graph"];
        if (Array.isArray(g)) out.push(...g);
        else out.push(x);
      }
    } catch {
      /* ignore */
    }
  }
  return out;
}

export function parseFaqJsonLd(html: string): { question: string; answer: string }[] {
  const faqs: { question: string; answer: string }[] = [];
  for (const b of jsonLdBlocks(html)) {
    const o = b as { "@type"?: string; mainEntity?: { name?: string; acceptedAnswer?: { text?: string } }[] };
    if (o?.["@type"] !== "FAQPage" || !Array.isArray(o.mainEntity)) continue;
    for (const q of o.mainEntity) {
      if (q?.name && q.acceptedAnswer?.text) faqs.push({ question: htmlToText(q.name).replace(/\n/g, " "), answer: htmlToText(q.acceptedAnswer.text) });
    }
  }
  return faqs;
}

// ───────────────────────────── Buy-page legal footnotes (staticData content fragments) ─────────────────────────────

/** The content-fragment item the page would use for `sku` (research/FILTERING.md F14): taxonomy by SKU, variation by SKU, else master. */
export function contentFragmentFor(sd: StaticData | undefined, sku: string): ContentFragmentItem | undefined {
  if (!sd) return undefined;
  const path = sd.skuTaxonomyMapping?.[sku] ?? sd.skuTaxonomyMapping?.[sku.toUpperCase()];
  const level = sd.taxonomyLevelData?.find((t) => t.taxonomy_path === path) ?? sd.taxonomyLevelData?.find((t) => t.skuList?.includes(sku));
  const items = level?.contentFragment?.items ?? sd.contentFragment?.items ?? [];
  const lower = sku.toLowerCase();
  return items.find((i) => i._variation?.toLowerCase() === lower) ?? items.find((i) => i.skuVariation?.includes(sku)) ?? items.find((i) => i._variation === "master") ?? items[0];
}

const SUPERSCRIPT = /^\s*(?:<sup>([^<]{1,6})<\/sup>|([\u00b2\u00b3\u00b9\u2070-\u209f]+))/;

export function parseFootnotes(plaintext: string): Footnote[] {
  const pieces = plaintext.split(/<br\s*\/?>|<\/p>|\n\s*\n/i);
  const out: Footnote[] = [];
  for (const raw of pieces) {
    const m = SUPERSCRIPT.exec(raw.replace(/^\s*<p[^>]*>/i, ""));
    const rest = m ? raw.replace(/^\s*<p[^>]*>/i, "").slice(m[0].length) : raw.replace(/^\s*<p[^>]*>/i, "");
    const text = htmlToText(rest).replace(/\n/g, " ").trim();
    if (!text) continue;
    const mark = m ? decodeEntities((m[1] ?? m[2])!).trim() : undefined;
    out.push(mark ? { mark, text } : { text });
  }
  return out;
}

/** "Galaxy A57 5G is rated as IP68. Based on lab test conditions for submersion in up to 1.5 meters of freshwater for up to 30 minutes. …" */
export function waterResistanceFromFootnotes(notes: Footnote[]): WaterResistance | undefined {
  const n = notes.find((f) => /\bIP\s?\d{2}\b/.test(f.text) && /(rated|water|submersion|dust)/i.test(f.text));
  if (!n) return undefined;
  const rating = /\b(IP\s?\d{2})\b/.exec(n.text)![1]!.replace(/\s/g, "");
  const depth = /up to ([\d.]+)\s*(?:meters?|metres?|m\b)/i.exec(n.text);
  const min = /(\d+)\s*minutes/i.exec(n.text);
  const out: WaterResistance = { rating, note: n.text, source: "buy-page-footnote" };
  if (depth) out.depthMeters = Number(depth[1]);
  if (min) out.minutes = Number(min[1]);
  return out;
}

// ───────────────────────────── Compare iframe JSON ─────────────────────────────

const FACT_FIELDS = ["display", "build", "dimensionsWeight", "camera", "ai", "performance", "batteryAndCharging", "storageAndRam", "stylus", "connectivity", "biometrics"] as const;

/** Find the curated record for a SKU: by `deviceInfo.modelCode` prefix ("SM-F976U" for SM-F976UDGEXAA), else by family slug. */
export function findCompareDevice(data: CompareFeatures, sku: string, family: string): CompareDevice | undefined {
  const up = sku.toUpperCase();
  const byCode = data.devices
    .filter((d) => {
      const c = d.features?.deviceInfo?.modelCode?.toUpperCase();
      return c && up.startsWith(c);
    })
    .sort((a, b) => b.features.deviceInfo!.modelCode!.length - a.features.deviceInfo!.modelCode!.length);
  if (byCode.length) return byCode.find((d) => d.id === family) ?? byCode[0];
  const slugs = [family, family.replace(/-5g$/, ""), `-${family}`];
  return data.devices.find((d) => slugs.includes(d.id));
}

export function compareFacts(d: CompareDevice, labels: Map<string, string>, url: string, fetchedAt: string): DeviceFacts {
  const f = d.features;
  const cell = f as Record<string, { text?: string } | undefined>;
  const sizeLabel = (o: { option: string; label: string }) => `${o.option}${o.label}`;
  const buildLines = htmlLines(cell.build?.text);
  const ipLine = buildLines.find((l) => /\bIP\s?\d{2}\b/.test(l));
  const penText = f.sPen?.text ?? "";
  const supported = f.stylus?.hasFeature === true || (/[a-z]/i.test(penText) && penText.toUpperCase() !== "N/A");
  const out: DeviceFacts = {
    family: d.id,
    name: f.deviceInfo?.modelName ?? d.id,
    modelCode: f.deviceInfo?.modelCode ?? "",
    colors: (f.colors ?? []).map((c) => c.name),
    storageOptions: (f.storageOptions ?? []).map(sizeLabel),
    ramOptions: (f.ramOptions ?? []).map(sizeLabel),
    sPen: { supported, text: penText || "N/A" },
    facts: [],
    source: url,
    fetchedAt,
  };
  if (f.price?.text) out.price = stripHtml(f.price.text);
  if (ipLine) out.ipRating = /\b(IP\s?\d{2})\b/.exec(ipLine)![1]!.replace(/\s/g, ""), (out.waterResistance = ipLine);
  if (f.battery?.text) out.battery = f.battery.text;
  for (const id of FACT_FIELDS) {
    const lines = htmlLines(cell[id]?.text);
    if (lines.length) out.facts.push({ label: stripHtml(labels.get(id) ?? id), value: lines.join(" | ") });
  }
  return out;
}

// ───────────────────────────── Trade-in landing page ─────────────────────────────

/** Parse https://www.samsung.com/us/trade-in/: FAQPage JSON-LD, per-device promo lines and the legal footnotes. */
export function parseTradeInPage(html: string, url: string, fetchedAt: string): TradeInInfo {
  const footnotes: Footnote[] = [];
  for (const m of html.matchAll(/<p><sup>([^<]{1,6})<\/sup>([\s\S]*?)<\/p>/g)) {
    const text = htmlToText(m[2]!).replace(/\n/g, " ").trim();
    if (text) footnotes.push({ mark: decodeEntities(m[1]!).trim(), text });
  }
  const promos: TradeInInfo["promos"] = [];
  const re = /data-desktop-headline-text="([^"]+)"[^>]*><\/h2>\s*<p class="home-kv-carousel__desc" data-desktop-description="([^"]*)"/g;
  for (const m of html.matchAll(re)) {
    const device = decodeEntities(m[1]!);
    const raw = decodeEntities(m[2]!);
    const marks = [...raw.matchAll(/<sup>([^<]{1,6})<\/sup>/g)].map((x) => x[1]!);
    const text = htmlToText(raw.replace(/<sup[^>]*>.*?<\/sup>/gi, "")).replace(/\n/g, " ");
    if (promos.some((p) => p.device === device && p.text === text)) continue;
    const promo: TradeInInfo["promos"][number] = { device, text };
    const max = /up to \$([\d,]+)\s+instant trade-in/i.exec(text);
    const without = /\$([\d,]+)\s+without trade-in/i.exec(text);
    if (max) promo.maxInstantCredit = Number(max[1]!.replace(/,/g, ""));
    if (without) promo.discountWithoutTradeIn = Number(without[1]!.replace(/,/g, ""));
    const win = marks.map((k) => footnotes.find((f) => f.mark === k && /\d{1,2}\/\d{1,2}\/\d{2}\s*[–-]\s*\d{1,2}\/\d{1,2}\/\d{2}/.test(f.text))).find(Boolean);
    if (win) promo.promoWindow = /(\d{1,2}\/\d{1,2}\/\d{2}\s*[–-]\s*\d{1,2}\/\d{1,2}\/\d{2})/.exec(win.text)![1]!;
    promos.push(promo);
  }
  const terms = footnotes.find((f) => /charged back/i.test(f.text))?.text ?? "";
  const keyTerms = terms
    .split(/(?<=\.)\s+/)
    .filter((s) => /within \d+ days|charged back|cannot be combined|Limit 1/i.test(s))
    .slice(0, 8);
  const days = /within (\d+) days of receipt/i.exec(terms);
  const minus = /minus \$(\d+)/i.exec(terms);
  const out: TradeInInfo = { url, fetchedAt, promos, keyTerms, faq: parseFaqJsonLd(html) };
  if (days) out.shipBackWindowDays = Number(days[1]);
  if (minus) out.rejectedDeviceDeduction = Number(minus[1]);
  return out;
}
