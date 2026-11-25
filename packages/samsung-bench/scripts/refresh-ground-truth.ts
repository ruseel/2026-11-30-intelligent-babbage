/**
 * Re-fetch ground truth from live samsung.com/us and compare it with tasks/*.json.
 *
 *   node --experimental-strip-types scripts/refresh-ground-truth.ts            # dry run: print a diff table
 *   node --experimental-strip-types scripts/refresh-ground-truth.ts --write    # update values, fetched_at, evidence
 *   ... --suite kr | all                                                        # tasks-kr/ (or both) instead of tasks/
 *
 * Every fact with a `refresh` binding is re-derived:
 *  - next_data: parsed from the buy page's __NEXT_DATA__ JSON (per-SKU msrpPrice/currentPrice/stockFlag/deliveryDate,
 *    attributes.Color/Storage/Carrier, reviews). A subset is saved to ground-truth/raw/next-data_<page>.json.
 *  - page_text: the page must still contain the evidence string; if not, the fact is marked verified=false.
 * With --write, changed numbers/sets are updated in place; a fact whose source cannot be fetched or parsed is left
 * unchanged and reported (never invented). Facts without a binding are listed as "manual".
 * Network notes: samsung.com sits behind Akamai; from some egress IPs requests time out or get 403. Retry later or
 * use HTTPS_PROXY. robots.txt disallows /us/api/ and /*\/search/; this script only reads public product pages.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { suiteDirs } from "../src/tasks.ts";
import type { ExpectedFact, RefreshBinding, Task } from "../src/types.ts";

const WRITE = process.argv.includes("--write");
const ROOT = new URL("..", import.meta.url).pathname;
const RAW = join(ROOT, "ground-truth", "raw");
const UA = process.env.BENCH_UA ?? "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36";
mkdirSync(RAW, { recursive: true });

async function get(url: string): Promise<{ html: string; at: string; finalUrl: string }> {
  let last: unknown;
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url, { headers: { "user-agent": UA, accept: "text/html", "accept-language": "en-US,en;q=0.9" }, signal: AbortSignal.timeout(60_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return { html: await res.text(), at: new Date().toISOString().replace(/\.\d+Z$/, "Z"), finalUrl: res.url };
    } catch (e) { last = e; await new Promise((r) => setTimeout(r, 2000 * (i + 1))); }
  }
  throw new Error(`GET ${url} failed: ${last instanceof Error ? (last as any).cause?.code ?? last.message : last}`);
}

type Sku = { familyMktName: string; productTitle: string; modelCode: string; attributes: Record<string, string>; msrpPrice: number; currentPrice: number; stockFlag: string; deliveryDate?: string; reviews?: { starRating?: string; reviewCount?: string } };
const pages = new Map<string, Promise<{ skus: Sku[]; at: string; url: string }>>();
function buyPage(page: string) {
  if (!pages.has(page)) pages.set(page, (async () => {
    const url = `https://www.samsung.com/us/smartphones/${page}/buy/`;
    const { html, at, finalUrl } = await get(url);
    const m = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/.exec(html);
    if (!m) throw new Error(`${url}: no __NEXT_DATA__`);
    const products = JSON.parse(m[1]!).props?.pageProps?.productData?.products as Sku[] | undefined;
    if (!products?.length) throw new Error(`${url}: no productData.products`);
    const keep = ["modelCode", "productTitle", "familyMktName", "attributes", "msrpPrice", "currentPrice", "stockFlag", "deliveryDate", "reviews", "uiFlag", "uiFlagStartDate", "uiFlagEndDate", "consumerUrl"] as const;
    const skus = products.map((p: any) => Object.fromEntries(keep.map((k) => [k, p[k]]))) as Sku[];
    writeFileSync(join(RAW, `next-data_${page}_buy.json`), JSON.stringify({ source: url, finalUrl, fetchedAt: at, method: "fetch + __NEXT_DATA__", products: skus }, null, 1));
    return { skus, at, url };
  })());
  return pages.get(page)!;
}

const decode = (s: string) => s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&rdquo;|&ldquo;/g, "”").replace(/&reg;/g, "®").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
  .replace(/[\u00a0\s]+/g, " ");
const norm = (s: string) => s.replace(/[”“"]/g, '"').replace(/[’']/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
const texts = new Map<string, Promise<{ text: string; at: string }>>();
function pageText(url: string) {
  if (!texts.has(url)) texts.set(url, get(url).then(({ html, at }) => {
    const text = decode(html);
    const slug = new URL(url).pathname.split("/").filter(Boolean).slice(1).join("_") || "home";
    writeFileSync(join(RAW, `page-text_${slug}.txt`), `source: ${url}\nfetchedAt: ${at}\nmethod: fetch, tags stripped\n\n${text}`);
    return { text, at };
  }));
  return texts.get(url)!;
}

function mode<T>(xs: T[]): T | undefined { const c = new Map<T, number>(); for (const x of xs) c.set(x, (c.get(x) ?? 0) + 1); return [...c].sort((a, b) => b[1] - a[1])[0]?.[0]; }

async function derive(b: RefreshBinding): Promise<{ value: unknown; at: string; url: string; evidence: string }> {
  if (b.kind === "page_text") {
    const { text, at } = await pageText(b.url);
    const ok = norm(text).includes(norm(b.contains));
    return { value: ok, at, url: b.url, evidence: ok ? b.contains : "" };
  }
  const { skus, at, url } = await buyPage(b.page);
  const sel = skus.filter((s) => s.familyMktName === b.family && (b.carrier === undefined || (b.carrier === "none" ? !(s.attributes?.Carrier ?? s.attributes?.Connectivity) : (s.attributes?.Carrier ?? s.attributes?.Connectivity) === b.carrier)) && (b.storage === undefined || s.attributes?.Storage === b.storage));
  if (!sel.length) throw new Error(`no SKU for ${JSON.stringify(b)}`);
  const ev = (v: unknown) => `__NEXT_DATA__ products where familyMktName="${b.family}"${b.carrier ? `, Carrier=${b.carrier}` : ""}${b.storage ? `, Storage=${b.storage}` : ""} (${sel.length} SKUs): ${b.field}=${JSON.stringify(v)}`;
  const one = (f: (s: Sku) => unknown) => { const vs = [...new Set(sel.map(f).map((x) => JSON.stringify(x)))]; if (vs.length > 1) throw new Error(`${b.field} differs across SKUs: ${vs.join(", ")}`); return JSON.parse(vs[0]!); };
  let value: unknown;
  switch (b.field) {
    case "currentPrice": value = one((s) => s.currentPrice); break;
    case "msrpPrice": value = one((s) => s.msrpPrice); break;
    case "savings": value = Math.round(one((s) => s.msrpPrice - s.currentPrice) * 100) / 100; break;
    case "stock": value = sel.every((s) => s.stockFlag === "Y"); break;
    case "deliveryDate": value = mode(sel.map((s) => (s.deliveryDate ?? "").trim())); break;
    case "colors": value = [...new Set(sel.map((s) => s.attributes.Color))]; break;
    case "storages": value = [...new Set(sel.map((s) => s.attributes.Storage))]; break;
    case "starRating": value = Math.round(Number(mode(sel.map((s) => s.reviews?.starRating))) * 100) / 100; break;
    case "reviewCount": value = Number(mode(sel.map((s) => s.reviews?.reviewCount))); break;
  }
  return { value, at, url, evidence: ev(value) };
}

function current(f: ExpectedFact): unknown {
  if (f.kind === "number") return f.value;
  if (f.kind === "set") return f.values;
  return f.verified;
}

// --suite us (default) | kr | all: which task dirs to refresh (see src/tasks.ts SUITES).
const si = process.argv.indexOf("--suite");
const files = suiteDirs(ROOT, si >= 0 ? process.argv[si + 1]! : "us").flatMap((d) => readdirSync(d).filter((f) => f.endsWith(".json")).sort().map((f) => join(d, f)));
const rows: string[] = [];
let changed = 0, failed = 0, manual = 0;
for (const path of files) {
  const task = JSON.parse(readFileSync(path, "utf8")) as Task;
  let dirty = false;
  for (const f of task.expected_facts) {
    if (!f.refresh) { manual++; rows.push(`${task.id}\t${f.id}\tmanual\t-`); continue; }
    try {
      const d = await derive(f.refresh);
      const before = current(f);
      let status = "same";
      if (f.refresh.kind === "page_text") {
        if (d.value !== true) { status = "EVIDENCE MISSING"; if (WRITE) { f.verified = false; f.note = `evidence not found on ${d.url} at ${d.at}`; dirty = true; } }
        else if (WRITE) { f.fetched_at = d.at; f.source_url = d.url; f.evidence_file = `page-text_${new URL(d.url).pathname.split("/").filter(Boolean).slice(1).join("_") || "home"}.txt`; dirty = true; }
      } else if (f.kind === "number" && typeof d.value === "number") {
        if (Math.abs(d.value - f.value) > 1e-9) { status = `CHANGED ${f.value} -> ${d.value}`; changed++; }
        if (WRITE) { f.value = d.value; Object.assign(f, { fetched_at: d.at, source_url: d.url, evidence: d.evidence, evidence_file: `next-data_${f.refresh.page}_buy.json`, verified: true }); dirty = true; }
      } else if (f.kind === "set" && Array.isArray(d.value)) {
        const a = [...f.values].sort().join("|"), b = [...(d.value as string[])].sort().join("|");
        if (a !== b) { status = `CHANGED [${f.values}] -> [${d.value}]`; changed++; }
        if (WRITE) { f.values = d.value as string[]; Object.assign(f, { fetched_at: d.at, source_url: d.url, evidence: d.evidence, evidence_file: `next-data_${f.refresh.page}_buy.json`, verified: true }); dirty = true; }
      } else {
        // regex/contains facts bound to next_data: keep the pattern, record the observed value for a human to check.
        status = `observed ${JSON.stringify(d.value)} (pattern kept; check manually)`;
        if (WRITE) { Object.assign(f, { fetched_at: d.at, source_url: d.url, evidence: d.evidence, evidence_file: `next-data_${f.refresh.page}_buy.json` }); dirty = true; }
      }
      rows.push(`${task.id}\t${f.id}\t${status}\t${d.at}`);
      void before;
    } catch (e) {
      failed++;
      rows.push(`${task.id}\t${f.id}\tFETCH/PARSE FAILED (left unchanged): ${e instanceof Error ? e.message : e}\t-`);
    }
  }
  if (WRITE && dirty) {
    task.verified = task.expected_facts.filter((x) => x.critical).every((x) => x.verified);
    writeFileSync(path, JSON.stringify(task, null, 2) + "\n");
  }
}
console.log(["task\tfact\tstatus\tfetched_at", ...rows].join("\n"));
console.log(`\n${changed} changed, ${failed} failed, ${manual} manual (no binding). ${WRITE ? "Tasks updated." : "Dry run: pass --write to update tasks."}`);
if (changed > 0 && WRITE) console.log("Volatile values changed: regex facts that embed dates (e.g. delivery 'Nov 27', promo end '11/26') need a manual edit.");
