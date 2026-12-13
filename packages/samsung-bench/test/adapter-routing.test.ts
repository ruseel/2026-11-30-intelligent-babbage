import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { createAdapter } from "../src/adapters/index.ts";
import { PI_DIR } from "../src/adapters/pi-import.ts";
import type { Site } from "../src/types.ts";

const TASKS = new URL("../tasks", import.meta.url).pathname;
const ENV = ["PI_PROVIDER", "PI_MODEL_ID", "PI_BASE_URL", "PI_FAUX_TEXT", "PI_FAUX_CODE"] as const;

/** The faux model runs one codemode script that only lists the tools it was given: no samsung.com request. */
test("pi-durable routes each task to its storefront's tools: us/kr → US, jp → JP, cn → CN, ca → CA, ca_fr → CA_FR, de → DE, fr → FR, il → IL, in → IN, it → IT, mx → MX, es → ES, au → AU, tr → TR, ch → CH, ch_fr → CH_FR, sa → SA, sa_en → SA_EN, uk → UK, br → BR, id → ID, nl → NL, pl → PL, be → BE, be_fr → BE_FR, se → SE, ie → IE, ae → AE, ae_ar → AE_AR, at → AT, no → NO, sg → SG, ph → PH, vn → VN, my → MY, hk → HK, hk_en → HK_EN, za → ZA, ro → RO, pk → PK, th → TH, co → CO, tw → TW, ar → AR, dk → DK, fi → FI, cz → CZ, pe → PE, n_africa → N_AFRICA, eg → EG, cl → CL, pt → PT, kz → KZ, hr → HR, lt → LT, levant_ar → LEVANT_AR", { skip: !existsSync(join(PI_DIR, "src", "index.ts")) }, async () => {
  const prev = Object.fromEntries(ENV.map((k) => [k, process.env[k]]));
  Object.assign(process.env, { PI_PROVIDER: "faux", PI_MODEL_ID: "faux-1", PI_FAUX_TEXT: "done", PI_FAUX_CODE: 'console.log("TOOLS=" + Object.keys(tools).sort().join(","))' });
  delete process.env.PI_BASE_URL;
  try {
    const a = await createAdapter("pi-durable", TASKS);
    const toolsFor = async (site: Site) => {
      const r = await a.ask({ taskId: "x", question: "q", persona: { summary: "", age: 1, occupation: "", location: "" }, site }, { signal: new AbortController().signal, timeoutMs: 30000 });
      return /TOOLS=([\w,]*)/.exec(JSON.stringify(r.trace))?.[1]?.split(",");
    };
    const us = await toolsFor("us");
    assert.ok(us && us.includes("samsung_search") && us.includes("samsung_get_trade_in_quote"), "US tools");
    assert.ok(!us.some((t) => /^samsung_(jp|cn|ca_fr|ca|de|fr|il|in|it|mx|es|au|tr|ch_fr|ch|sa_en|sa|uk|br|id|nl|pl|be_fr|be|se|ie|ae_ar|ae|at|no|sg|ph|vn|my|hk|za|ro|pk|th|co|tw|ar|dk|fi|cz|pe|n_africa|eg|cl|pt|kz|hr|lt|levant_ar)_/.test(t)), "no JP/CN/CA/CA_FR/DE/FR/IL/IN/IT/MX/ES/AU/TR/CH/CH_FR/SA/SA_EN/UK/BR/ID/NL/PL/BE/BE_FR/SE/IE/AE/AE_AR/AT/NO/SG/PH/VN/MY/HK/ZA/RO/PK/TH/CO/TW/AR/DK/FI/CZ/PE/N_AFRICA/EG/CL/PT/KZ/HR/LT/LEVANT_AR tools on the US storefront");
    assert.deepEqual(await toolsFor("jp"), ["samsung_jp_get_product", "samsung_jp_get_trade_in", "samsung_jp_search"]);
    assert.deepEqual(await toolsFor("cn"), ["samsung_cn_get_product", "samsung_cn_search"]);
    assert.deepEqual(await toolsFor("ca"), ["samsung_ca_get_product", "samsung_ca_get_sku_page", "samsung_ca_search", "samsung_ca_search_sku_pages"]);
    assert.deepEqual(await toolsFor("ca_fr"), ["samsung_ca_fr_get_product", "samsung_ca_fr_get_sku_page", "samsung_ca_fr_search", "samsung_ca_fr_search_sku_pages"], "no CA_FR trade-in tool");
    assert.deepEqual(await toolsFor("de"), ["samsung_de_get_product", "samsung_de_get_sku_page", "samsung_de_search", "samsung_de_search_sku_pages"], "no DE trade-in tool");
    assert.deepEqual(await toolsFor("fr"), ["samsung_fr_get_product", "samsung_fr_get_sku_page", "samsung_fr_search", "samsung_fr_search_sku_pages"], "no FR trade-in tool");
    assert.deepEqual(await toolsFor("il"), ["samsung_il_get_product", "samsung_il_get_sku_page", "samsung_il_search", "samsung_il_search_sku_pages"], "no IL trade-in tool");
    assert.deepEqual(await toolsFor("in"), ["samsung_in_get_product", "samsung_in_get_sku_page", "samsung_in_search", "samsung_in_search_sku_pages"], "no IN trade-in tool");
    assert.deepEqual(await toolsFor("it"), ["samsung_it_get_product", "samsung_it_get_sku_page", "samsung_it_search", "samsung_it_search_sku_pages"], "no IT trade-in tool");
    assert.deepEqual(await toolsFor("au"), ["samsung_au_get_product", "samsung_au_get_sku_page", "samsung_au_search", "samsung_au_search_sku_pages"], "no AU trade-in tool");
    assert.deepEqual(await toolsFor("tr"), ["samsung_tr_get_product", "samsung_tr_get_sku_page", "samsung_tr_search", "samsung_tr_search_sku_pages"], "no TR trade-in tool");
    assert.deepEqual(await toolsFor("es"), ["samsung_es_get_product", "samsung_es_get_sku_page", "samsung_es_search", "samsung_es_search_sku_pages"], "no ES trade-in tool");
    assert.deepEqual(await toolsFor("sa"), ["samsung_sa_get_product", "samsung_sa_get_sku_page", "samsung_sa_search", "samsung_sa_search_sku_pages"], "no SA trade-in tool");
    assert.deepEqual(await toolsFor("sa_en"), ["samsung_sa_en_get_product", "samsung_sa_en_get_sku_page", "samsung_sa_en_search", "samsung_sa_en_search_sku_pages"], "no SA_EN trade-in tool");
    assert.deepEqual(await toolsFor("mx"), ["samsung_mx_get_product", "samsung_mx_get_sku_page", "samsung_mx_search", "samsung_mx_search_sku_pages"], "no MX trade-in tool");
    assert.deepEqual(await toolsFor("ch"), ["samsung_ch_get_product", "samsung_ch_get_sku_page", "samsung_ch_search", "samsung_ch_search_sku_pages"], "no CH trade-in tool");
    assert.deepEqual(await toolsFor("ch_fr"), ["samsung_ch_fr_get_product", "samsung_ch_fr_get_sku_page", "samsung_ch_fr_search", "samsung_ch_fr_search_sku_pages"], "no CH_FR trade-in tool");
    assert.deepEqual(await toolsFor("uk"), ["samsung_uk_get_product", "samsung_uk_get_sku_page", "samsung_uk_get_trade_in", "samsung_uk_search", "samsung_uk_search_sku_pages"]);
    assert.deepEqual(await toolsFor("br"), ["samsung_br_get_product", "samsung_br_search"], "no BR trade-in tool");
    assert.deepEqual(await toolsFor("id"), ["samsung_id_get_product", "samsung_id_get_sku_page", "samsung_id_search", "samsung_id_search_sku_pages"], "no ID trade-in tool");
    assert.deepEqual(await toolsFor("nl"), ["samsung_nl_get_product", "samsung_nl_get_sku_page", "samsung_nl_get_trade_in", "samsung_nl_search", "samsung_nl_search_sku_pages"]);
    assert.deepEqual(await toolsFor("pl"), ["samsung_pl_get_product", "samsung_pl_get_sku_page", "samsung_pl_search", "samsung_pl_search_sku_pages"], "no PL trade-in tool");
    assert.deepEqual(await toolsFor("be"), ["samsung_be_get_product", "samsung_be_get_sku_page", "samsung_be_get_trade_in", "samsung_be_search", "samsung_be_search_sku_pages"]);
    assert.deepEqual(await toolsFor("be_fr"), ["samsung_be_fr_get_product", "samsung_be_fr_get_sku_page", "samsung_be_fr_search", "samsung_be_fr_search_sku_pages"], "no BE_FR trade-in tool");
    assert.deepEqual(await toolsFor("se"), ["samsung_se_get_product", "samsung_se_get_sku_page", "samsung_se_search", "samsung_se_search_sku_pages"], "no SE trade-in tool");
    assert.deepEqual(await toolsFor("ie"), ["samsung_ie_get_product", "samsung_ie_search"], "no IE trade-in tool");
    assert.deepEqual(await toolsFor("il"), ["samsung_il_get_product", "samsung_il_get_sku_page", "samsung_il_search", "samsung_il_search_sku_pages"], "no IL trade-in tool");
    assert.deepEqual(await toolsFor("ae"), ["samsung_ae_get_product", "samsung_ae_get_sku_page", "samsung_ae_search", "samsung_ae_search_sku_pages"], "no AE trade-in tool");
    assert.deepEqual(await toolsFor("ae_ar"), ["samsung_ae_ar_get_product", "samsung_ae_ar_get_sku_page", "samsung_ae_ar_search", "samsung_ae_ar_search_sku_pages"], "no AE_AR trade-in tool");
    assert.deepEqual(await toolsFor("at"), ["samsung_at_get_product", "samsung_at_get_sku_page", "samsung_at_search", "samsung_at_search_sku_pages"], "no AT trade-in tool");
    assert.deepEqual(await toolsFor("no"), ["samsung_no_get_product", "samsung_no_get_sku_page", "samsung_no_search", "samsung_no_search_sku_pages"], "no NO trade-in tool");
    assert.deepEqual(await toolsFor("sg"), ["samsung_sg_get_product", "samsung_sg_get_sku_page", "samsung_sg_search", "samsung_sg_search_sku_pages"], "no SG trade-in tool");
    assert.deepEqual(await toolsFor("ph"), ["samsung_ph_get_product", "samsung_ph_get_sku_page", "samsung_ph_search", "samsung_ph_search_sku_pages"], "no PH trade-in tool");
    assert.deepEqual(await toolsFor("vn"), ["samsung_vn_get_product", "samsung_vn_get_sku_page", "samsung_vn_search", "samsung_vn_search_sku_pages"], "no VN trade-in tool");
    assert.deepEqual(await toolsFor("my"), ["samsung_my_get_product", "samsung_my_get_sku_page", "samsung_my_search", "samsung_my_search_sku_pages"], "no MY trade-in tool");
    assert.deepEqual(await toolsFor("hk"), ["samsung_hk_get_product", "samsung_hk_get_sku_page", "samsung_hk_search", "samsung_hk_search_sku_pages"], "no HK trade-in tool");
    assert.deepEqual(await toolsFor("hk_en"), ["samsung_hk_en_get_product", "samsung_hk_en_get_sku_page", "samsung_hk_en_search", "samsung_hk_en_search_sku_pages"], "no HK_EN trade-in tool");
    assert.deepEqual(await toolsFor("za"), ["samsung_za_get_product", "samsung_za_get_sku_page", "samsung_za_search", "samsung_za_search_sku_pages"], "no ZA trade-in tool");
    assert.deepEqual(await toolsFor("ro"), ["samsung_ro_get_product", "samsung_ro_get_sku_page", "samsung_ro_search", "samsung_ro_search_sku_pages"], "no RO trade-in tool");
    assert.deepEqual(await toolsFor("pk"), ["samsung_pk_get_product", "samsung_pk_get_sku_page", "samsung_pk_search", "samsung_pk_search_sku_pages"], "no PK trade-in tool");
    assert.deepEqual(await toolsFor("th"), ["samsung_th_get_product", "samsung_th_get_sku_page", "samsung_th_search", "samsung_th_search_sku_pages"], "no TH trade-in tool");
    assert.deepEqual(await toolsFor("co"), ["samsung_co_get_product", "samsung_co_get_sku_page", "samsung_co_search", "samsung_co_search_sku_pages"], "no CO trade-in tool");
    assert.deepEqual(await toolsFor("tw"), ["samsung_tw_get_product", "samsung_tw_get_sku_page", "samsung_tw_search", "samsung_tw_search_sku_pages"], "no TW trade-in tool");
    assert.deepEqual(await toolsFor("ar"), ["samsung_ar_get_product", "samsung_ar_search"], "no AR trade-in tool");
    assert.deepEqual(await toolsFor("dk"), ["samsung_dk_get_product", "samsung_dk_get_sku_page", "samsung_dk_search", "samsung_dk_search_sku_pages"], "no DK trade-in tool");
    assert.deepEqual(await toolsFor("fi"), ["samsung_fi_get_product", "samsung_fi_get_sku_page", "samsung_fi_search", "samsung_fi_search_sku_pages"], "no FI trade-in tool");
    assert.deepEqual(await toolsFor("cz"), ["samsung_cz_get_product", "samsung_cz_get_sku_page", "samsung_cz_search", "samsung_cz_search_sku_pages"], "no CZ trade-in tool");
    assert.deepEqual(await toolsFor("pe"), ["samsung_pe_get_product", "samsung_pe_get_sku_page", "samsung_pe_search", "samsung_pe_search_sku_pages"], "no PE trade-in tool");
    assert.deepEqual(await toolsFor("n_africa"), ["samsung_n_africa_get_product", "samsung_n_africa_get_sku_page", "samsung_n_africa_search", "samsung_n_africa_search_sku_pages"], "no N_AFRICA trade-in tool");
    assert.deepEqual(await toolsFor("eg"), ["samsung_eg_get_product", "samsung_eg_get_sku_page", "samsung_eg_search", "samsung_eg_search_sku_pages"], "no EG trade-in tool");
    assert.deepEqual(await toolsFor("cl"), ["samsung_cl_get_product", "samsung_cl_get_sku_page", "samsung_cl_search", "samsung_cl_search_sku_pages"], "no CL trade-in tool");
    assert.deepEqual(await toolsFor("pt"), ["samsung_pt_get_product", "samsung_pt_get_sku_page", "samsung_pt_search", "samsung_pt_search_sku_pages"], "no PT trade-in tool");
    assert.deepEqual(await toolsFor("kz"), ["samsung_kz_get_product", "samsung_kz_get_sku_page", "samsung_kz_search", "samsung_kz_search_sku_pages"], "no KZ trade-in tool");
    assert.deepEqual(await toolsFor("hr"), ["samsung_hr_get_product", "samsung_hr_get_sku_page", "samsung_hr_search", "samsung_hr_search_sku_pages"], "no HR trade-in tool");
    assert.deepEqual(await toolsFor("lt"), ["samsung_lt_get_product", "samsung_lt_get_sku_page", "samsung_lt_search", "samsung_lt_search_sku_pages"], "no LT trade-in tool");
    assert.deepEqual(await toolsFor("levant_ar"), ["samsung_levant_ar_get_product", "samsung_levant_ar_get_sku_page", "samsung_levant_ar_search", "samsung_levant_ar_search_sku_pages"], "no LEVANT_AR trade-in tool");
    assert.deepEqual(await toolsFor("us"), us, "a JP/CN/CA/CA_FR/DE/FR/IL/IN/IT/MX/ES/AU/TR/CH/SA/SA_EN/UK/BR/ID/NL/PL/BE/SE/IE/AE/AE_AR/AT/NO/SG/PH/VN/MY/HK/ZA/RO/PK/TH/CO/TW/AR/DK/FI/CZ/PE/N_AFRICA/EG/CL/PT/KZ/HR/LT/LEVANT_AR task leaves no tools behind");
    const s = a.summary?.() as { samsung: { requests: number }; markets?: Record<string, { requests: number; services: number }> };
    assert.deepEqual(Object.keys(s.markets ?? {}).sort(), ["ae", "ae_ar", "ar", "at", "au", "be", "be_fr", "br", "ca", "ca_fr", "ch", "ch_fr", "cl", "cn", "co", "cz", "de", "dk", "eg", "es", "fi", "fr", "hk", "hk_en", "hr", "id", "ie", "il", "in", "it", "jp", "kz", "levant_ar", "lt", "mx", "my", "n_africa", "nl", "no", "pe", "ph", "pk", "pl", "pt", "ro", "sa", "sa_en", "se", "sg", "th", "tr", "tw", "uk", "vn", "za"], "each market has its own scope and limiter");
    assert.equal(s.samsung.requests + s.markets!.jp!.requests + s.markets!.cn!.requests + s.markets!.ca!.requests + s.markets!.ca_fr!.requests + s.markets!.de!.requests + s.markets!.fr!.requests + s.markets!.in!.requests + s.markets!.it!.requests + s.markets!.mx!.requests + s.markets!.es!.requests + s.markets!.au!.requests + s.markets!.tr!.requests + s.markets!.ch!.requests + s.markets!.ch_fr!.requests + s.markets!.sa!.requests + s.markets!.sa_en!.requests + s.markets!.uk!.requests + s.markets!.br!.requests + s.markets!.id!.requests + s.markets!.nl!.requests + s.markets!.pl!.requests + s.markets!.be!.requests + s.markets!.be_fr!.requests + s.markets!.se!.requests + s.markets!.ie!.requests + s.markets!.il!.requests + s.markets!.ae!.requests + s.markets!.ae_ar!.requests + s.markets!.at!.requests + s.markets!.no!.requests + s.markets!.sg!.requests + s.markets!.ph!.requests + s.markets!.vn!.requests + s.markets!.my!.requests + s.markets!.hk!.requests + s.markets!.hk_en!.requests + s.markets!.za!.requests + s.markets!.ro!.requests + s.markets!.pk!.requests + s.markets!.th!.requests + s.markets!.co!.requests + s.markets!.tw!.requests + s.markets!.ar!.requests + s.markets!.dk!.requests + s.markets!.fi!.requests + s.markets!.cz!.requests + s.markets!.pe!.requests + s.markets!.n_africa!.requests + s.markets!.eg!.requests + s.markets!.cl!.requests + s.markets!.pt!.requests + s.markets!.kz!.requests + s.markets!.hr!.requests + s.markets!.lt!.requests + s.markets!.levant_ar!.requests, 0, "no network");
  } finally {
    for (const k of ENV) if (prev[k] === undefined) delete process.env[k]; else process.env[k] = prev[k];
  }
});
