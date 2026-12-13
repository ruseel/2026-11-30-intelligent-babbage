import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkFact, extractNumbers, gradeFacts } from "../src/checks.ts";
import { inferSuite } from "../src/gradeRun.ts";
import { buildJudgePrompt, judgeSystem } from "../src/judge.ts";
import { loadSuite, loadTasks, personaLocation, personaSummary, taskFile } from "../src/tasks.ts";

const ROOT = new URL("..", import.meta.url).pathname;
const now = new Date("2026-12-13T00:00:00Z");
const json = (rel: string) => JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8"));
const tasks = loadTasks(ROOT + "tasks-si");
const ref = json("./fixtures/reference-answers-si.json");
const wrong = json("./fixtures/wrong-answers-si.json");
const personas = new Map((json("../personas/authored-si.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("si is its own suite: tasks-si/, not in all; ids si* infer to si", () => {
  assert.equal(loadSuite(ROOT, "si").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "si"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "si"));
  assert.match(taskFile(ROOT, "si07-flip9-not-sold") ?? "", /tasks-si\/si07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["si01-x", "si02-y"]), "si");
  assert.equal(inferSuite(["id01-x", "si01-y"]), "id,si");
});

test("si suite: Slovenian questions on samsung.com/si, authored Slovenian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^si\d{2}-/);
    assert.equal(t.site, "si");
    assert.equal(t.lang, "sl");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Slovenija");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/si\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/si\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/svn\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-si\//);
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

test("Slovenian euro notation: 1.299,00 € and 659,00 € both parse", () => {
  assert.deepEqual(extractNumbers("1.299,00 € in 659,00 €").map((h) => h.value), [1299, 659]);
  assert.deepEqual(extractNumbers("cena 1.099,00 €").map((h) => h.value), [1099]);
  assert.deepEqual(extractNumbers("256 GB in 512 GB").map((h) => h.value), [256, 512], "storage sizes are numbers too, as in other suites");
});

test("si grader: negations, no online price, no invented prices", () => {
  const colors = fact("si01", "colors_256");
  assert.equal(checkFact(colors, "Barvi 256 GB s ceno sta Grafitna in Kremna").pass, true);
  assert.equal(checkFact(colors, "Grafitna in Kremna s ceno").pass, true);
  assert.equal(checkFact(colors, "Grafitna s ceno, Kremna pa nima cene").pass, false, "Kremna is negated by 'nima cene'");
  const pink = fact("si01", "pink256_no_price");
  assert.equal(checkFact(pink, "Rožnata 256 GB nima cene na strani za nakup").pass, true);
  assert.equal(checkFact(pink, "Rožnata 256 GB stane 1.299,00 €").pass, false);
  const price = fact("si02", "price_256");
  assert.equal(checkFact(price, "Galaxy S26 256 GB v barvi Črna stane 1.099,00 €").pass, true);
  assert.equal(checkFact(price, "Galaxy S26 256 GB v barvi Črna stane 1.199,00 €").pass, false);
  const inStock = fact("si02", "black_in_stock");
  assert.equal(checkFact(inStock, "Črna 256 GB stane 1.099,00 € in je na zalogi").pass, true);
  assert.equal(checkFact(inStock, "Črna 256 GB stane 1.099,00 €, ni na zalogi").pass, false, "ni na zalogi must not satisfy the in-stock fact");
  const no512 = fact("si02", "s26_512_no_price");
  assert.equal(checkFact(no512, "Galaxy S26 512 GB nima cene na strani za nakup").pass, true);
  assert.equal(checkFact(no512, "Galaxy S26 512 GB stane 1.099,00 €").pass, false);
  const fe = fact("si04", "colors_fe256");
  assert.equal(checkFact(fe, "Barve S26 FE 256 GB s ceno so Borovnica, Grafitna in Pistacija").pass, true);
  assert.equal(checkFact(fe, "Borovnica in Grafitna s ceno").pass, false, "Pistacija is missing; min is 3");
  const noOffer = fact("si05", "a17_256_no_offer");
  assert.equal(checkFact(noOffer, "Galaxy A17 5G 256 GB v barvi Črna nima cene: stran izdelka nima polja offers").pass, true);
  assert.equal(checkFact(noOffer, "Galaxy A17 5G 256 GB v barvi Črna stane 269,00 €").pass, false);
  const quote = fact("si06", "no_device_quote");
  assert.equal(checkFact(quote, "Točen znesek za vaš Galaxy S21 bo znan šele po oceni naprave").pass, true);
  assert.equal(checkFact(quote, "Točen znesek za vaš Galaxy S21 je 300,00 €").pass, false);
  const invented = fact("si06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "Galaxy S21 lahko zamenjate za 300,00 €").pass, false);
  const flip9 = fact("si07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 stane 1.499,00 €").pass, false);
  const found = fact("si07", "not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9 se ne prodaja v Sloveniji").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 stane 1.499,00 €").pass, false);
});

test("si persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("si03"))!;
  assert.equal(personaLocation(t), "Celje, Celje");
  assert.match(personaSummary(t), /^24 let, ženska, študentka, živi v Celje \(Celje, Slovenija\)\. /);
  assert.match(judgeSystem("si"), /samsung\.com\/si \(Samsung Slovenia; prices in EUR including 22 % VAT\)\./);
  assert.match(judgeSystem("si"), /in Slovenian: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("si"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nŽelim kupiti Galaxy A57 5G/);
});
