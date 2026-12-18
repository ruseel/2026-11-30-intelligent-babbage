/** Schema + sanity checks per suite (default all):
 *   us: tasks/ has exactly 49 tasks, personas in personas/sampled.json (Nemotron-Personas-USA)
 *   kr: tasks-kr/ has exactly 35 tasks, personas in personas/sampled-kr.json (Nemotron-Personas-Korea), Korean questions
 *   jp: tasks-jp/ has exactly 7 tasks, personas in personas/sampled-jp.json (Nemotron-Personas-Japan), Japanese questions, samsung.com/jp sources
 *   cn: tasks-cn/ has exactly 7 tasks, personas in personas/authored-cn.json (authored: no Nemotron China set), Chinese questions, samsung.com.cn sources
 *   ca: tasks-ca/ has exactly 7 tasks, personas in personas/authored-ca.json (authored: no Nemotron Canada set), English questions, samsung.com/ca sources
 *   ca_fr: tasks-ca_fr/ has exactly 7 tasks, personas in personas/authored-ca_fr.json (authored: no Nemotron Canada set), French questions, samsung.com/ca_fr sources (French mirror of the same Canadian store as ca)
 *   de: tasks-de/ has exactly 7 tasks, personas in personas/sampled-de.json (Nemotron-Personas-Germany), German questions, samsung.com/de sources
 *   fr: tasks-fr/ has exactly 7 tasks, personas in personas/sampled-fr.json (Nemotron-Personas-France), French questions, samsung.com/fr sources
 *   il: tasks-il/ has exactly 7 tasks, personas in personas/authored-il.json (authored: no Nemotron Israel set), Hebrew questions, samsung.com/il sources
 *   ae_ar: tasks-ae_ar/ has exactly 7 tasks, personas in personas/authored-ae_ar.json (authored: no Nemotron UAE set), Arabic questions, samsung.com/ae_ar sources
 *   ae_ar: tasks-ae_ar/ has exactly 7 tasks, personas in personas/authored-ae_ar.json (authored: no Nemotron UAE set), Arabic questions, samsung.com/ae_ar sources
 *   in: tasks-in/ has exactly 7 tasks, personas in personas/sampled-in.json (Nemotron-Personas-India), English questions, samsung.com/in sources
 *   it: tasks-it/ has exactly 7 tasks, personas in personas/authored-it.json (authored: no Nemotron Italy set), Italian questions, samsung.com/it sources
 *   au: tasks-au/ has exactly 7 tasks, personas in personas/authored-au.json (authored: no Nemotron Australia set), English questions, samsung.com/au sources
 *   tr: tasks-tr/ has exactly 7 tasks, personas in personas/authored-tr.json (authored: no Nemotron Turkey set), Turkish questions, samsung.com/tr sources
 *   za: tasks-za/ has exactly 7 tasks, personas in personas/authored-za.json (authored: no Nemotron South Africa set), English questions, samsung.com/za sources
 *   es: tasks-es/ has exactly 7 tasks, personas in personas/authored-es.json (authored: no Nemotron Spain set), Spanish questions, samsung.com/es sources
 *   mx: tasks-mx/ has exactly 7 tasks, personas in personas/authored-mx.json (authored: no Nemotron Mexico set), Spanish questions, samsung.com/mx sources
 *   pl: tasks-pl/ has exactly 7 tasks, personas in personas/authored-pl.json (authored: no Nemotron Poland set), Polish questions, samsung.com/pl sources
 *   no: tasks-no/ has exactly 7 tasks, personas in personas/authored-no.json (authored: no Nemotron Norway set), Norwegian questions, samsung.com/no sources
 *   sg: tasks-sg/ has exactly 7 tasks, personas in personas/sampled-sg.json (Nemotron-Personas-Singapore), English questions, samsung.com/sg sources
 *   uk: tasks-uk/ has exactly 7 tasks, personas in personas/sampled-uk.json (Nemotron-Personas-UK), English questions, samsung.com/uk sources
 *   br: tasks-br/ has exactly 7 tasks, personas in personas/sampled-br.json (Nemotron-Personas-Brazil), Portuguese questions, shop.samsung.com/br sources
 *   id: tasks-id/ has exactly 7 tasks, personas in personas/authored-id.json (authored: no Nemotron Indonesia set), Indonesian questions, samsung.com/id sources
 *   nl: tasks-nl/ has exactly 7 tasks, personas in personas/authored-nl.json (authored: no Nemotron Netherlands set), Dutch questions, samsung.com/nl sources
 *   be: tasks-be/ has exactly 7 tasks, personas in personas/sampled-be.json (Nemotron-Personas-Belgium, nl_BE split), Dutch questions, samsung.com/be sources
 *   se: tasks-se/ has exactly 7 tasks, personas in personas/authored-se.json (authored: no Nemotron Sweden set), Swedish questions, samsung.com/se sources
 *   ie: tasks-ie/ has exactly 7 tasks, personas in personas/authored-ie.json (authored: no Nemotron Ireland set), English questions, shop.samsung.com/ie sources
 *   at: tasks-at/ has exactly 7 tasks, personas in personas/authored-at.json (authored: no Nemotron Austria set), German questions, samsung.com/at sources
 *   ph: tasks-ph/ has exactly 7 tasks, personas in personas/authored-ph.json (authored: no Nemotron Philippines set), English questions, samsung.com/ph sources
 *   vn: tasks-vn/ has exactly 7 tasks, personas in personas/sampled-vn.json (Nemotron-Personas-Vietnam), Vietnamese questions, samsung.com/vn sources
 *   my: tasks-my/ has exactly 7 tasks, personas in personas/authored-my.json (authored: no Nemotron Malaysia set), English questions, samsung.com/my sources
 *   hk: tasks-hk/ has exactly 7 tasks, personas in personas/authored-hk.json (authored: no Nemotron Hong Kong set), Traditional Chinese questions, samsung.com/hk sources
 *   hk_en: tasks-hk_en/ has exactly 7 tasks, personas in personas/authored-hk_en.json (authored: no Nemotron Hong Kong set), English questions, samsung.com/hk_en sources
 *   ro: tasks-ro/ has exactly 7 tasks, personas in personas/authored-ro.json (authored: no Nemotron Romania set), Romanian questions, samsung.com/ro sources
 *   th: tasks-th/ has exactly 7 tasks, personas in personas/authored-th.json (authored: no Nemotron Thailand set), Thai questions, samsung.com/th sources
 *   co: tasks-co/ has exactly 7 tasks, personas in personas/authored-co.json (authored: no Nemotron Colombia set), Spanish questions, samsung.com/co sources
 *   tw: tasks-tw/ has exactly 7 tasks, personas in personas/authored-tw.json (authored: no Nemotron Taiwan set), Traditional Chinese questions, samsung.com/tw sources
 *   ar: tasks-ar/ has exactly 7 tasks, personas in personas/authored-ar.json (authored: no Nemotron Argentina set), Spanish questions, shop.samsung.com/ar sources
 *   dk: tasks-dk/ has exactly 7 tasks, personas in personas/authored-dk.json (authored: no Nemotron Denmark set), Danish questions, samsung.com/dk sources
 *   fi: tasks-fi/ has exactly 7 tasks, personas in personas/authored-fi.json (authored: no Nemotron Finland set), Finnish questions, samsung.com/fi sources
 *   cz: tasks-cz/ has exactly 7 tasks, personas in personas/authored-cz.json (authored: no Nemotron Czechia set), Czech questions, samsung.com/cz sources
 *   pe: tasks-pe/ has exactly 7 tasks, personas in personas/authored-pe.json (authored: no Nemotron Peru set), Spanish questions, samsung.com/pe sources
 *   n_africa: tasks-n_africa/ has exactly 7 tasks, personas in personas/authored-n_africa.json (authored: no Nemotron Algeria/Morocco/Tunisia set), French questions, samsung.com/n_africa sources
 *   eg: tasks-eg/ has exactly 7 tasks, personas in personas/authored-eg.json (authored: no Nemotron Egypt set), English questions, samsung.com/eg sources
 *   cl: tasks-cl/ has exactly 7 tasks, personas in personas/authored-cl.json (authored: no Nemotron Chile set), Spanish questions, samsung.com/cl sources
 *   pt: tasks-pt/ has exactly 7 tasks, personas in personas/authored-pt.json (authored: no Nemotron Portugal set), Portuguese questions, samsung.com/pt sources
 *   kz: tasks-kz/ has exactly 7 tasks, personas in personas/authored-kz.json (authored: no Nemotron Kazakhstan set), Russian questions, samsung.com/kz_ru sources
 *   ch_fr: tasks-ch_fr/ has exactly 7 tasks, personas in personas/authored-ch_fr.json (authored: no Nemotron Switzerland set), French questions, samsung.com/ch_fr sources (French mirror of the same Swiss store as ch)
 *   hr: tasks-hr/ has exactly 7 tasks, personas in personas/authored-hr.json (authored: no Nemotron Croatia set), Croatian questions, samsung.com/hr sources
 *   be_fr: tasks-be_fr/ has exactly 7 tasks, personas in personas/authored-be_fr.json (authored: no Nemotron Luxembourg set), French questions, samsung.com/be_fr sources
 *   lt: tasks-lt/ has exactly 7 tasks, personas in personas/authored-lt.json (authored: no Nemotron Lithuania set), Lithuanian questions, samsung.com/lt sources
 *   lv: tasks-lv/ has exactly 7 tasks, personas in personas/authored-lv.json (authored: no Nemotron Latvia set), Latvian questions, samsung.com/lv sources
 *   ee: tasks-ee/ has exactly 7 tasks, personas in personas/authored-ee.json (authored: no Nemotron Estonia set), Estonian questions, samsung.com/ee sources
 *   iq_ar: tasks-iq_ar/ has exactly 7 tasks, personas in personas/authored-iq_ar.json (authored: no Nemotron Iraq set), Arabic questions, samsung.com/iq_ar sources
 *   nz: tasks-nz/ has exactly 7 tasks, personas in personas/authored-nz.json (authored: no Nemotron New Zealand set), English questions, samsung.com/nz sources
 *   sk: tasks-sk/ has exactly 7 tasks, personas in personas/authored-sk.json (authored: no Nemotron Slovakia set), Slovak questions, samsung.com/sk sources
 *   levant_ar: tasks-levant_ar/ has exactly 7 tasks, personas in personas/authored-levant_ar.json (authored: no Nemotron Jordan set), Arabic questions, samsung.com/levant_ar sources
 *   gr: tasks-gr/ has exactly 7 tasks, personas in personas/authored-gr.json (authored: no Nemotron Greece set), Greek questions, samsung.com/gr sources
 *   hu: tasks-hu/ has exactly 7 tasks, personas in personas/authored-hu.json (authored: no Nemotron Hungary set), Hungarian questions, samsung.com/hu sources
 *   ua: tasks-ua/ has exactly 7 tasks, personas in personas/authored-ua.json (authored: no Nemotron Ukraine set), Ukrainian questions, samsung.com/ua sources
 *   latin: tasks-latin/ has exactly 7 tasks, personas in personas/authored-latin.json (authored: the Nemotron-Personas-Ecuador set answers 401), Spanish questions, shop.samsung.com/latin/ecu/ec sources
 *   levant: tasks-levant/ has exactly 7 tasks, personas in personas/authored-levant.json (authored: no Nemotron Jordan set), English questions, samsung.com/levant sources
 *   iq_ku: tasks-iq_ku/ has exactly 7 tasks, personas in personas/authored-iq_ku.json (authored: the Nemotron-Personas-Iraq and -Kurdistan sets answer 401), Kurdish questions, samsung.com/iq_ku sources
 *   bg: tasks-bg/ has exactly 7 tasks, personas in personas/authored-bg.json (authored: no Nemotron Bulgaria set), Bulgarian questions, samsung.com/bg sources
 *   py: tasks-py/ has exactly 7 tasks, personas in personas/authored-py.json (authored), Spanish questions, shop.samsung.com/latin/py sources
 *   spec: tasks-spec/ has exactly 7 tasks, personas in personas/sampled-spec.json (Nemotron-Personas-USA, seed 20261218),
 *        English spec-threshold filtering questions on samsung.com/us (site "us", like kr), each with a codemode
 *        requirement and a codemode_filter rubric criterion; exact-set facts carry forbidden (non-qualifying) models
 *  Every suite: unique task ids and personas, regexes compile, every verified fact has a source URL on its storefront (us/kr: samsung.com/us or Samsung's US order-help articles), fetch
 *  time and evidence, the verified flag matches the critical facts, and the reference fixtures pass every verified fact.
 *  jp/cn/ca/ca_fr/de/fr/il/in/it/mx/es/au/tr/ch/ch_fr/sa/sa_en/uk/br/id/nl/pl/be/be_fr/se/ie/ae/at/no/sg/ph/vn/my/hk/hk_en/za/ro/pk/th/co/tw/ar/dk/fi/cz/pe/n_africa/eg/cl/pt/kz/hr/lt/levant_ar/gr/hu/ua/latin/si/levant/lv/ee/iq_ar/iq_ku/nz/sk/bg/py: every critical number or enum fact carries a raw binding, and ground-truth/raw-crosscheck.json (written by scripts/crosscheck-raw.ts
 *  from plain GETs of the storefront) holds a passing entry for every bound fact whose expected value is the fact's current value.
 *  The digest check is offline: it proves the task values were cross-checked against the raw storefront responses, not against the tool under test.
 *    node --experimental-strip-types scripts/validate-tasks.ts [--suite us|kr|jp|cn|ca|ca_fr|de|fr|il|in|it|mx|es|au|tr|ch|ch_fr|sa|sa_en|uk|br|id|nl|pl|be|be_fr|se|ie|ae|ae_ar|at|no|sg|ph|vn|my|hk|hk_en|za|ro|pk|th|co|tw|ar|dk|fi|cz|pe|n_africa|eg|cl|pt|kz|hr|lt|levant_ar|gr|hu|ua|latin|si|levant|lv|ee|iq_ar|iq_ku|nz|sk|bg|py|all|jp,cn] (all = us,kr) */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { checkFact } from "../src/checks.ts";
import { expectedRaw, sameRaw } from "../src/raw-crosscheck.ts";
import type { RawValue } from "../src/types.ts";
import { loadTasks, SUITES, SUITE_NAMES, type SuiteName } from "../src/tasks.ts";

const ROOT = new URL("..", import.meta.url).pathname;
// The raw evidence dumps (ground-truth/raw, raw-kr) are Samsung content and not committed; regenerate with `bun run refresh -- --write` / `bun run snapshot:kr`.
const RAW = join(ROOT, "ground-truth", "raw");
const RAW_KR = join(ROOT, "ground-truth", "raw-kr");
const RAW_MARKET: Record<string, string> = { "raw-jp/": join(ROOT, "ground-truth", "raw-jp"), "raw-cn/": join(ROOT, "ground-truth", "raw-cn"), "raw-ca/": join(ROOT, "ground-truth", "raw-ca"), "raw-ca_fr/": join(ROOT, "ground-truth", "raw-ca_fr"), "raw-de/": join(ROOT, "ground-truth", "raw-de"), "raw-fr/": join(ROOT, "ground-truth", "raw-fr"), "raw-il/": join(ROOT, "ground-truth", "raw-il"), "raw-it/": join(ROOT, "ground-truth", "raw-it"), "raw-mx/": join(ROOT, "ground-truth", "raw-mx"), "raw-es/": join(ROOT, "ground-truth", "raw-es"), "raw-tr/": join(ROOT, "ground-truth", "raw-tr"), "raw-sg/": join(ROOT, "ground-truth", "raw-sg"), "raw-no/": join(ROOT, "ground-truth", "raw-no"), "raw-ae/": join(ROOT, "ground-truth", "raw-ae"), "raw-ae_ar/": join(ROOT, "ground-truth", "raw-ae_ar"), "raw-sa/": join(ROOT, "ground-truth", "raw-sa"), "raw-sa_en/": join(ROOT, "ground-truth", "raw-sa_en"), "raw-in/": join(ROOT, "ground-truth", "raw-in"), "raw-au/": join(ROOT, "ground-truth", "raw-au"), "raw-uk/": join(ROOT, "ground-truth", "raw-uk"), "raw-br/": join(ROOT, "ground-truth", "raw-br"), "raw-pl/": join(ROOT, "ground-truth", "raw-pl"), "raw-ch/": join(ROOT, "ground-truth", "raw-ch"), "raw-ch_fr/": join(ROOT, "ground-truth", "raw-ch_fr"), "raw-id/": join(ROOT, "ground-truth", "raw-id"), "raw-nl/": join(ROOT, "ground-truth", "raw-nl"), "raw-th/": join(ROOT, "ground-truth", "raw-th"), "raw-pk/": join(ROOT, "ground-truth", "raw-pk"), "raw-ro/": join(ROOT, "ground-truth", "raw-ro"), "raw-kz/": join(ROOT, "ground-truth", "raw-kz"), "raw-ee/": join(ROOT, "ground-truth", "raw-ee"), "raw-levant/": join(ROOT, "ground-truth", "raw-levant"), "raw-latin/": join(ROOT, "ground-truth", "raw-latin"), "raw-ua/": join(ROOT, "ground-truth", "raw-ua"), "raw-hu/": join(ROOT, "ground-truth", "raw-hu"), "raw-gr/": join(ROOT, "ground-truth", "raw-gr"), "raw-hr/": join(ROOT, "ground-truth", "raw-hr"), "raw-pt/": join(ROOT, "ground-truth", "raw-pt"), "raw-cl/": join(ROOT, "ground-truth", "raw-cl"), "raw-eg/": join(ROOT, "ground-truth", "raw-eg"), "raw-n_africa/": join(ROOT, "ground-truth", "raw-n_africa"), "raw-za/": join(ROOT, "ground-truth", "raw-za"), "raw-hk/": join(ROOT, "ground-truth", "raw-hk"), "raw-hk_en/": join(ROOT, "ground-truth", "raw-hk_en"), "raw-my/": join(ROOT, "ground-truth", "raw-my"), "raw-vn/": join(ROOT, "ground-truth", "raw-vn"), "raw-ph/": join(ROOT, "ground-truth", "raw-ph"), "raw-at/": join(ROOT, "ground-truth", "raw-at"), "raw-be/": join(ROOT, "ground-truth", "raw-be"), "raw-be_fr/": join(ROOT, "ground-truth", "raw-be_fr"), "raw-se/": join(ROOT, "ground-truth", "raw-se"), "raw-ie/": join(ROOT, "ground-truth", "raw-ie"), "raw-lt/": join(ROOT, "ground-truth", "raw-lt"), "raw-levant_ar/": join(ROOT, "ground-truth", "raw-levant_ar"), "raw-si/": join(ROOT, "ground-truth", "raw-si"), "raw-lv/": join(ROOT, "ground-truth", "raw-lv"), "raw-iq_ar/": join(ROOT, "ground-truth", "raw-iq_ar"), "raw-iq_ku/": join(ROOT, "ground-truth", "raw-iq_ku"), "raw-nz/": join(ROOT, "ground-truth", "raw-nz"), "raw-sk/": join(ROOT, "ground-truth", "raw-sk"), "raw-bg/": join(ROOT, "ground-truth", "raw-bg"), "raw-py/": join(ROOT, "ground-truth", "raw-py") };
if (!existsSync(RAW) && !existsSync(RAW_KR)) console.log("note: ground-truth/raw* not present; skipping evidence_file existence checks");
/** Only require an evidence dump when its catalog directory is in the checkout. raw/ existing must not fail facts that still point at raw-kr/ or legacy webfetch excerpts. */
function evidenceFileMissing(file: string): boolean {
  const hits = [join(ROOT, "ground-truth", file), join(RAW, file)];
  if (hits.some((p) => existsSync(p))) return false;
  const market = Object.entries(RAW_MARKET).find(([p]) => file.startsWith(p))?.[1];
  const catalog = market ? market : file.startsWith("raw-kr/") ? RAW_KR : /^(?:raw\/)?(?:next-data_|lib_|page-text_)/.test(file) ? RAW : undefined;
  return Boolean(catalog && existsSync(catalog));
}
/** samsung.com/us pages, the US buy pages' Compare-section data on Samsung's asset CDN, or Samsung's US order-help articles (return policy) */
const US_SOURCE = /^https:\/\/(?:www\.samsung\.com\/us\/|asset\.ecom\.samsung\.com\/public\/configurator-pdp\/|order-help\.us\.samsung\.com\/articles\/)/;
type Spec = { count: number; personas: string; dataset: string; fixtures: string; lang: "en" | "ko" | "ja" | "zh" | "de" | "fr" | "it" | "es" | "pt" | "tr" | "ar" | "id" | "nl" | "pl" | "sv" | "he" | "nb" | "vi" | "ro" | "th" | "da" | "fi" | "cs" | "ru" | "hr" | "lt" | "el" | "hu" | "uk" | "sl" | "lv" | "et" | "ku" | "sk" | "bg"; source: RegExp };
const SPEC: Record<SuiteName, Spec> = {
  us: { count: 49, personas: "sampled.json", dataset: "nvidia/Nemotron-Personas-USA", fixtures: "reference-answers.json", lang: "en", source: US_SOURCE },
  kr: { count: 35, personas: "sampled-kr.json", dataset: "nvidia/Nemotron-Personas-Korea", fixtures: "reference-answers-kr.json", lang: "ko", source: US_SOURCE },
  // samsung.com/jp pages and the Toko / GPV trade-in APIs its buy pages call
  jp: { count: 7, personas: "sampled-jp.json", dataset: "nvidia/Nemotron-Personas-Japan", fixtures: "reference-answers-jp.json", lang: "ja", source: /^https:\/\/(?:www\.samsung\.com\/jp\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/jp\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/jpn\/)/ },
  cn: { count: 7, personas: "authored-cn.json", dataset: "authored", fixtures: "reference-answers-cn.json", lang: "zh", source: /^https:\/\/(?:www\.samsung\.com\.cn\/|p1-smz-api-cdn\.shop\.samsung\.com\.cn\/tokocommercewebservices\/v2\/cn\/)/ },
  // samsung.com/ca pages and the Toko products API its buy pages call
  ca: { count: 7, personas: "authored-ca.json", dataset: "authored", fixtures: "reference-answers-ca.json", lang: "en", source: /^https:\/\/(?:www\.samsung\.com\/ca\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ca\/)/ },
  ca_fr: { count: 7, personas: "authored-ca_fr.json", dataset: "authored", fixtures: "reference-answers-ca_fr.json", lang: "fr", source: /^https:\/\/(?:www\.samsung\.com\/ca_fr\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ca_fr\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/can\/)/ },
  // samsung.com/de pages and the Toko products API its buy pages call
  de: { count: 7, personas: "sampled-de.json", dataset: "nvidia/Nemotron-Personas-Germany", fixtures: "reference-answers-de.json", lang: "de", source: /^https:\/\/(?:www\.samsung\.com\/de\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/de\/)/ },
  // samsung.com/fr pages and the Toko products API its buy pages call
  fr: { count: 7, personas: "sampled-fr.json", dataset: "nvidia/Nemotron-Personas-France", fixtures: "reference-answers-fr.json", lang: "fr", source: /^https:\/\/(?:www\.samsung\.com\/fr\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/fr\/)/ },
  // samsung.com/il pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for IL)
  il: { count: 7, personas: "authored-il.json", dataset: "authored", fixtures: "reference-answers-il.json", lang: "he", source: /^https:\/\/(?:www\.samsung\.com\/il\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/il\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/isr\/)/ },
  // samsung.com/in pages and the Toko products API its buy pages call (on the p1-smi CDN host)
  in: { count: 7, personas: "sampled-in.json", dataset: "nvidia/Nemotron-Personas-India", fixtures: "reference-answers-in.json", lang: "en", source: /^https:\/\/(?:www\.samsung\.com\/in\/|p1-smi-api-cdn\.shop\.samsung\.com\/tokocommercewebservices\/v2\/in\/)/ },
  // samsung.com/it pages and the Toko products API its buy pages call
  it: { count: 7, personas: "authored-it.json", dataset: "authored", fixtures: "reference-answers-it.json", lang: "it", source: /^https:\/\/(?:www\.samsung\.com\/it\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/it\/)/ },
  // samsung.com/au pages and the Toko products API its buy pages call
  au: { count: 7, personas: "authored-au.json", dataset: "authored", fixtures: "reference-answers-au.json", lang: "en", source: /^https:\/\/(?:www\.samsung\.com\/au\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/au\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/aus\/)/ },
  // samsung.com/pl pages and the Toko products API its buy pages call (on api.shop.samsung.com); the GPV trade-in API answers 404 for PL
  pl: { count: 7, personas: "authored-pl.json", dataset: "authored", fixtures: "reference-answers-pl.json", lang: "pl", source: /^https:\/\/(?:www\.samsung\.com\/pl\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/pl\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/pol\/)/ },
  // samsung.com/za pages, the Toko products API its buy pages call (on api.shop.samsung.com), and the GPV trade-in API (which answers 404 for ZA)
  za: { count: 7, personas: "authored-za.json", dataset: "authored", fixtures: "reference-answers-za.json", lang: "en", source: /^https:\/\/(?:www\.samsung\.com\/za\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/za\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/zaf\/)/ },
  // samsung.com/tr pages, the Toko products API its buy pages call (on the p1-smi CDN host), and the GPV trade-in API (which answers 404 for TR)
  // samsung.com/no pages, the Toko products API its buy pages call (on api.shop.samsung.com), and the GPV trade-in API (which answers 404 for NO)
  tr: { count: 7, personas: "authored-tr.json", dataset: "authored", fixtures: "reference-answers-tr.json", lang: "tr", source: /^https:\/\/(?:www\.samsung\.com\/tr\/|p1-smi-api-cdn\.shop\.samsung\.com\/tokocommercewebservices\/v2\/tr\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/tur\/)/ },
  // samsung.com/es pages and the Toko products API its buy pages call
  es: { count: 7, personas: "authored-es.json", dataset: "authored", fixtures: "reference-answers-es.json", lang: "es", source: /^https:\/\/(?:www\.samsung\.com\/es\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/es\/)/ },
  // samsung.com/sa pages, the Toko products API its buy pages call, and the GPV trade-in API (404 for SA: no trade-in tool)
  sa: { count: 7, personas: "authored-sa.json", dataset: "authored", fixtures: "reference-answers-sa.json", lang: "ar", source: /^https:\/\/(?:www\.samsung\.com\/sa\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/sa\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/sau\/)/ },
  // samsung.com/sa_en pages (the English mirror of the Saudi store, own Toko store code sa_en), the Toko products API its buy pages call, and the GPV trade-in API (404 for SA_EN: no trade-in tool)
  sa_en: { count: 7, personas: "authored-sa_en.json", dataset: "authored", fixtures: "reference-answers-sa_en.json", lang: "en", source: /^https:\/\/(?:www\.samsung\.com\/sa_en\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/sa_en\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/sau\/)/ },
  // samsung.com/mx pages, the Toko products API its buy pages call, and the GPV trade-in API (404 for mx)
  mx: { count: 7, personas: "authored-mx.json", dataset: "authored", fixtures: "reference-answers-mx.json", lang: "es", source: /^https:\/\/(?:www\.samsung\.com\/mx\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/mx\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/mex\/)/ },
  // samsung.com/ch pages, the Toko products API its buy pages call, and the GPV trade-in API (404 for CH: no trade-in tool)
  ch: { count: 7, personas: "authored-ch.json", dataset: "authored", fixtures: "reference-answers-ch.json", lang: "de", source: /^https:\/\/(?:www\.samsung\.com\/ch\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ch\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/che\/)/ },
  ch_fr: { count: 7, personas: "authored-ch_fr.json", dataset: "authored", fixtures: "reference-answers-ch_fr.json", lang: "fr", source: /^https:\/\/(?:www\.samsung\.com\/ch_fr\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ch_fr\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/che\/)/ },
  // samsung.com/ae pages, the Toko products API its buy pages call, and the GPV trade-in API (404 for AE: no trade-in tool)
  ae: { count: 7, personas: "authored-ae.json", dataset: "authored", fixtures: "reference-answers-ae.json", lang: "en", source: /^https:\/\/(?:www\.samsung\.com\/ae\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ae\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/are\/)/ },
  // samsung.com/ae_ar pages (Arabic mirror of the same Gulf store), the Toko products API its buy pages call (own store code ae_ar), and the GPV trade-in API (404 for AE_AR: no trade-in tool)
  ae_ar: { count: 7, personas: "authored-ae_ar.json", dataset: "authored", fixtures: "reference-answers-ae_ar.json", lang: "ar", source: /^https:\/\/(?:www\.samsung\.com\/ae_ar\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ae_ar\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/are\/)/ },
  no: { count: 7, personas: "authored-no.json", dataset: "authored", fixtures: "reference-answers-no.json", lang: "nb", source: /^https:\/\/(?:www\.samsung\.com\/no\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/no\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/nor\/)/ },
  // samsung.com/sg pages, the Toko products API its buy pages call (on api.shop.samsung.com), and the GPV trade-in API (which answers 404 for SG)
  sg: { count: 7, personas: "sampled-sg.json", dataset: "nvidia/Nemotron-Personas-Singapore", fixtures: "reference-answers-sg.json", lang: "en", source: /^https:\/\/(?:www\.samsung\.com\/sg\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/sg\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/sgp\/)/ },
  // samsung.com/uk pages, the Toko products API its buy pages call, and the GPV trade-in API its buy pages offer
  uk: { count: 7, personas: "sampled-uk.json", dataset: "nvidia/Nemotron-Personas-UK", fixtures: "reference-answers-uk.json", lang: "en", source: /^https:\/\/(?:www\.samsung\.com\/uk\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/uk\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/gbr\/)/ },
  // shop.samsung.com/br pages and the VTEX catalog API its product pages call
  br: { count: 7, personas: "sampled-br.json", dataset: "nvidia/Nemotron-Personas-Brazil", fixtures: "reference-answers-br.json", lang: "pt", source: /^https:\/\/(?:shop\.samsung\.com\/br\/|www\.samsung\.com\/br\/)/ },
  // samsung.com/id pages, the Toko products API its buy pages call (on the api.shop.samsung.com host), and the GPV trade-in API (which answers 404 for ID)
  // samsung.com/nl pages, the Toko products API its buy pages call, and the GPV trade-in API its buy pages offer
  id: { count: 7, personas: "authored-id.json", dataset: "authored", fixtures: "reference-answers-id.json", lang: "id", source: /^https:\/\/(?:www\.samsung\.com\/id\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/id\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/idn\/)/ },
  nl: { count: 7, personas: "authored-nl.json", dataset: "authored", fixtures: "reference-answers-nl.json", lang: "nl", source: /^https:\/\/(?:www\.samsung\.com\/nl\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/nl\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/nld\/)/ },
  // samsung.com/be pages, the Toko products API its buy pages call, and the GPV trade-in API its buy pages offer
  be: { count: 7, personas: "sampled-be.json", dataset: "nvidia/Nemotron-Personas-Belgium", fixtures: "reference-answers-be.json", lang: "nl", source: /^https:\/\/(?:www\.samsung\.com\/be\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/be\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/bel\/)/ },
  // samsung.com/be_fr pages and the Toko products API its buy pages call (no GPV trade-in endpoint answers for be_fr)
  be_fr: { count: 7, personas: "authored-be_fr.json", dataset: "authored", fixtures: "reference-answers-be_fr.json", lang: "fr", source: /^https:\/\/(?:www\.samsung\.com\/be_fr\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/be_fr\/)/ },
  // samsung.com/se pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for SE)
  se: { count: 7, personas: "authored-se.json", dataset: "authored", fixtures: "reference-answers-se.json", lang: "sv", source: /^https:\/\/(?:www\.samsung\.com\/se\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/se\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/swe\/)/ },
  // shop.samsung.com/ie pages (Samsung Shop PDPs) and the GPV trade-in API its pages call (which answers 404 for IE)
  ie: { count: 7, personas: "authored-ie.json", dataset: "authored", fixtures: "reference-answers-ie.json", lang: "en", source: /^https:\/\/(?:shop\.samsung\.com\/ie\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/gbr\/)/ },
  // samsung.com/at pages and the Toko products API its buy pages call
  at: { count: 7, personas: "authored-at.json", dataset: "authored", fixtures: "reference-answers-at.json", lang: "de", source: /^https:\/\/(?:www\.samsung\.com\/at\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/at\/)/ },
  // samsung.com/ph pages and the Toko products API its buy pages call; no trade-in API (ph is not a GPV site)
  ph: { count: 7, personas: "authored-ph.json", dataset: "authored", fixtures: "reference-answers-ph.json", lang: "en", source: /^https:\/\/(?:www\.samsung\.com\/ph\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ph\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/phl\/)/ },
  // samsung.com/vn pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for VN)
  vn: { count: 7, personas: "sampled-vn.json", dataset: "nvidia/Nemotron-Personas-Vietnam", fixtures: "reference-answers-vn.json", lang: "vi", source: /^https:\/\/(?:www\.samsung\.com\/vn\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/vn\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/vnm\/)/ },
  // samsung.com/my pages and the Toko products API its buy pages call
  my: { count: 7, personas: "authored-my.json", dataset: "authored", fixtures: "reference-answers-my.json", lang: "en", source: /^https:\/\/(?:www\.samsung\.com\/my\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/my\/)/ },
  // samsung.com/hk pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for HK)
  hk: { count: 7, personas: "authored-hk.json", dataset: "authored", fixtures: "reference-answers-hk.json", lang: "zh", source: /^https:\/\/(?:www\.samsung\.com\/hk\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/hk\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/hkg\/)/ },
  // samsung.com/hk_en pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for HK_EN)
  hk_en: { count: 7, personas: "authored-hk_en.json", dataset: "authored", fixtures: "reference-answers-hk_en.json", lang: "en", source: /^https:\/\/(?:www\.samsung\.com\/hk_en\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/hk_en\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/hkg\/)/ },
  // samsung.com/ro pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for RO)
  ro: { count: 7, personas: "authored-ro.json", dataset: "authored", fixtures: "reference-answers-ro.json", lang: "ro", source: /^https:\/\/(?:www\.samsung\.com\/ro\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ro\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/rou\/)/ },
  // samsung.com/pk pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for PK)
  pk: { count: 7, personas: "authored-pk.json", dataset: "authored", fixtures: "reference-answers-pk.json", lang: "en", source: /^https:\/\/(?:www\.samsung\.com\/pk\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/pk\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/pak\/)/ },
  // samsung.com/th pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for TH)
  th: { count: 7, personas: "authored-th.json", dataset: "authored", fixtures: "reference-answers-th.json", lang: "th", source: /^https:\/\/(?:www\.samsung\.com\/th\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/th\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/tha\/)/ },
  // samsung.com/co pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for CO: no trade-in tool)
  co: { count: 7, personas: "authored-co.json", dataset: "authored", fixtures: "reference-answers-co.json", lang: "es", source: /^https:\/\/(?:www\.samsung\.com\/co\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/co\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/(?:col|gbr)\/)/ },
  // samsung.com/tw pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for TW)
  tw: { count: 7, personas: "authored-tw.json", dataset: "authored", fixtures: "reference-answers-tw.json", lang: "zh", source: /^https:\/\/(?:www\.samsung\.com\/tw\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/tw\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/twn\/)/ },
  // shop.samsung.com/ar VTEX store pages and the VTEX catalog API (no trade-in quote tool; Plan Canje is notice-only)
  ar: { count: 7, personas: "authored-ar.json", dataset: "authored", fixtures: "reference-answers-ar.json", lang: "es", source: /^https:\/\/(?:shop\.samsung\.com\/ar\/|www\.samsung\.com\/ar\/)/ },
  // samsung.com/dk pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for DK)
  dk: { count: 7, personas: "authored-dk.json", dataset: "authored", fixtures: "reference-answers-dk.json", lang: "da", source: /^https:\/\/(?:www\.samsung\.com\/dk\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/dk\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/dnk\/)/ },
  // samsung.com/fi pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 TradeInDeviceNotFound for FI; an Akamai 403 block page was observed intermittently earlier on 2026-12-12)
  fi: { count: 7, personas: "authored-fi.json", dataset: "authored", fixtures: "reference-answers-fi.json", lang: "fi", source: /^https:\/\/(?:www\.samsung\.com\/fi\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/fi\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/fin\/)/ },
  // samsung.com/cz pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for CZ)
  cz: { count: 7, personas: "authored-cz.json", dataset: "authored", fixtures: "reference-answers-cz.json", lang: "cs", source: /^https:\/\/(?:www\.samsung\.com\/cz\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/cz\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/cze\/)/ },
  // samsung.com/pe pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for PE: no trade-in tool)
  pe: { count: 7, personas: "authored-pe.json", dataset: "authored", fixtures: "reference-answers-pe.json", lang: "es", source: /^https:\/\/(?:www\.samsung\.com\/pe\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/pe\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/(?:per|gbr)\/)/ },
  // samsung.com/n_africa pages (shared Algeria/Morocco/Tunisia storefront), the Morocco Toko products API its buy pages call (/v2/ma, not /v2/n_africa), and the GPV trade-in API (which answers 404 for N_AFRICA)
  n_africa: { count: 7, personas: "authored-n_africa.json", dataset: "authored", fixtures: "reference-answers-n_africa.json", lang: "fr", source: /^https:\/\/(?:www\.samsung\.com\/n_africa\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ma\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/(?:mar|dza|tun|gbr)\/)/ },
  // samsung.com/eg pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for EG)
  eg: { count: 7, personas: "authored-eg.json", dataset: "authored", fixtures: "reference-answers-eg.json", lang: "en", source: /^https:\/\/(?:www\.samsung\.com\/eg\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/eg\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/egy\/)/ },
  // samsung.com/cl pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for CL)
  cl: { count: 7, personas: "authored-cl.json", dataset: "authored", fixtures: "reference-answers-cl.json", lang: "es", source: /^https:\/\/(?:www\.samsung\.com\/cl\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/cl\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/chl\/)/ },
  // samsung.com/pt pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for PT)
  pt: { count: 7, personas: "authored-pt.json", dataset: "authored", fixtures: "reference-answers-pt.json", lang: "pt", source: /^https:\/\/(?:www\.samsung\.com\/pt\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/pt\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/prt\/)/ },
  // samsung.com/kz_ru pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for KZ)
  kz: { count: 7, personas: "authored-kz.json", dataset: "authored", fixtures: "reference-answers-kz.json", lang: "ru", source: /^https:\/\/(?:www\.samsung\.com\/kz_ru\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/kz\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/kaz\/)/ },
  // samsung.com/hr pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for HR)
  hr: { count: 7, personas: "authored-hr.json", dataset: "authored", fixtures: "reference-answers-hr.json", lang: "hr", source: /^https:\/\/(?:www\.samsung\.com\/hr\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/hr\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/hrv\/)/ },
  // samsung.com/lt pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for LT)
  lt: { count: 7, personas: "authored-lt.json", dataset: "authored", fixtures: "reference-answers-lt.json", lang: "lt", source: /^https:\/\/(?:www\.samsung\.com\/lt\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/lt\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/ltu\/)/ },
  // samsung.com/levant_ar pages, the Toko products API its buy pages call (store code jo, not levant_ar), and the GPV trade-in API (which answers 404 for LEVANT_AR)
  levant_ar: { count: 7, personas: "authored-levant_ar.json", dataset: "authored", fixtures: "reference-answers-levant_ar.json", lang: "ar", source: /^https:\/\/(?:www\.samsung\.com\/levant_ar\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/jo\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/jor\/)/ },
  // samsung.com/gr pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for GR)
  gr: { count: 7, personas: "authored-gr.json", dataset: "authored", fixtures: "reference-answers-gr.json", lang: "el", source: /^https:\/\/(?:www\.samsung\.com\/gr\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/gr\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/gbr\/)/ },
  // samsung.com/hu pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for HU; the hu06 binding uses the gbr storefront view, since hun is not in the crosscheck allow-list)
  hu: { count: 7, personas: "authored-hu.json", dataset: "authored", fixtures: "reference-answers-hu.json", lang: "hu", source: /^https:\/\/(?:www\.samsung\.com\/hu\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/hu\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/(?:hun|gbr)\/)/ },
  // samsung.com/ua pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for UA)
  ua: { count: 7, personas: "authored-ua.json", dataset: "authored", fixtures: "reference-answers-ua.json", lang: "uk", source: /^https:\/\/(?:www\.samsung\.com\/ua\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ua\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/ukr\/)/ },
  // shop.samsung.com/latin/ecu/ec PDPs and catalogsearch, plus the samsung.com/latin brochure buy pages (404s for unsold models)
  latin: { count: 7, personas: "authored-latin.json", dataset: "authored", fixtures: "reference-answers-latin.json", lang: "es", source: /^https:\/\/(?:shop\.samsung\.com\/latin\/|www\.samsung\.com\/latin\/)/ },
  // samsung.com/si pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for SI)
  si: { count: 7, personas: "authored-si.json", dataset: "authored", fixtures: "reference-answers-si.json", lang: "sl", source: /^https:\/\/(?:www\.samsung\.com\/si\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/si\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/svn\/)/ },
  // samsung.com/levant pages, the Toko products API its buy pages call (store code jo, not levant), and the GPV trade-in API (which answers 404 for LEVANT)
  levant: { count: 7, personas: "authored-levant.json", dataset: "authored", fixtures: "reference-answers-levant.json", lang: "en", source: /^https:\/\/(?:www\.samsung\.com\/levant\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/jo\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/jor\/)/ },
  // samsung.com/lv pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for LV)
  lv: { count: 7, personas: "authored-lv.json", dataset: "authored", fixtures: "reference-answers-lv.json", lang: "lv", source: /^https:\/\/(?:www\.samsung\.com\/lv\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/lv\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/lva\/)/ },
  ee: { count: 7, personas: "authored-ee.json", dataset: "authored", fixtures: "reference-answers-ee.json", lang: "et", source: /^https:\/\/(?:www\.samsung\.com\/ee\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ee\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/est\/)/ },
  // samsung.com/iq_ar pages, the Toko products API its buy pages call (store code iq_ar), and the GPV trade-in API (which answers 404 for IQ_AR)
  iq_ar: { count: 7, personas: "authored-iq_ar.json", dataset: "authored", fixtures: "reference-answers-iq_ar.json", lang: "ar", source: /^https:\/\/(?:www\.samsung\.com\/iq_ar\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/iq_ar\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/irq\/)/ },
  // samsung.com/iq_ku pages and the Toko products API its buy pages call (no GPV raw binding: irq is not in the crosscheck allow-list, so the iq_ku06 trade-in facts bind the buy page only)
  iq_ku: { count: 7, personas: "authored-iq_ku.json", dataset: "authored", fixtures: "reference-answers-iq_ku.json", lang: "ku", source: /^https:\/\/(?:www\.samsung\.com\/iq_ku\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/iq_ku\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/irq\/)/ },
  // samsung.com/nz pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for NZ)
  nz: { count: 7, personas: "authored-nz.json", dataset: "authored", fixtures: "reference-answers-nz.json", lang: "en", source: /^https:\/\/(?:www\.samsung\.com\/nz\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/nz\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/nzl\/)/ },
  // samsung.com/sk pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for SK)
  sk: { count: 7, personas: "authored-sk.json", dataset: "authored", fixtures: "reference-answers-sk.json", lang: "sk", source: /^https:\/\/(?:www\.samsung\.com\/sk\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/sk\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/svk\/)/ },
  // samsung.com/bg pages, the Toko products API its buy pages call, and the GPV trade-in API (which answers 404 for BG)
  bg: { count: 7, personas: "authored-bg.json", dataset: "authored", fixtures: "reference-answers-bg.json", lang: "bg", source: /^https:\/\/(?:www\.samsung\.com\/bg\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/bg\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/bgr\/)/ },
  // shop.samsung.com/latin/py PDPs and home listing, plus the samsung.com/py brochure site (no prices)
  py: { count: 7, personas: "authored-py.json", dataset: "authored", fixtures: "reference-answers-py.json", lang: "es", source: /^https:\/\/(?:shop\.samsung\.com\/latin\/py\/|www\.samsung\.com\/py\/)/ },
  // spec-filter suite: samsung.com/us sources like us/kr; not a storefront, so no raw bindings
  spec: { count: 7, personas: "sampled-spec.json", dataset: "nvidia/Nemotron-Personas-USA", fixtures: "reference-answers-spec.json", lang: "en", source: US_SOURCE },
};
/** Each non-English suite's questions must be written in its language (kana for Japanese, Hanzi for Chinese, German function words for German, French function words for French, Hebrew script for Hebrew, Italian function words for Italian, Spanish function words for Spanish, Portuguese function words for Portuguese, Turkish function words for Turkish, Norwegian function words for Norwegian, Danish function words for Danish, Arabic script for Arabic, Indonesian function words for Indonesian, Dutch function words for Dutch, Swedish function words for Swedish, Vietnamese function words for Vietnamese, Romanian function words for Romanian, Croatian function words for Croatian). */
const SCRIPT: Partial<Record<Spec["lang"], { re: RegExp; name: string }>> = {
  ko: { re: /[\uac00-\ud7a3]/, name: "Korean" },
  ja: { re: /[\u3040-\u30ff]/, name: "Japanese" },
  zh: { re: /[\u4e00-\u9fff]/, name: "Chinese" },
  de: { re: /\b(?:ich|und|ist|der|die|das|bei|mit|nicht|was|wie)\b/i, name: "German" },
  fr: { re: /\b(?:je|et|est|le|la|les|de|des|du|pas|que|qui|pour|avec|chez|combien)\b/i, name: "French" },
  he: { re: /[\u0590-\u05FF]/, name: "Hebrew" },
  it: { re: /\b(?:io|che|di|e|il|la|lo|gli|le|non|per|con|quanto|costa|disponibile|venduto)\b/i, name: "Italian" },
  pt: { re: /\b(?:eu|e|é|o|a|os|as|de|do|da|dos|das|não|que|qual|quanto|como|para|com|em|por)\b/i, name: "Portuguese" },
  tr: { re: /\b(?:ne kadar|kaç|fiyat|lira|stokta|almak istiyorum|satılıyor)\b/i, name: "Turkish" },
  es: { re: /\b(?:yo|que|de|y|el|la|los|las|en|no|por|con|cuánto|cuesta|disponible|vendido|quiero|busco)\b/i, name: "Spanish" },
  id: { re: /\b(?:saya|berapa|harga|beli|apakah|yang|dan|di|ke|dari|untuk|dengan|tidak|ada|mau|ingin)\b/i, name: "Indonesian" },
  ar: { re: /[\u0600-\u06ff]/, name: "Arabic" },
  nl: { re: /\b(?:ik|en|is|de|het|een|niet|wat|hoeveel|kost|prijs|voorraad|kopen|verkrijgbaar)\b/i, name: "Dutch" },
  pl: { re: /\b(?:ja|i|jest|nie|to|co|ile|kosztuje|cena|dostępny|dostępna|kupić|sprzedawany|chcę|proszę)\b/i, name: "Polish" },
  sv: { re: /\b(?:hur mycket|kostar|pris|kronor|finns i lager|vill köpa)\b/i, name: "Swedish" },
  nb: { re: /\b(?:jeg|er|det|hvor|mye|koster|på lager|har|ikke|vil|kan|hvilke|finnes)\b/i, name: "Norwegian" },
  da: { re: /\b(?:jeg|er|det|hvor|meget|koster|på lager|har|ikke|vil|kan|hvilke|findes)\b/i, name: "Danish" },
  vi: { re: /(?:tôi|muốn|giá|bao nhiêu|có|không|mua|được|nào|này|khi|ở|và|là)/i, name: "Vietnamese" },
  fi: { re: /\b(?:haluan|ostaa|kuinka|paljonko|hinta|varastossa|saatavilla|väri|malli|vaihto|alennus|myydään|myynnissä|onko|mikä|mitä|montako)\b/i, name: "Finnish" },
  ro: { re: /\b(?:eu|și|este|sunt|de|la|în|cât|costă|preț|stoc|disponibil|vreau|caut|care)\b/i, name: "Romanian" },
  th: { re: /(?:ราคา|เท่าไหร่|เท่าไร|ซื้อ|อยากได้|มีไหม|สี|รุ่น|จำหน่าย|สต็อก|บาท|แลก|ส่วนลด)/, name: "Thai" },
  cs: { re: /\b(?:kolik|stojí|cena|skladem|dostupnost|koupit|prodává|chci|který|jaká|je|na|ne|nebo|mám)\b/i, name: "Czech" },
  ru: { re: /(?:хочу|купить|сколько|стоит|цена|есть|цвет|модель|продаётся|продается|наличии|тенге|обмен|обменять|трейд-ин|смартфон|скидку|рассрочку|версия|версию|акция|акции)/i, name: "Russian" },
  hr: { re: /\b(?:želim|kupiti|koliko|košta|cijena|na zalihi|dostupno|prodaje|boja|model|otkup|trgovina|stari|uređaj)\b/i, name: "Croatian" },
  lt: { re: /\b(?:noriu|nusipirkti|kiek|kainuoja|kaina|yra|sandėlyje|spalva|spalvos|modelis|pardavimas|neparduodamas|keitimas|išsimokėtinai|telefonas|nuolaida|akcija|versija|versijos)\b/i, name: "Lithuanian" },
  lv: { re: /\b(?:gribu|nopirkt|cik|maksā|cena|ir|noliktavā|krāsa|krāsas|modelis|pārdošana|netiek pārdots|maiņa|nomaksā|telefons|atlaide|akcija|versija|versijas)\b/i, name: "Latvian" },
  el: { re: /(?:θέλω|θέλει|πόσο|κοστίζει|τιμή|υπάρχει|χρώμα|μοντέλο|πωλείται|απόθεμα|ανταλλαγή|τηλέφωνο|έκπτωση|δόσεις|προσφορά)/i, name: "Greek" },
  hu: { re: /(?:szeretném|megvenni|mennyibe|kerül|ára|ár|készleten|szín|modell|kapható|forint|beszámít|beszámítás|okostelefon|kedvezmény|részt|változat|akció)/i, name: "Hungarian" },
  uk: { re: /(?:хочу|купити|скільки|коштує|ціна|є|колір|модель|продається|наявності|гривень|гривня|обмін|обміняти|трейд-ін|смартфон|знижку|розстрочку|версія|версію|акція|акції)/i, name: "Ukrainian" },
  ku: { re: /[\u06d5\u0695\u06b5\u06c6\u06c7\u06ce]/, name: "Kurdish" },
  sk: { re: /\b(?:chcem|kúpiť|koľko|stojí|cena|na sklade|dostupné|predáva|farba|model|výkup|obchod|staré|zariadenie)\b/i, name: "Slovak" },
  bg: { re: /(?:искам|купя|колко|струва|цена|има|цвят|модел|продава|наличност|евро|обмен|трейд-ин|смартфон|отстъпка|версия|акция)/i, name: "Bulgarian" },
};
type DigestEntry = { suite: string; url: string; select: string; expected: RawValue; got: RawValue; ok: boolean };
const DIGEST_PATH = join(ROOT, "ground-truth", "raw-crosscheck.json");
const digest: Record<string, DigestEntry> = existsSync(DIGEST_PATH) ? JSON.parse(readFileSync(DIGEST_PATH, "utf8")).entries : {};
const RAW_SUITES = new Set<SuiteName>(["jp", "cn", "ca", "ca_fr", "de", "fr", "il", "in", "it", "mx", "es", "au", "tr", "ch", "sa", "sa_en", "uk", "br", "id", "nl", "pl", "be", "be_fr", "se", "ie", "ae", "ae_ar", "at", "no", "sg", "ph", "vn", "my", "hk", "hk_en", "za", "ro", "pk", "th", "co", "tw", "ar", "dk", "fi", "cz", "pe", "n_africa", "eg", "cl", "pt", "kz", "hr", "lt", "levant_ar", "gr", "hu", "ua", "latin", "si", "levant", "lv", "ee", "iq_ar", "iq_ku", "nz", "sk", "bg", "py"]);
const si = process.argv.indexOf("--suite");
const arg = si >= 0 ? process.argv[si + 1]! : "all";
const suites = (arg === "all" ? SUITE_NAMES : arg.split(",")) as SuiteName[];
const errors: string[] = [];
const allIds = new Set<string>();
for (const suite of suites) {
  const spec = SPEC[suite];
  if (!spec) { errors.push(`unknown suite ${suite}`); continue; }
  const dir = join(ROOT, SUITES[suite]);
  if (!existsSync(dir)) { errors.push(`${suite}: ${dir} missing`); continue; }
  const tasks = loadTasks(dir);
  const pfile = JSON.parse(readFileSync(join(ROOT, "personas", spec.personas), "utf8"));
  if (pfile.dataset !== spec.dataset) errors.push(`${suite}: personas/${spec.personas} is from ${pfile.dataset}, expected ${spec.dataset}`);
  const personas = new Map<string, any>(pfile.personas.map((p: any) => [p.uuid, p]));
  const fxPath = join(ROOT, "test", "fixtures", spec.fixtures);
  const ref = existsSync(fxPath) ? JSON.parse(readFileSync(fxPath, "utf8")) : {};
  if (tasks.length !== spec.count) errors.push(`${suite}: expected ${spec.count} tasks, found ${tasks.length}`);
  for (const t of tasks) {
    if (allIds.has(t.id)) errors.push(`duplicate id ${t.id}`); allIds.add(t.id);
    const p = personas.get(t.persona.uuid);
    if (!p) errors.push(`${t.id}: persona ${t.persona.uuid} not in personas/${spec.personas}`);
    else {
      if (t.persona.dataset !== spec.dataset) errors.push(`${t.id}: persona.dataset ${t.persona.dataset} != ${spec.dataset}`);
      if (p.age !== t.persona.age || p.row_offset !== t.persona.row_offset || p.persona !== t.persona.persona) errors.push(`${t.id}: persona fields differ from personas/${spec.personas}`);
    }
    if (t.persona.age < 18) errors.push(`${t.id}: persona is a minor`);
    if (!t.question?.trim()) errors.push(`${t.id}: empty question`);
    const script = SCRIPT[spec.lang];
    if (script && !script.re.test(t.question)) errors.push(`${t.id}: ${suite} suite question has no ${script.name} text`);
    if (script && t.lang !== spec.lang) errors.push(`${t.id}: ${suite} suite task needs lang "${spec.lang}"`);
    if (suite !== "us" && t.site !== (suite === "kr" || suite === "spec" ? "us" : suite)) errors.push(`${t.id}: ${suite} suite task has site "${t.site}"`);
    if (!t.rubric?.length) errors.push(`${t.id}: empty rubric`);
    if (!t.rubric?.some((r) => r.id === "persona_fit")) errors.push(`${t.id}: rubric lacks persona_fit`);
    if (!t.rubric?.some((r) => r.id === "grounded")) errors.push(`${t.id}: rubric lacks grounded`);
    if (t.codemode) {
      if (!t.rubric?.some((r) => r.id === "codemode_filter")) errors.push(`${t.id}: codemode task lacks codemode_filter rubric criterion`);
      if (!t.codemode.toolsAny?.length) errors.push(`${t.id}: codemode.toolsAny empty`);
      if (!t.codemode.thresholds?.length || t.codemode.thresholds.some((x) => !Number.isFinite(x))) errors.push(`${t.id}: codemode.thresholds must be finite numbers`);
    }
    if (suite === "spec" && !t.codemode) errors.push(`${t.id}: spec suite task without a codemode requirement`);
    if (suite !== "us" && typeof ref[t.id] !== "string") errors.push(`${t.id}: no reference answer in test/fixtures/${spec.fixtures}`);
    const fids = new Set<string>();
    for (const f of t.expected_facts) {
      if (fids.has(f.id)) errors.push(`${t.id}/${f.id}: duplicate fact id`); fids.add(f.id);
      if (RAW_SUITES.has(suite)) {
        if (f.critical && (f.kind === "number" || f.kind === "enum") && !f.raw) errors.push(`${t.id}/${f.id}: critical ${f.kind} fact without a raw binding`);
        if (f.raw) {
          const e = digest[`${t.id}/${f.id}`];
          if (!e) errors.push(`${t.id}/${f.id}: not in ground-truth/raw-crosscheck.json (run scripts/crosscheck-raw.ts)`);
          else if (e.url !== f.raw.url || e.select !== f.raw.select) errors.push(`${t.id}/${f.id}: raw binding differs from the cross-checked one`);
          else if (!e.ok || !sameRaw(e.expected, e.got)) errors.push(`${t.id}/${f.id}: raw cross-check failed (expected ${JSON.stringify(e.expected)}, got ${JSON.stringify(e.got)})`);
          else if (!sameRaw(e.expected, expectedRaw(f as typeof f & { raw: NonNullable<typeof f.raw> }))) errors.push(`${t.id}/${f.id}: fact value changed since the raw cross-check`);
        }
      }
      if (f.kind === "regex") try { new RegExp(f.pattern, f.flags); } catch (e) { errors.push(`${t.id}/${f.id}: bad regex ${e}`); }
      if (f.kind === "set" && f.forbidden?.some((v) => f.values.includes(v))) errors.push(`${t.id}/${f.id}: forbidden value also in values`);
      if (f.verified) {
        if (!spec.source.test(f.source_url)) errors.push(`${t.id}/${f.id}: source_url not on the ${suite} storefront`);
        if (Number.isNaN(Date.parse(f.fetched_at))) errors.push(`${t.id}/${f.id}: bad fetched_at`);
        if (f.collectedAt !== undefined && Number.isNaN(Date.parse(f.collectedAt))) errors.push(`${t.id}/${f.id}: bad collectedAt`);
        if (!f.evidence) errors.push(`${t.id}/${f.id}: verified fact without evidence`);
        if (f.evidence_file && evidenceFileMissing(f.evidence_file)) errors.push(`${t.id}/${f.id}: evidence_file ${f.evidence_file} missing`);
        if (typeof ref[t.id] === "string" && !checkFact(f, ref[t.id]).pass) errors.push(`${t.id}/${f.id}: reference answer fails this check (too strict?)`);
      }
    }
    const crit = t.expected_facts.filter((f) => f.critical);
    if (!crit.length) errors.push(`${t.id}: no critical fact`);
    if (t.verified !== crit.every((f) => f.verified)) errors.push(`${t.id}: verified flag inconsistent with critical facts`);
  }
  if (RAW_SUITES.has(suite)) {
    const live = new Set(tasks.flatMap((t) => t.expected_facts.filter((f) => f.raw).map((f) => `${t.id}/${f.id}`)));
    for (const [k, e] of Object.entries(digest)) if (e.suite === suite && !live.has(k)) errors.push(`${k}: stale entry in ground-truth/raw-crosscheck.json`);
  }
  const pids = tasks.map((t) => t.persona.uuid);
  if (new Set(pids).size !== pids.length) errors.push(`${suite}: a persona is used by more than one task`);
  const n = (pred: (f: any) => boolean) => tasks.reduce((k, t) => k + t.expected_facts.filter(pred).length, 0);
  console.log(`${suite}: ${tasks.length} tasks, ${n(() => true)} facts (${n((f) => f.verified)} verified, ${n((f) => !f.verified)} unverified, ${n((f) => f.volatile)} volatile), ${new Set(pids).size} personas`);
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("ok");
