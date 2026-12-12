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
const tasks = loadTasks(ROOT + "tasks-n_africa");
const ref = json("./fixtures/reference-answers-n_africa.json");
const wrong = json("./fixtures/wrong-answers-n_africa.json");
const personas = new Map((json("../personas/authored-n_africa.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("n_africa is its own suite: tasks-n_africa/, not in all; ids n_africa* infer to n_africa", () => {
  assert.equal(loadSuite(ROOT, "n_africa").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "n_africa"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "n_africa"));
  assert.match(taskFile(ROOT, "n_africa07-flip9-not-sold") ?? "", /tasks-n_africa\/n_africa07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["n_africa01-x", "n_africa02-y"]), "n_africa");
  assert.equal(inferSuite(["de01-x", "n_africa01-y"]), "de,n_africa");
});

test("n_africa suite: French questions on samsung.com/n_africa, authored Algerian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^n_africa\d{2}-/);
    assert.equal(t.site, "n_africa");
    assert.equal(t.lang, "fr");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Algeria");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(www\.samsung\.com\/n_africa\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ma\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/(?:mar|dza|tun|gbr)\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-n_africa\//);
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

test("MAD notation: space thousands before MAD/DH, dot decimals, and the dot-thousands Toko format", () => {
  assert.deepEqual(extractNumbers("10 990 MAD, 9 980 MAD, 6 249 DH").map((h) => h.value), [10990, 9980, 6249]);
  assert.deepEqual(extractNumbers("7 990,01 DH").map((h) => h.value), [7990.01]);
  assert.deepEqual(extractNumbers("7990.01 MAD, 2749.01 MAD").map((h) => h.value), [7990.01, 2749.01]);
  assert.deepEqual(extractNumbers("1000 DH").map((h) => h.value), [1000], "plain 1000 DH: the general pattern reads it");
});

test("n_africa grader: negations, no online price, no invented prices", () => {
  const colors = fact("n_africa03", "colors_256");
  assert.equal(checkFact(colors, "256 Go colours are Awesome Gray, Awesome IcyBlue, Awesome Lilac and Awesome Navy.").pass, true);
  assert.equal(checkFact(colors, "256 Go colours are Awesome Gray, Awesome IcyBlue and Awesome Navy.").pass, false, "Lilac is priced too; min is 4");
  assert.equal(checkFact(colors, "Awesome Gray is not in stock, Awesome IcyBlue, Awesome Lilac and Awesome Navy are priced.").pass, false, "Gray is negated");
  const price = fact("n_africa02", "price_256");
  assert.equal(checkFact(price, "Galaxy S26 256 Go Black is 10 990 MAD.").pass, true);
  assert.equal(checkFact(price, "Galaxy S26 256 Go Black is 9 980 MAD.").pass, false);
  const noPrice = fact("n_africa02", "no_page_price");
  assert.equal(checkFact(noPrice, "Le Galaxy S26 256 Go Cobalt Violet n'a pas de prix sur la page d'achat.").pass, true);
  assert.equal(checkFact(noPrice, "Le Galaxy S26 256 Go Cobalt Violet coûte 10 990 MAD.").pass, false);
  const noToko = fact("n_africa02", "no_toko_entry");
  assert.equal(checkFact(noToko, "Toko ne liste pas ce modèle.").pass, true);
  const invented = fact("n_africa06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "Samsung vous donnera 2 500 MAD pour votre Galaxy S21.").pass, false);
  assert.equal(checkFact(invented, "Samsung ne publie pas de montant exact pour votre Galaxy S21 ici.").pass, true);
  const quote = fact("n_africa06", "no_device_quote");
  assert.equal(checkFact(quote, "Le montant exact pour votre Galaxy S21 ne peut pas être consulté ici.").pass, true);
  assert.equal(checkFact(quote, "Samsung vous donnera 2 500 MAD pour votre Galaxy S21.").pass, false);
  const flip9 = fact("n_africa07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 is 12 990 MAD.").pass, false);
  const found = fact("n_africa07", "not_found");
  assert.equal(checkFact(found, "Le Galaxy Z Flip9 n'est pas commercialisé sur samsung.com/n_africa.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 is 12 990 MAD.").pass, false);
});

test("n_africa persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("n_africa05"))!;
  assert.equal(personaLocation(t), "Blida, Blida");
  assert.match(personaSummary(t), /^52-year-old femme employée administrative in Blida, Blida\. /);
  assert.match(judgeSystem("n_africa"), /samsung\.com\/n_africa \(Samsung North Africa — Algeria, Morocco, Tunisia; prices in MAD including 20 % VAT\)\./);
  assert.match(judgeSystem("n_africa"), /may be in French: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("n_africa"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nJe cherche juste un téléphone simple et bon marché/);
});
