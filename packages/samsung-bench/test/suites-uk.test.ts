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
const tasks = loadTasks(ROOT + "tasks-uk");
const ref = json("./fixtures/reference-answers-uk.json");
const wrong = json("./fixtures/wrong-answers-uk.json");
const personas = new Map((json("../personas/sampled-uk.json").personas as { uuid: string; age: number; row_offset: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("uk is its own suite: tasks-uk/, not in all; ids uk* infer to uk", () => {
  assert.equal(loadSuite(ROOT, "uk").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "uk"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de").every((t) => t.site !== "uk"));
  assert.match(taskFile(ROOT, "uk07-flip9-not-sold") ?? "", /tasks-uk\/uk07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["uk01-x", "uk02-y"]), "uk");
  assert.equal(inferSuite(["ca01-x", "uk01-y"]), "ca,uk");
});

test("uk suite: English questions on samsung.com/uk, Nemotron-Personas-UK personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^uk\d{2}-/);
    assert.equal(t.site, "uk");
    assert.equal(t.lang, "en");
    assert.equal(t.persona.dataset, "nvidia/Nemotron-Personas-UK");
    assert.equal(t.persona.country, "United Kingdom");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.row_offset === t.persona.row_offset && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/uk\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/uk\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/gbr\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-uk\//);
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

test("UK pound notation: £ with thousands commas and .00 before the currency", () => {
  assert.deepEqual(extractNumbers("£1,319 instead of £1,859.00, £519 and £799, £219 now").map((h) => h.value), [1319, 1859, 519, 799, 219]);
  assert.deepEqual(extractNumbers("Version 1.125 und 4.8 Sterne").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
});

test("uk grader: negations, promotion vs list price, unpriced SKUs, trade-in range", () => {
  const colors = fact("uk01", "in_stock_512_colors");
  assert.equal(checkFact(colors, "With 512GB, Cream, Pink, Mint and Graphite are in stock.").pass, true);
  assert.equal(checkFact(colors, "Cream is not in stock, Pink is not, Mint is not, Graphite is not.").pass, false);
  const mint = fact("uk01", "mint_in_stock");
  assert.equal(checkFact(mint, "The 512GB Mint is in stock.").pass, true);
  assert.equal(checkFact(mint, "The 512GB Mint is out of stock.").pass, false);
  const promo = fact("uk05", "promo_price"), list = fact("uk05", "list_price");
  const right = "The A17 5G currently costs £219, down from its regular list price of £259.";
  assert.deepEqual([checkFact(promo, right).pass, checkFact(list, right).pass], [true, true]);
  const swapped = "The A17 5G currently costs £259, down from its regular list price of £219.";
  assert.deepEqual([checkFact(promo, swapped).pass, checkFact(list, swapped).pass], [false, false], "swapped prices fail");
  const stock = fact("uk05", "in_stock");
  assert.equal(checkFact(stock, "The Black 128GB is in stock.").pass, true);
  assert.equal(checkFact(stock, "The Black 128GB is not in stock.").pass, false);
  const navy = fact("uk03", "navy_512_unpriced");
  assert.equal(checkFact(navy, "The 512GB Awesome Navy is listed without a price.").pass, true);
  assert.equal(checkFact(navy, "The 512GB Awesome Navy is £799.").pass, false);
  const flip9 = fact("uk07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "The Flip9 costs £1,299.").pass, false);
  const max = fact("uk06", "max_credit"), min = fact("uk06", "min_credit");
  const range = "Samsung UK gives from £90 up to a maximum of £376 for the iPhone 15 Pro.";
  assert.deepEqual([checkFact(max, range).pass, checkFact(min, range).pass], [true, true]);
  const swappedRange = "Samsung UK gives from £376 up to a maximum of £90 for the iPhone 15 Pro.";
  assert.deepEqual([checkFact(max, swappedRange).pass, checkFact(min, swappedRange).pass], [false, false], "swapped range ends fail");
});

test("uk persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("uk01"))!;
  assert.equal(personaLocation(t), "Northumberland, North East");
  assert.match(personaSummary(t), /^99-year-old female, lives in Northumberland, North East \(United Kingdom\)\. /);
  assert.match(judgeSystem("uk"), /samsung\.com\/uk \(Samsung UK; prices in GBP including 20 % VAT\)\./);
  assert.match(judgeSystem("uk"), /persona lives in the United Kingdom/);
  assert.doesNotMatch(judgeSystem("uk"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nI'd like to order the Galaxy Z Flip8/);
});
