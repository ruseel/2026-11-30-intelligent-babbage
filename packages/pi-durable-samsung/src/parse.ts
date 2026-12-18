/**
 * Parsers for the non-API sources: landing/trade-in page JSON-LD, buy-page legal footnotes, the Compare iframe JSON.
 * All pure functions over strings / parsed JSON (no I/O) so they run in Workers and are unit-testable on fixtures.
 */
import type { CompareDevice, CompareFeatures, ContentFragmentItem, StaticData } from "./api/types.ts";
import { decodeEntities, htmlLines, htmlToText, stripHtml } from "./text.ts";
import type { DeviceFacts, Financing, Footnote, GalaxyCard, PolicySection, TradeInInfo, WaterResistance } from "./views.ts";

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

/** Product ItemList JSON-LD on a series or listing page (name + url for each model). */
export function parseItemListJsonLd(html: string): { name: string; url: string }[] {
  const out: { name: string; url: string }[] = [];
  const seen = new Set<string>();
  for (const b of jsonLdBlocks(html)) {
    const o = b as { "@type"?: string; itemListElement?: { item?: { name?: string; url?: string }; name?: string; url?: string }[] };
    if (o?.["@type"] !== "ItemList" || !Array.isArray(o.itemListElement)) continue;
    for (const el of o.itemListElement) {
      const item = el.item ?? el;
      const name = item.name ? htmlToText(item.name).replace(/\n/g, " ") : "";
      const url = (item.url ?? "").trim();
      if (!name || !url || seen.has(url)) continue;
      seen.add(url);
      out.push({ name, url });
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

// ───────────────────────────── Samsung Galaxy Card ─────────────────────────────

const num = (s: string) => Number(s.replace(/,/g, ""));

/** Q&A of a samsung.com/us/support/answer page (AEM accordion): every `<h2>` question with its answer, as text and as HTML. */
export function parseSupportAnswers(html: string): { title: string; items: { question: string; answer: string; answerHtml: string }[] } {
  const title = decodeEntities(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? "").replace(/\s+/g, " ").trim();
  const items: { question: string; answer: string; answerHtml: string }[] = [];
  const re = /<div class="article-accordian-main-split-acc">\s*<h2>([\s\S]*?)<\/h2>[\s\S]*?<div class="article-accordian-main-split-text ?">([\s\S]*?)<\/div>/g;
  for (const m of html.matchAll(re)) {
    const question = stripHtml(m[1]!);
    const answer = htmlToText(m[2]!);
    if (question && answer) items.push({ question, answer, answerHtml: m[2]! });
  }
  return { title, items };
}

/** The first `<table>` of an HTML fragment as rows of cell texts. */
function tableRows(html: string): string[][] {
  const table = /<table[\s\S]*?<\/table>/i.exec(html)?.[0] ?? "";
  return [...table.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((r) => [...r[1]!.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => stripHtml(c[1]!)));
}

/**
 * Samsung Galaxy Card from three samsung.com/us pages: the card landing page (annual fee, APRs, fees, issuer, VIP perk, pre-qualify link,
 * all from its legal footnotes), the "Benefits & Cash Rewards" support answers (rates, bonus, redemption) and "Application & Issuance".
 * Every field is optional when its sentence is missing, so a reworded page loses a field instead of failing the call; `terms` and `faq`
 * always carry the page text.
 */
export function parseGalaxyCard(pages: { landing: string; benefits: string; apply: string }, urls: { landing: string; benefits: string; apply: string }, fetchedAt: string): GalaxyCard {
  const paragraphs = [...pages.landing.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => htmlToText(m[1]!).replace(/[\u200b\ufeff]/g, "").replace(/\n/g, " ").trim()).filter(Boolean);
  const terms = paragraphs.filter((p) => /^\d\.\s?\S/.test(p) || /Annual Fee is|is issued by|Must be 18/.test(p));
  const legal = terms.join(" ");
  const landingText = stripHtml(pages.landing);

  const out: GalaxyCard = { url: urls.landing, fetchedAt, fees: {}, rewards: [], redemption: [], prequalifyNoCreditImpact: /no impact to your credit score/i.test(landingText), terms, faq: [] };
  const issuer = /issued by ([^.]+?) pursuant to a license from (Visa)/i.exec(legal);
  if (issuer) (out.issuer = issuer[1]!), (out.network = issuer[2]!);
  const fee = /Annual Fee is \$([\d,.]+)/i.exec(legal);
  if (fee) out.annualFee = num(fee[1]!);
  const apr = /variable APR is ([\d.]+)% to ([\d.]+)%/i.exec(legal);
  if (apr) {
    const cash = /variable APR for cash advances is ([\d.]+)%/i.exec(legal);
    const min = /minimum monthly interest charge will be \$([\d.]+)/i.exec(legal);
    out.apr = { purchasesMin: Number(apr[1]), purchasesMax: Number(apr[2]), ...(cash ? { cashAdvance: Number(cash[1]) } : {}), ...(min ? { minimumInterestCharge: Number(min[1]) } : {}) };
  }
  const fee3 = (label: string) => new RegExp(`${label} fee: (\\d+(?:\\.\\d+)?%(?:\\s*\\(min\\. \\$[\\d,.]+\\))?)`, "i").exec(legal)?.[1];
  const [bt, ca, fx] = [fee3("Balance transfer"), fee3("Cash advance"), fee3("Foreign transaction")];
  if (bt) out.fees.balanceTransfer = bt;
  if (ca) out.fees.cashAdvance = ca;
  if (fx) out.fees.foreignTransaction = fx;
  const age = /Must be (\d+) or older/i.exec(legal);
  if (age) out.minAge = Number(age[1]);
  const apply = /href="(https:\/\/card\.samsung\.com\/application)"/.exec(pages.landing);
  if (apply) out.applyUrl = apply[1]!;

  const vipPrice = /Samsung VIP Advantage is a \$([\d,.]+) annual membership/i.exec(legal);
  const vipOff = /(\d+)% off Samsung VIP Advantage/i.exec(landingText);
  const vipRewards = /earn (\d+)% cash rewards[^.]*?(?:purchase|renew)[^.]*?membership/i.exec(landingText);
  if (vipPrice || vipOff || vipRewards) out.vipAdvantage = { ...(vipPrice ? { price: num(vipPrice[1]!) } : {}), ...(vipOff ? { cardDiscountPct: Number(vipOff[1]) } : {}), ...(vipRewards ? { rewardsPct: Number(vipRewards[1]) } : {}) };

  const benefits = parseSupportAnswers(pages.benefits).items;
  const earn = benefits.find((q) => /what rewards do i earn/i.test(q.question));
  for (const line of (earn?.answer ?? "").split("\n")) {
    const r = /^(\d+(?:\.\d+)?)% cash rewards on (.+?)\.?$/i.exec(line.trim());
    if (r) out.rewards.push({ ratePct: Number(r[1]), category: r[2]! });
    const b = /^Earn \$([\d,]+) in bonus cash rewards after spending \$([\d,]+) on purchases in the first (\d+) days/i.exec(line.trim());
    if (b) out.welcomeBonus = { amount: num(b[1]!), minSpend: num(b[2]!), days: Number(b[3]) };
  }
  const redeem = benefits.find((q) => /how do i redeem my cash rewards\?/i.test(q.question));
  const [head, ...rows] = tableRows(redeem?.answerHtml ?? "");
  for (const row of rows) {
    const where = row.slice(1).flatMap((cell, i) => (cell.toUpperCase() === "X" && head?.[i + 1] ? [head[i + 1]!] : []));
    if (row[0]) out.redemption.push({ method: row[0].replace(/\s*\*$/, ""), where });
  }
  for (const [pageHtml, url] of [[pages.benefits, urls.benefits], [pages.apply, urls.apply]] as const)
    for (const q of parseSupportAnswers(pageHtml).items) out.faq.push({ question: q.question, answer: q.answer, source: url });
  return out;
}

// ───────────────────────────── Samsung Financing ─────────────────────────────

/** Every string in a parsed __NEXT_DATA__ tree (bounded), so payment copy is found wherever the page nests it. */
function collectStrings(node: unknown, out: string[] = [], depth = 0): string[] {
  if (depth > 14 || out.length > 4000) return out;
  if (typeof node === "string") {
    if (node.length > 40) out.push(node);
  } else if (Array.isArray(node)) for (const x of node) collectStrings(x, out, depth + 1);
  else if (node && typeof node === "object") for (const x of Object.values(node)) collectStrings(x, out, depth + 1);
  return out;
}

type RawPlan = { group: string; label?: string; planId?: string; paymentModeCode?: string; text?: string };

/** Payment-plan entries (`plan_id` / `paymentModeCode`) anywhere in the buy-page state, with their group's name/label. */
function collectPlans(node: unknown, group: { name?: string; label?: string }, out: RawPlan[] = [], depth = 0): RawPlan[] {
  if (depth > 14 || !node || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const x of node) collectPlans(x, group, out, depth + 1);
    return out;
  }
  const o = node as Record<string, unknown>;
  const here = {
    name: typeof o.groupName === "string" ? o.groupName : group.name,
    label: typeof o.label === "string" ? stripHtml(o.label) : group.label,
  };
  const planId = typeof o.plan_id === "string" ? o.plan_id : typeof o.planId === "string" ? o.planId : undefined;
  const code = typeof o.paymentModeCode === "string" ? o.paymentModeCode : undefined;
  if (planId || code) {
    const text = [o.title, o.description, o.text, o.label].find((x): x is string => typeof x === "string" && /APR|per month|\/mo/i.test(x));
    out.push({ group: here.name ?? here.label ?? "payment", ...(here.label ? { label: here.label } : {}), ...(planId ? { planId } : {}), ...(code ? { paymentModeCode: code } : {}), ...(text ? { text: stripHtml(text) } : {}) });
  }
  for (const x of Object.values(o)) collectPlans(x, here, out, depth + 1);
  return out;
}

const cleanText = (s: string) => htmlToText(s).replace(/[\u200b\ufeff]/g, "").replace(/\s+/g, " ").trim();
const monthsIn = (s: string) => {
  const out = new Set([...s.matchAll(/(\d{1,2})\s*(?:-|–)?\s*(?:months?|mos?\b)/gi)].map((m) => Number(m[1])));
  for (const m of s.matchAll(/((?:\d{1,2}\s*,\s*)+\d{1,2}\s*(?:or|and)\s*\d{1,2})\s*(?:months?|mos?\b)/gi)) for (const n of m[1]!.matchAll(/\d{1,2}/g)) out.add(Number(n[0]));
  return [...out].sort((a, b) => a - b);
};

/**
 * Samsung Financing from the /us/financing/ landing page (how to apply, Affirm footnote) plus one buy page's
 * payment plans and legal disclaimers (Affirm 0% APR monthly plans, Pay in 4 providers, and the TD Bank Samsung
 * Financing account terms: 0% APR equal payments and deferred-interest "No Interest if Paid in Full" offers).
 * The two are different products — Affirm powers the buy-page monthly plans; the TD Bank account is separate —
 * and the output keeps them apart. Every field is optional when its sentence is missing; `terms` always
 * carries the disclaimer text.
 */
export function parseFinancing(pages: { landing: string; buyPage: unknown }, urls: { landing: string; buyPage: string }, fetchedAt: string): Financing {
  const landingText = cleanText(pages.landing);
  const buyStrings = [...new Set(collectStrings(pages.buyPage).map(cleanText).filter(Boolean))];
  const disclaimers = buyStrings.filter((s) => /TD Bank|Samsung Financing account|No Interest if Paid|equal payments/i.test(s));
  const footnoteText = buyStrings.filter((s) => /Affirm|Klarna|Pay in 4/i.test(s)).join(" ");
  const allText = `${landingText} ${footnoteText} ${disclaimers.join(" ")}`;

  const stepPatterns = [/Choose Samsung Financing during checkout\.?/i, /Apply in seconds\.?/i, /Receive monthly billing statements[^.]*\.?/i, /Convenient terms up to \d+ months\.?/i];
  const steps = stepPatterns.map((re) => re.exec(landingText)?.[0]).filter((x): x is string => !!x);
  const upTo = /terms up to (\d+) months/i.exec(landingText);

  const range = /pay-over-time plans will be ([\d.]+)[–-]([\d.]+)% APR/i.exec(allText);
  const payIn4Apr = /Pay in 4[^.]{0,60}?([\d.]+)% APR/i.exec(allText);
  const example = /purchase price of \$([\d,]+(?:\.\d+)?) you could pay a down payment of \$([\d,]+(?:\.\d+)?) today, followed by (\d+) monthly payments of \$([\d,]+(?:\.\d+)?) at ([\d.]+)% APR or (\d+) interest-free payments of \$([\d,]+(?:\.\d+)?) every (\d+) weeks/i.exec(allText);
  const affirmTerms = [...new Set(allText.split(/(?<=[.!])\s+/).filter((s) => /Affirm/.test(s) && /APR|eligibility|down payment/i.test(s)))].slice(0, 8);

  const plans = collectPlans(pages.buyPage, {}).map((p) => {
    const term = /(\d{1,2})_MONTHLY/i.exec(p.planId ?? "") ?? /(\d{1,2})\s*(?:months?|mos?\b)/i.exec(p.text ?? "");
    const apr = /([\d.]+)% APR/i.exec(p.text ?? "");
    return { ...p, ...(term ? { termMonths: Number(term[1]) } : {}), ...(apr ? { aprPct: Number(apr[1]) } : {}) };
  });

  const payIn4: Financing["payIn4"] = [];
  for (const provider of ["Affirm", "Klarna", "PayPal"]) {
    const inPlans = plans.some((p) => /pay in 4/i.test(`${p.group} ${p.label ?? ""}`) && new RegExp(provider, "i").test(`${p.planId ?? ""} ${p.paymentModeCode ?? ""}`));
    const stateText = new RegExp(`${provider} Pay in 4 is available in all states except ([^.]+)\\.`, "i").exec(allText);
    if (!inPlans && !stateText) continue;
    const excludedStates = stateText ? stateText[1]!.split(/,| and /).map((s) => s.trim()).filter(Boolean) : [];
    payIn4.push({ provider, excludedStates, ...(stateText ? { text: stateText[0] } : {}) });
  }

  const issuer = /issued by (TD Bank(?:, N\.A\.)?)/i.exec(allText);
  const standardApr = /standard Purchase APR (?:is |of )?([\d.]+)%/i.exec(allText);
  const minInterest = /minimum interest charge (?:is |of )?\$([\d.]+)/i.exec(allText);
  const equalPayments = disclaimers
    .filter((s) => /equal payments/i.test(s) && /0% APR/.test(s))
    .map((text) => {
      const termsMonths = monthsIn(text);
      const factors = [...text.matchAll(/factor of (\.\d+|\d\.\d+)/gi)].map((m) => Number(m[1]));
      const repaymentFactors = factors.length === termsMonths.length ? termsMonths.map((months, i) => ({ months, factor: factors[i]! })) : [];
      return { aprPct: 0, termsMonths, repaymentFactors, text };
    });
  const deferredInterest = disclaimers
    .filter((s) => /No Interest if Paid in Full/i.test(s))
    .map((text) => ({ termsMonths: monthsIn(/No Interest if Paid in Full within ([^.]*)/i.exec(text)?.[1] ?? text), text }));

  return {
    url: urls.landing,
    buyPageUrl: urls.buyPage,
    fetchedAt,
    howItWorks: {
      steps,
      ...(upTo ? { advertisedTermsUpToMonths: Number(upTo[1]) } : {}),
      chooseAtCheckout: /Choose Samsung Financing during checkout/i.test(landingText),
      applyInSeconds: /Apply in seconds/i.test(landingText),
      monthlyStatements: /monthly billing statements/i.test(landingText),
    },
    affirm: {
      ...(range ? { payOverTimeAprMinPct: Number(range[1]), payOverTimeAprMaxPct: Number(range[2]) } : {}),
      ...(payIn4Apr ? { payIn4AprPct: Number(payIn4Apr[1]) } : {}),
      eligibilityCheck: /subject to an eligibility check/i.test(allText),
      mayNotBeAvailableEverywhere: /may not be available (everywhere|in all states)/i.test(allText),
      downPaymentMayBeRequired: /a down payment may be required/i.test(allText),
      ...(example
        ? {
            example: {
              purchasePrice: num(example[1]!),
              downPayment: num(example[2]!),
              monthlyPayments: Number(example[3]),
              monthlyAmount: num(example[4]!),
              aprPct: Number(example[5]),
              payIn4Payments: Number(example[6]),
              payIn4Amount: num(example[7]!),
              payIn4EveryWeeks: Number(example[8]),
            },
          }
        : {}),
      terms: affirmTerms,
    },
    ...(disclaimers.length
      ? {
          samsungFinancingAccount: {
            ...(issuer ? { issuer: issuer[1]!.trim() } : {}),
            subjectToCreditApproval: /subject to credit approval/i.test(allText),
            ...(standardApr ? { standardPurchaseAprPct: Number(standardApr[1]) } : {}),
            ...(minInterest ? { minimumInterestCharge: Number(minInterest[1]) } : {}),
            equalPayments,
            deferredInterest,
          },
        }
      : {}),
    plans,
    payIn4,
    terms: [...new Set([...disclaimers, ...affirmTerms])],
  };
}

// ───────────────────────────── Policy pages ─────────────────────────────

/** Page chrome headings (search overlay, footer, redirect dialogs) that are not policy content. */
const POLICY_NOISE = /^(global navigation bar|no suggestions|suggested searches|popular searches|recent searches|related products|recommended|was this article helpful\??|articles in this section|service at your fingertips!?|redirect notification|you are about to be redirected.*)$/i;

/**
 * A policy / help page (Samsung order-help article, Samsung Care+ page) as heading -> text sections.
 * Table cells become "a | b | c" lines so a return-policy table keeps its rows. Stops at the site footer.
 */
export function parsePolicySections(html: string): { title?: string; sections: PolicySection[] } {
  const body = html
    .replace(/<(script|style|noscript|svg)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<sup[^>]*>\s*(\d+)\s*<\/sup>/gi, "[$1] ")
    .replace(/<table[\s\S]*?<\/table>/gi, (t) => t.replace(/<\/?(?:p|div|span)\b[^>]*>|<br\s*\/?>/gi, " "))
    .replace(/<\/t[dh]>\s*<t[dh][^>]*>/gi, " | ")
    .replace(/<\/tr>/gi, "\n");
  const re = /<h([1-4])[^>]*>([\s\S]*?)<\/h\1>/gi;
  const heads: { heading: string; start: number; end: number }[] = [];
  // An empty heading (<h3></h3> under a pricing <h2>) is markup, not a section: its text stays with the heading above.
  for (const m of body.matchAll(re)) {
    const heading = stripHtml(m[2]!);
    if (heading) heads.push({ heading, start: m.index!, end: m.index! + m[0].length });
  }
  const sections: PolicySection[] = [];
  let title: string | undefined;
  for (let i = 0; i < heads.length; i++) {
    const h = heads[i]!;
    if (/^footer navigation$/i.test(h.heading)) break;
    if (POLICY_NOISE.test(h.heading)) continue;
    title ??= h.heading;
    const text = htmlToText(body.slice(h.end, heads[i + 1]?.start ?? body.length));
    // Long sections (legal footnotes) are split at line breaks so a `query` can pick the paragraph that matters.
    const parts: string[] = [];
    for (const raw of text ? text.split("\n") : []) {
      const line = raw.length > 1500 ? `${raw.slice(0, 1500)}…` : raw;
      const last = parts.at(-1);
      if (last !== undefined && last.length + line.length < 1500) parts[parts.length - 1] = `${last}\n${line}`;
      else parts.push(line);
    }
    parts.forEach((t, k) => sections.push({ heading: k ? `${h.heading} (cont.)` : h.heading, text: t }));
  }
  return { ...(title ? { title } : {}), sections };
}
