/** Deterministic fact checks. Pure functions over the answer text; no network, no model. */
import type { ExpectedFact, FactResult, NumberFact } from "./types.ts";

/** Normalize typography so "6.9”", "1,049.99", "IP-68", non-breaking spaces etc. compare predictably.
 *  Korean answers: unit words become their symbols ("256기가" -> "256GB", "1테라" -> "1TB"), Korean pixel counts become MP
 *  ("2억 화소" -> "200MP", "5천만 화소" -> "50MP", "1,200만 화소" -> "12MP"), and "5천" before mAh/달러 becomes 5000. */
export function normalize(text: string): string {
  return text
    .normalize("NFC") // composed vs decomposed forms are the same text (e.g. Vietnamese á on samsung.com/vn)
    .replace(/[\u00a0\u2007\u202f\u3000]/g, " ")
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\uff01-\uff5e]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)) // full-width ASCII: １９２，６８０ → 192,680, ＄ → $
    .replace(/\uffe5/g, "¥")
    .replace(/\*\*|__/g, "") // markdown bold
    .replace(/(\d)\s*(?:기가바이트|기가)/g, "$1GB")
    .replace(/(\d)\s*(?:테라바이트|테라)/g, "$1TB")
    .replace(/(\d)\s*(?:메가픽셀|메가 픽셀)/g, "$1MP")
    .replace(/(\d)\s*(?:밀리암페어시|밀리암페어)/g, "$1mAh")
    .replace(/(\d+(?:\.\d+)?)\s*억\s*(?:(\d+)\s*천\s*)?(?:(\d+)\s*백\s*)?(?:(\d+)\s*)?만?\s*화소/g, (_m, eok: string, cheon?: string, baek?: string, man?: string) =>
      `${+eok * 100 + (cheon ? +cheon * 10 : 0) + (baek ? +baek : 0) + (man ? +man / 100 : 0)}MP 화소`)
    .replace(/(\d+(?:\.\d+)?)\s*천\s*(?:(\d+)\s*백\s*)?만\s*화소/g, (_m, cheon: string, baek?: string) => `${+cheon * 10 + (baek ? +baek : 0)}MP 화소`)
    .replace(/(\d{1,3}(?:,\d{3})*|\d+)\s*만\s*화소/g, (_m, n: string) => `${+n.replace(/,/g, "") / 100}MP 화소`)
    .replace(/(\d+(?:\.\d+)?)\s*천\s*(?=mAh|달러|\$)/g, (_m, n: string) => `${+n * 1000}`)
    // Japanese / Chinese money in 万: "19万2,680円" -> "192680円", "1.06万元" -> "10600元"
    .replace(/(\d+(?:\.\d+)?)\s*万\s*(\d{1,3},\d{3}|\d{1,4})?\s*(?=円|元|日元|人民币)/g, (_m, man: string, rest?: string) => `${Math.round(+man * 10000 + (rest ? +rest.replace(/,/g, "") : 0))}`)
    // Arabic-Indic digits and separators ("٥٬٢٩٩.٠٠ ﷼" -> "5,299.00"): the general number pattern reads Western digits.
    .replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x660))
    .replace(/[\u06f0-\u06f9]/g, (c) => String(c.charCodeAt(0) - 0x6f0))
    .replace(/\u066c/g, ",")
    .replace(/\u066b/g, ".");
}

/** English -> Korean spellings used to accept Korean phrasing of set/enum/contains values and `near` words
 *  ("Silver Shadow" also matches "실버 섀도우"/"실버섀도우", near "trade" also matches "보상"). */
const KO: Record<string, string[]> = {
  black: ["블랙"], white: ["화이트"], silver: ["실버"], shadow: ["섀도우", "쉐도우", "섀도"], blue: ["블루"], icy: ["아이시"], icyblue: ["아이시 블루", "아이시블루"],
  navy: ["네이비"], mint: ["민트"], gray: ["그레이"], grey: ["그레이"], pink: ["핑크"], gold: ["골드"], green: ["그린"], red: ["레드"], coral: ["코랄", "코럴"],
  coralred: ["코랄레드", "코랄 레드"], violet: ["바이올렛"], cobalt: ["코발트"], jet: ["제트"], jetblack: ["제트블랙", "제트 블랙"], titanium: ["티타늄"],
  lavender: ["라벤더"], yellow: ["옐로우", "옐로"], orange: ["오렌지"], purple: ["퍼플"], sky: ["스카이"], light: ["라이트"], dark: ["다크"], cream: ["크림"],
  peach: ["피치"], lime: ["라임"], olive: ["올리브"], sand: ["샌드"], midnight: ["미드나잇", "미드나이트"], onyx: ["오닉스"], awesome: ["어썸"], iceblue: ["아이스블루", "아이스 블루"],
  ice: ["아이스"], pistachio: ["피스타치오"], blueberry: ["블루베리"], lilac: ["라일락"], charcoal: ["차콜"], graphite: ["그래파이트"], platinum: ["플래티넘"], copper: ["코퍼"], bronze: ["브론즈"], rose: ["로즈"],
  pinkgold: ["핑크골드", "핑크 골드"], blueshadow: ["블루섀도우", "블루 섀도우", "블루쉐도우"], greenshadow: ["그린섀도우", "그린 섀도우", "그린쉐도우"],
  unlocked: ["자급제", "언락", "공기계"], yes: ["예", "네", "지원"], no: ["아니요", "아니오", "미지원"],
  trade: ["보상", "트레이드인", "트레이드 인"], "trade-in": ["보상판매", "보상 판매", "트레이드인"], battery: ["배터리"], zoom: ["줌"], screen: ["화면"], display: ["디스플레이", "화면"],
  save: ["할인", "절약", "아끼", "저렴"], off: ["할인", "인하"], price: ["가격"], rating: ["평점", "별점"], stars: ["별점", "점"], review: ["리뷰", "후기"], reviews: ["리뷰", "후기"],
  credit: ["크레딧", "할인", "보상"], storage: ["저장", "용량"], ram: ["램", "메모리"], camera: ["카메라"], main: ["메인", "기본", "광각"], wide: ["광각"], telephoto: ["망원"],
  ultrawide: ["초광각"], optical: ["광학"], weight: ["무게"], charging: ["충전"], wireless: ["무선"], water: ["방수", "물"], dust: ["방진", "먼지"], meters: ["미터", "m"],
  minutes: ["분"], days: ["일"], inch: ["인치"], inches: ["인치"], recommend: ["추천"], exclusive: ["전용", "단독"], free: ["무료", "증정"], delivery: ["배송", "도착"],
  stock: ["재고"], warranty: ["보증"], memory: ["메모리", "램"], processor: ["프로세서", "칩"], months: ["개월", "달"], year: ["년"], years: ["년"], updates: ["업데이트"],
};
const koVariants = (v: string): string[] => {
  const words = v.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const whole = KO[words.join("")];
  const opts = words.map((w) => (KO[w] ?? (/^[\d.,$%+x/-]+[a-z]*$/i.test(w) ? [w] : null)));
  const out = new Set<string>(whole ?? []);
  if (opts.every(Boolean)) {
    let acc = [""];
    for (const o of opts as string[][]) acc = acc.flatMap((a) => o.map((x) => (a ? `${a} ${x}` : x))).slice(0, 32);
    for (const a of acc) { out.add(a); out.add(a.replace(/ /g, "")); }
  }
  out.delete(v.toLowerCase());
  return [...out];
};
/** A value plus its explicit aliases plus automatic Korean spellings. */
export const spellings = (v: string, aliases: string[] = []): string[] => [...new Set([v, ...aliases, ...[v, ...aliases].flatMap(koVariants)])];

export type NumberHit = { value: number; index: number; raw: string };

/**
 * All numbers in the text: "$1,049.99" -> 1049.99, "4.8" -> 4.8, "5,000" -> 5000. Skips digits glued to letters before them (S26, A57).
 * Euro amounts in German notation, recognised by the currency after them: "1.499 €" -> 1499, "521,00 €" -> 521, "1.299,99 Euro" -> 1299.99.
 * Dutch euro amounts put the currency first: "€ 1.299" -> 1299, "€ 1.299,00" -> 1299, "€ 309" -> 309.
 * Real amounts in Brazilian notation, recognised by the currency before them: "R$ 10.799,00" -> 10799, "R$ 6.998,89" -> 6998.89, "R$ 1.999" -> 1999.
 * Chilean and Colombian peso amounts in dot-thousands notation, recognised by the $ before them: "$1.209.990" -> 1209990, "$4.679.900" -> 4679900. (Mexico writes $32,999 with commas; the general pattern reads that.)
 * Turkish lira amounts in dot-thousands notation, recognised by the currency after them: "115.999 TL" -> 115999, "54.999,00 TL" -> 54999.
 * Romanian leu amounts in dot-thousands notation, recognised by the currency after them: "6.849,00 lei" -> 6849, "4.198,64 lei" -> 4198.64.
 * Indonesian rupiah amounts in dot-thousands notation, recognised by the currency before them: "Rp23.999.000" -> 23999000, "Rp9.499.000" -> 9499000.
 * Colombian peso amounts in dot-thousands notation, recognised by the $ before them: "$4.679.900" -> 4679900, "$2.561.200" -> 2561200. (Mexico writes $32,999 with commas; the general pattern reads that.)
 * Saudi riyal amounts are plain Western digits ("5,299 SAR", "5299 ريال"); Arabic-Indic digits and the Arabic
 * thousands separator (٬) are converted to Western digits in normalize() first.
 * Polish złoty amounts in space-thousands notation, recognised by the currency after them: "5 699 zł" -> 5699, "5 419,00 zł" -> 5419, "3 489,01 zł" -> 3489.01.
 * Canadian dollar amounts in space-thousands notation, recognised by the currency after them: "1 549,99 $" -> 1549.99, "2 849,99 $" -> 2849.99, "379,99 CAD" -> 379.99.
 * Czech koruna amounts in space-thousands notation, recognised by the currency after them: "31 990 Kč" -> 31990, "30 590,00 Kč" -> 30590, "7 290 CZK" -> 7290.
 * Swiss franc amounts in apostrophe-thousands notation, recognised by the currency before or after them: "1'149,00 CHF" -> 1149, "CHF 1'149" -> 1149, "979,00 CHF" -> 979 (the general pattern reads the plain ones).
 * Swedish krona amounts in space-thousands notation, recognised by the currency after them: "15 490 kr" -> 15490, "10 690,00 kr" -> 10690.
 * Norwegian krone amounts in space-thousands notation, recognised by the currency after them: "15 490 kr" -> 15490, "15 490,00 kr" -> 15490.
 * Vietnamese đồng amounts in dot-thousands notation, recognised by the currency after them: "31.990.000 ₫" -> 31990000, "12.990.000 đồng" -> 12990000, "5.189.000 VND" -> 5189000.
 * South African rand amounts put the currency first ("R 24,999", "R 26 999,00"): thousands group with a comma
 * or a space, decimals with a comma.
 */
export function extractNumbers(text: string): NumberHit[] {
  text = normalize(text);
  const out: NumberHit[] = [];
  const grouped: [number, number][] = [];
  // Indonesian rupiah notation groups thousands with a dot ("Rp23.999.000", "Rp9.499.000"); the currency comes first.
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])Rp\s?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?/g)) {
    if (!/\./.test(m[1]!) && m[2] === undefined && Number(m[1]) < 1000) continue; // "Rp1 Juta": the 1 is a count, not a price; the general pattern reads larger plain amounts
    const value = Number(m[1]!.replace(/\./g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Paraguayan guaraní notation groups thousands with a dot or comma after "Gs." ("Gs. 6.625.999", "Gs. 9,900,000").
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])Gs\.?\s?(\d{1,3}(?:[.,]\d{3})+|\d+)(?:[.,](\d))?(?!\d)/g)) {
    const value = Number(m[1]!.replace(/[.,]/g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Vietnamese đồng notation groups thousands with a dot ("31.990.000 ₫", "12.990.000 đồng", "5.189.000 VND").
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])(\d{1,3}(?:\.\d{3})+|\d+)(?=\s?(?:₫|VND\b|đồng))/gi)) {
    if (!/\./.test(m[1]!)) continue; // plain "5189000 ₫": the general pattern reads it
    const value = Number(m[1]!.replace(/\./g, ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Turkish lira notation groups thousands with a dot ("115.999 TL", "54.999,00 TL") and decimals with a comma.
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?(?=\s?(?:TL|TRY\b|lira))/gi)) {
    if (!/\./.test(m[1]!) && m[2] === undefined) continue; // plain "521 TL": the general pattern reads it
    const value = Number(m[1]!.replace(/\./g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Polish złoty notation groups thousands with a space ("5 699 zł", "5 419,00 zł", "3 489,01 zł") and decimals with a comma.
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])(\d{1,3}(?:[.\s]\d{3})+|\d+)(?:,(\d{1,2}))?(?=\s?(?:zł|PLN\b))/g)) {
    if (!/[.\s]/.test(m[1]!) && m[2] === undefined) continue; // plain "521 zł": the general pattern reads it
    const value = Number(m[1]!.replace(/[.\s]/g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Czech koruna notation groups thousands with a space ("31 990 Kč", "30 590,00 Kč", "7 290 CZK") and decimals with a comma.
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])(\d{1,3}(?:\s\d{3})+|\d+)(?:,(\d{1,2}))?(?=\s?(?:Kč|CZK\b))/g)) {
    if (!/\s/.test(m[1]!) && m[2] === undefined) continue; // plain "7290 Kč": the general pattern reads it
    const value = Number(m[1]!.replace(/\s/g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Swiss franc notation groups thousands with an apostrophe ("1'149,00 CHF", "CHF 1'149"), decimals with a comma.
  // The apostrophe may be ASCII (') after normalize() or typographic (’) in raw text.
  for (const m of text.matchAll(/(?:(?:CHF|Fr\.?)\s?(\d{1,3}(?:['\u2019]\d{3})+|\d+)(?:,(\d{1,2}))?|(?<![A-Za-z0-9.,])\s?(\d{1,3}(?:['\u2019]\d{3})+)(?:,(\d{1,2}))?(?=\s?(?:CHF|Fr\.?\b)))/g)) {
    const digits = m[1] ?? m[3]!;
    const dec = m[2] ?? m[4];
    if (!/['\u2019]/.test(digits) && dec === undefined) continue; // plain "549 CHF": the general pattern reads it
    const value = Number(digits.replace(/['\u2019]/g, "") + (dec ? "." + dec : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Norwegian krone notation groups thousands with a space ("15 490 kr", "15 490,00 kr") and decimals with a comma.
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])(\d{1,3}(?:\s\d{3})+|\d+)(?:,(\d{1,2}))?(?=\s?(?:kr|NOK\b))/gi)) {
    if (!/\s/.test(m[1]!) && m[2] === undefined) continue; // plain "15490 kr": the general pattern reads it
    const value = Number(m[1]!.replace(/\s/g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Ukrainian hryvnia notation groups thousands with a space ("50 599 ₴", "42 999 грн") and decimals with a comma.
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])(\d{1,3}(?:\s\d{3})+|\d+)(?:,(\d{1,2}))?(?=\s?(?:₴|грн|UAH\b))/gi)) {
    if (!/\s/.test(m[1]!) && m[2] === undefined) continue; // plain "50599 ₴": the general pattern reads it
    const value = Number(m[1]!.replace(/\s/g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Kazakh tenge notation groups thousands with a space ("617 990 ₸", "169 990 ₸") and decimals with a comma.
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])(\d{1,3}(?:\s\d{3})+|\d+)(?:,(\d{1,2}))?(?=\s?(?:₸|KZT\b|тенге))/gi)) {
    if (!/\s/.test(m[1]!) && m[2] === undefined) continue; // plain "617990 ₸": the general pattern reads it
    const value = Number(m[1]!.replace(/\s/g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Hungarian forint notation groups thousands with a space ("499 990 Ft", "254 991 Ft") and decimals with a comma.
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])(\d{1,3}(?:\s\d{3})+|\d+)(?:,(\d{1,2}))?(?=\s?(?:Ft|HUF\b|forint))/gi)) {
    if (!/\s/.test(m[1]!) && m[2] === undefined) continue; // plain "499990 Ft": the general pattern reads it
    const value = Number(m[1]!.replace(/\s/g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Romanian leu notation groups thousands with a dot ("6.849,00 lei", "4.198,64 lei") and decimals with a comma.
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?(?=\s?(?:lei|RON\b))/gi)) {
    if (!/\./.test(m[1]!) && m[2] === undefined) continue; // plain "1599 lei": the general pattern reads it
    const value = Number(m[1]!.replace(/\./g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // French euro notation groups thousands with a space ("1 299 €", "1 499,00 €") as well as a dot ("1.499 €").
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])(\d{1,3}(?:[.\s]\d{3})+|\d+)(?:,(\d{1,2}))?(?=\s?(?:€|EUR\b|Euro))/g)) {
    if (!/[.\s]/.test(m[1]!) && m[2] === undefined) continue; // plain "521 €": the general pattern reads it
    const value = Number(m[1]!.replace(/[.\s]/g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Canadian dollar notation groups thousands with a space ("1 549,99 $", "2 849,99 $") and decimals with a comma;
  // the $ comes after the amount (French-Canadian format), and "CAD" may follow instead.
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])(\d{1,3}(?:\s\d{3})+|\d+)(?:,(\d{1,2}))?(?=\s?(?:\$|CAD\b|dollars?))/g)) {
    if (!/\s/.test(m[1]!) && m[2] === undefined) continue; // plain "738 $": the general pattern reads it
    const value = Number(m[1]!.replace(/\s/g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Moroccan dirham notation groups thousands with a space ("10 990 MAD", "7 990,01 DH") as well as a dot ("14.990,00 DH").
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])(\d{1,3}(?:[.\s]\d{3})+|\d+)(?:,(\d{1,2}))?(?=\s?(?:MAD\b|DH\b|dirhams?))/gi)) {
    if (!/[.\s]/.test(m[1]!) && m[2] === undefined) continue; // plain "1000 DH": the general pattern reads it
    const value = Number(m[1]!.replace(/[.\s]/g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Dutch euro notation puts the currency first ("€ 1.299", "€ 1.299,00", "€ 309"); thousands group with a dot.
  // The same loop also reads the Irish/English style ("€1,339.00", "€55.79"): commas group thousands and a dot
  // carries the decimals, so a comma after exactly three digits is a thousands separator, not a decimal comma.
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])(?:€|EUR)\s?(\d{1,3}(?:[.\s,]\d{3})+|\d+)(?:[.,](\d{1,2}))?/g)) {
    const value = Number(m[1]!.replace(/[.\s,]/g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Swedish krona notation groups thousands with a space ("15 490 kr", "10 690,00 kr", "9 601 kr").
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])(\d{1,3}(?:[\s]\d{3})+|\d+)(?:,(\d{1,2}))?(?=\s?(?:kr\b|SEK\b|kronor))/g)) {
    if (grouped.some(([lo, hi]) => m.index! >= lo && m.index! < hi)) continue; // already read by the Norwegian krone loop ("15 490 kr")
    if (!/\s/.test(m[1]!) && m[2] === undefined) continue; // plain "521 kr": the general pattern reads it
    const value = Number(m[1]!.replace(/\s/g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Indian-grouped rupee amounts ("₹1,17,999" -> 117999, "₹1,49,999" -> 149999): the general pattern reads Western
  // grouping ("₹97,999" -> 97999) but not the Indian 2-digit groups, so those are read here, before it.
  for (const m of text.matchAll(/(?:₹|INR|Rs\.?)\s?(\d{1,2}(?:,\d{2})+,\d{3})|(\d{1,2}(?:,\d{2})+,\d{3})(?=\s?(?:₹|INR\b|Rs\b|rupees?))/g)) {
    const digits = (m[1] ?? m[2])!;
    const value = Number(digits.replace(/,/g, ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index! + m[0].indexOf(digits), raw: digits }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Chilean and Colombian peso notation groups thousands with a dot ("$1.209.990", "$4.679.900") and decimals with a comma; the $ comes first.
  // (Restored 2026-12-12: the Colombian-only version of this loop was lost in a merge between the CO and TH bases, so
  // "$"-prefixed dot-thousands prices stopped parsing; CL needs the same notation for Chilean pesos.)
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])\$\s?(\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?/g)) {
    const value = Number(m[1]!.replace(/\./g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Brazilian real notation: the currency comes first ("R$ 10.799,00", "R$ 6.998,89"); the decimal part is after the comma.
  const real: [number, number][] = [];
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])R\$\s?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?/g)) {
    const value = Number(m[1]!.replace(/\./g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), real.push([m.index!, m.index! + m[0].length]));
  }
  // South African rand notation puts the currency first ("R 24,999", "R 26 999,00"); thousands group with a comma or a
  // space, decimals with a comma. "R" without a following space is a word, not a currency ("R&D"), so it is not read.
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])R\s(\d{1,3}(?:[,\s]\d{3})+|\d+)(?:,(\d{1,2}))?(?![\d,])/g)) {
    const value = Number(m[1]!.replace(/[, ]/g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), grouped.push([m.index!, m.index! + m[0].length]));
  }
  // Argentine peso notation: the currency comes first ("$ 2.899.999", "ARS 1.499.999"); thousands group with a dot,
  // decimals (rare) with a comma. A bare "$1.299" (one dot group of three digits) is also a peso amount here; the
  // general pattern would read it as 1.299, so peso amounts are grouped first like the real.
  const peso: [number, number][] = [];
  for (const m of text.matchAll(/(?<![A-Za-z0-9.,])(?:ARS|\$)\s?(\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?/g)) {
    if (grouped.some(([lo, hi]) => m.index! >= lo && m.index! < hi)) continue; // already read by the Colombian peso loop ("$4.679.900"); the ARS prefix is what this loop adds
    const value = Number(m[1]!.replace(/\./g, "") + (m[2] ? "." + m[2] : ""));
    if (Number.isFinite(value)) (out.push({ value, index: m.index!, raw: m[0] }), peso.push([m.index!, m.index! + m[0].length]));
  }
  const re = /(?<![A-Za-z0-9.,])\$?\s?(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?/g;
  for (const m of text.matchAll(re)) {
    if (grouped.some(([lo, hi]) => m.index! < hi && m.index! + m[0].length > lo)) continue; // inside a grouped price ("1 299 €": skip the "299"; "617 990 ₸": skip the "990"; the optional "$ "/space prefix can start the match one char before the range, so test overlap, not just the start)
    if (real.some(([lo, hi]) => m.index! >= lo && m.index! < hi)) continue; // inside a grouped real price ("R$ 10.799,00": skip the "799")
    if (peso.some(([lo, hi]) => m.index! >= lo && m.index! < hi)) continue; // inside a grouped peso price ("$ 2.899.999": skip the "899")
    // model numbers written with a space or in Hangul: "Fold 8", "Z 폴드8", "플립 8"
    if (/(?:폴드|플립|Fold|Flip|フォールド|フリップ|折叠)\s?$/i.test(text.slice(Math.max(0, m.index! - 6), m.index!))) continue;
    const value = Number(m[1]!.replace(/,/g, "") + (m[2] ?? ""));
    if (Number.isFinite(value)) out.push({ value, index: m.index!, raw: m[0] });
  }
  return out.sort((a, b) => a.index - b.index);
}

function within(f: NumberFact, v: number): boolean {
  const tol = Math.max(f.tolerance ?? 0.01, (f.tolerance_pct ?? 0) * Math.abs(f.value));
  return Math.abs(v - f.value) <= tol + 1e-9;
}

function nearOk(text: string, hit: NumberHit, near: string[] | undefined, window: number): boolean {
  if (!near || near.length === 0) return true;
  const lo = Math.max(0, hit.index - window);
  const hi = Math.min(text.length, hit.index + hit.raw.length + window);
  const ctx = text.slice(lo, hi).toLowerCase();
  return near.flatMap((w) => spellings(w)).some((w) => ctx.includes(w.toLowerCase()));
}

const has = (hay: string, needle: string) => hay.toLowerCase().includes(normalize(needle).toLowerCase());

/** Where a clause ends: Japanese / Chinese punctuation, a line break, a comma that is not inside a number, a sentence stop. */
const CLAUSE_END = /[。．！？!?；;、，\n]|,(?!\d)|\.(?!\d)/;
const CLAUSE_END_G = new RegExp(CLAUSE_END.source, "g");
/** Negation after a phrase, in the rest of its clause ("在庫あり" + "ません", "购买" + "不了", "in stock" + "? No"). */
const NEG_AFTER = /ません|ない|なく|なし|ず(?:に|で)?$|切れ|不可|できな|未定|\bnot\b|n't\b|unavailable|out of stock|sold out|不了|没有|无货|缺货|售罄|暂无|暫無|沒有|無貨|缺貨|尚未|未有|不設|未發售|尚未發售|不出售|已售罄|售完|冇|\bnicht\b|ausverkauft|vergriffen|rupture de stock|épuisé(?:e|s)?|indisponible|non disponible|non plus|pas en stock|pas disponible|plus en stock|esaurito|non acquistabile|non (?:è|e|sono) (?:disponibile|disponibili|in stock|acquistabile)|nemmeno|neanche|agotado|agotada|sin stock|sin existencias|no disponible|no (?:está|esta|están|estan) (?:disponible|disponibles|en stock)|sin precio|no tiene precio|no se vende|no se puede comprar|no (?:está|esta) a la venta|tampoco|tükenmiş|tükenmiştir|stokta yok|mevcut değil|satışta değil|bulunmuyor|bulunmamaktadır|satılmıyor|\bdeğil\b|\byok\b|esgotado|indisponível|indisponivel|não disponível|não disponivel|não est(?:á|a|ão)|também não|sem estoque|fora de estoque|não há|não tem|sem preço|não está disponível|não esta disponivel|niedostępny|niedostępne|niedostępna|brak w magazynie|wyprzedany|wyprzedana|nie jest sprzedawany|nie jest sprzedawana|nie jest dostępny|nie jest dostępna|brak ceny|brak ceny online|cena nie jest podana|nie ma ceny|nie ma w sprzedaży|nie sprzedawany|nie sprzedawana|tidak tersedia|tidak ada|habis|tidak dijual|belum tersedia|belum dijual|stok habis|niet op voorraad|niet beschikbaar|uitverkocht|niet te koop|wordt niet verkocht|geen prijs|geen online prijs|niet vermeld|niet leverbaar|niet in stock|niet in voorraad|niet verkrijgbaar|غير متوفر|غير متاح|غير موجود|لا يوجد|لا يتوفر|لا توجد|نفد من المخزون|غير متاحة|ليس له سعر|ليس لها سعر|\bniet\b|finns inte|finns ej|ej i lager|inte i lager|slut i lager|utsåld|saknas|inte tillgänglig|säljs inte|inte till salu|inget pris|inte online|אין במלאי|לא במלאי|אזל מהמלאי|לא זמין|לא נמכר|אין מחיר|לא קיים|אין לו מחיר|לא מוצג מחיר|\bikke\b|utsolgt|udsolgt|utgått|ingen pris|uden pris|ikke tilgængelig|ikke tilgjengelig|ei myynnissä|ei saatavilla|ei hintaa|ei varastossa|ei myydä|loppu|loppunut|varastosta loppu|ei ole|ei verkossa|ei verkossa myynnissä|ikke på lager|ikke i salg|hết hàng|không còn hàng|không có hàng|không bán|chưa bán|indisponibil|epuizat|nu este în stoc|nu este disponibil|nu se vinde|fără preț|nu are preț|nu se află în stoc|nu este în vânzare|không có giá|không có sẵn|ngừng bán|không tồn tại|không được bán|není skladem|nejsou skladem|není k dispozici|nejsou k dispozici|není v prodeji|neprodává|není k dostání|vyprodáno|vyprodána|vyprodány|není v nabídce|nemá cenu|nemá žádnou cenu|není na prodej|ไม่มี|ไม่|หมด|สินค้าหมด|หมดสต็อก|ไม่ขาย|ไม่จำหน่าย|ไม่มีราคา|ไม่มีจำหน่าย|ไม่มีสินค้า|ไม่พร้อม|нет цены|не продаётся|не продается|нет в наличии|нет на складе|недоступен|недоступна|недоступно|отсутствует|нельзя купить|не продают|нет товара|не продаётся онлайн|не продается онлайн|нет в продаже|не продаётся в Казахстане|не продается в Казахстане|pole hinda|hinda pole|ei müüda|pole müügil|ei ole müügil|pole laos|ei ole laos|pole saadaval|ei ole saadaval|välja müüdud|pole ostulehte|ostulehte pole|nav cenas|netiek pārdots|netiek pārdota|nav noliktavā|nav pārdošanā|izpārdots|nevar iegādāties|nav pirkuma lapas|ni na voljo|ni na zalogi|ni v prodaji|ni naprodaj|se ne prodaja|ni mogoče kupiti|ni cene|brez cene|nima cene|razprodano|ni v ponudbi|немає ціни|не продається|не продається онлайн|немає в наявності|немає на складі|недоступний|недоступна|недоступно|відсутній|не можна купити|не продають|немає товару|немає в продажу|не продається в Україні|без ціни|без акційної ціни|без знижки|nije dostupno|nije dostupna|nije dostupne|nije na zalihi|nema na zalihi|rasprodano|rasprodana|nema cijene|bez cijene|ne prodaje se|nije u prodaji|nije u ponudi|nema u ponudi|nedostupno|nedostupna|nije na prodaju|nėra kainos|neturi kainos|neparduodamas|neparduodama|nėra sandėlyje|nėra prekyboje|išparduota|negalima įsigyti|nėra parduodamas|nėra pirkimo puslapio|neturi pirkimo puslapio|δεν υπάρχει|δεν πωλείται|δεν διατίθεται|εκτός αποθέματος|εξαντλήθηκε|εξαντλημένο|μη διαθέσιμο|μη διαθέσιμη|δεν έχει τιμή|δεν υπάρχει τιμή|δεν πωλείται στην Ελλάδα|δεν πωλείται online|χωρίς τιμή|χωρίς απόθεμα|χωρίς|nincs készleten|nem kapható|nem érhető el|elfogyott|nem eladó|nem vásárolható|nincs ára|nincs ár|nem szerepel|nem listázza|نافرۆشرێت|نەفرۆشراوە|لە کۆگا نەماوە|نرخی نییە|نرخی نیە|بەردەست نییە|nie je na sklade|nie je skladom|nie je k dispozícii|nie je v predaji|nepredáva sa|vypredané|vypredaný|vypredaná|nemá cenu|bez ceny|nie je v ponuke|nedá sa kúpiť|nemá nákupnú stránku|nie je na predaj|изчерпан|не е в продажба|не е наличен|не е налична|не се предлага|не се продава|не се продава в България|не се продава онлайн|не се продават|няма в наличност|няма наличност|няма онлайн цена|няма цена/i;
/** Negation right before a phrase in its clause ("没有货", "not in stock", "no longer", "pas en stock", "pas de prix", "não tem preço", "hiç stokta yok", "tidak tersedia", "no está disponible", "niet op voorraad", "geen prijs", "لا يوجد سعر", "inget pris", "inte i lager", "אין מחיר", "לא במלאי", "ikke på lager", "không có giá", "chưa bán", "冇", "沒有", "nu este în stoc", "fără preț"). */
const NEG_BEFORE = /(?:没有?|沒有|並無|尚無|冇|无|不|未|非|\bnot|\bno(?:\s+(?:está|esta|están|estan|es|son|hay|tiene))?|n't|\bnever|out of|\bnicht|\bkein(?:e|en|er)?|\bpas(?: de)?|\bnon(?:\s+(?:è|e|sono))?|\baucun(?:e)?(?: de)?|\bsans|\bnão|\bnem|\bsem|\bsin|\bning(?:ún|un)(?:a|o)?|hiç(?:bir)?|\btidak|\bbukan|\bbelum|\btak|لا\s+يوجد|لا\s+يتوفر|لا\s+توجد|غير\s+متوفر|غير\s+متاح|ليس|\bniet\b|\bgeen\b|\bnu\b|\bfără\b|\bnie\b|\bbrak\b|\bbez\b|\binte|\bingen|\binga|\binget|\bej|\butan|\bsaknar|לא|אין|ללא|\bikke|\buten|không(?:\s+có|\s+còn)?|chưa(?:\s+có)?|chẳng|\\bnení|\\bnejsou|\\bnemá|\\bnemají|\\bei\\b|nincs|nem|ไม่มี|ไม่ได้|ไม่|нет|не|pole|nav|\bbrez\b|немає|\bnije\b|\bnema\b|nėra|ne|δεν|όχι|χωρίς|μην|nie je|nemá|няма)\s*$/i;
/** True when the phrase at [index, index+length) sits in a negated clause. */
export function negatedAt(text: string, index: number, length: number): boolean {
  const after = text.slice(index + length);
  const end = after.search(CLAUSE_END);
  const rest = end < 0 ? after : after.slice(0, end);
  const head = text.slice(Math.max(0, index - 12), index).split(CLAUSE_END_G).pop() ?? "";
  return NEG_AFTER.test(rest) || NEG_BEFORE.test(head);
}

/** Start indexes of `needle` in `hay`, ignoring case. */
function occurrences(hay: string, needle: string): number[] {
  const h = hay.toLowerCase();
  const n = normalize(needle).toLowerCase();
  const out: number[] = [];
  if (!n) return out;
  for (let i = h.indexOf(n); i >= 0; i = h.indexOf(n, i + 1)) out.push(i);
  return out;
}

/** `needle` appears; with `affirmed`, at least once outside a negated clause. */
const states = (hay: string, needle: string, affirmed: boolean | undefined) =>
  affirmed ? occurrences(hay, needle).some((i) => !negatedAt(hay, i, normalize(needle).length)) : has(hay, needle);


/**
 * Boundary-aware occurrences for exact set facts (values + forbidden): "Galaxy S26" must not match inside
 * "Galaxy S26+", "Galaxy S26 FE" or "Galaxy S26 Ultra", and "Galaxy Z Fold8" not inside "Galaxy Z Fold8 Ultra".
 */
function exactOccurrences(hay: string, needle: string): number[] {
  const n = normalize(needle).toLowerCase();
  return occurrences(hay, needle).filter((i) => {
    const before = i > 0 ? hay[i - 1]! : "";
    const after = hay.slice(i + n.length);
    if (/[A-Za-z0-9]/.test(before)) return false;
    if (/^[A-Za-z0-9+]/.test(after)) return false;
    const cont = /^\s+(FE|Ultra|Plus)\b/i.exec(after);
    if (cont && !new RegExp(`\\b${cont[1]}$`, "i").test(n)) return false;
    return true;
  });
}

/** Wording that marks a named model as excluded rather than qualifying ("the S26+ is exactly 6.7, so it doesn't qualify"). */
const EXCLUSION = /exclud|doesn'?t qualify|does not qualify|don'?t qualify|do not qualify|not qualifying|fails?\b|failed\b|near miss|left out|ruled out|misses\b|just miss|short of|not enough|too (?:small|big|large|expensive)|below (?:the|that|your)|under (?:the|that|your)|over (?:the|that|your)|above (?:the|that|your)|are all over|all over\b|only \d|exactly \d[^.\n]{0,40}(?:so|therefore|which means)/i;

/** The sentence around [index, index+length): bounded by . ! ? or a line break (a decimal point is not a boundary). */
function segmentAround(text: string, index: number, length: number): [number, number] {
  let lo = 0;
  for (const m of text.slice(0, index).matchAll(/(?:\.(?!\d)|[!?\n])/g)) lo = m.index! + 1;
  const end = text.slice(index + length).search(/(?:\.(?!\d)|[!?\n])/);
  return [lo, end < 0 ? text.length : index + length + end];
}

/** True when the occurrence at [index, index+length) is named only to explain its exclusion. */
function excludedAt(text: string, index: number, length: number): boolean {
  if (negatedAt(text, index, length)) return true;
  const [lo, hi] = segmentAround(text, index, length);
  const segment = text.slice(lo, hi);
  if (EXCLUSION.test(segment)) return true;
  const before = text.slice(lo, index);
  return /(?:excluded|not qualifying|near misses|left out|ruled out)\s*:/i.test(before);
}

/** True when a qualifying value is named only under an exclusion header ("Excluded: Galaxy S26+"). */
function underExclusionHeader(text: string, index: number): boolean {
  const [lo] = segmentAround(text, index, 0);
  return /(?:excluded|not qualifying|near misses|left out|ruled out)\s*:/i.test(text.slice(lo, index));
}

/** The clause around [index, index+length): from the last clause end before it to the first one after it. */
function clauseAround(text: string, index: number, length: number): [number, number] {
  let lo = 0;
  for (const m of text.slice(0, index).matchAll(CLAUSE_END_G)) lo = m.index! + m[0].length;
  const end = text.slice(index + length).search(CLAUSE_END);
  return [lo, end < 0 ? text.length : index + length + end];
}

/**
 * The label word nearest the number: first among the words in its clause, else within `window`. A label before the number
 * wins a tie. Returns undefined when no label is around.
 */
function nearestLabel(text: string, hit: NumberHit, labels: string[], window: number): string | undefined {
  const lower = text.toLowerCase();
  const find = (lo: number, hi: number) => {
    let best: { word: string; gap: number } | undefined;
    for (const word of labels)
      for (const i of occurrences(lower.slice(lo, hi), word)) {
        const at = lo + i;
        const end = at + normalize(word).length;
        const gap = end <= hit.index ? hit.index - end : at >= hit.index + hit.raw.length ? at - (hit.index + hit.raw.length) + 0.5 : Infinity;
        if (gap !== Infinity && (!best || gap < best.gap)) best = { word, gap };
      }
    return best?.word;
  };
  const [lo, hi] = clauseAround(text, hit.index, hit.raw.length);
  return find(lo, hi) ?? find(Math.max(0, hit.index - window), Math.min(text.length, hit.index + hit.raw.length + window));
}

export function checkFact(fact: ExpectedFact, answerRaw: string): { pass: boolean; detail: string } {
  const answer = normalize(answerRaw);
  switch (fact.kind) {
    case "number": {
      const window = fact.window ?? 40;
      const all = extractNumbers(answer);
      const wrong = (fact.forbidden ?? []).flatMap((v) => all.filter((h) => within({ ...fact, value: v }, h.value) && nearOk(answer, h, fact.near, window)));
      if (wrong.length) return { pass: false, detail: `states forbidden value ${wrong[0]!.raw.trim()}` };
      const hits = all.filter((h) => within(fact, h.value));
      const near = fact.near ?? [];
      const labelOk = (h: NumberHit) => {
        if (!fact.rivals?.length) return true;
        const spelled = (ws: string[]) => ws.flatMap((w) => spellings(w));
        const label = nearestLabel(answer, h, [...spelled(near), ...spelled(fact.rivals)], window);
        return label !== undefined && spelled(near).includes(label);
      };
      const ok = hits.filter((h) => nearOk(answer, h, fact.near, window) && labelOk(h));
      if (ok.length > 0) return { pass: true, detail: `found ${ok[0]!.raw.trim()}` };
      if (hits.length > 0) return { pass: false, detail: `found ${hits[0]!.raw.trim()} but not labelled by any of [${fact.near?.join(", ")}]` };
      return { pass: false, detail: `no number within tolerance of ${fact.value}${fact.unit ? " " + fact.unit : ""}` };
    }
    case "set": {
      if (fact.forbidden?.length) {
        // Exact set (spec filtering): boundary-aware names, and a forbidden name stated as qualifying fails.
        const stated = (v: string, aliases?: string[]) =>
          spellings(v, aliases).some((a) => exactOccurrences(answer, a).some((i) => !excludedAt(answer, i, normalize(a).length)));
        const found = fact.values.filter((v) => spellings(v, fact.aliases?.[v]).some((a) =>
          exactOccurrences(answer, a).some((i) => !negatedAt(answer, i, normalize(a).length) && !underExclusionHeader(answer, i))));
        const need = fact.min ?? fact.values.length;
        const missing = fact.values.filter((v) => !found.includes(v));
        const bad = fact.forbidden.filter((v) => stated(v, fact.forbidden_aliases?.[v]));
        const detail = `${found.length}/${fact.values.length} found (need ${need})${missing.length ? `; missing: ${missing.join(", ")}` : ""}${bad.length ? `; wrongly included: ${bad.join(", ")}` : ""}`;
        return { pass: found.length >= need && bad.length === 0, detail };
      }
      const found = fact.values.filter((v) => spellings(v, fact.aliases?.[v]).some((a) => states(answer, a, fact.reject_negated)));
      const need = fact.min ?? fact.values.length;
      const missing = fact.values.filter((v) => !found.includes(v));
      return { pass: found.length >= need, detail: `${found.length}/${fact.values.length} found (need ${need})${missing.length ? `; missing: ${missing.join(", ")}` : ""}` };
    }
    case "enum": {
      const ok = spellings(fact.value, fact.aliases).some((a) => states(answer, a, fact.reject_negated));
      const bad = (fact.forbidden ?? []).filter((x) => spellings(x).some((a) => has(answer, a)));
      if (!ok) return { pass: false, detail: `"${fact.value}" not stated` };
      if (bad.length) return { pass: false, detail: `states forbidden value(s): ${bad.join(", ")}` };
      return { pass: true, detail: `states "${fact.value}"` };
    }
    case "regex": {
      const flags = fact.flags ?? "";
      const matches = [...answer.matchAll(new RegExp(fact.pattern, flags.includes("g") ? flags : flags + "g"))];
      const m = fact.reject_negated ? matches.find((x) => !negatedAt(answer, x.index!, x[0].length)) : matches[0];
      if (fact.negate) return m ? { pass: false, detail: `forbidden match "${m[0]}"` } : { pass: true, detail: "no forbidden match" };
      if (m) return { pass: true, detail: `matched "${m[0].slice(0, 80)}"` };
      return { pass: false, detail: matches.length ? `only negated matches, e.g. "${matches[0]![0].slice(0, 80)}"` : `no match for /${fact.pattern}/${flags}` };
    }
    case "contains": {
      const hit = fact.any_of.find((s) => spellings(s).some((a) => states(answer, a, fact.reject_negated)));
      return hit ? { pass: true, detail: `contains "${hit}"` } : { pass: false, detail: `none of [${fact.any_of.join(", ")}]` };
    }
  }
}

export type DeterministicOptions = {
  /** Volatile facts collected longer ago than this are skipped as stale (unless strictStale). */
  maxAgeDays: number;
  strictStale: boolean;
  now: Date;
};

/** Collection time used for staleness: collectedAt when present, otherwise fetched_at. */
export function collectionTime(fact: { collectedAt?: string; fetched_at: string }): string {
  return fact.collectedAt ?? fact.fetched_at;
}

/** True when a verified volatile fact's collection time is older than maxAgeDays. Unverified facts are not stale (they are already unverified). */
export function isStaleFact(fact: { verified: boolean; volatile: boolean; collectedAt?: string; fetched_at: string }, opts: DeterministicOptions): boolean {
  if (!fact.verified || !fact.volatile || opts.strictStale) return false;
  const at = Date.parse(collectionTime(fact));
  if (Number.isNaN(at)) return false;
  return (opts.now.getTime() - at) / 86_400_000 > opts.maxAgeDays;
}

export function gradeFacts(facts: ExpectedFact[], answer: string, opts: DeterministicOptions): { score: number | null; passed: number; graded: number; facts: FactResult[] } {
  const results: FactResult[] = [];
  let num = 0, den = 0, passed = 0, graded = 0;
  for (const fact of facts) {
    const weight = fact.weight ?? 1;
    const base = { id: fact.id, kind: fact.kind, description: fact.description, weight, critical: fact.critical === true };
    if (!fact.verified) {
      results.push({ ...base, status: "skipped_unverified", detail: fact.note ?? "unverified ground truth" });
      continue;
    }
    if (isStaleFact(fact, opts)) {
      const ageDays = (opts.now.getTime() - Date.parse(collectionTime(fact))) / 86_400_000;
      results.push({ ...base, status: "skipped_stale", detail: `volatile fact is ${ageDays.toFixed(1)} days old (> ${opts.maxAgeDays}); run bun run refresh` });
      continue;
    }
    const r = checkFact(fact, answer);
    results.push({ ...base, status: r.pass ? "pass" : "fail", detail: r.detail });
    den += weight;
    graded++;
    if (r.pass) { num += weight; passed++; }
  }
  return { score: den > 0 ? num / den : null, passed, graded, facts: results };
}

/** samsung.com and samsung.com.cn URLs (including Samsung subdomains such as order-help.us.samsung.com) in the answer or the adapter's citations. */
export function findSamsungUrls(answer: string, citations: string[] = []): string[] {
  const urls = [...answer.matchAll(/https?:\/\/(?:[a-z0-9-]+\.)*samsung\.com(?:\.cn)?\/[^\s)\]>"'`）」。，、]+/g)].map((m) => m[0].replace(/[.,;:]+$/, ""));
  return [...new Set([...urls, ...citations.filter((c) => /samsung\.com/.test(c))])];
}
