/**
 * Re-fetch ground truth from live samsung.com/us and compare it with the task catalog.
 *
 *   bun run refresh -- [--write] [--suite us|kr|spec|all] [--pace-ms 1500]
 *
 * Every fact with a `refresh` binding is re-derived. Bindings:
 *  - next_data: buy page __NEXT_DATA__ (currentPrice, msrpPrice, savings, stock, deliveryDate, colors, ...)
 *  - page_text: the page text must still contain `contains`
 *  - library_product / library_offers / library_carrier_credit / library_trade_in_quote / library_reviews: SamsungService.getProduct / getOffers (default SKU, or one SKU for carrier credits) / getTradeInQuote / getReviews
 *  - computed subtract: left minus right (same-task number facts), after those facts are refreshed
 *  - computed min_is: live library prices; the claim holds when `expect` is uniquely cheapest
 *
 * With --write, changed numbers/sets are updated in place and every successfully collected fact
 * gets `collectedAt` (and `fetched_at`) stamped. A fact whose source cannot be fetched or parsed
 * is left unchanged and reported (never invented). Raw dumps go to gitignored ground-truth/raw/.
 *
 * Network notes: samsung.com sits behind Akamai; from some egress IPs requests time out or get 403.
 * Retry later or use HTTPS_PROXY. robots.txt disallows /us/api/ and /*\/search/; this script only
 * reads public product pages and the library's documented endpoints.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { importSamsungLib, samsungHttpFetch } from "../src/adapters/pi-import.ts";
import {
  applyNumber, applyObservation, applySet, carrierCreditValue, carrierExclusiveColors, cheapestOf, tradeInQuoteValue, isoNow, monthDayDisplay, monthDayPattern,
  offerValues, parseMonthDay, patternHolds, priceGap, productValue, reviewValues, stampCollected,
  type OfferSnap, type ProductSnap, type ReviewSnap,
} from "../src/refresh-gt.ts";
import { suiteDirs } from "../src/tasks.ts";
import type { ExpectedFact, RefreshBinding, Task } from "../src/types.ts";

const WRITE = process.argv.includes("--write");
const ROOT = new URL("..", import.meta.url).pathname;
const RAW = join(ROOT, "ground-truth", "raw");
const UA = process.env.BENCH_UA ?? "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36";
const paceIdx = process.argv.indexOf("--pace-ms");
const PACE = Number(paceIdx >= 0 ? process.argv[paceIdx + 1] : 1500);
mkdirSync(RAW, { recursive: true });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function get(url: string): Promise<{ html: string; at: string; finalUrl: string }> {
  let last: unknown;
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url, { headers: { "user-agent": UA, accept: "text/html", "accept-language": "en-US,en;q=0.9" }, signal: AbortSignal.timeout(60_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return { html: await res.text(), at: isoNow(), finalUrl: res.url };
    } catch (e) { last = e; await sleep(2000 * (i + 1)); }
  }
  throw new Error(`GET ${url} failed: ${last instanceof Error ? (last as Error & { cause?: { code?: string } }).cause?.code ?? last.message : last}`);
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
    const skus = products.map((p: Record<string, unknown>) => Object.fromEntries(keep.map((k) => [k, p[k]]))) as Sku[];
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

async function deriveNextData(b: Extract<RefreshBinding, { kind: "next_data" }>): Promise<{ value: unknown; at: string; url: string; evidence: string; evidence_file: string }> {
  const { skus, at, url } = await buyPage(b.page);
  const sel = skus.filter((s) => s.familyMktName === b.family && (b.carrier === undefined || (b.carrier === "none" ? !(s.attributes?.Carrier ?? s.attributes?.Connectivity) : (s.attributes?.Carrier ?? s.attributes?.Connectivity) === b.carrier)) && (b.storage === undefined || s.attributes?.Storage === b.storage));
  if (!sel.length) throw new Error(`no SKU for ${JSON.stringify(b)}`);
  const ev = (v: unknown) => `__NEXT_DATA__ products where familyMktName="${b.family}"${b.carrier ? `, Carrier=${b.carrier}` : ""}${b.storage ? `, Storage=${b.storage}` : ""} (${sel.length} SKUs): ${b.field}=${JSON.stringify(v)}`;
  const one = (f: (s: Sku) => unknown) => { const vs = [...new Set(sel.map(f).map((x) => JSON.stringify(x)))]; if (vs.length > 1) throw new Error(`${b.field} differs across SKUs: ${vs.join(", ")}`); return JSON.parse(vs[0]!); };
  let value: unknown;
  switch (b.field) {
    case "currentPrice": value = one((s) => s.currentPrice); break;
    case "msrpPrice": value = one((s) => s.msrpPrice); break;
    case "savings": value = one((s) => Math.round((s.msrpPrice - s.currentPrice) * 100) / 100); break;
    case "stock": value = sel.every((s) => s.stockFlag === "Y"); break;
    case "deliveryDate": value = mode(sel.map((s) => (s.deliveryDate ?? "").trim())); break;
    case "colors": value = [...new Set(sel.map((s) => s.attributes.Color))]; break;
    case "storages": value = [...new Set(sel.map((s) => s.attributes.Storage))]; break;
    case "carriers": value = [...new Set(skus.filter((s) => s.familyMktName === b.family).map((s) => s.attributes?.Carrier ?? s.attributes?.Connectivity))]; break;
    case "carrierExclusiveColors": {
      if (!b.carrier) throw new Error("carrierExclusiveColors needs a carrier");
      value = carrierExclusiveColors(skus.filter((s) => s.familyMktName === b.family).map((s) => ({ carrier: s.attributes?.Carrier ?? s.attributes?.Connectivity, color: s.attributes?.Color })), b.carrier);
      break;
    }
    case "starRating": value = Math.round(Number(mode(sel.map((s) => s.reviews?.starRating))) * 100) / 100; break;
    case "reviewCount": value = Number(mode(sel.map((s) => s.reviews?.reviewCount))); break;
  }
  return { value, at, url, evidence: ev(value), evidence_file: `next-data_${b.page}_buy.json` };
}

type Lib = { svc: InstanceType<Awaited<ReturnType<typeof importSamsungLib>>["SamsungService"]> };
let lib: Lib | undefined;
async function service(): Promise<Lib> {
  if (lib) return lib;
  const mod = await importSamsungLib();
  const fetchImpl = await samsungHttpFetch();
  lib = { svc: new mod.SamsungService(fetchImpl ? { fetch: fetchImpl } : {}) };
  return lib;
}

const productCache = new Map<string, Promise<ProductSnap>>();
const offerCache = new Map<string, Promise<OfferSnap & { at: string; url: string }>>();
const reviewCache = new Map<string, Promise<ReviewSnap & { at: string; url: string }>>();
let lastLibAt = 0;
async function paced<T>(f: () => Promise<T>): Promise<T> {
  const wait = PACE - (Date.now() - lastLibAt);
  if (wait > 0) await sleep(wait);
  try { return await f(); } finally { lastLibAt = Date.now(); }
}

function asProduct(r: unknown, family: string): ProductSnap {
  const p = r as ProductSnap & { error?: string };
  if (!p || typeof p !== "object" || !Array.isArray(p.variants)) throw new Error(`getProduct(${family}): ${p?.error ?? "no variants"}`);
  return p;
}

function getProduct(family: string): Promise<ProductSnap> {
  if (!productCache.has(family)) productCache.set(family, (async () => {
    const { svc } = await service();
    const r = await paced(() => svc.getProduct({ family, category: "smartphones" }));
    writeFileSync(join(RAW, `lib_${family}_product.json`), JSON.stringify({ snapshotAt: isoNow(), result: r }, null, 2));
    return asProduct(r, family);
  })());
  return productCache.get(family)!;
}

function getOffers(family: string): Promise<OfferSnap & { at: string; url: string }> {
  if (!offerCache.has(family)) offerCache.set(family, (async () => {
    const { svc } = await service();
    const r = await paced(() => svc.getOffers({ family, category: "smartphones" }));
    const rec = r as unknown as { asOf?: string };
    const at = rec.asOf ? isoNow(new Date(rec.asOf)) : isoNow();
    writeFileSync(join(RAW, `lib_${family}_offers.json`), JSON.stringify({ snapshotAt: at, result: r }, null, 2));
    if (!r || typeof r !== "object" || "error" in (r as object)) throw new Error(`getOffers(${family}): ${JSON.stringify(r).slice(0, 200)}`);
    return { ...(r as OfferSnap), at, url: `https://www.samsung.com/us/smartphones/${family}/buy/` };
  })());
  return offerCache.get(family)!;
}

const skuOfferCache = new Map<string, Promise<OfferSnap & { at: string; url: string }>>();
/** getOffers for one SKU (carrier SKUs carry the gated bill credits); the family call above only sees the default SKU. */
function getOffersForSku(family: string, sku: string): Promise<OfferSnap & { at: string; url: string }> {
  const key = `${family}|${sku}`;
  if (!skuOfferCache.has(key)) skuOfferCache.set(key, (async () => {
    const { svc } = await service();
    const r = await paced(() => svc.getOffers({ family, category: "smartphones", sku }));
    const rec = r as unknown as { asOf?: string };
    const at = rec.asOf ? isoNow(new Date(rec.asOf)) : isoNow();
    writeFileSync(join(RAW, `lib_${family}_${sku}_offers.json`), JSON.stringify({ snapshotAt: at, result: r }, null, 2));
    if (!r || typeof r !== "object" || "error" in (r as object)) throw new Error(`getOffers(${family}, ${sku}): ${JSON.stringify(r).slice(0, 200)}`);
    return { ...(r as OfferSnap), at, url: `https://www.samsung.com/us/smartphones/${family}/buy/` };
  })());
  return skuOfferCache.get(key)!;
}


const quoteCache = new Map<string, Promise<import("../src/refresh-gt.ts").TradeInQuoteSnap & { at: string; url: string }>>();
function getTradeInQuote(family: string, query: string, sku?: string): Promise<import("../src/refresh-gt.ts").TradeInQuoteSnap & { at: string; url: string }> {
  const key = `${family}|${sku ?? ""}|${query}`;
  if (!quoteCache.has(key)) quoteCache.set(key, (async () => {
    const { svc } = await service();
    const r = await paced(() => svc.getTradeInQuote({ family, category: "smartphones", ...(sku ? { sku } : {}) }, { query }));
    const rec = r as unknown as { asOf?: string };
    const at = rec.asOf ? isoNow(new Date(rec.asOf)) : isoNow();
    const slug = query.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const file = `lib_${family}${sku ? `_${sku}` : ""}_trade-in-quote_${slug}.json`;
    writeFileSync(join(RAW, file), JSON.stringify({ snapshotAt: at, result: r }, null, 2));
    if (!r || typeof r !== "object" || "error" in (r as object) || !Array.isArray((r as { matches?: unknown }).matches)) throw new Error(`getTradeInQuote(${family}, ${query}): ${JSON.stringify(r).slice(0, 200)}`);
    return { ...(r as import("../src/refresh-gt.ts").TradeInQuoteSnap), at, url: `https://www.samsung.com/us/smartphones/${family}/buy/` };
  })());
  return quoteCache.get(key)!;
}

function getReviews(family: string): Promise<ReviewSnap & { at: string; url: string }> {
  if (!reviewCache.has(family)) reviewCache.set(family, (async () => {
    const { svc } = await service();
    const r = await paced(() => svc.getReviews({ family, category: "smartphones" }));
    const at = isoNow();
    writeFileSync(join(RAW, `lib_${family}_reviews.json`), JSON.stringify({ snapshotAt: at, result: r }, null, 2));
    const rec = r as ReviewSnap & { error?: string };
    if (!rec || typeof rec.average !== "number") throw new Error(`getReviews(${family}): ${rec?.error ?? "no average"}`);
    return { ...rec, at, url: `https://www.samsung.com/us/smartphones/${family}/buy/` };
  })());
  return reviewCache.get(family)!;
}

function statusOf(r: { status: string; before?: unknown; after?: unknown }): string {
  if (r.status === "changed") return `CHANGED ${r.before} -> ${r.after}`;
  if (r.status === "unverified") return "UNVERIFIED (observed value does not support the claim; left unverified, not invented)";
  return "same";
}

function applyDerived(f: ExpectedFact, d: { value: unknown; at: string; url: string; evidence: string; evidence_file?: string }): { status: string; at: string } {
  const extra = { source_url: d.url, evidence: d.evidence, ...(d.evidence_file ? { evidence_file: d.evidence_file } : {}) };
  if (f.kind === "number" && typeof d.value === "number") return { status: statusOf(applyNumber(f, d.value, d.at, extra)), at: d.at };
  if (f.kind === "set" && Array.isArray(d.value)) return { status: statusOf(applySet(f, d.value as string[], d.at, extra)), at: d.at };
  if ((f.kind === "regex" || f.kind === "contains") && d.value != null) {
    const observedDate = typeof d.value === "string" ? parseMonthDay(d.value) : undefined;
    const existingDate = parseMonthDay(f.description) ?? ("pattern" in f ? parseMonthDay(f.pattern) : undefined);
    const sameDay = Boolean(observedDate && existingDate && observedDate.month === existingDate.month && observedDate.day === existingDate.day);
    const ok = typeof d.value === "boolean" ? d.value : sameDay ? true : f.kind === "regex" ? patternHolds(f, `${d.value} ${d.evidence}`) : true;
    const replacement = !ok && observedDate && f.kind === "regex"
      ? { pattern: monthDayPattern(observedDate), description: rewriteDateDescription(f.description, observedDate) }
      : {};
    const r = applyObservation(f, { holds: ok, evidence: d.evidence, ...replacement }, d.at, extra);
    const detail = typeof d.value === "boolean" || typeof d.value === "string" || typeof d.value === "number" ? ` observed ${JSON.stringify(d.value)}` : "";
    return { status: r.status === "same" ? "same" : r.status === "unverified" ? statusOf(r) : `CHANGED${detail}`, at: d.at };
  }
  stampCollected(f, d.at, extra);
  return { status: `observed ${JSON.stringify(d.value)} (pattern kept; check manually)`, at: d.at };
}

function rewriteDateDescription(desc: string, md: { month: number; day: number }): string {
  const display = monthDayDisplay(md);
  const slash = `${md.month}/${md.day}`;
  return desc
    .replace(/Get it by [A-Za-z]+\.? \d{1,2}/, `Get it by ${display}`)
    .replace(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? \d{1,2}(?:, \d{4})?/g, display)
    .replace(/\d{1,2}\s*\/\s*\d{1,2}/, slash);
}

async function deriveLibrary(b: RefreshBinding): Promise<{ value: unknown; at: string; url: string; evidence: string; evidence_file: string }> {
  if (b.kind === "library_product") {
    const p = await getProduct(b.family);
    const at = isoNow(p.fetchedAt ? new Date(p.fetchedAt) : new Date());
    const d = productValue(p, { storage: b.storage, carrier: b.carrier, color: b.color }, b.field);
    return { value: d.value, at, url: p.url ?? `https://www.samsung.com/us/smartphones/${b.family}/buy/`, evidence: d.evidence, evidence_file: `lib_${b.family}_product.json` };
  }
  if (b.kind === "library_offers") {
    const o = await getOffers(b.family);
    const v = offerValues(o);
    const value = b.field === "maxInstantTradeInCredit" ? v.maxInstantTradeInCredit : b.field === "instantDiscount" ? v.instantDiscount : v.cannotCombine;
    if (value === undefined) throw new Error(`getOffers(${b.family}): no ${b.field}`);
    return { value, at: o.at, url: o.url, evidence: v.evidence, evidence_file: `lib_${b.family}_offers.json` };
  }
  if (b.kind === "library_carrier_credit") {
    const o = await getOffersForSku(b.family, b.sku);
    const v = carrierCreditValue(o.carrierCredits ?? [], { carrier: b.carrier, requiresTradeIn: b.requiresTradeIn, plan: b.plan }, b.field, b.expectOffered);
    return { value: v.value, at: o.at, url: o.url, evidence: v.evidence, evidence_file: `lib_${b.family}_${b.sku}_offers.json` };
  }
  if (b.kind === "library_trade_in_quote") {
    const o = await getTradeInQuote(b.family, b.query, b.sku);
    const v = tradeInQuoteValue(o, { deviceName: b.deviceName, carrier: b.carrier, requiresTradeIn: b.requiresTradeIn }, b.field, b.expectMatched, b.expectListed);
    const slug = b.query.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return { value: v.value, at: o.at, url: o.url, evidence: v.evidence, evidence_file: `lib_${b.family}${b.sku ? `_${b.sku}` : ""}_trade-in-quote_${slug}.json` };
  }
  if (b.kind === "library_reviews") {
    const r = await getReviews(b.family);
    const v = reviewValues(r);
    const value = b.field === "average" ? v.average : b.field === "count" ? v.count : v.recommendPercent;
    if (value === undefined) throw new Error(`getReviews(${b.family}): no ${b.field}`);
    return { value, at: r.at, url: r.url, evidence: v.evidence, evidence_file: `lib_${b.family}_reviews.json` };
  }
  throw new Error(`not a library binding: ${b.kind}`);
}

async function deriveComputed(task: Task, b: Extract<RefreshBinding, { kind: "computed" }>): Promise<{ value: unknown; at: string; url: string; evidence: string }> {
  if (b.op === "subtract") {
    const left = task.expected_facts.find((f) => f.id === b.left);
    const right = task.expected_facts.find((f) => f.id === b.right);
    if (left?.kind !== "number" || right?.kind !== "number") throw new Error(`subtract needs number facts ${b.left}, ${b.right}`);
    const at = [left.collectedAt, right.collectedAt, left.fetched_at, right.fetched_at].filter(Boolean).sort().at(-1)!;
    const value = priceGap(left.value, right.value);
    return { value, at, url: left.source_url, evidence: `${left.description} ${left.value} - ${right.description} ${right.value} = ${value}` };
  }
  const rows: { name: string; price: number }[] = [];
  let at = isoNow();
  let url = "";
  for (const c of b.candidates) {
    const p = await getProduct(c.family);
    const d = productValue(p, { storage: c.storage, carrier: c.carrier }, "currentPrice");
    if (typeof d.value !== "number") throw new Error(`no price for ${c.name}`);
    rows.push({ name: c.name, price: d.value });
    at = isoNow(p.fetchedAt ? new Date(p.fetchedAt) : new Date());
    url = p.url ?? url;
  }
  const w = cheapestOf(rows);
  return { value: { holds: w.unique && w.name === b.expect, cheapest: w.name, price: w.price, unique: w.unique }, at, url, evidence: w.evidence };
}

const si = process.argv.indexOf("--suite");
const files = suiteDirs(ROOT, si >= 0 ? process.argv[si + 1]! : "us").flatMap((d) => readdirSync(d).filter((f) => f.endsWith(".json")).sort().map((f) => join(d, f)));
const loaded = files.map((path) => ({ path, task: JSON.parse(readFileSync(path, "utf8")) as Task }));
const rows: string[] = [];
let changed = 0, failed = 0, manual = 0, unverified = 0;

function isComputed(b: RefreshBinding | undefined): b is Extract<RefreshBinding, { kind: "computed" }> {
  return b?.kind === "computed";
}

async function refreshFact(task: Task, f: ExpectedFact): Promise<void> {
  if (!f.refresh) { manual++; rows.push(`${task.id}\t${f.id}\tmanual\t-`); return; }
  try {
    let derived: { value: unknown; at: string; url: string; evidence: string; evidence_file?: string };
    if (f.refresh.kind === "page_text") {
      const { text, at } = await pageText(f.refresh.url);
      const ok = norm(text).includes(norm(f.refresh.contains));
      derived = { value: ok, at, url: f.refresh.url, evidence: ok ? f.refresh.contains : "", evidence_file: `page-text_${new URL(f.refresh.url).pathname.split("/").filter(Boolean).slice(1).join("_") || "home"}.txt` };
      if (!WRITE) { rows.push(`${task.id}\t${f.id}\t${ok ? "same" : "EVIDENCE MISSING"}\t${at}`); return; }
      if (!ok) { stampCollected(f, at, { verified: false, note: `evidence not found on ${f.refresh.url} at ${at}`, source_url: f.refresh.url }); rows.push(`${task.id}\t${f.id}\tEVIDENCE MISSING\t${at}`); return; }
      stampCollected(f, at, { source_url: f.refresh.url, evidence_file: derived.evidence_file });
      rows.push(`${task.id}\t${f.id}\tsame\t${at}`);
      return;
    }
    if (f.refresh.kind === "next_data") derived = await deriveNextData(f.refresh);
    else if (f.refresh.kind === "computed") derived = await deriveComputed(task, f.refresh);
    else derived = await deriveLibrary(f.refresh);
    if (!WRITE) {
      const preview = f.kind === "number" && typeof derived.value === "number" && Math.abs(derived.value - f.value) > 1e-9
        ? `CHANGED ${f.value} -> ${derived.value}`
        : f.kind === "set" && Array.isArray(derived.value) && [...f.values].sort().join("|") !== [...(derived.value as string[])].sort().join("|")
          ? `CHANGED [${f.values}] -> [${derived.value}]`
          : `observed ${JSON.stringify(derived.value)}`;
      rows.push(`${task.id}\t${f.id}\t${preview}\t${derived.at}`);
      if (preview.startsWith("CHANGED")) changed++;
      return;
    }
    const r = f.refresh.kind === "computed" && f.refresh.op === "min_is"
      ? applyObservation(f, { holds: Boolean((derived.value as { holds?: boolean }).holds), evidence: derived.evidence, note: `cheapest is ${(derived.value as { cheapest?: string }).cheapest}` }, derived.at, { source_url: derived.url, evidence: derived.evidence })
      : applyDerived(f, derived);
    if (r.status.startsWith("CHANGED")) changed++;
    if (r.status.startsWith("UNVERIFIED")) unverified++;
    rows.push(`${task.id}\t${f.id}\t${r.status}\t${r.at}`);
  } catch (e) {
    failed++;
    rows.push(`${task.id}\t${f.id}\tFETCH/PARSE FAILED (left unchanged): ${e instanceof Error ? e.message : e}\t-`);
  }
}

for (const { task } of loaded) {
  for (const f of task.expected_facts) {
    if (isComputed(f.refresh)) continue;
    await refreshFact(task, f);
  }
}
for (const { task } of loaded) {
  for (const f of task.expected_facts) {
    if (!isComputed(f.refresh)) continue;
    await refreshFact(task, f);
  }
}
if (WRITE) {
  for (const { path, task } of loaded) {
    task.verified = task.expected_facts.filter((x) => x.critical).every((x) => x.verified);
    writeFileSync(path, JSON.stringify(task, null, 2) + "\n");
  }
}

console.log(["task\tfact\tstatus\tcollectedAt", ...rows].join("\n"));
console.log(`\n${changed} changed, ${failed} failed, ${unverified} unverified, ${manual} manual (no binding). ${WRITE ? "Tasks updated." : "Dry run: pass --write to update tasks."}`);
if (changed > 0 && WRITE) console.log("Volatile values changed: re-run the suite against this collectedAt so scores reflect current samsung.com.");
