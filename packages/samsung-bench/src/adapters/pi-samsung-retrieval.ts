/**
 * Baseline adapter with NO language model. It calls pi-durable-samsung's SamsungService the way an agent's tools
 * would (search -> getProduct (buy page + ecom-data) -> getSpecs -> getFeatures (FAQ) -> getOffers) and returns a
 * compact fact dump. It measures whether the library can REACH the ground-truth facts (tool coverage), not answer
 * quality: expect decent deterministic recall and a poor judge score. Needs network access to samsung.com.
 *   --adapter pi-retrieval      (falls back to the older SamsungClient API if SamsungService is absent)
 */
import type { Adapter } from "../types.ts";
import { importSamsungLib, samsungHttpFetch } from "./pi-import.ts";

// Which extra library tools a question calls for (keyword routing like an agent's tool choice; no task-specific facts).
const WANTS_FAQ = /pen|stylus|colou?r|exclusive|storage|water|dust|waterproof|battery|privacy|transfer|iphone|ios|펜|스타일러스|색상|컬러|색깔|전용|단독|용량|저장|방수|방진|배터리|프라이버시|사생활|아이폰|옮기/i;
const WANTS_FOOTNOTE = /water|dust|waterproof|resist|\bip\s?\d|방수|방진|물에|침수/i;
const WANTS_OFFERS = /trade|deal|discount|price|cost|cheap|offer|black friday|보상|할인|가격|얼마|최저|싸|저렴|혜택|프로모션|블랙\s?프라이데이|세일|사은품|증정/i;
const WANTS_TRADE = /trade|보상|트레이드/i;
// The grader reads only the first 6000 chars of an answer (BENCH_MAX_ANSWER_CHARS): keep the generic spec dump small.
const SPEC_BUDGET = 2500;
// The FAQ text is English: Korean question words map to the English query words.
const KO_FAQ: [RegExp, string][] = [[/펜|스타일러스/, "s pen"], [/색상|컬러|색깔/, "color"], [/전용|단독/, "exclusive"], [/용량|저장/, "storage"], [/방수|물에|침수/, "water"], [/방진|먼지/, "dust"], [/배터리/, "battery"]];
const faqQuery = (q: string) => [...new Set([...FAQ_TERMS.filter(([re]) => re.test(q)).map(([, w]) => w), ...(q.match(/s[ -]?pen|stylus|colou?r|exclusive|storage|water\w*|dust|battery/gi) ?? []).map((w) => w.toLowerCase()), ...KO_FAQ.filter(([re]) => re.test(q)).map(([, w]) => w)])].join(" ");

const SPEC_WORDS = /camera|zoom|battery|display|size|resolution|water|ip\s?\d|pen|weight|storage|processor|charging|카메라|줌|배터리|화면|디스플레이|크기|해상도|방수|펜|무게|용량|프로세서|충전/i;

/** Question words (Korean or English) -> spec-row / FAQ / feature keywords, so the dump puts the rows the question is about
 *  first (an agent would pick the same rows). Generic shopping vocabulary, not task-specific values. */
const TERMS: [RegExp, RegExp][] = [
  [/보안|업데이트|security|update/i, /security|update|OS upgrade/i], [/이어폰|헤드폰|단자|잭|earjack|headphone|audio jack/i, /earjack|usb interface/i],
  [/블루투스|bluetooth/i, /bluetooth/i], [/무게|가벼|weigh/i, /weight/i], [/크기|사이즈|두께|가로|세로|dimension|thick|size/i, /dimension|size \(/i],
  [/동영상|영상|녹화|슬로|video|slow/i, /video|slow motion/i], [/화면|디스플레이|인치|screen|display/i, /size \(|display/i], [/카메라|화소|줌|camera|zoom|megapixel|셀카|selfie/i, /camera|zoom/i],
  [/배터리|battery/i, /battery|playback/i], [/충전|charg/i, /charg/i], [/램|ram|메모리|memory/i, /memory|ram/i], [/용량|저장|storage/i, /storage|memory/i],
  [/방수|방진|water|dust/i, /water|ip|build/i], [/프레임|재질|내구|튼튼|떨어|durab|frame|sturdy/i, /build|durab|frame|glass/i],
];
const FAQ_TERMS: [RegExp, string][] = [[/아이폰|iphone|ios|옮기|이전|transfer|switch/i, "transfer ios"], [/프라이버시|사생활|privacy/i, "privacy display"], [/내구|튼튼|durab/i, "durable"], [/구성품|박스|충전기|in the box|charger/i, "box included"]];
const termRes = (q: string) => TERMS.filter(([qre]) => qre.test(q)).map(([, row]) => row);
const WANTS_BOX = /구성품|박스|충전기|in the box|charger|comes with/i;
const WANTS_MONTHLY = /할부|월\s*납|한\s*달|monthly|per month|financ/i;

/** Korean product words -> English, so "갤럭시 S26 울트라" / "Z 폴드8" / "플립8" read like "Galaxy S26 Ultra" / "Z Fold8". */
const KO_PRODUCT: [RegExp, string][] = [[/갤럭시/g, "Galaxy "], [/트라이\s?폴드/g, "TriFold"], [/폴드/g, "Fold"], [/플립/g, "Flip"], [/울트라/g, " Ultra"], [/플러스/g, " Plus"], [/엣지/g, " Edge"], [/에프이/g, " FE"]];
// "Galaxy" is optional: Korean users type "S26 울트라", "폴드8", "A57". Digits must not be glued to a preceding letter/digit.
const PRODUCT_RE = /(?<![A-Za-z0-9])(?:Galaxy\s*)?(?:(?:Z\s*)?(?:Fold|Flip)\s?\d+(?:\s?(?:Ultra|FE)\b)?|(?:Z\s?)?TriFold|[SA]\s?\d{2}(?:\s?(?:Ultra|FE|Edge|Plus)(?![a-z])|\s?\+|\s?5G)?)/gi;
/** Canonical "Galaxy ..." name for a match: "Fold8 Ultra" -> "Galaxy Z Fold8 Ultra", "s26 plus" -> "Galaxy S26+", "A57" -> "Galaxy A57". */
function canonicalName(m: string): string {
  let x = m.replace(/^Galaxy\s*/i, "").replace(/\s+/g, " ").trim();
  x = x.replace(/^z\s*/i, "").replace(/^(fold|flip)\s?(\d+)/i, (_a, k: string, n: string) => `Z ${k[0]!.toUpperCase()}${k.slice(1).toLowerCase()}${n}`).replace(/^trifold/i, "Z TriFold");
  x = x.replace(/^([sa])\s?(\d{2})/i, (_a, k: string, n: string) => `${k.toUpperCase()}${n}`).replace(/\s?(?:\+|plus)$/i, "+").replace(/\s?ultra$/i, " Ultra").replace(/\s?fe$/i, " FE").replace(/\s?edge$/i, " Edge").replace(/\s?5g$/i, " 5G");
  return `Galaxy ${x}`;
}
/** Product names asked about, in order. "S26 series" / "S26 시리즈" / "S26 라인업" = S26, S26+, S26 Ultra. */
export function productNames(question: string): string[] {
  let q = question;
  for (const [re, en] of KO_PRODUCT) q = q.replace(re, en);
  q = q.replace(/[ \t]{2,}/g, " ");
  const names: string[] = [];
  for (const m of q.matchAll(PRODUCT_RE)) {
    const name = canonicalName(m[0]);
    const after = q.slice(m.index! + m[0].length, m.index! + m[0].length + 8);
    if (/^\s*(?:series|시리즈|라인업|lineup)/i.test(after) && /^Galaxy S\d{2}$/.test(name)) names.push(name, `${name}+`, `${name} Ultra`);
    else names.push(name);
  }
  return [...new Set(names)];
}

export async function createPiRetrievalAdapter(): Promise<Adapter> {
  const lib = await importSamsungLib();
  if (typeof lib.SamsungService !== "function") throw new Error("pi-durable-samsung exports no SamsungService (library API changed?)");
  const fetch = await samsungHttpFetch();
  const svc = new lib.SamsungService(fetch ? { fetch } : {});
  const safe = async <T>(trace: unknown[], name: string, f: () => Promise<T>): Promise<T | undefined> => {
    try { const r = await f(); trace.push({ tool: name, ok: true }); return r; } catch (e) { trace.push({ tool: name, error: e instanceof Error ? e.message : String(e) }); return undefined; }
  };
  return {
    name: "pi-retrieval",
    async ask(req, { signal }) {
      const asked = productNames(req.question);
      const names = asked.map((a) => a.replace(/\+$/, " plus"));
      const trace: unknown[] = [];
      const parts: string[] = [];
      const citations: string[] = [];
      for (const [i, name] of names.slice(0, 3).entries()) {
        const exact = asked[i]!.toLowerCase();
        const hits = (await safe(trace, `search(${name})`, () => svc.search(name, { limit: 3, signal }))) as any[] | undefined;
        const want = name.toLowerCase().replace(/^galaxy\s+/, "").replace(/\s+/g, "-");
        const hit = hits?.find((h) => h.family.endsWith(want)) ?? hits?.[0];
        if (!hit) { parts.push(`No samsung.com family found for "${name}".`); continue; }
        const ref = { family: hit.family, category: hit.category };
        const p: any = await safe(trace, `getProduct(${hit.family})`, () => svc.getProduct(ref, { signal }));
        const L: string[] = [];
        const G: string[] = []; // generic context: only what still fits the grader's answer budget
        if (p) {
          citations.push(p.url);
          L.push(`${p.name} (${p.url}, fetched ${p.fetchedAt}, prices from ${p.priceSource})`);
          const excl = new Set<string>(p.exclusiveColors ?? []);
          for (const [axis, vals] of Object.entries(p.options ?? {}))
            L.push(`${axis}: ${(vals as string[]).map((v) => (excl.has(v) ? `${v} (Samsung.com-exclusive color, only available at Samsung.com and Samsung Experience Stores)` : (p.outOfStockOptions ?? []).includes(v) ? `${v} (Out of Stock)` : v)).join(", ")}`);
          const rows = new Map<string, string>();
          // A buy page can hold several devices (the S26 page also sells S26 FE and S26+): keep the asked one.
          const mine = (p.variants ?? []).filter((v: any) => { const t = String(v.title ?? "").toLowerCase(); return t.startsWith(exact + " ") && /^\d/.test(t.slice(exact.length + 1)); });
          for (const v of mine.length ? mine : p.variants ?? []) {
            if (v.carrier && v.carrier !== "Unlocked") continue;
            const k = `${String(v.title).replace(/\s*\(.*$/, "")}`;
            if (!rows.has(k)) rows.set(k, `${k}: $${v.price}${v.listPrice && v.listPrice !== v.price ? ` (was $${v.listPrice}${v.savings ? `, save $${v.savings}` : ""})` : ""}${v.availability ? `, ${v.availability}` : v.inStock === undefined ? "" : v.inStock ? ", in stock" : ", out of stock"}${v.delivery ? `, ${v.delivery.trim()}` : ""}${WANTS_MONTHLY.test(req.question) && v.monthlyPrice ? `, or $${v.monthlyPrice}/month x ${String(v.installmentTerm ?? "").replace(/\D+/g, "")} months` : ""}${WANTS_OFFERS.test(req.question) && v.badge ? `, ${v.badge} price badge until ${String(v.badgeEnds ?? "").slice(0, 10)}` : ""}`);
          }
          L.push(...[...rows.values()].map((r) => `- ${r}`));
          if (p.waterResistance) L.push(`Water resistance: ${p.waterResistance.rating}${p.waterResistance.depthMeters ? `, up to ${p.waterResistance.depthMeters} meters for ${p.waterResistance.minutes ?? "?"} minutes` : ""}. ${String(p.waterResistance.note).slice(0, 300)}`);
          if (p.rating) L.push(`Rating ${p.rating.average} out of 5 from ${p.rating.count} reviews${p.rating.recommendPercent !== undefined ? `, ${p.rating.recommendPercent}% recommend` : ""}`);
          if (p.reviewAiSummary) G.push(`Review summary: ${String(p.reviewAiSummary).slice(0, 300)}`);
          // Specs are per SKU: ask for the asked device's unlocked SKU (the S26 page's default SKU is the S26, not the S26+/FE).
          const skuPick = mine.find((v: any) => v.carrier === "Unlocked") ?? mine[0];
          const specRef = skuPick ? { ...ref, sku: skuPick.sku } : ref;
          const specs: any = await safe(trace, `getSpecs(${hit.family}${skuPick ? ` ${skuPick.sku}` : ""})`, () => svc.getSpecs(specRef, signal));
          const wantRows = termRes(req.question);
          if (specs && wantRows.length) {
            const pri = (specs.groups ?? []).flatMap((g: any) => g.specs.filter((x: any) => wantRows.some((re) => re.test(x.name))).map((x: any) => `${x.name}: ${x.value}`));
            if (pri.length) L.push(`${exact.replace(/\b\w/g, (c) => c.toUpperCase())} specs (${specs.sku}): ${pri.slice(0, 14).join("; ").slice(0, 1200)}`);
          }
          if (specs) {
            const sel = (specs.groups ?? []).flatMap((g: any) => g.specs.filter((s: any) => SPEC_WORDS.test(`${g.group} ${s.name}`)).map((s: any) => `${s.name}: ${s.value}`));
            if (sel.length) G.unshift(`Specs: ${sel.slice(0, 40).join("; ").slice(0, SPEC_BUDGET)}`);
          }
          const feats: any = await safe(trace, `getFeatures(${hit.family})`, () => svc.getFeatures(ref, signal));
          const faq = (feats?.faq ?? []).filter((q: any) => SPEC_WORDS.test(q.question) || /trade|exclusive|color/i.test(q.question)).slice(0, 4);
          for (const q of faq) G.push(`FAQ: ${q.question} ${String(q.answer).slice(0, 300)}`);
          if (WANTS_BOX.test(req.question) && feats?.inTheBox?.length) L.push(`In the box: ${feats.inTheBox.join(", ")}${feats.inTheBoxNote ? `. ${feats.inTheBoxNote}` : ""}`);
          const facts: any = await safe(trace, `getDeviceFacts(${hit.family})`, () => svc.getDeviceFacts(ref, signal));
          if (facts) {
            L.push(`Compare table (${facts.source}): ${facts.name}; IP rating: ${facts.ipRating ?? "none listed"}; S Pen: ${facts.sPen.supported ? "yes" : `no (${facts.sPen.text})`}; storage ${facts.storageOptions.join(", ")}; RAM ${facts.ramOptions.join(", ")}; colors ${facts.colors.join(", ")}`);
            for (const f of facts.facts.filter((x: any) => /build|battery|display|camera/i.test(x.label))) L.push(`Compare ${facts.name} ${f.label}: ${String(f.value).slice(0, 220)}`);
          }
          if (WANTS_FAQ.test(req.question)) {
            const faq2: any = await safe(trace, `getFaq(${hit.family})`, () => svc.getFaq(ref, { query: faqQuery(req.question), signal }));
            for (const q of (faq2?.faq ?? []).slice(0, 4)) L.push(`Product FAQ: ${q.question} ${String(q.answer).slice(0, 600)}`);
          }
          if (WANTS_FOOTNOTE.test(req.question)) {
            const fn: any = await safe(trace, `getFootnotes(${hit.family})`, () => svc.getFootnotes(ref, { query: "water IP", signal }));
            for (const f of (fn?.footnotes ?? []).slice(0, 2)) L.push(`Footnote ${f.mark ?? ""}: ${String(f.text).slice(0, 350)}`);
          }
          if (WANTS_OFFERS.test(req.question)) {
            const offers: any = await safe(trace, `getOffers(${hit.family})`, () => svc.getOffers(ref, { signal }));
            if (offers?.maxInstantTradeInCredit !== undefined) L.push(`Highest instant trade-in credit for this model: $${offers.maxInstantTradeInCredit}`);
            const fmt = (d: string) => { const t = new Date(d); return `${t.getUTCMonth() + 1}/${t.getUTCDate()}`; };
            // Trade-in credits and instant discounts first: they answer price questions; accessory combos come after.
            const rank = (o: any) => (o.type === "TradeIn" ? 0 : o.type === "Discount" ? 1 : 2);
            for (const o of (offers?.offers ?? []).filter((x: any) => x.public).sort((a: any, b: any) => rank(a) - rank(b)).slice(0, 8)) L.push(`Offer [${o.type}] ${o.title}${o.value !== undefined ? ` ($${o.value} off)` : ""}${o.maxCredit ? ` (up to $${o.maxCredit} credit)` : ""}, valid until ${o.validUntil} (${fmt(o.validUntil)})${o.cannotCombineWith?.length ? `; cannot be combined with: ${o.cannotCombineWith.slice(0, 3).join(", ")}` : ""}`);
            for (const o of (offers?.offers ?? []).filter((x: any) => !x.public).slice(0, 3)) L.push(`Gated offer (not public; needs ${Object.keys(o.gated ?? {}).join("/")}): ${o.title}`);
          }
          if (WANTS_TRADE.test(req.question)) {
            const ti: any = await safe(trace, `getTradeInInfo()`, () => svc.getTradeInInfo(signal));
            for (const pr of (ti?.promos ?? []).filter((x: any) => name.toLowerCase().replace(/^galaxy\s+/, "") === String(x.device).toLowerCase().replace(/^galaxy\s+/, "")).slice(0, 2)) L.push(`Trade-in promo: ${pr.device}: ${pr.text} (${pr.promoWindow ?? ""})`);
            if (ti?.shipBackWindowDays) L.push(`Trade-in rule: ship the old device within ${ti.shipBackWindowDays} days of receiving the new one or the trade-in credit is charged back to your payment method; a device that does not qualify is charged back minus $${ti.rejectedDeviceDeduction}.`);
            for (const k of (ti?.keyTerms ?? []).filter((x: string) => /combined/.test(x)).slice(0, 1)) L.push(`Trade-in terms: ${k.slice(0, 250)}`);
          }
        }
        let text = L.join("\n");
        const budget = Math.floor(5800 / Math.min(names.length, 3));
        for (const g of G) { const room = budget - text.length - 1; if (room < 80) break; text += `\n${g.slice(0, room)}`; }
        parts.push(text);
      }
      if (names.length === 0) parts.push("No Galaxy product named in the question.");
      return { answer: parts.join("\n\n"), citations, trace };
    },
  };
}
