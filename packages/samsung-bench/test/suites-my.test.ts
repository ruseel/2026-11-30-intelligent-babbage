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
const tasks = loadTasks(ROOT + "tasks-my");
const ref = json("./fixtures/reference-answers-my.json");
const wrong = json("./fixtures/wrong-answers-my.json");
const personas = new Map((json("../personas/authored-my.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("my is its own suite: tasks-my/, not in all; ids my* infer to my", () => {
  assert.equal(loadSuite(ROOT, "my").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "my"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "my"));
  assert.match(taskFile(ROOT, "my07-flip9-not-sold") ?? "", /tasks-my\/my07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["my01-x", "my02-y"]), "my");
  assert.equal(inferSuite(["tr01-x", "my01-y"]), "tr,my");
});

test("my suite: English questions on samsung.com/my, authored Malaysian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^my\d{2}-/);
    assert.equal(t.site, "my");
    assert.equal(t.lang, "en");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Malaysia");
    assert.equal(t.persona.row_offset, undefined, "authored personas carry no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/my\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/my\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/mys\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-my\//);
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

test("Malaysian ringgit notation: RM prefix with comma thousands", () => {
  assert.deepEqual(extractNumbers("RM 6,199 MYR, RM 5,699, RM 3,145, RM 2,899").map((h) => h.value), [6199, 5699, 3145, 2899]);
  assert.deepEqual(extractNumbers("Version 1.125 and 4.8 stars").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
});

test("my grader: negations, out of stock vs in stock, no invented prices", () => {
  const colors = fact("my01", "colors_256_priced");
  assert.equal(checkFact(colors, "The 256 GB colours with a price are Graphite and Cream.").pass, true);
  assert.equal(checkFact(colors, "No 256 GB colour has a price.").pass, false, "Graphite and Cream 256 GB have a price; min is 2");
  assert.equal(checkFact(colors, "Mint 256 GB is not priced.").pass, false);
  const oos = fact("my04", "white_out_of_stock");
  assert.equal(checkFact(oos, "The White 512 GB is out of stock.").pass, true);
  assert.equal(checkFact(oos, "The White 512 GB is in stock.").pass, false);
  const price512 = fact("my03", "price_512"), price256 = fact("my03", "price_256_12gb");
  const right = "The Navy 512 GB is RM 3,199 and in stock; the 256 GB 12 GB is RM 2,799.";
  assert.deepEqual([checkFact(price512, right).pass, checkFact(price256, right).pass], [true, true]);
  const swapped = "The Navy 512 GB is RM 2,799 and in stock; the 256 GB 12 GB is RM 3,199.";
  assert.deepEqual([checkFact(price512, swapped).pass, checkFact(price256, swapped).pass], [false, false], "swapped prices fail");
  const stock = fact("my03", "in_stock");
  assert.equal(checkFact(stock, "The Navy 512 GB is in stock.").pass, true);
  assert.equal(checkFact(stock, "The Navy 512 GB is not in stock.").pass, false);
  const promo = fact("my01", "promo_512_mint");
  assert.equal(checkFact(promo, "The Mint 512 GB promotion price is RM 5,699.").pass, true);
  assert.equal(checkFact(promo, "The Mint 512 GB promotion price is RM 6,199.").pass, false, "RM 6,199 is the list price, not the promo");
  const noPrice = fact("my01", "mint256_no_price");
  assert.equal(checkFact(noPrice, "The Mint 256 GB has no online price.").pass, true);
  assert.equal(checkFact(noPrice, "The Mint 256 GB is RM 5,399.").pass, false);
  const a17 = fact("my05", "no_offer");
  assert.equal(checkFact(a17, "The A17 5G Blue 128 GB has no online price.").pass, true);
  assert.equal(checkFact(a17, "The A17 5G Blue 128 GB is RM 899.").pass, false);
  const flip9 = fact("my07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "The Flip9 is RM 6,499.").pass, false);
  const tradein = fact("my06", "no_invented_s21_value");
  assert.equal(checkFact(tradein, "Samsung will give you RM 500 trade-in for your Galaxy S21.").pass, false);
});

test("my persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("my05"))!;
  assert.equal(personaLocation(t), "Kota Kinabalu, Sabah");
  assert.match(personaSummary(t), /^24-year-old female university student in Kota Kinabalu, Sabah\. /);
  assert.match(judgeSystem("my"), /samsung\.com\/my \(Samsung Malaysia; prices in MYR, no separable tax\)\./);
  assert.match(judgeSystem("my"), /the persona lives in Malaysia/);
  assert.doesNotMatch(judgeSystem("my"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nI'm looking for a simple, affordable phone/);
});
