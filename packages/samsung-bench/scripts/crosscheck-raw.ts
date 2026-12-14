/**
 * Re-reads every JP / CN / CA / CA_FR / DE / FR / IL / IN / IT / MX / ES / AU / TR / CH / CH_FR / SA / SA_EN / UK / BR / ID / SE / IE / AE / AE_AR / AT / NO / SG / PH / VN / MY / HK / HK_EN / ZA / RO / PK / TH / CO / TW / AR / DK / FI / CZ / PE / N_AFRICA / EG / CL / PT / KZ / HR / BE_FR / LT / LEVANT_AR / GR / HU / UA / LATIN / SI / LEVANT / LV / EE / IQ_AR / IQ_KU / NZ / SK / BG fact that has a `raw` binding from the raw HTTP body, with plain GET requests and no
 * pi-durable-samsung code, and writes ground-truth/raw-crosscheck.json (values and body hashes only; the bodies stay in
 * ground-truth/raw-<suite>/http/, not committed). validate-tasks checks the tasks against that file offline.
 *    node --experimental-strip-types scripts/crosscheck-raw.ts [--suite jp,cn,ca,ca_fr,de,fr,il,in,it,mx,es,au,tr,ch,ch_fr,sa,sa_en,uk,br,id,nl,pl,be,be_fr,se,ie,ae,ae_ar,at,no,sg,ph,vn,my,hk,hk_en,za,ro,pk,th,co,tw,ar,dk,fi,cz,pe,n_africa,eg,cl,pt,kz,hr,lt,levant_ar,gr,hu,ua,latin,si,levant,lv,ee,iq_ar,iq_ku,nz,sk,bg,py] [--offline]
 * --offline re-runs the selectors on the saved bodies without any request.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { loadTasks, SUITES, type SuiteName } from "../src/tasks.ts";
import { expectedRaw, sameRaw, selectRaw, type RawBody } from "../src/raw-crosscheck.ts";
import type { ExpectedFact, RawBinding, RawValue } from "../src/types.ts";

const ROOT = new URL("..", import.meta.url).pathname;
const GT = join(ROOT, "ground-truth");
const DIGEST = join(GT, "raw-crosscheck.json");
const LANG: Record<string, string> = { jp: "ja-JP,ja;q=0.9", cn: "zh-CN,zh;q=0.9", ca: "en-CA,en;q=0.9", ca_fr: "fr-CA,fr;q=0.9,en;q=0.8", de: "de-DE,de;q=0.9", fr: "fr-FR,fr;q=0.9", il: "he-IL,he;q=0.9", in: "en-IN,en;q=0.9", it: "it-IT,it;q=0.9", mx: "es-MX,es;q=0.9", es: "es-ES,es;q=0.9", tr: "tr-TR,tr;q=0.9", sg: "en-SG,en;q=0.9", no: "nb-NO,nb;q=0.9", ae: "en-AE,en;q=0.9", ae_ar: "ar-AE,ar;q=0.9", ch: "de-CH,de;q=0.9", ch_fr: "fr-CH,fr;q=0.9", sa: "ar-SA,ar;q=0.9", sa_en: "en-SA,en;q=0.9", au: "en-AU,en;q=0.9", uk: "en-GB,en;q=0.9", br: "pt-BR,pt;q=0.9", id: "id-ID,id;q=0.9", nl: "nl-NL,nl;q=0.9", hk: "zh-HK,zh;q=0.9", hk_en: "en-HK,en;q=0.9", my: "en-MY,en;q=0.9", vn: "vi-VN,vi;q=0.9", ph: "en-PH,en;q=0.9", at: "de-AT,de;q=0.9", pl: "pl-PL,pl;q=0.9", be: "nl-BE,nl;q=0.9", be_fr: "fr-BE,fr;q=0.9,en;q=0.8", se: "sv-SE,sv;q=0.9", ie: "en-IE,en;q=0.9", za: "en-ZA,en;q=0.9", ro: "ro-RO,ro;q=0.9", pk: "en-PK,en;q=0.9", th: "th-TH,th;q=0.9",   co: "es-CO,es;q=0.9",   tw: "zh-TW,zh;q=0.9",   ar: "es-AR,es;q=0.9",   dk: "da-DK,da;q=0.9", fi: "fi-FI,fi;q=0.9", cz: "cs-CZ,cs;q=0.9", pe: "es-PE,es;q=0.9", n_africa: "fr-MA,fr;q=0.9", eg: "ar-EG,ar;q=0.9", cl: "es-CL,es;q=0.9", pt: "pt-PT,pt;q=0.9", kz: "ru-KZ,ru;q=0.9,kk;q=0.8,en;q=0.7", hr: "hr-HR,hr;q=0.9", lt: "lt-LT,lt;q=0.9,en;q=0.8", levant_ar: "ar-JO,ar;q=0.9,en;q=0.8", gr: "el-GR,el;q=0.9,en;q=0.8", hu: "hu-HU,hu;q=0.9,en;q=0.7", ua: "uk-UA,uk;q=0.9,en;q=0.7", latin: "es-EC,es;q=0.9", si: "sl-SI,sl;q=0.9,en;q=0.8", levant: "en-JO,en;q=0.9", lv: "lv-LV,lv;q=0.9,en;q=0.8", ee: "et-EE,et;q=0.9,en;q=0.8", iq_ar: "ar-IQ,ar;q=0.9,en;q=0.8", iq_ku: "ku-IQ,ku;q=0.9,ar;q=0.8,en;q=0.7", nz: "en-NZ,en;q=0.9", sk: "sk-SK,sk;q=0.9,en;q=0.8", bg: "bg-BG,bg;q=0.9", py: "es-PY,es;q=0.9" };
/** GET-only hosts and paths; Toko servicesv2, carts and checkout are never reachable from here. */
const ALLOWED = /^https:\/\/(?:www\.samsung\.com\/(?:jp|ca_fr|ca|de|fr|il|in|it|mx|es|au|tr|ch_fr|ch|sa_en|sa|uk|br|id|nl|pl|be_fr|be|se|ae_ar|ae|at|no|sg|ph|vn|my|hk|hk_en|za|ro|pk|th|co|tw|ar|dk|fi|cz|pe|n_africa|eg|cl|pt|kz|hr|lt|levant_ar|levant|gr|hu|ua|latin|si|lv|ee|iq_ar|iq_ku|nz|sk|bg)\/|shop\.samsung\.com\/(?:br|ie|ar|latin\/ecu\/ec|latin\/py)\/|www\.samsung\.com\.cn\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/(?:jp|ca_fr|ca|de|fr|il|it|mx|es|au|ch_fr|ch|sa_en|sa|uk|id|nl|pl|be_fr|be|se|ae_ar|ae|at|no|sg|ph|vn|my|hk|hk_en|za|ro|pk|th|co|tw|dk|fi|cz|pe|ma|eg|cl|pt|kz|hr|lt|jo|gr|hu|ua|si|lv|ee|iq_ar|iq_ku|nz|sk|bg)\/products\?|p1-smz-api-cdn\.shop\.samsung\.com\.cn\/tokocommercewebservices\/v2\/cn\/products\?|p1-smi-api-cdn\.shop\.samsung\.com\/tokocommercewebservices\/v2\/(?:in|tr)\/products\?|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/(?:jpn|gbr|ita|mex|aus|tur|che|sau|esp|idn|nld|pol|bel|swe|isr|are|aut|nor|sgp|phl|vnm|mys|hkg|zaf|rou|pak|tha|col)\/trade-in\/sku-devices\/)/;
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36";

export type DigestEntry = { suite: string; url: string; select: string; expected: RawValue; got: RawValue | { error: string }; ok: boolean; status: number; sha256: string; fetchedAt: string };
export type Digest = { generatedAt: string; entries: Record<string, DigestEntry> };

const arg = (name: string) => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const suites = (arg("--suite") ?? "jp,cn,ca,ca_fr,de,fr,il,in,it,mx,es,au,tr,ch,ch_fr,sa,sa_en,uk,br,id,nl,pl,be,be_fr,se,ie,ae,ae_ar,at,no,sg,ph,vn,my,hk,hk_en,za,ro,pk,th,co,tw,ar,dk,fi,cz,pe,n_africa,eg,cl,pt,kz,hr,lt,levant_ar,gr,hu,ua,latin,si,levant,lv,ee,iq_ar,iq_ku,nz,sk,bg,py").split(",") as SuiteName[];
const offline = process.argv.includes("--offline");

type Saved = { file: string; status: number; sha256: string; fetchedAt: string };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function body(suite: string, url: string, index: Record<string, Saved>): Promise<RawBody & Saved> {
  const dir = join(GT, `raw-${suite}`, "http");
  if (offline) {
    const s = index[url];
    if (!s) throw new Error(`--offline: ${url} was never fetched`);
    return { ...s, body: readFileSync(join(dir, s.file), "utf8") };
  }
  if (!ALLOWED.test(url)) throw new Error(`not an allowed GET source: ${url}`);
  const res = await fetch(url, { redirect: "manual", headers: { "user-agent": UA, "accept-language": LANG[suite] ?? "en", accept: "text/html,application/json;q=0.9,*/*;q=0.8" }, signal: AbortSignal.timeout(90_000) });
  const text = await res.text();
  const sha256 = createHash("sha256").update(text).digest("hex");
  const saved: Saved = { file: `${sha256.slice(0, 16)}.txt`, status: res.status, sha256, fetchedAt: new Date().toISOString() };
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, saved.file), text);
  index[url] = saved;
  await sleep(1500); // pace the store
  return { ...saved, body: text };
}

const digest: Digest = existsSync(DIGEST) ? JSON.parse(readFileSync(DIGEST, "utf8")) : { generatedAt: "", entries: {} };
let bad = 0;
for (const suite of suites) {
  const indexFile = join(GT, `raw-${suite}`, "http", "index.json");
  const index: Record<string, Saved> = existsSync(indexFile) ? JSON.parse(readFileSync(indexFile, "utf8")) : {};
  const bound = loadTasks(join(ROOT, SUITES[suite])).flatMap((t) => t.expected_facts.filter((f): f is ExpectedFact & { raw: RawBinding } => !!f.raw).map((f) => ({ t, f })));
  const bodies = new Map<string, RawBody & Saved>();
  for (const { t, f } of bound) {
    const key = `${t.id}/${f.id}`;
    let b = bodies.get(f.raw.url);
    if (!b) bodies.set(f.raw.url, (b = await body(suite, f.raw.url, index)));
    const expected = expectedRaw(f);
    let got: DigestEntry["got"];
    try {
      got = selectRaw(f.raw.select, b);
    } catch (e) {
      got = { error: String(e) };
    }
    const ok = !(got && typeof got === "object" && "error" in got) && sameRaw(got as RawValue, expected);
    if (!ok) bad++;
    digest.entries[key] = { suite, url: f.raw.url, select: f.raw.select, expected, got, ok, status: b.status, sha256: b.sha256, fetchedAt: b.fetchedAt };
    console.log(`${ok ? "ok  " : "FAIL"} ${key}  ${f.raw.select} = ${JSON.stringify(got)}${ok ? "" : `  (expected ${JSON.stringify(expected)})`}`);
  }
  if (!offline) writeFileSync(indexFile, JSON.stringify(index, null, 2));
}
digest.generatedAt = new Date().toISOString();
digest.entries = Object.fromEntries(Object.entries(digest.entries).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(DIGEST, JSON.stringify(digest, null, 2) + "\n");
console.log(bad ? `${bad} mismatch(es)` : "all raw values match", "->", DIGEST);
process.exit(bad ? 1 : 0);
