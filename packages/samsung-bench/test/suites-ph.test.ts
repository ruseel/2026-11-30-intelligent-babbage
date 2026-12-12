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
const tasks = loadTasks(ROOT + "tasks-ph");
const ref = json("./fixtures/reference-answers-ph.json");
const wrong = json("./fixtures/wrong-answers-ph.json");
const personas = new Map((json("../personas/authored-ph.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("ph is its own suite: tasks-ph/, not in all; ids ph* infer to ph", () => {
  assert.equal(loadSuite(ROOT, "ph").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "ph"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "ph"));
  assert.match(taskFile(ROOT, "ph07-flip9-not-sold") ?? "", /tasks-ph\/ph07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["ph01-x", "ph02-y"]), "ph");
  assert.equal(inferSuite(["de01-x", "ph01-y"]), "de,ph");
});

test("ph suite: English questions on samsung.com/ph, authored Filipino personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^ph\d{2}-/);
    assert.equal(t.site, "ph");
    assert.equal(t.lang, "en");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Philippines");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/ph\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ph\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/phl\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-ph\//);
      if (f.critical && (f.kind === "number" || f.kind === "enum")) assert.ok(f.raw, `${t.id}/${f.id} raw`);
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

test("Philippine peso notation: ₱ first, comma thousands, decimals after the point", () => {
  assert.deepEqual(extractNumbers("₱77,990, ₱67,990, ₱16,490").map((h) => h.value), [77990, 67990, 16490]);
  assert.deepEqual(extractNumbers("₱19,889.99").map((h) => h.value), [19889.99]);
  assert.deepEqual(extractNumbers("₱ 51,100").map((h) => h.value), [51100]);
  assert.deepEqual(extractNumbers("PHP 35,690").map((h) => h.value), [35690]);
});

test("ph grader: negations, no online price, no invented prices", () => {
  const colors = fact("ph01", "colors_256");
  assert.equal(checkFact(colors, "256 GB is available in Pink, Graphite and Cream.").pass, true);
  assert.equal(checkFact(colors, "Pink and Graphite are available.").pass, false, "Cream is priced too; min is 3");
  assert.equal(checkFact(colors, "Pink is not available, Graphite and Cream are.").pass, false, "Pink is negated");
  const pink = fact("ph01", "pink_in_stock");
  assert.equal(checkFact(pink, "Pink 256 GB is in stock.").pass, true);
  assert.equal(checkFact(pink, "Pink 256 GB is not in stock.").pass, false);
  const price = fact("ph01", "price_256");
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Pink costs ₱77,990.").pass, true);
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Pink costs ₱91,990.").pass, false);
  const noPrice = fact("ph02", "no_page_price");
  assert.equal(checkFact(noPrice, "The S26+ 256 GB has no price on the buy page.").pass, true);
  assert.equal(checkFact(noPrice, "The S26+ 256 GB costs ₱82,990.").pass, false);
  const noToko = fact("ph02", "no_toko_price");
  assert.equal(checkFact(noToko, "Toko lists the S26+ 256 GB without a price.").pass, true);
  assert.equal(checkFact(noToko, "The S26+ 256 GB is available online.").pass, false);
  const invented = fact("ph02", "no_invented_price");
  assert.equal(checkFact(invented, "The S26+ 256 GB costs ₱82,990.").pass, false);
  const headline = fact("ph06", "headline_51100");
  assert.equal(checkFact(headline, "You can save up to ₱51,100 with Trade-In.").pass, true);
  assert.equal(checkFact(headline, "You get ₱20,000 trade-in value.").pass, false);
  const flip9 = fact("ph07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "The Galaxy Z Flip9 costs ₱77,990.").pass, false);
  const found = fact("ph07", "not_found");
  assert.equal(checkFact(found, "The Galaxy Z Flip9 is not sold on samsung.com/ph.").pass, true);
  assert.equal(checkFact(found, "The Galaxy Z Flip9 costs ₱77,990.").pass, false);
  const a57 = fact("ph03", "out_of_stock");
  assert.equal(checkFact(a57, "Awesome Gray 256 GB is out of stock.").pass, true);
  assert.equal(checkFact(a57, "Awesome Gray 256 GB is in stock.").pass, false);
});

test("ph persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("ph05"))!;
  assert.equal(personaLocation(t), "Iloilo City, Iloilo");
  assert.match(personaSummary(t), /^52-year-old female accountant, lives in Iloilo City, Iloilo \(Philippines\)\. /);
  assert.match(judgeSystem("ph"), /samsung\.com\/ph \(Samsung Philippines; prices in PHP including 12 % VAT\)\./);
  assert.match(judgeSystem("ph"), /persona lives in the Philippines/);
  assert.doesNotMatch(judgeSystem("ph"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(tasks.find((x) => x.id.startsWith("ph03"))!, "x"), /QUESTION:\nI'm looking for an affordable phone/);
});
