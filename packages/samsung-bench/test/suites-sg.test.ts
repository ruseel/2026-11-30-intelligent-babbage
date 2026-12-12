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
const tasks = loadTasks(ROOT + "tasks-sg");
const ref = json("./fixtures/reference-answers-sg.json");
const wrong = json("./fixtures/wrong-answers-sg.json");
const personas = new Map((json("../personas/sampled-sg.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("sg is its own suite: tasks-sg/, not in all; ids sg* infer to sg", () => {
  assert.equal(loadSuite(ROOT, "sg").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "sg"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "sg"));
  assert.match(taskFile(ROOT, "sg07-flip9-not-sold") ?? "", /tasks-sg\/sg07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["sg01-x", "sg02-y"]), "sg");
  assert.equal(inferSuite(["tr01-x", "sg01-y"]), "tr,sg");
});

test("sg suite: English questions on samsung.com/sg, sampled Singapore personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^sg\d{2}-/);
    assert.equal(t.site, "sg");
    assert.equal(t.lang, "en");
    assert.equal(t.persona.dataset, "nvidia/Nemotron-Personas-Singapore");
    assert.equal(t.persona.country, "Singapore");
    assert.equal(typeof t.persona.row_offset, "number", "sampled personas carry a row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/sg\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/sg\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/sgp\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-sg\//);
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

test("Singapore dollar notation: comma thousands and cents before the currency", () => {
  assert.deepEqual(extractNumbers("$1,678 SGD, $1,017.99, $768, $679").map((h) => h.value), [1678, 1017.99, 768, 679]);
  assert.deepEqual(extractNumbers("Version 1.125 and 4.8 stars").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
});

test("sg grader: negations, out of stock vs in stock, no invented prices", () => {
  const colors = fact("sg01", "colors_256_priced");
  assert.equal(checkFact(colors, "The 256 GB colours with a price are Mint, Graphite and Cream.").pass, true);
  assert.equal(checkFact(colors, "No 256 GB colour has a price.").pass, false, "Mint 256 GB has a price; min is 3");
  assert.equal(checkFact(colors, "Mint 256 GB is not priced.").pass, false);
  const oos = fact("sg01", "mint_out_of_stock");
  assert.equal(checkFact(oos, "The Mint 256 GB is out of stock.").pass, true);
  assert.equal(checkFact(oos, "The Mint 256 GB is in stock.").pass, false);
  const price256 = fact("sg03", "price_256"), price128 = fact("sg03", "price_128");
  const right = "The Navy 256 GB is $768 and in stock; the 128 GB is $678.";
  assert.deepEqual([checkFact(price256, right).pass, checkFact(price128, right).pass], [true, true]);
  const swapped = "The Navy 256 GB is $678 and in stock; the 128 GB is $768.";
  assert.deepEqual([checkFact(price256, swapped).pass, checkFact(price128, swapped).pass], [false, false], "swapped prices fail");
  const stock = fact("sg03", "in_stock");
  assert.equal(checkFact(stock, "The Navy 256 GB is in stock.").pass, true);
  assert.equal(checkFact(stock, "The Navy 256 GB is not in stock.").pass, false);
  const noPrice = fact("sg01", "pink_no_price");
  assert.equal(checkFact(noPrice, "The Pink 256 GB has no online price.").pass, true);
  assert.equal(checkFact(noPrice, "The Pink 256 GB is $1,678.").pass, false);
  const flip9 = fact("sg07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "The Flip9 is $1,899.").pass, false);
  const a17 = fact("sg05", "price_128_blue");
  assert.equal(checkFact(a17, "The Blue 128 GB is $428.").pass, true);
  assert.equal(checkFact(a17, "The Blue 128 GB is $328.").pass, false, "the $328 code is a different, non-saleable Blue SKU");
});

test("sg persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("sg05"))!;
  assert.equal(personaLocation(t), "Sengkang, Singapore");
  assert.match(personaSummary(t), /^43-year-old female Homemaker in Sengkang, Singapore\. /);
  assert.match(judgeSystem("sg"), /samsung\.com\/sg \(Samsung Singapore; prices in SGD including 9 % GST\)\./);
  assert.match(judgeSystem("sg"), /the persona lives in Singapore/);
  assert.doesNotMatch(judgeSystem("sg"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nI'm looking for a simple, affordable phone/);
});
