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
const tasks = loadTasks(ROOT + "tasks-hr");
const ref = json("./fixtures/reference-answers-hr.json");
const wrong = json("./fixtures/wrong-answers-hr.json");
const personas = new Map((json("../personas/authored-hr.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("hr is its own suite: tasks-hr/, not in all; ids hr* infer to hr", () => {
  assert.equal(loadSuite(ROOT, "hr").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 84, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "hr"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "hr"));
  assert.match(taskFile(ROOT, "hr07-flip9-not-sold") ?? "", /tasks-hr\/hr07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["hr01-x", "hr02-y"]), "hr");
  assert.equal(inferSuite(["id01-x", "hr01-y"]), "id,hr");
});

test("hr suite: Croatian questions on samsung.com/hr, authored Croatian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^hr\d{2}-/);
    assert.equal(t.site, "hr");
    assert.equal(t.lang, "hr");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Hrvatska");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/hr\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/hr\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/hrv\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-hr\//);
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

test("Croatian euro notation: 1.299 € and 1.119 € both parse", () => {
  assert.deepEqual(extractNumbers("1.299 € i 1.099 €").map((h) => h.value), [1299, 1099]);
  assert.deepEqual(extractNumbers("Cijena 1.119 €").map((h) => h.value), [1119]);
  assert.deepEqual(extractNumbers("256 GB i 512 GB").map((h) => h.value), [256, 512], "storage sizes are numbers too, as in other suites");
});

test("hr grader: negations, no online price, no invented prices", () => {
  const colors = fact("hr01", "colors_256");
  assert.equal(checkFact(colors, "Boje s cijenom u modelu od 256 GB su Grafitna i Krem").pass, true);
  assert.equal(checkFact(colors, "Grafitna ima cijenu").pass, false, "Krem is priced too; min is 2");
  assert.equal(checkFact(colors, "Grafitna nema cijene, Krem ima cijenu").pass, false, "Grafitna is negated by 'nema cijene'");
  const grafitna = fact("hr01", "grafitna_in_stock");
  assert.equal(checkFact(grafitna, "Grafitna 256 GB košta 1.299 € i na zalihi je").pass, true);
  assert.equal(checkFact(grafitna, "Grafitna 256 GB nije na zalihi").pass, false);
  assert.equal(checkFact(grafitna, "Grafitna 256 GB nema na zalihi").pass, false, "the tempered gap refuses to cross 'nema'");
  const price = fact("hr01", "price_256");
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Grafitna košta 1.299 €").pass, true);
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Grafitna košta 1.499 €").pass, false);
  const noPrice = fact("hr02", "black512_no_price");
  assert.equal(checkFact(noPrice, "Crna 512 GB nema cijene online").pass, true);
  assert.equal(checkFact(noPrice, "Crna 512 GB košta 1.299 €").pass, false);
  const toko = fact("hr02", "toko_unknown");
  assert.equal(checkFact(toko, "Toko nema unos za taj model").pass, true);
  assert.equal(checkFact(toko, "Toko ima unos za taj model").pass, false);
  const a57 = fact("hr03", "gray_in_stock");
  assert.equal(checkFact(a57, "Fenomenalna siva 256 GB košta 659 € i na zalihi je").pass, true);
  assert.equal(checkFact(a57, "Fenomenalna siva 256 GB nije na zalihi").pass, false);
  const fe = fact("hr04", "colors_fe");
  assert.equal(checkFact(fe, "Boje s cijenom su Borovnica, Grafitna i Pistacija").pass, true);
  assert.equal(checkFact(fe, "Boje s cijenom su Borovnica i Grafitna").pass, false);
  const a17 = fact("hr05", "black128_no_price");
  assert.equal(checkFact(a17, "Galaxy A17 u boji Crna od 128 GB nema cijene online").pass, true);
  assert.equal(checkFact(a17, "Galaxy A17 u boji Crna od 128 GB košta 199 €").pass, false);
  const ghost = fact("hr05", "toko_no_entry");
  assert.equal(checkFact(ghost, "Toko nema unos za taj model").pass, true);
  assert.equal(checkFact(ghost, "Toko ima unos za taj model").pass, false);
  const notice = fact("hr06", "min_notice");
  assert.equal(checkFact(notice, "Minimalna procijenjena vrijednost starog uređaja mora biti veća od 40 €").pass, true);
  assert.equal(checkFact(notice, "Stranica ne nosi nikakvu napomenu o minimalnoj vrijednosti").pass, false);
  const quote = fact("hr06", "no_device_quote");
  assert.equal(checkFact(quote, "Vrijednost vašeg Galaxy S21 ne može se znati s ove stranice").pass, true);
  assert.equal(checkFact(quote, "Vrijednost vašeg Galaxy S21 je 500 €").pass, false);
  const invented = fact("hr06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "Galaxy S21 vrijedi 500 € u otkupu").pass, false);
  assert.equal(checkFact(invented, "500 € za Galaxy S21 u otkupu").pass, false, "the value may come before the model name too");
  const flip9 = fact("hr07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 košta 1.299 €").pass, false);
  const found = fact("hr07", "not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9 nije u prodaji u Hrvatskoj").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 košta 1.299 €").pass, false);
});

test("hr persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("hr03"))!;
  assert.equal(personaLocation(t), "Rijeka, Primorsko-goranska");
  assert.match(personaSummary(t), /^31-year-old žensko bankovna službenica in Rijeka, Primorsko-goranska\. /);
  assert.match(judgeSystem("hr"), /samsung\.com\/hr \(Samsung Croatia; prices in EUR including 25 % VAT\)\./);
  assert.match(judgeSystem("hr"), /in Croatian: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("hr"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nŽelim kupiti Galaxy A57 5G/);
});
