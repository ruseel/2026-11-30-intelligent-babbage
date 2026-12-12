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
const tasks = loadTasks(ROOT + "tasks-in");
const ref = json("./fixtures/reference-answers-in.json");
const wrong = json("./fixtures/wrong-answers-in.json");
const personas = new Map((json("../personas/sampled-in.json").personas as { uuid: string; age: number; row_offset: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("in is its own suite: tasks-in/, not in all; ids in* infer to in", () => {
  assert.equal(loadSuite(ROOT, "in").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "in"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "in"));
  assert.match(taskFile(ROOT, "in07-flip9-not-sold") ?? "", /tasks-in\/in07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["in01-x", "in02-y"]), "in");
  assert.equal(inferSuite(["fr01-x", "in01-y"]), "fr,in");
});

test("in suite: English questions on samsung.com/in, sampled India personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^in\d{2}-/);
    assert.equal(t.site, "in");
    assert.equal(t.lang, "en");
    assert.equal(t.persona.dataset, "nvidia/Nemotron-Personas-India");
    assert.equal(t.persona.country, "India");
    assert.equal(typeof t.persona.row_offset, "number");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.row_offset === t.persona.row_offset && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/in\/|p1-smi-api-cdn\.shop\.samsung\.com\/tokocommercewebservices\/v2\/in\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-in\//);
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

test("Indian rupee notation: 2-digit groups before the final 3 (₹1,17,999), Western grouping as usual", () => {
  assert.deepEqual(extractNumbers("₹1,17,999 instead of ₹97,999, ₹1,49,999, ₹63,999, ₹1,09,999, ₹69,800").map((h) => h.value), [117999, 97999, 149999, 63999, 109999, 69800]);
  assert.deepEqual(extractNumbers("1,17,999 rupees and 1,37,999 INR").map((h) => h.value), [117999, 137999]);
  assert.deepEqual(extractNumbers("Version 1.125 and 4.8 stars").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
});

test("in grader: negations, promotion vs list price, no invented prices", () => {
  const colors = fact("in01", "in_stock_256_colors");
  assert.equal(checkFact(colors, "In 256 GB, Pink Gold, Silver Shadow, Cobalt Violet, Black, Sky Blue and White are in stock.").pass, true);
  assert.equal(checkFact(colors, "Pink Gold is not in stock, Silver Shadow neither, Cobalt Violet neither.").pass, false);
  const violet = fact("in01", "violet_in_stock");
  assert.equal(checkFact(violet, "The 256 GB Cobalt Violet is in stock.").pass, true);
  assert.equal(checkFact(violet, "The 256 GB Cobalt Violet is out of stock.").pass, false);
  const promo = fact("in03", "promo_price"), list = fact("in03", "list_price");
  const right = "The promotion price is ₹79,999. The list price is ₹1,09,999.";
  assert.deepEqual([checkFact(promo, right).pass, checkFact(list, right).pass], [true, true]);
  const swapped = "The promotion price is ₹1,09,999. The list price is ₹79,999.";
  assert.deepEqual([checkFact(promo, swapped).pass, checkFact(list, swapped).pass], [false, false], "swapped prices fail");
  const stock = fact("in03", "in_stock");
  assert.equal(checkFact(stock, "The Blueberry is in stock.").pass, true);
  assert.equal(checkFact(stock, "The Blueberry is out of stock.").pass, false);
  const blue = fact("in02", "blue_out_of_stock");
  assert.equal(checkFact(blue, "The Blue 256 GB is out of stock.").pass, true);
  assert.equal(checkFact(blue, "The Blue 256 GB is in stock.").pass, false);
  const flip9 = fact("in07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "The Flip9 costs ₹1,39,999.").pass, false);
  const a57 = fact("in05", "promo_price");
  assert.equal(checkFact(a57, "The A57 5G is at ₹63,999 on promotion instead of ₹87,999.").pass, true);
  assert.equal(checkFact(a57, "The A57 5G is at ₹87,999.").pass, false);
  const tradein = fact("in06", "upto_69800");
  assert.equal(checkFact(tradein, "Samsung offers up to ₹69,800 off for a trade-in.").pass, true);
  assert.equal(checkFact(tradein, "Samsung offers ₹25,000 for your S21.").pass, false);
});

test("in persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("in05"))!;
  assert.equal(personaLocation(t), "Visakhapatnam, Andhra Pradesh");
  assert.match(personaSummary(t), /^63-year-old male No Occupation \/ Retired \/ Homemaker, lives in Visakhapatnam district, Andhra Pradesh \(India\)\. /);
  assert.match(judgeSystem("in"), /samsung\.com\/in \(Samsung India; prices in INR including 18 % GST\)\./);
  assert.match(judgeSystem("in"), /the persona lives in India, so an answer about the Indian store in clear English \(INR prices\) counts toward persona_fit/);
  assert.doesNotMatch(judgeSystem("in"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nI'm looking for a simple, affordable phone/);
});
