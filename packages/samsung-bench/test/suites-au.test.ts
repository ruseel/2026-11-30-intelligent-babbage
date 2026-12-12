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
const tasks = loadTasks(ROOT + "tasks-au");
const ref = json("./fixtures/reference-answers-au.json");
const wrong = json("./fixtures/wrong-answers-au.json");
const personas = new Map((json("../personas/authored-au.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("au is its own suite: tasks-au/, not in all; ids au* infer to au", () => {
  assert.equal(loadSuite(ROOT, "au").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "au"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "au"));
  assert.match(taskFile(ROOT, "au07-flip9-not-sold") ?? "", /tasks-au\/au07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["au01-x", "au02-y"]), "au");
  assert.equal(inferSuite(["it01-x", "au01-y"]), "it,au");
});

test("au suite: English questions on samsung.com/au, authored Australian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^au\d{2}-/);
    assert.equal(t.site, "au");
    assert.equal(t.lang, "en");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Australia");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/au\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/au\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/aus\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-au\//);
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

test("Australian dollar notation: comma thousands before the currency", () => {
  assert.deepEqual(extractNumbers("$1,949 AUD, $1,299, $699, $870").map((h) => h.value), [1949, 1299, 699, 870]);
  assert.deepEqual(extractNumbers("Version 1.125 and 4.8 stars").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
});

test("au grader: negations, promotion vs list price, no invented prices", () => {
  const colors = fact("au01", "colors_256_priced");
  assert.equal(checkFact(colors, "Of the 256 GB colours, only Mint has a price.").pass, true);
  assert.equal(checkFact(colors, "No 256 GB colour has a price.").pass, false, "Mint 256 GB has a price; min is 1");
  assert.equal(checkFact(colors, "Mint 256 GB is not priced.").pass, false);
  const low = fact("au01", "low_stock_mint");
  assert.equal(checkFact(low, "The Mint 256 GB is low in stock.").pass, true);
  assert.equal(checkFact(low, "The Mint 256 GB is in stock.").pass, false);
  const promo = fact("au03", "promo_price"), list = fact("au03", "list_price");
  const right = "Currently $699 on promotion, instead of the $849 list price.";
  assert.deepEqual([checkFact(promo, right).pass, checkFact(list, right).pass], [true, true]);
  const swapped = "Currently $849 on promotion, instead of the $699 list price.";
  assert.deepEqual([checkFact(promo, swapped).pass, checkFact(list, swapped).pass], [false, false], "swapped prices fail");
  const stock = fact("au03", "in_stock");
  assert.equal(checkFact(stock, "The A57 is in stock.").pass, true);
  assert.equal(checkFact(stock, "The A57 is not in stock.").pass, false);
  const noPrice = fact("au02", "no_price_256_pistachio");
  assert.equal(checkFact(noPrice, "The Pistachio 256 GB has no online price.").pass, true);
  assert.equal(checkFact(noPrice, "The Pistachio 256 GB is $1,299.").pass, false);
  const flip9 = fact("au07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "The Flip9 is $1,899.").pass, false);
  const a17 = fact("au05", "no_offer");
  assert.equal(checkFact(a17, "The A17 5G has no online price.").pass, true);
  assert.equal(checkFact(a17, "The A17 5G is $499.").pass, false);
});

test("au persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("au05"))!;
  assert.equal(personaLocation(t), "Adelaide, South Australia");
  assert.match(personaSummary(t), /^45-year-old female administration officer, lives in Adelaide, South Australia \(Australia\)\. /);
  assert.match(judgeSystem("au"), /samsung\.com\/au \(Samsung Australia; prices in AUD including 10 % GST\)\./);
  assert.match(judgeSystem("au"), /the persona lives in Australia/);
  assert.doesNotMatch(judgeSystem("au"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nI'm looking for a simple, affordable phone/);
});
