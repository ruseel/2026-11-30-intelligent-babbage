import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkFact, extractNumbers, findSamsungUrls, gradeFacts, normalize } from "../src/checks.ts";
import { inferSuite } from "../src/gradeRun.ts";
import { buildJudgePrompt, JUDGE_SYSTEM, judgeSystem } from "../src/judge.ts";
import { loadSuite, loadTasks, personaLocation, personaSummary, SUITE_NAMES, taskFile } from "../src/tasks.ts";
import type { ExpectedFact } from "../src/types.ts";

const ROOT = new URL("..", import.meta.url).pathname;
const now = new Date("2026-12-12T00:00:00Z");
const fixture = (name: string) => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8"));
const fact = (f: Partial<ExpectedFact> & Pick<ExpectedFact, "kind">): ExpectedFact => ({ id: "x", description: "", verified: true, volatile: false, source_url: "", fetched_at: "", evidence: "", ...f } as ExpectedFact);

const SUITE = {
  jp: { lang: "ja", site: "jp", prefix: /^j\d{2}-/, script: /[\u3040-\u30ff]/, dataset: "nvidia/Nemotron-Personas-Japan", personas: "sampled-jp.json", source: /^https:\/\/(?:www\.samsung\.com\/jp\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/jpn\/)/ },
  cn: { lang: "zh", site: "cn", prefix: /^c\d{2}-/, script: /[\u4e00-\u9fff]/, dataset: "authored", personas: "authored-cn.json", source: /^https:\/\/www\.samsung\.com\.cn\// },
} as const;

test("jp and cn are separate suites: their own dirs, not in us, kr or all", () => {
  assert.deepEqual(SUITE_NAMES, ["us", "kr", "jp", "cn", "ca", "ca_fr", "de", "fr", "il", "in", "it", "mx", "es", "au", "tr", "ch", "ch_fr", "sa", "sa_en", "uk", "br", "id", "nl", "pl", "be", "be_fr", "se", "ie", "ae", "ae_ar", "at", "no", "sg", "ph", "vn", "my", "hk", "hk_en", "za", "ro", "pk", "th", "co", "tw", "ar", "dk", "fi", "cz", "pe", "n_africa", "eg", "cl", "pt", "kz", "hr", "lt", "levant_ar", "gr", "hu", "ua", "latin", "si", "levant", "lv", "ee", "iq_ar", "iq_ku", "nz", "sk", "bg", "py", "spec"]);
  assert.equal(loadSuite(ROOT, "jp").length, 7);
  assert.equal(loadSuite(ROOT, "cn").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 84, "all stays the us + kr baseline");
  assert.ok(loadSuite(ROOT, "us,kr").every((t) => t.site === "us"));
  assert.deepEqual(loadSuite(ROOT, "jp,cn").map((t) => t.site), [...Array(7).fill("jp"), ...Array(7).fill("cn")]);
  assert.match(taskFile(ROOT, "j01-flip8-mint-simfree") ?? "", /tasks-jp\/j01-flip8-mint-simfree\.json$/);
  assert.match(taskFile(ROOT, "c01-flip8-512-green") ?? "", /tasks-cn\/c01-flip8-512-green\.json$/);
  assert.equal(inferSuite(["j01-x", "j02-y"]), "jp");
  assert.equal(inferSuite(["c01-x"]), "cn");
  assert.equal(inferSuite(["q01-x", "k01-y"]), "all");
  assert.equal(inferSuite(["q01-x", "c01-y"]), "us,cn");
});

for (const [name, s] of Object.entries(SUITE)) {
  const tasks = loadTasks(ROOT + (name === "jp" ? "tasks-jp" : "tasks-cn"));
  const personas = new Map((fixtureFile(s.personas).personas as { uuid: string; age: number; persona: string; row_offset?: number }[]).map((p) => [p.uuid, p]));
  const ref = fixture(`reference-answers-${name}.json`);
  const wrong = fixture(`wrong-answers-${name}.json`);

  test(`${name} suite: schema, language, storefront, personas and sources`, () => {
    assert.equal(tasks.length, 7);
    assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7, "one persona per task");
    for (const t of tasks) {
      assert.match(t.id, s.prefix);
      assert.equal(t.lang, s.lang);
      assert.equal(t.site, s.site);
      assert.match(t.question, s.script, t.id);
      assert.equal(t.persona.dataset, s.dataset);
      const p = personas.get(t.persona.uuid);
      assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona && p.row_offset === t.persona.row_offset, `${t.id}: persona matches personas/${s.personas}`);
      assert.ok(t.rubric.some((r) => r.id === "grounded") && t.rubric.some((r) => r.id === "persona_fit"));
      assert.ok(t.expected_facts.some((f) => f.critical), `${t.id}: has a critical fact`);
      assert.equal(t.verified, t.expected_facts.filter((f) => f.critical).every((f) => f.verified));
      for (const f of t.expected_facts) {
        assert.match(f.source_url, s.source, `${t.id}/${f.id}`);
        assert.ok(!Number.isNaN(Date.parse(f.fetched_at)) && f.evidence, `${t.id}/${f.id}: fetched_at and evidence`);
        assert.match(f.evidence_file ?? "", new RegExp(`^raw-${name}/`));
        if (f.kind === "regex") new RegExp(f.pattern, f.flags);
      }
    }
  });

  for (const t of tasks) {
    test(`${t.id}: reference answer passes every verified fact`, () => {
      const r = gradeFacts(t.expected_facts, ref[t.id], { maxAgeDays: 99, strictStale: false, now });
      assert.deepEqual(r.facts.filter((f) => f.status !== "pass"), []);
    });
    test(`${t.id}: wrong answer fails every critical fact`, () => {
      const r = gradeFacts(t.expected_facts, wrong[t.id], { maxAgeDays: 99, strictStale: false, now });
      assert.deepEqual(r.facts.filter((f) => f.critical && f.status === "pass"), []);
    });
  }
}

function fixtureFile(personas: string) {
  return JSON.parse(readFileSync(new URL(`../personas/${personas}`, import.meta.url), "utf8"));
}

test("SKU checks: the right SIM-free SKU passes, the carrier or other-storage SKU does not", () => {
  const sku = loadTasks(ROOT + "tasks-jp").find((t) => t.id === "j01-flip8-mint-simfree")!.expected_facts.find((f) => f.id === "sku_mint_256")!;
  assert.equal(checkFact(sku, "型番は SM-F776QLGASJP です").pass, true);
  assert.equal(checkFact(sku, "型番は SM-F776QLGESJP です").pass, false);
  const model = loadTasks(ROOT + "tasks-jp").find((t) => t.id === "j06-model-code-a576")!.expected_facts.find((f) => f.id === "model")!;
  assert.equal(checkFact(model, "SM-A576QZAASJP はオーサムグレーです").pass, false, "repeating the code is not naming the phone");
});

test("JP / CN number spellings: 万 amounts, katakana model names, samsung.com.cn URLs", () => {
  assert.deepEqual(extractNumbers(normalize("19万2,680円、6.1万円、1.06万元")).map((h) => h.value), [192680, 61000, 10600]);
  assert.equal(checkFact(fact({ kind: "number", value: 192680, near: ["円"], window: 20 }), "価格は19万2680円です").pass, true);
  assert.deepEqual(extractNumbers("フリップ8は192,680円、フォールド8").map((h) => h.value), [192680]);
  assert.deepEqual(findSamsungUrls("见 https://www.samsung.com.cn/smartphones/galaxy-z-flip8/buy/。"), ["https://www.samsung.com.cn/smartphones/galaxy-z-flip8/buy/"]);
  assert.deepEqual(findSamsungUrls("see https://www.samsung.com/us/smartphones/galaxy-s26/buy/."), ["https://www.samsung.com/us/smartphones/galaxy-s26/buy/"]);
});

test("persona text and judge prompt follow the task's storefront and language", () => {
  const j = loadTasks(ROOT + "tasks-jp")[0]!;
  const c = loadTasks(ROOT + "tasks-cn")[0]!;
  assert.match(personaSummary(j), /^33歳 男 小売業 大手、埼玉県（関東地方）在住（日本）。/);
  assert.equal(personaLocation(c), "上海");
  assert.match(personaSummary(c), /^28岁 女 平面设计师，居住在上海（中国）。/);
  assert.equal(judgeSystem("us"), JUDGE_SYSTEM);
  assert.match(judgeSystem("jp"), /samsung\.com\/jp \(Samsung Japan; prices in JPY, tax included\)\./);
  assert.match(judgeSystem("cn"), /may be in Simplified Chinese/);
  assert.doesNotMatch(judgeSystem("cn"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(c, "x"), /PERSONA \(28, 平面设计师, 上海, 上海市\)/);
});
