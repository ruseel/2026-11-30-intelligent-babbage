import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkFact, extractNumbers, gradeFacts } from "../src/checks.ts";
import { inferSuite } from "../src/gradeRun.ts";
import { buildJudgePrompt, judgeSystem } from "../src/judge.ts";
import { loadSuite, loadTasks, personaLocation, personaSummary, taskFile } from "../src/tasks.ts";

const ROOT = new URL("..", import.meta.url).pathname;
const now = new Date("2026-12-12T00:00:00Z");
const json = (rel: string) => JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8"));
const tasks = loadTasks(ROOT + "tasks-lt");
const ref = json("./fixtures/reference-answers-lt.json");
const wrong = json("./fixtures/wrong-answers-lt.json");
const personas = new Map((json("../personas/authored-lt.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("lt is its own suite: tasks-lt/, not in all; ids lt* infer to lt", () => {
  assert.equal(loadSuite(ROOT, "lt").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "lt"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "lt"));
  assert.match(taskFile(ROOT, "lt07-flip9-not-sold") ?? "", /tasks-lt\/lt07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["lt01-x", "lt02-y"]), "lt");
  assert.equal(inferSuite(["id01-x", "lt01-y"]), "id,lt");
});

test("lt suite: Lithuanian questions on samsung.com/lt, authored Lithuanian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^lt\d{2}-/);
    assert.equal(t.site, "lt");
    assert.equal(t.lang, "lt");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Lietuva");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/lt\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/lt\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/ltu\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-lt\//);
      if (f.critical && f.kind === "number") assert.ok(f.raw, `${t.id}/${f.id} raw`);
    }
  }
});

for (const t of tasks) {
  test(`${t.id}: reference passes every fact, wrong answer fails a critical one`, () => {
    const r = gradeFacts(t.expected_facts, ref[t.id], { maxAgeDays: 99, strictStale: false, now });
    assert.deepEqual(r.facts.filter((f) => f.status === "fail").map((f) => f.id), []);
    const w = gradeFacts(t.expected_facts, wrong[t.id], { maxAgeDays: 99, strictStale: false, now });
    assert.ok(w.facts.some((f) => f.status === "fail" && t.expected_facts.find((x) => x.id === f.id)?.critical), t.id);
  });
}

test("Lithuanian euro notation: 1 309 € and 1,309 € both parse", () => {
  assert.deepEqual(extractNumbers("1 309 € ir 1 199 €").map((h) => h.value), [1309, 1199]);
  assert.deepEqual(extractNumbers("kaina 1,309 €").map((h) => h.value), [1309]);
  assert.deepEqual(extractNumbers("256 GB ir 512 GB").map((h) => h.value), [256, 512], "storage sizes are numbers too, as in other suites");
});

test("lt grader: negations, no online price, no invented prices", () => {
  const colors = fact("lt01", "colors_256");
  assert.equal(checkFact(colors, "Spalvos 256 GB: Mėtinė, Rožinė, Grafito ir Kreminė").pass, true);
  assert.equal(checkFact(colors, "Mėtinė ir Rožinė").pass, false, "Graphite and Cream are priced too; min is 4");
  assert.equal(checkFact(colors, "Mėtinė neturi kainos, o Rožinė, Grafito ir Kreminė turi kainą").pass, false, "Mint is negated by 'neturi kainos'");
  const mint = fact("lt01", "flip8_256_in_stock");
  assert.equal(checkFact(mint, "Mėtinė 256 GB kainuoja 1 309 € ir yra sandėlyje").pass, true);
  assert.equal(checkFact(mint, "Mėtinė 256 GB kainuoja 1 309 €, nėra sandėlyje").pass, false);
  const price = fact("lt01", "flip8_256_price");
  assert.equal(checkFact(price, "Galaxy Flip8 256 GB Mėtinė kainuoja 1 309 €").pass, true);
  assert.equal(checkFact(price, "Galaxy Flip8 256 GB Mėtinė kainuoja 1 199 €").pass, false);
  const pg = fact("lt02", "s26_pinkgold_no_price");
  assert.equal(checkFact(pg, "Rožinė Auksinė 256 GB neturi kainos: pirkimo puslapyje kainos nėra ir Toko įrašo nėra").pass, true);
  assert.equal(checkFact(pg, "Rožinė Auksinė 256 GB kainuoja 1 109 €").pass, false);
  const a57 = fact("lt03", "a57_256_in_stock");
  assert.equal(checkFact(a57, "Awesome Gray 256 GB yra sandėlyje, kainuoja 659 €").pass, true);
  assert.equal(checkFact(a57, "Awesome Gray 256 GB kainuoja 659 €, nėra sandėlyje").pass, false);
  const promo = fact("lt03", "a57_256_promo_price");
  assert.equal(checkFact(promo, "Akcijos kaina Awesome Gray 256 GB — 569 €").pass, true);
  assert.equal(checkFact(promo, "Akcijos kaina Awesome Gray 256 GB — 489 €").pass, false);
  const fe = fact("lt04", "s26fe_colors");
  assert.equal(checkFact(fe, "Spalvos S26 FE: Pistacijų, Grafito ir Mėlynių").pass, true);
  assert.equal(checkFact(fe, "Spalvos: Pistacijų ir Grafito").pass, false);
  const noPage = fact("lt05", "a17_no_family_page");
  assert.equal(checkFact(noPage, "Galaxy A17 neturi šeimos pirkimo puslapio: /smartphones/galaxy-a/galaxy-a17-5g/buy/ atsako 404").pass, true);
  assert.equal(checkFact(noPage, "Galaxy A17 5G 128 GB Juoda kainuoja 299 €").pass, false);
  const offer = fact("lt05", "a17_5g_offer");
  assert.equal(checkFact(offer, "Galaxy A17 5G 128 GB Juoda atskirame puslapyje turi schema.org pasiūlymą 249 €").pass, true);
  assert.equal(checkFact(offer, "Galaxy A17 5G 128 GB Juoda kainuoja 299 €").pass, false);
  const tradein = fact("lt06", "tradein_max");
  assert.equal(checkFact(tradein, "Didžiausia nuolaida už keitimą — 805 €").pass, true);
  assert.equal(checkFact(tradein, "Didžiausia nuolaida už keitimą — 400 €").pass, false);
  const quote = fact("lt06", "no_device_quote");
  assert.equal(checkFact(quote, "Tiksli suma už seną telefoną paaiškės tik po įvertinimo").pass, true);
  assert.equal(checkFact(quote, "Tiksli suma už seną telefoną — 500 €").pass, false);
  const invented = fact("lt06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "Galaxy S21 galima iškeisti už 500 €").pass, false);
  const flip9 = fact("lt07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Flip9 kainuoja 1 309 €").pass, false);
  const found = fact("lt07", "not_found");
  assert.equal(checkFact(found, "Galaxy Flip9 Lietuvoje neparduodamas").pass, true);
  assert.equal(checkFact(found, "Galaxy Flip9 kainuoja 1 309 €").pass, false);
});

test("lt persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("lt03"))!;
  assert.equal(personaLocation(t), "Klaipėda, Klaipėda");
  assert.match(personaSummary(t), /^31 metų, moteris, banko darbuotoja, gyvena Klaipėda \(Klaipėda, Lietuva\)\. /);
  assert.match(judgeSystem("lt"), /samsung\.com\/lt \(Samsung Lithuania; prices in EUR including 21 % VAT\)\./);
  assert.match(judgeSystem("lt"), /in Lithuanian: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("lt"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nNoriu nusipirkti Galaxy A57 5G/);
});
