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
const tasks = loadTasks(ROOT + "tasks-ie");
const ref = json("./fixtures/reference-answers-ie.json");
const wrong = json("./fixtures/wrong-answers-ie.json");
const personas = new Map((json("../personas/authored-ie.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("ie is its own suite: tasks-ie/, not in all; ids ie* infer to ie", () => {
  assert.equal(loadSuite(ROOT, "ie").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "ie"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "ie"));
  assert.match(taskFile(ROOT, "ie07-flip9-not-sold") ?? "", /tasks-ie\/ie07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["ie01-x", "ie02-y"]), "ie");
  assert.equal(inferSuite(["de01-x", "ie01-y"]), "de,ie");
});

test("ie suite: English questions on shop.samsung.com/ie, authored Irish personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^ie\d{2}-/);
    assert.equal(t.site, "ie");
    assert.equal(t.lang, "en");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Ireland");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/shop\.samsung\.com\/ie\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-ie\//);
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

test("euro notation: € prefix, commas as thousands separators", () => {
  assert.deepEqual(extractNumbers("€1,339.00, €55.79 a month, €209").map((h) => h.value), [1339, 55.79, 209]);
  assert.deepEqual(extractNumbers("Save €100.00, was €309.00").map((h) => h.value), [100, 309]);
});

test("ie grader: cashback and after-cashback, Was/Save, trade-in maximum, no invented prices", () => {
  const cashback = fact("ie01", "cashback_230");
  assert.equal(checkFact(cashback, "There is €230 cashback on the Flip8.").pass, true);
  assert.equal(checkFact(cashback, "There is €180 cashback on the Flip8.").pass, false);
  const after = fact("ie01", "after_cashback_1109");
  assert.equal(checkFact(after, "After cashback the price is €1,109.").pass, true);
  assert.equal(checkFact(after, "After cashback the price is €1,339.").pass, false);
  const colors = fact("ie01", "colors_256");
  assert.equal(checkFact(colors, "The 256 GB colours are Mint, Cream, Graphite and Pink.").pass, true);
  assert.equal(checkFact(colors, "The 256 GB colours are Mint, Cream and Graphite.").pass, false, "Pink is a 256 GB colour too; min is 4");
  const months = fact("ie01", "installments_24");
  assert.equal(checkFact(months, "Pay over 24 months at 0% APR.").pass, true);
  assert.equal(checkFact(months, "Pay over 12 months at 0% APR.").pass, false);
  const out = fact("ie02", "all_colors_out");
  assert.equal(checkFact(out, "The S26+ 256 GB is out of stock in every colour.").pass, true);
  assert.equal(checkFact(out, "The S26+ 256 GB in Black is in stock.").pass, false);
  const was = fact("ie05", "was_309");
  assert.equal(checkFact(was, "It was €309 before the promotion.").pass, true);
  assert.equal(checkFact(was, "It was €209 before the promotion.").pass, false);
  const save = fact("ie05", "save_100");
  assert.equal(checkFact(save, "You save €100.").pass, true);
  const noCash = fact("ie05", "no_cashback");
  assert.equal(checkFact(noCash, "The A17 5G has no cashback.").pass, true);
  assert.equal(checkFact(noCash, "The A17 5G has €120 cashback.").pass, false);
  const upto = fact("ie06", "upto_462");
  assert.equal(checkFact(upto, "Trade-in gives up to €462 off.").pass, true);
  assert.equal(checkFact(upto, "Trade-in gives up to €516 off on the 256 GB.").pass, false);
  const quote = fact("ie06", "no_device_quote");
  assert.equal(checkFact(quote, "The exact trade-in amount for your old Galaxy S21 is not published online.").pass, true);
  assert.equal(checkFact(quote, "You will get €300 for your Galaxy S21.").pass, false);
  const flip9 = fact("ie07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "The Galaxy Z Flip9 costs €1,399.").pass, false);
  const found = fact("ie07", "not_found");
  assert.equal(checkFact(found, "The Galaxy Z Flip9 is not sold in Ireland.").pass, true);
  assert.equal(checkFact(found, "The Galaxy Z Flip9 costs €1,399.").pass, false);
});

test("ie persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("ie05"))!;
  assert.equal(personaLocation(t), "Waterford, County Waterford");
  assert.match(personaSummary(t), /^52-year-old male administrative assistant in Waterford, County Waterford\. /);
  assert.match(judgeSystem("ie"), /shop\.samsung\.com\/ie \(Samsung Ireland; prices in EUR including 23 % VAT\)\./);
  assert.match(judgeSystem("ie"), /persona lives in Ireland/);
  assert.doesNotMatch(judgeSystem("ie"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nI'm looking for a simple, cheap phone/);
});
