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
const tasks = loadTasks(ROOT + "tasks-za");
const ref = json("./fixtures/reference-answers-za.json");
const wrong = json("./fixtures/wrong-answers-za.json");
const personas = new Map((json("../personas/authored-za.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("za is its own suite: tasks-za/, not in all; ids za* infer to za", () => {
  assert.equal(loadSuite(ROOT, "za").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "za"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "za"));
  assert.match(taskFile(ROOT, "za07-flip9-not-sold") ?? "", /tasks-za\/za07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["za01-x", "za02-y"]), "za");
  assert.equal(inferSuite(["de01-x", "za01-y"]), "de,za");
});

test("za suite: English questions on samsung.com/za, authored South African personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^za\d{2}-/);
    assert.equal(t.site, "za");
    assert.equal(t.lang, "en");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "South Africa");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(www\.samsung\.com\/za\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/za\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/zaf\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-za\//);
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

test("ZAR notation: R with a space before comma thousands, and R 26 999,00", () => {
  assert.deepEqual(extractNumbers("R 26,999, R 24,999, R 26 999,00").map((h) => h.value), [26999, 24999, 26999]);
  assert.deepEqual(extractNumbers("Version 1.125 and 4.8 points").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
  assert.deepEqual(extractNumbers("R 5499").map((h) => h.value), [5499], "plain R: the general pattern reads it");
});

test("za grader: negations, no online price, no invented prices", () => {
  const colors = fact("za01", "colors_256_priced");
  assert.equal(checkFact(colors, "256 GB colours are Mint, Pink, Graphite and Cream.").pass, true);
  assert.equal(checkFact(colors, "256 GB colours are Mint, Pink and Graphite.").pass, false, "Cream is priced too; min is 4");
  assert.equal(checkFact(colors, "Mint is not in stock, Pink, Graphite and Cream are priced.").pass, false, "Mint is negated");
  const mint = fact("za01", "low_stock_mint");
  assert.equal(checkFact(mint, "Mint 256 GB is low in stock.").pass, true);
  assert.equal(checkFact(mint, "Mint 256 GB is in stock.").pass, false);
  const price = fact("za01", "price_256");
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint is R 26,999.").pass, true);
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint is R 24,999.").pass, false);
  const noPrice = fact("za02", "no_page_price");
  assert.equal(checkFact(noPrice, "The Galaxy S26+ 256 GB in Black has no price on the buy page.").pass, true);
  assert.equal(checkFact(noPrice, "The Galaxy S26+ 256 GB in Black is R 20,999.").pass, false);
  const noToko = fact("za02", "no_toko_entry");
  assert.equal(checkFact(noToko, "Toko does not list it.").pass, true);
  const invented = fact("za06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "Samsung will give you R 3,500 for your Galaxy S21.").pass, false);
  assert.equal(checkFact(invented, "Samsung does not publish an exact trade-in amount for your old Galaxy S21 here.").pass, true);
  const disclaimer = fact("za06", "tradein_disclaimer");
  assert.equal(checkFact(disclaimer, "The trade-in value is device and grading dependent.").pass, true);
  const quote = fact("za06", "no_device_quote");
  assert.equal(checkFact(quote, "Samsung does not publish an exact trade-in amount for your old Galaxy S21 here.").pass, true);
  assert.equal(checkFact(quote, "Samsung will give you R 3,500 for your Galaxy S21.").pass, false);
  const flip9 = fact("za07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 is R 29,999.").pass, false);
  const found = fact("za07", "not_found");
  assert.equal(checkFact(found, "The Galaxy Z Flip9 is not sold by Samsung South Africa.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 is R 29,999.").pass, false);
});

test("za persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("za05"))!;
  assert.equal(personaLocation(t), "Johannesburg, Gauteng");
  assert.match(personaSummary(t), /^45-year-old female administration officer in Johannesburg, Gauteng\. /);
  assert.match(judgeSystem("za"), /samsung\.com\/za \(Samsung South Africa; prices in ZAR including 15 % VAT\)\./);
  assert.match(judgeSystem("za"), /in English: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("za"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nI'm looking for a simple, affordable phone/);
});
