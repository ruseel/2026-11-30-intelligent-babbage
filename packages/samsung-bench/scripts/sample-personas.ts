/**
 * Deterministically sample personas from an NVIDIA Nemotron-Personas dataset (1,000,000 rows, CC BY 4.0) through the
 * Hugging Face datasets-server /rows API (no auth, no multi-GB download).
 *
 *   node scripts/sample-personas.ts [--dataset usa|kr|<hf id>] [--seed 20261125] [--n 10] [--out personas/sampled.json]
 *
 * Defaults reproduce the original US sample (nvidia/Nemotron-Personas-USA, seed 20261125, n 10, personas/sampled.json).
 * The spec suite reuses the USA dataset with its own draw: --dataset usa --seed 20261218 --n 7 --out personas/sampled-spec.json.
 * `--dataset kr` = nvidia/Nemotron-Personas-Korea, default out personas/sampled-kr.json.
 * `--dataset jp` = nvidia/Nemotron-Personas-Japan, default out personas/sampled-jp.json.
 * `--dataset de` = nvidia/Nemotron-Personas-Germany, default out personas/sampled-de.json.
 * `--dataset uk` = nvidia/Nemotron-Personas-UK, default out personas/sampled-uk.json. (There is no Nemotron-Personas China
 * dataset; the cn suite's personas are authored, see personas/authored-cn.json.)
 * `--dataset fr` = nvidia/Nemotron-Personas-France, default out personas/sampled-fr.json.
 * `--dataset in` = nvidia/Nemotron-Personas-India, default out personas/sampled-in.json. India has no "train" split:
 * the English split is en_IN (Hindi: hi_Deva_IN, hi_Latn_IN), so the profile carries its split.
 * (There is no Nemotron-Personas Italy dataset; the it suite's personas are authored, see personas/authored-it.json.)
 * (There is no Nemotron-Personas Ireland dataset; the ie suite's personas are authored, see personas/authored-ie.json.)
 * `--dataset br` = nvidia/Nemotron-Personas-Brazil, default out personas/sampled-br.json.
 * (There is no Nemotron-Personas Israel dataset; the il suite's personas are authored, see personas/authored-il.json.)
 * `--dataset vn` = nvidia/Nemotron-Personas-Vietnam, default out personas/sampled-vn.json.
 * (There is no Nemotron-Personas Australia dataset; the au suite's personas are authored, see personas/authored-au.json.)
 * (There is no Nemotron-Personas Turkey dataset; the tr suite's personas are authored, see personas/authored-tr.json.)
 * (There is no Nemotron-Personas South Africa dataset; the za suite's personas are authored, see personas/authored-za.json.)
 * (There is no Nemotron-Personas Indonesia dataset; the id suite's personas are authored, see personas/authored-id.json.)
 * (There is no Nemotron-Personas Spain dataset; the es suite's personas are authored, see personas/authored-es.json.)
 * (There is no Nemotron-Personas Saudi Arabia dataset; the sa suite's personas are authored, see personas/authored-sa.json.)
 * (There is no Nemotron-Personas Saudi Arabia dataset either; the sa_en suite's personas are authored English versions of the same 7 Saudi personas, see personas/authored-sa_en.json.)
 * (There is no Nemotron-Personas Netherlands dataset; the nl suite's personas are authored, see personas/authored-nl.json.)
 * (There is no Nemotron-Personas Mexico dataset either — the datasets-server returns 401 for nvidia/Nemotron-Personas-Mexico as of 2026-12-12, while El Salvador returns 200; the mx suite's personas are authored, see personas/authored-mx.json.)
 * (There is no Nemotron-Personas Poland dataset; the pl suite's personas are authored, see personas/authored-pl.json.)
 * (There is no Nemotron-Personas Switzerland dataset; the ch suite's personas are authored, see personas/authored-ch.json.)
 * (There is no Nemotron-Personas Switzerland dataset; the ch_fr suite's personas are authored, see personas/authored-ch_fr.json.)
 * (There is no Nemotron-Personas Canada dataset; the ca and ca_fr suites' personas are authored, see personas/authored-ca.json and personas/authored-ca_fr.json.)
 * `--dataset be` = nvidia/Nemotron-Personas-Belgium, default out personas/sampled-be.json. Belgium has four
 * splits (nl_BE, fr_BE, de_BE, en_BE, 300,000 rows each); the Dutch nl_BE split matches the samsung.com/be
 * baseline language, so the profile carries split nl_BE and total 300000.
 * (There is no Nemotron-Personas Sweden dataset; the se suite's personas are authored, see personas/authored-se.json.)
 * (There is no Nemotron-Personas United Arab Emirates dataset; the ae suite's personas are authored, see personas/authored-ae.json.)
 * (There is no Nemotron-Personas United Arab Emirates dataset either for the Arabic mirror; the ae_ar suite's personas are authored Arabic versions of the same 7 UAE personas, see personas/authored-ae_ar.json.)
 * (There is no Nemotron-Personas Austria dataset; the at suite's personas are authored, see personas/authored-at.json.)
 * (There is no Nemotron-Personas Norway dataset; the no suite's personas are authored, see personas/authored-no.json.)
 * `--dataset sg` = nvidia/Nemotron-Personas-Singapore, default out personas/sampled-sg.json. Singapore has
 * planning_area / country instead of city / state (148,000 rows, not 1,000,000).
 * (There is no Nemotron-Personas Philippines dataset; the ph suite's personas are authored, see personas/authored-ph.json.)
 * (There is no Nemotron-Personas Malaysia dataset; the my suite's personas are authored, see personas/authored-my.json.)
 * (There is no Nemotron-Personas Hong Kong dataset; the hk suite's personas are authored, see personas/authored-hk.json.)
 * (There is no Nemotron-Personas Hong Kong dataset either; the hk_en suite's personas are authored, see personas/authored-hk_en.json.)
 * (There is no Nemotron-Personas Romania dataset; the ro suite's personas are authored, see personas/authored-ro.json.)
 * (There is no Nemotron-Personas Pakistan dataset; the pk suite's personas are authored, see personas/authored-pk.json.)
 * (There is no Nemotron-Personas Thailand dataset; the th suite's personas are authored, see personas/authored-th.json.)
 * (There is no Nemotron-Personas Colombia dataset; the co suite's personas are authored, see personas/authored-co.json.)
 * (There is no Nemotron-Personas Taiwan dataset; the tw suite's personas are authored, see personas/authored-tw.json.)
 * (There is no Nemotron-Personas Argentina dataset — the datasets-server returns 401 for nvidia/Nemotron-Personas-Argentina as of 2026-12-12; the ar suite's personas are authored, see personas/authored-ar.json.)
 * (There is no Nemotron-Personas Denmark dataset; the dk suite's personas are authored, see personas/authored-dk.json.)
 * (There is no Nemotron-Personas Finland dataset; the fi suite's personas are authored, see personas/authored-fi.json.)
 * (There is no Nemotron-Personas Czechia dataset — the datasets-server returns 401 for nvidia/Nemotron-Personas-Czechia as of 2026-12-12; the cz suite's personas are authored, see personas/authored-cz.json.)
 * (There is no Nemotron-Personas Peru dataset either; the pe suite's personas are authored, see personas/authored-pe.json.)
   * (There is no Nemotron-Personas Algeria/Morocco/Tunisia/North-Africa dataset either; the n_africa suite's personas are authored, see personas/authored-n_africa.json.)
   * (There is no Nemotron-Personas Egypt dataset either; the eg suite's personas are authored, see personas/authored-eg.json.)
   * (There is no Nemotron-Personas Chile dataset either; the cl suite's personas are authored, see personas/authored-cl.json.)
   * (There is no Nemotron-Personas Portugal dataset either; the pt suite's personas are authored, see personas/authored-pt.json.)
 * (There is no Nemotron-Personas Kazakhstan dataset; the kz suite's personas are authored, see personas/authored-kz.json.)
 * (There is no Nemotron-Personas Croatia dataset; the hr suite's personas are authored, see personas/authored-hr.json.)
 * (There is no Nemotron-Personas Luxembourg dataset — the datasets-server returns 401 for nvidia/Nemotron-Personas-Luxembourg as of 2026-12-12; the be_fr suite's personas are authored, see personas/authored-be_fr.json.)
 * (There is no Nemotron-Personas Lithuania dataset either — the API returns 401 and the datasets-server 404/401 as of 2026-12-12; the lt suite's personas are authored, see personas/authored-lt.json.)
 * (There is no Nemotron-Personas Jordan dataset — the datasets-server returns 404 for nvidia/Nemotron-Personas-Jordan and the HF API returns 401; the levant_ar suite's personas are authored, see personas/authored-levant_ar.json. There is likewise no Nemotron-Personas-Iraq dataset — the HF API search returned [] and the dataset API 401 on 2026-12-14; the iq_ar suite's personas are authored, see personas/authored-iq_ar.json.)
 * (There is no Nemotron-Personas Greece dataset; the gr suite's personas are authored, see personas/authored-gr.json.)
 * (There is no Nemotron-Personas Hungary dataset; the hu suite's personas are authored, see personas/authored-hu.json.)
 * (There is no Nemotron-Personas Ukraine dataset; the ua suite's personas are authored, see personas/authored-ua.json.)
 * (There is no Nemotron-Personas Ecuador dataset — the datasets-server returns 401 for nvidia/Nemotron-Personas-Ecuador as of 2026-12-13; the latin suite's personas are authored, see personas/authored-latin.json.)
 * (There is no Nemotron-Personas Slovenia dataset; the si suite's personas are authored, see personas/authored-si.json.)
 * (There is no Nemotron-Personas Jordan dataset — the datasets-server returns 404 for nvidia/Nemotron-Personas-Jordan and the HF API returns 401; the levant suite's personas are authored, see personas/authored-levant.json.)
 * (There is no Nemotron-Personas Latvia dataset either — the API returns 401 and the datasets-server 401 as of 2026-12-12; the lv suite's personas are authored, see personas/authored-lv.json.)
 * (There is no Nemotron-Personas Estonia dataset either — the API returns 401 and the datasets-server 401 as of 2026-12-12; the ee suite's personas are authored, see personas/authored-ee.json.)
 * (There is no Nemotron-Personas Iraq or Kurdistan dataset either — the HF API returns 401 for both nvidia/Nemotron-Personas-Iraq and nvidia/Nemotron-Personas-Kurdistan as of 2026-12-13; the iq_ku suite's personas are authored, see personas/authored-iq_ku.json.)
 * (There is no Nemotron-Personas New Zealand dataset either — the API returns 401 as of 2026-12-13; the nz suite's personas are authored, see personas/authored-nz.json.)
 * (There is no Nemotron-Personas Slovakia dataset either — the API returns 401 as of 2026-12-14; the sk suite's personas are authored, see personas/authored-sk.json.)
 * (There is no Nemotron-Personas Bulgaria dataset; the bg suite's personas are authored, see personas/authored-bg.json.)
 * Row offsets come from mulberry32(seed), so the same seed always yields the same uuids.
 * Eligibility: age >= MIN_AGE (default 18, phone buyers). Ineligible rows are logged in `skipped` and replaced by the
 * next offset from the same PRNG stream, so the selection stays deterministic.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

const args = process.argv.slice(2);
const opt = (k: string, d: string) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1]! : d; };

type DatasetProfile = { id: string; total: number; keep: string[]; out: string; line: (r: any) => string; split?: string };
const US_KEEP = ["uuid", "persona", "professional_persona", "occupation", "age", "sex", "marital_status", "education_level", "city", "state", "zipcode", "hobbies_and_interests_list", "skills_and_expertise_list", "career_goals_and_ambitions"];
// Korea has district ("서울-강남구") / province ("서울") instead of city / state / zipcode, plus extra persona facets.
const KR_KEEP = ["uuid", "persona", "professional_persona", "travel_persona", "family_persona", "hobbies_and_interests", "occupation", "age", "sex", "marital_status", "family_type", "education_level", "district", "province", "country", "hobbies_and_interests_list", "skills_and_expertise_list", "career_goals_and_ambitions"];
// Japan has prefecture / region / area instead of city / state, plus persona facets in Japanese.
const JP_KEEP = ["uuid", "persona", "professional_persona", "travel_persona", "culinary_persona", "arts_persona", "culvaral_background", "hobbies_and_interests", "occupation", "age", "sex", "marital_status", "education_level", "prefecture", "region", "area", "country", "hobbies_and_interests_list", "skills_and_expertise_list", "career_goals_and_ambitions"];
// Germany has kreis / bundesland instead of city / state, plus persona facets in German.
const DE_KEEP = ["uuid", "persona", "professional_persona", "travel_persona", "culinary_persona", "arts_persona", "sports_persona", "culvaral_background", "hobbies_and_interests", "occupation", "age", "sex", "marital_status", "education_level", "kreis", "bundesland", "country", "hobbies_and_interests_list", "skills_and_expertise_list", "career_goals_and_ambitions"];
// France has commune / departement instead of city / state, plus persona facets in French.
const FR_KEEP = ["uuid", "persona", "professional_persona", "travel_persona", "culinary_persona", "arts_persona", "sports_persona", "culvaral_background", "hobbies_and_interests", "occupation", "age", "sex", "marital_status", "education_level", "commune", "departement", "country", "hobbies_and_interests_list", "skills_and_expertise_list", "career_goals_and_ambitions"];
// India has zone / state / district instead of city / state, plus persona facets in English.
const IN_KEEP = ["uuid", "persona", "professional_persona", "travel_persona", "culinary_persona", "arts_persona", "sports_persona", "culvaral_background", "hobbies_and_interests", "occupation", "age", "sex", "marital_status", "education_level", "zone", "state", "district", "country", "hobbies_and_interests_list", "skills_and_expertise_list", "career_goals_and_ambitions"];
// The UK has municipality / region instead of city / state, plus persona facets in English.
const UK_KEEP = ["uuid", "persona", "professional_persona", "travel_persona", "culinary_persona", "arts_persona", "sports_persona", "culvaral_background", "hobbies_and_interests", "occupation", "age", "sex", "marital_status", "education_level", "municipality", "region", "country", "hobbies_and_interests_list", "skills_and_expertise_list", "career_goals_and_ambitions"];
// Brazil has municipality / state instead of city / state, plus persona facets in Portuguese.
// Belgium (nl_BE split) has municipality / region instead of city / state, plus persona facets in Dutch.
const BE_KEEP = ["uuid", "persona", "professional_persona", "travel_persona", "culinary_persona", "arts_persona", "sports_persona", "culvaral_background", "hobbies_and_interests", "occupation", "age", "sex", "marital_status", "education_level", "municipality", "region", "country", "hobbies_and_interests_list", "skills_and_expertise_list", "career_goals_and_ambitions"];
// Singapore has planning_area / country instead of city / state, plus persona facets in English.
const SG_KEEP = ["uuid", "persona", "professional_persona", "travel_persona", "culinary_persona", "arts_persona", "sports_persona", "culvaral_background", "hobbies_and_interests", "occupation", "age", "sex", "marital_status", "education_level", "planning_area", "country", "hobbies_and_interests_list", "skills_and_expertise_list", "career_goals_and_ambitions"];
const BR_KEEP = ["uuid", "persona", "professional_persona", "travel_persona", "culinary_persona", "arts_persona", "sports_persona", "culvaral_background", "hobbies_and_interests", "occupation", "age", "sex", "marital_status", "education_level", "municipality", "state", "country", "hobbies_and_interests_list", "skills_and_expertise_list", "career_goals_and_ambitions"];
// Vietnam has zone / region instead of city / state, plus persona facets in Vietnamese.
const VN_KEEP = ["uuid", "persona", "professional_persona", "travel_persona", "culinary_persona", "arts_persona", "sports_persona", "culvaral_background", "hobbies_and_interests", "occupation", "age", "sex", "marital_status", "education_level", "zone", "region", "country", "hobbies_and_interests_list", "skills_and_expertise_list", "career_goals_and_ambitions"];
const PROFILES: Record<string, DatasetProfile> = {
  usa: { id: "nvidia/Nemotron-Personas-USA", total: 1_000_000, keep: US_KEEP, out: "personas/sampled.json", line: (r) => `${r.city}, ${r.state}` },
  kr: { id: "nvidia/Nemotron-Personas-Korea", total: 1_000_000, keep: KR_KEEP, out: "personas/sampled-kr.json", line: (r) => `${r.district}` },
  jp: { id: "nvidia/Nemotron-Personas-Japan", total: 1_000_000, keep: JP_KEEP, out: "personas/sampled-jp.json", line: (r) => `${r.prefecture} (${r.region})` },
  de: { id: "nvidia/Nemotron-Personas-Germany", total: 1_000_000, keep: DE_KEEP, out: "personas/sampled-de.json", line: (r) => `${r.kreis} (${r.bundesland})` },
  fr: { id: "nvidia/Nemotron-Personas-France", total: 1_000_000, keep: FR_KEEP, out: "personas/sampled-fr.json", line: (r) => `${r.commune} (${r.departement})` },
  in: { id: "nvidia/Nemotron-Personas-India", total: 1_000_000, keep: IN_KEEP, out: "personas/sampled-in.json", line: (r) => `${r.district} (${r.state})`, split: "en_IN" },
  uk: { id: "nvidia/Nemotron-Personas-UK", total: 1_000_000, keep: UK_KEEP, out: "personas/sampled-uk.json", line: (r) => `${r.municipality} (${r.region})` },
  br: { id: "nvidia/Nemotron-Personas-Brazil", total: 1_000_000, keep: BR_KEEP, out: "personas/sampled-br.json", line: (r) => `${r.municipality} (${r.state})` },
  be: { id: "nvidia/Nemotron-Personas-Belgium", total: 300_000, keep: BE_KEEP, out: "personas/sampled-be.json", line: (r) => `${r.municipality} (${r.region})`, split: "nl_BE" },
  sg: { id: "nvidia/Nemotron-Personas-Singapore", total: 148_000, keep: SG_KEEP, out: "personas/sampled-sg.json", line: (r) => `${r.planning_area} (Singapore)` },
  vn: { id: "nvidia/Nemotron-Personas-Vietnam", total: 1_000_000, keep: VN_KEEP, out: "personas/sampled-vn.json", line: (r) => `${r.region} (${r.zone})` },
};
const dsArg = opt("--dataset", "usa");
const profile = PROFILES[dsArg] ?? Object.values(PROFILES).find((p) => p.id === dsArg);
if (!profile) throw new Error(`unknown --dataset ${dsArg} (use ${Object.keys(PROFILES).join(" | ")} or a known HF id)`);
const SEED = Number(opt("--seed", "20261125"));
const N = Number(opt("--n", "10"));
const MIN_AGE = Number(opt("--min-age", "18"));
const OUT = opt("--out", profile.out);
const TOTAL = Number(opt("--total", String(profile.total)));
const DATASET = profile.id;

function mulberry32(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const rnd = mulberry32(SEED);
const seen = new Set<number>();

async function fetchRow(offset: number): Promise<any> {
  const url = `https://datasets-server.huggingface.co/rows?dataset=${encodeURIComponent(DATASET)}&config=default&split=${profile.split ?? "train"}&offset=${offset}&length=1`;
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url);
    if (res.ok) return (await res.json()).rows[0].row;
    if (attempt >= 3 || (res.status !== 429 && res.status < 500)) throw new Error(`HF ${res.status} for offset ${offset}`);
    await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
  }
}

const out = [];
const skipped: { row_offset: number; uuid: string; age: number; reason: string }[] = [];
while (out.length < N) {
  const offset = Math.floor(rnd() * TOTAL);
  if (seen.has(offset)) continue;
  seen.add(offset);
  const row = await fetchRow(offset);
  if (row.age < MIN_AGE) { skipped.push({ row_offset: offset, uuid: row.uuid, age: row.age, reason: `age < ${MIN_AGE}` }); continue; }
  const rec: Record<string, unknown> = { row_offset: offset };
  for (const k of profile.keep) rec[k] = row[k];
  out.push(rec);
  console.log(offset, row.uuid, row.age, row.sex, row.occupation, profile.line(row));
}
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ dataset: DATASET, split: profile.split ?? "train", seed: SEED, n: N, min_age: MIN_AGE, prng: "mulberry32", sampledAt: new Date().toISOString(), personas: out, skipped }, null, 2));
console.log(`wrote ${OUT}: ${out.length} personas, ${skipped.length} skipped`);
