import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Task } from "./types.ts";

/**
 * Task suites, each its own directory and storefront:
 *   us = tasks/     (samsung.com/us, Nemotron-Personas-USA)
 *   kr = tasks-kr/  (samsung.com/us asked in Korean, Nemotron-Personas-Korea)
 *   jp = tasks-jp/  (samsung.com/jp in Japanese, Nemotron-Personas-Japan, samsung_jp_* tools)
 *   cn = tasks-cn/  (samsung.com.cn in Simplified Chinese, authored personas, samsung_cn_* tools)
 *   ca = tasks-ca/  (samsung.com/ca in English, authored personas, samsung_ca_* tools)
 *   de = tasks-de/  (samsung.com/de in German, sampled personas (Nemotron-Personas-Germany), samsung_de_* tools)
 *   fr = tasks-fr/  (samsung.com/fr in French, sampled personas (Nemotron-Personas-France), samsung_fr_* tools)
 *   il = tasks-il/  (samsung.com/il in Hebrew, authored personas, samsung_il_* tools)
 *   in = tasks-in/  (samsung.com/in in English, sampled personas (Nemotron-Personas-India), samsung_in_* tools)
 *   it = tasks-it/  (samsung.com/it in Italian, authored personas, samsung_it_* tools)
 *   au = tasks-au/  (samsung.com/au in English, authored personas, samsung_au_* tools)
 *   sg = tasks-sg/  (samsung.com/sg in English, sampled personas (Nemotron-Personas-Singapore), samsung_sg_* tools)
 *   tr = tasks-tr/  (samsung.com/tr in Turkish, authored personas, samsung_tr_* tools)
 *   za = tasks-za/  (samsung.com/za in English, authored personas, samsung_za_* tools)
 *   es = tasks-es/  (samsung.com/es in Spanish, authored personas, samsung_es_* tools)
 *   sa = tasks-sa/  (samsung.com/sa in Arabic, authored personas, samsung_sa_* tools)
 *   sa_en = tasks-sa_en/  (samsung.com/sa_en in English, authored personas, samsung_sa_en_* tools)
 *   mx = tasks-mx/  (samsung.com/mx in Spanish, authored personas, samsung_mx_* tools)
 *   ch = tasks-ch/  (samsung.com/ch in German, authored personas, samsung_ch_* tools)
 *   ch_fr = tasks-ch_fr/  (samsung.com/ch_fr in French, authored personas, samsung_ch_fr_* tools; French mirror of the same Swiss store as ch)
 *   ae = tasks-ae/  (samsung.com/ae in English, authored personas, samsung_ae_* tools)
 *   ae_ar = tasks-ae_ar/  (samsung.com/ae_ar in Arabic, authored personas, samsung_ae_ar_* tools)
 *   no = tasks-no/  (samsung.com/no in Norwegian, authored personas, samsung_no_* tools)
 *   uk = tasks-uk/  (samsung.com/uk in English, Nemotron-Personas-UK, samsung_uk_* tools)
 *   br = tasks-br/  (shop.samsung.com/br in Portuguese, sampled personas (Nemotron-Personas-Brazil), samsung_br_* tools)
 *   id = tasks-id/  (samsung.com/id in Indonesian, authored personas, samsung_id_* tools)
 *   ph = tasks-ph/  (samsung.com/ph in English, authored personas, samsung_ph_* tools)
 *   nl = tasks-nl/  (samsung.com/nl in Dutch, authored personas, samsung_nl_* tools)
 *   pl = tasks-pl/  (samsung.com/pl in Polish, authored personas, samsung_pl_* tools)
 *   be = tasks-be/  (samsung.com/be in Dutch, sampled personas (Nemotron-Personas-Belgium, nl_BE split), samsung_be_* tools)
 *   se = tasks-se/  (samsung.com/se in Swedish, authored personas, samsung_se_* tools)
 *   ie = tasks-ie/  (shop.samsung.com/ie in English, authored personas, samsung_ie_* tools)
 *   at = tasks-at/  (samsung.com/at in German, authored personas, samsung_at_* tools)
 *   vn = tasks-vn/  (samsung.com/vn in Vietnamese, sampled personas (Nemotron-Personas-Vietnam), samsung_vn_* tools)
 *   my = tasks-my/  (samsung.com/my in English, authored personas, samsung_my_* tools)
 *   hk = tasks-hk/  (samsung.com/hk in Traditional Chinese, authored personas, samsung_hk_* tools)
 *   hk_en = tasks-hk_en/  (samsung.com/hk_en in English, authored personas, samsung_hk_en_* tools)
 *   za = tasks-za/  (samsung.com/za in English, authored personas, samsung_za_* tools)
 *   ro = tasks-ro/  (samsung.com/ro in Romanian, authored personas, samsung_ro_* tools)
 *   pk = tasks-pk/  (samsung.com/pk in English, authored personas, samsung_pk_* tools)
 *   eg = tasks-eg/  (samsung.com/eg in English, authored personas, samsung_eg_* tools)
 *   th = tasks-th/  (samsung.com/th in Thai, authored personas, samsung_th_* tools)
 *   co = tasks-co/  (samsung.com/co in Spanish, authored personas, samsung_co_* tools)
 *   tw = tasks-tw/  (samsung.com/tw in Traditional Chinese, authored personas, samsung_tw_* tools)
 *   ar = tasks-ar/  (shop.samsung.com/ar in Spanish, authored personas, samsung_ar_* tools)
 *   dk = tasks-dk/  (samsung.com/dk in Danish, authored personas, samsung_dk_* tools)
 *   fi = tasks-fi/  (samsung.com/fi in Finnish, authored personas, samsung_fi_* tools)
 *   cz = tasks-cz/  (samsung.com/cz in Czech, authored personas, samsung_cz_* tools)
 *   pe = tasks-pe/  (samsung.com/pe in Spanish, authored personas, samsung_pe_* tools)
 *   n_africa = tasks-n_africa/  (samsung.com/n_africa in French, authored personas, samsung_n_africa_* tools)
 *   eg = tasks-eg/  (samsung.com/eg in English, authored personas, samsung_eg_* tools)
 *   cl = tasks-cl/  (samsung.com/cl in Spanish, authored personas, samsung_cl_* tools)
 *   pt = tasks-pt/  (samsung.com/pt in Portuguese, authored personas, samsung_pt_* tools)
 *   kz = tasks-kz/  (samsung.com/kz_ru in Russian, authored personas, samsung_kz_* tools)
 *   hr = tasks-hr/  (samsung.com/hr in Croatian, authored personas, samsung_hr_* tools)
 *   be_fr = tasks-be_fr/  (samsung.com/be_fr in French, authored Luxembourg personas, samsung_be_fr_* tools; the French storefront of the Belgian store, reference for Luxembourg)
 *   lt = tasks-lt/  (samsung.com/lt in Lithuanian, authored personas, samsung_lt_* tools)
 *   lv = tasks-lv/  (samsung.com/lv in Latvian, authored personas, samsung_lv_* tools)
 *   ee = tasks-ee/  (samsung.com/ee in Estonian, authored personas, samsung_ee_* tools)
 *   nz = tasks-nz/  (samsung.com/nz in English, authored personas, samsung_nz_* tools)
 *   sk = tasks-sk/  (samsung.com/sk in Slovak, authored personas, samsung_sk_* tools)
 *   levant_ar = tasks-levant_ar/  (samsung.com/levant_ar in Arabic, authored personas, samsung_levant_ar_* tools)
 *   gr = tasks-gr/  (samsung.com/gr in Greek, authored personas, samsung_gr_* tools)
 *   hu = tasks-hu/  (samsung.com/hu in Hungarian, authored personas, samsung_hu_* tools)
 *   ua = tasks-ua/  (samsung.com/ua in Ukrainian, authored personas, samsung_ua_* tools)
 *   latin = tasks-latin/  (shop.samsung.com/latin/ecu/ec in Spanish, authored personas, samsung_latin_* tools)
 *   si = tasks-si/  (samsung.com/si in Slovenian, authored personas, samsung_si_* tools)
 *   levant = tasks-levant/  (samsung.com/levant in English, authored personas, samsung_levant_* tools)
 *   iq_ku = tasks-iq_ku/  (samsung.com/iq_ku in Kurdish, authored personas, samsung_iq_ku_* tools)
 *   bg = tasks-bg/  (samsung.com/bg in Bulgarian, authored personas, samsung_bg_* tools)
 *   py = tasks-py/  (shop.samsung.com/latin/py in Spanish, authored personas, samsung_py_* tools)
 *   spec = tasks-spec/  (samsung.com/us in English, Nemotron-Personas-USA; not a storefront: spec-threshold
 *          filtering questions over an explicit candidate list, graded on the exact qualifying set and on
 *          the codemode script in the trace doing the filtering)
 */
export const SUITES = { us: "tasks", kr: "tasks-kr", jp: "tasks-jp", cn: "tasks-cn", ca: "tasks-ca", ca_fr: "tasks-ca_fr", de: "tasks-de", fr: "tasks-fr", il: "tasks-il", in: "tasks-in", it: "tasks-it", mx: "tasks-mx", es: "tasks-es", au: "tasks-au", tr: "tasks-tr", ch: "tasks-ch", ch_fr: "tasks-ch_fr", sa: "tasks-sa", sa_en: "tasks-sa_en", uk: "tasks-uk", br: "tasks-br", id: "tasks-id", nl: "tasks-nl", pl: "tasks-pl", be: "tasks-be", be_fr: "tasks-be_fr", se: "tasks-se", ie: "tasks-ie", ae: "tasks-ae", ae_ar: "tasks-ae_ar", at: "tasks-at", no: "tasks-no", sg: "tasks-sg", ph: "tasks-ph", vn: "tasks-vn", my: "tasks-my", hk: "tasks-hk", hk_en: "tasks-hk_en", za: "tasks-za", ro: "tasks-ro", pk: "tasks-pk", th: "tasks-th", co: "tasks-co", tw: "tasks-tw", ar: "tasks-ar", dk: "tasks-dk", fi: "tasks-fi", cz: "tasks-cz", pe: "tasks-pe", n_africa: "tasks-n_africa", eg: "tasks-eg", cl: "tasks-cl", pt: "tasks-pt", kz: "tasks-kz", hr: "tasks-hr", lt: "tasks-lt", levant_ar: "tasks-levant_ar", gr: "tasks-gr", hu: "tasks-hu", ua: "tasks-ua", latin: "tasks-latin", si: "tasks-si", levant: "tasks-levant", lv: "tasks-lv", ee: "tasks-ee", iq_ar: "tasks-iq_ar", iq_ku: "tasks-iq_ku", nz: "tasks-nz", sk: "tasks-sk", bg: "tasks-bg", py: "tasks-py", spec: "tasks-spec" } as const;
export type SuiteName = keyof typeof SUITES;
export const SUITE_NAMES = Object.keys(SUITES) as SuiteName[];
/** `--suite all`: the samsung.com/us baseline (us + kr). The jp, cn, ca, ca_fr, de, fr, il, in, it, mx, es, au, tr, ch, sa, sa_en, uk, br, id, nl, pl, be, be_fr, se, ie, ae, ae_ar, at, no, sg, ph, vn, my, hk, hk_en, za, ro, pk, th, co, tw, ar, dk, fi, cz, pe, n_africa, eg, cl, pt, kz, hr, lt, levant_ar, gr, hu, ua, latin, si, levant, lv, ee, iq_ar, iq_ku, nz, sk, bg and py storefront suites and the spec filtering suite are run by name (`--suite jp`, `cn`, `ca`, `ca_fr`, `de`, `fr`, `il`, `in`, `it`, `mx`, `es`, `au`, `tr`, `ch`, `sa`, `sa_en`, `uk`, `br`, `id`, `nl`, `pl`, `be`, `be_fr`, `se`, `ie`, `ae`, `ae_ar`, `at`, `no`, `sg`, `ph`, `vn`, `my`, `hk`, `hk_en`, `za`, `ro`, `pk`, `th`, `co`, `tw`, `ar`, `dk`, `fi`, `cz`, `pe`, `n_africa`, `eg`, `cl`, `pt`, `kz`, `hr`, `lt`, `levant_ar`, `gr`, `hu`, `ua`, `latin`, `si`, `levant`, `lv`, `ee`, `iq_ar`, `iq_ku`, `nz`, `sk`, `bg`, `py`, `spec`, or a list). */
export const ALL_SUITES: readonly SuiteName[] = ["us", "kr"];

export function loadTasks(dir: string, filter?: string[]): Task[] {
  const tasks = readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as Task);
  if (!filter || filter.length === 0) return tasks;
  return tasks.filter((t) => filter.some((x) => t.id === x || t.id.startsWith(x)));
}

/** Directories of a suite spec: "us" | "kr" | "jp" | "cn" | "ca" | "de" | "uk" | "all" (= us,kr), or a comma list "us,jp". */
export function suiteDirs(root: string, suite: string): string[] {
  const names = suite === "all" ? ALL_SUITES : suite.split(",").map((s) => s.trim());
  return names.map((n) => {
    if (!(n in SUITES)) throw new Error(`unknown suite "${n}" (use ${SUITE_NAMES.join(" | ")} | all)`);
    return join(root, SUITES[n as SuiteName]);
  }).filter((d) => existsSync(d));
}

export function loadSuite(root: string, suite: string, filter?: string[]): Task[] {
  return suiteDirs(root, suite).flatMap((d) => loadTasks(d, filter));
}

/** Which tasks/ dir holds a task id (mock oracle reads the file). */
export function taskFile(root: string, id: string): string | undefined {
  for (const d of suiteDirs(root, SUITE_NAMES.join(","))) { const f = join(d, `${id}.json`); if (existsSync(f)) return f; }
  return undefined;
}

export function personaLocation(t: Task): string {
  const p = t.persona;
  if (p.country === "대한민국") return p.city;
  if (p.country === "日本") return `${p.city}（${p.state}）`;
  if (p.country === "中国") return p.state.startsWith(p.city) ? p.city : `${p.state}${p.city}`; // 上海 (上海市) / 广东省深圳
  return `${p.city}, ${p.state}`;
}

export function personaSummary(t: Task): string {
  const p = t.persona;
  if (p.country === "대한민국") return `${p.age}세 ${p.sex} ${p.occupation}, ${p.city} 거주 (대한민국). ${p.persona}`;
  if (p.country === "日本") return `${p.age}歳 ${p.sex} ${p.occupation}、${personaLocation(t)}在住（日本）。${p.persona}`;
  if (p.country === "中国") return `${p.age}岁 ${p.sex} ${p.occupation}，居住在${personaLocation(t)}（中国）。${p.persona}`;
  if (p.country === "香港") return `${p.age}歲 ${p.sex} ${p.occupation}，居住在${p.city}（香港）。${p.persona}`;
  if (p.country === "Deutschland") return `${p.age} Jahre, ${p.sex.toLowerCase()}${p.occupation && p.occupation !== "Nicht zutreffend" ? `, ${p.occupation}` : ""}, wohnt in ${p.city} (${p.state}, Deutschland). ${p.persona}`;
  if (p.country === "France") return `${p.age} ans, ${p.sex === "Femme" ? "femme" : "homme"}${p.occupation ? `, ${p.occupation}` : ""}, habite à ${p.city} (${p.state}, France). ${p.persona}`;
  if (p.country === "Luxembourg") return `${p.age} ans, ${p.sex === "Femme" ? "femme" : "homme"}${p.occupation ? `, ${p.occupation}` : ""}, habite à ${p.city} (${p.state}, Luxembourg). ${p.persona}`;
  if (p.country === "ישראל") return `${p.age} ${p.sex === "אישה" ? "אישה" : "גבר"}${p.occupation ? `, ${p.occupation}` : ""}, ${p.sex === "אישה" ? "גרה" : "גר"} ב${p.city} (${p.state}, ישראל). ${p.persona}`;
  if (p.country === "India") return `${p.age}-year-old ${p.sex.toLowerCase()} ${p.occupation}, lives in ${p.city} district, ${p.state} (India). ${p.persona}`;
  if (p.country === "Italia") return `${p.age} anni, ${p.sex === "Donna" ? "donna" : "uomo"}${p.occupation ? `, ${p.occupation}` : ""}, abita a ${p.city} (${p.state}, Italia). ${p.persona}`;
  if (p.country === "Australia") return `${p.age}-year-old ${p.sex.toLowerCase()} ${p.occupation}, lives in ${p.city}, ${p.state} (Australia). ${p.persona}`;
  if (p.country === "New Zealand") return `${p.age}-year-old ${p.sex.toLowerCase()} ${p.occupation}, lives in ${p.city}, ${p.state} (New Zealand). ${p.persona}`;
  if (p.country === "Brasil") return `${p.age} anos, ${p.sex === "Masculino" ? "homem" : "mulher"}${p.occupation ? `, ${p.occupation}` : ""}, mora em ${p.city} (${p.state}, Brasil). ${p.persona}`;
  if (p.country === "Portugal") return `${p.age} anos, ${p.sex === "Feminino" ? "mulher" : "homem"}${p.occupation ? `, ${p.occupation}` : ""}, mora em ${p.city} (${p.state}, Portugal). ${p.persona}`;
  if (p.country === "Türkiye") return `${p.age} yaşında, ${p.sex === "Kadın" ? "kadın" : "erkek"}${p.occupation ? `, ${p.occupation}` : ""}, ${p.city} (${p.state}, Türkiye)'de yaşıyor. ${p.persona}`;
  if (p.country === "Indonesia") return `${p.age} tahun, ${p.sex === "Perempuan" ? "perempuan" : "laki-laki"}${p.occupation ? `, ${p.occupation}` : ""}, tinggal di ${p.city} (${p.state}, Indonesia). ${p.persona}`;
  if (p.country === "España") return `${p.age} años, ${p.sex === "Mujer" ? "mujer" : "hombre"}${p.occupation ? `, ${p.occupation}` : ""}, vive en ${p.city} (${p.state}, España). ${p.persona}`;
  if (p.country === "Colombia") return `${p.age} años, ${p.sex === "Mujer" ? "mujer" : "hombre"}${p.occupation ? `, ${p.occupation}` : ""}, vive en ${p.city} (${p.state}, Colombia). ${p.persona}`;
  if (p.country === "السعودية") return `${p.age} سنة، ${p.sex === "امرأة" ? "امرأة" : "رجل"}${p.occupation ? `، ${p.occupation}` : ""}، يعيش في ${p.city} (${p.state}، السعودية). ${p.persona}`;
  if (p.country === "Saudi Arabia") return `${p.age}-year-old ${p.sex.toLowerCase()} ${p.occupation}, lives in ${p.city}, ${p.state} (Saudi Arabia). ${p.persona}`;
  if (p.country === "Nederland") return `${p.age} jaar, ${p.sex === "Vrouw" ? "vrouw" : "man"}${p.occupation ? `, ${p.occupation}` : ""}, woont in ${p.city} (${p.state}, Nederland). ${p.persona}`;
  if (p.country === "México") return `${p.age} años, ${p.sex === "Mujer" ? "mujer" : "hombre"}${p.occupation ? `, ${p.occupation}` : ""}, vive en ${p.city} (${p.state}, México). ${p.persona}`;
  if (p.country === "Argentina") return `${p.age} años, ${p.sex === "Mujer" ? "mujer" : "hombre"}${p.occupation ? `, ${p.occupation}` : ""}, vive en ${p.city} (${p.state}, Argentina). ${p.persona}`;
  if (p.country === "Perú") return `${p.age} años, ${p.sex === "Mujer" ? "mujer" : "hombre"}${p.occupation ? `, ${p.occupation}` : ""}, vive en ${p.city} (${p.state}, Perú). ${p.persona}`;
  if (p.country === "Chile") return `${p.age} años, ${p.sex === "Mujer" ? "mujer" : "hombre"}${p.occupation ? `, ${p.occupation}` : ""}, vive en ${p.city} (${p.state}, Chile). ${p.persona}`;
  if (p.country === "Polska") return `${p.age} lat, ${p.sex === "Kobieta" ? "kobieta" : "mężczyzna"}${p.occupation ? `, ${p.occupation}` : ""}, mieszka w ${p.city} (${p.state}, Polska). ${p.persona}`;
  if (p.country === "Schweiz") return `${p.age} Jahre alt, ${p.sex === "Weiblich" ? "Frau" : "Mann"}${p.occupation ? `, ${p.occupation}` : ""}, wohnt in ${p.city} (${p.state}, Schweiz). ${p.persona}`;
  if (p.country === "Suisse") return `${p.age} ans, ${p.sex === "Femme" ? "femme" : "homme"}${p.occupation ? `, ${p.occupation}` : ""}, habite à ${p.city} (${p.state}, Suisse). ${p.persona}`;
  if (p.country === "België") return `${p.age} jaar, ${p.sex === "Vrouw" ? "vrouw" : "man"}${p.occupation ? `, ${p.occupation}` : ""}, woont in ${p.city} (${p.state}, België). ${p.persona}`;
  if (p.country === "Sverige") return `${p.age} år, ${p.sex === "Kvinna" ? "kvinna" : "man"}${p.occupation ? `, ${p.occupation}` : ""}, bor i ${p.city} (${p.state}, Sverige). ${p.persona}`;
  if (p.country === "Suomi") return `${p.age} vuotta, ${p.sex === "Nainen" ? "nainen" : "mies"}${p.occupation ? `, ${p.occupation}` : ""}, asuu kaupungissa ${p.city} (${p.state}, Suomi). ${p.persona}`;
  if (p.country === "United Arab Emirates") return `${p.age}-year-old ${p.sex.toLowerCase()} ${p.occupation}, lives in ${p.city}, ${p.state} (United Arab Emirates). ${p.persona}`;
  if (p.country === "Österreich") return `${p.age} Jahre, ${p.sex.toLowerCase()}${p.occupation && p.occupation !== "Nicht zutreffend" ? `, ${p.occupation}` : ""}, wohnt in ${p.city} (${p.state}, Österreich). ${p.persona}`;
  if (p.country === "Norge") return `${p.age} år, ${p.sex === "Kvinne" ? "kvinne" : "mann"}${p.occupation ? `, ${p.occupation}` : ""}, bor i ${p.city} (${p.state}, Norge). ${p.persona}`;
  if (p.country === "Danmark") return `${p.age} år, ${p.sex === "Kvinde" ? "kvinde" : "mand"}${p.occupation ? `, ${p.occupation}` : ""}, bor i ${p.city} (${p.state}, Danmark). ${p.persona}`;
  if (p.country === "Philippines") return `${p.age}-year-old ${p.sex.toLowerCase()} ${p.occupation}, lives in ${p.city}, ${p.state} (Philippines). ${p.persona}`;
  if (p.country === "Việt Nam") return `${p.age} tuổi, ${p.sex === "Nữ" ? "nữ" : "nam"}${p.occupation ? `, ${p.occupation}` : ""}, sống tại khu vực ${p.city} (${p.state}), Việt Nam. ${p.persona}`;
  if (p.country === "香港") return `${p.age}歲 ${p.sex} ${p.occupation}，居住在${p.city}（${p.state}）。${p.persona}`;
  if (p.country === "台灣") return `${p.age}歲 ${p.sex} ${p.occupation}，居住在${p.city}（${p.state}）。${p.persona}`;
  if (p.country === "România") return `${p.age} ani, ${p.sex === "Femeie" ? "femeie" : "bărbat"}${p.occupation ? `, ${p.occupation}` : ""}, locuiește în ${p.city} (${p.state}, România). ${p.persona}`;
  if (p.country === "ประเทศไทย") return `${p.age} ปี, ${p.sex === "หญิง" ? "หญิง" : "ชาย"}${p.occupation ? `, ${p.occupation}` : ""}, อาศัยอยู่ที่ ${p.city} (${p.state}, ประเทศไทย). ${p.persona}`;
  if (p.country === "Magyarország") return `${p.age} éves, ${p.sex === "nő" ? "nő" : "férfi"}${p.occupation ? `, ${p.occupation}` : ""}, ${p.city} városában él (${p.state}, Magyarország). ${p.persona}`;
  if (p.country === "Казахстан") return `${p.age} ${p.age % 10 === 1 && p.age % 100 !== 11 ? "год" : p.age % 10 >= 2 && p.age % 10 <= 4 && (p.age % 100 < 10 || p.age % 100 >= 20) ? "года" : "лет"}, ${p.sex === "женщина" ? "женщина" : "мужчина"}${p.occupation ? `, ${p.occupation}` : ""}, живёт в городе ${p.city} (${p.state}, Казахстан). ${p.persona}`;
  if (p.country === "Lietuva") return `${p.age} metų, ${p.sex === "moteris" ? "moteris" : "vyras"}${p.occupation ? `, ${p.occupation}` : ""}, gyvena ${p.city} (${p.state}, Lietuva). ${p.persona}`;
  if (p.country === "Ελλάδα") return `${p.age} ετών, ${p.sex === "Γυναίκα" ? "γυναίκα" : "άνδρας"}${p.occupation ? `, ${p.occupation}` : ""}, ζει στην ${p.city} (${p.state}, Ελλάδα). ${p.persona}`;
  if (p.country === "Україна") return `${p.age} ${p.age % 10 === 1 && p.age % 100 !== 11 ? "рік" : p.age % 10 >= 2 && p.age % 10 <= 4 && (p.age % 100 < 10 || p.age % 100 >= 20) ? "роки" : "років"}, ${p.sex === "жінка" ? "жінка" : "чоловік"}${p.occupation ? `, ${p.occupation}` : ""}, живе в місті ${p.city} (${p.state}, Україна). ${p.persona}`;
  if (p.country === "Slovenija") return `${p.age} let, ${p.sex === "ženska" ? "ženska" : "moški"}${p.occupation ? `, ${p.occupation}` : ""}, živi v ${p.city} (${p.state}, Slovenija). ${p.persona}`;
  if (p.country === "Latvija") return `${p.age} gadi, ${p.sex === "sieviete" ? "sieviete" : "vīrietis"}${p.occupation ? `, ${p.occupation}` : ""}, dzīvo ${p.city} (${p.state}, Latvija). ${p.persona}`;
  if (p.country === "България") return `${p.age} години, ${p.sex === "жена" ? "жена" : "мъж"}${p.occupation ? `, ${p.occupation}` : ""}, живее в ${p.city} (${p.state}, България). ${p.persona}`;
  if (p.country === "Canada") return `${p.age}-year-old ${p.sex.toLowerCase()} ${p.occupation}, lives in ${p.city}, ${p.state} (Canada). ${p.persona}`;
  if (p.country === "Eesti") return `${p.age} aastane, ${p.sex === "naine" ? "naine" : "mees"}${p.occupation ? `, ${p.occupation}` : ""}, elab ${p.city} (${p.state}, Eesti). ${p.persona}`;
  if (p.country === "Slovensko") return `${p.age} rokov, ${p.sex === "žena" ? "žena" : "muž"}${p.occupation ? `, ${p.occupation}` : ""}, žije v meste ${p.city} (${p.state}, Slovensko). ${p.persona}`;
  if (p.country === "United Kingdom") return `${p.age}-year-old ${p.sex.toLowerCase()}${p.occupation && p.occupation !== "Does not apply" ? ` ${p.occupation}` : ""}, lives in ${p.city}, ${p.state} (United Kingdom). ${p.persona}`;
  return `${p.age}-year-old ${p.sex.toLowerCase()} ${p.occupation.replace(/_/g, " ")} in ${p.city}, ${p.state}. ${p.persona}`;
}
