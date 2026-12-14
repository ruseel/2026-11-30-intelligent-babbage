import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkFact, extractNumbers, gradeFacts } from "../src/checks.ts";
import { inferSuite } from "../src/gradeRun.ts";
import { buildJudgePrompt, judgeSystem } from "../src/judge.ts";
import { loadSuite, loadTasks, personaLocation, personaSummary, taskFile } from "../src/tasks.ts";

const ROOT = new URL("..", import.meta.url).pathname;
const now = new Date("2026-12-14T00:00:00Z");
const json = (rel: string) => JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8"));
const tasks = loadTasks(ROOT + "tasks-nz");
const ref = json("./fixtures/reference-answers-nz.json");
const wrong = json("./fixtures/wrong-answers-nz.json");
const personas = new Map((json("../personas/authored-nz.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("nz is its own suite: tasks-nz/, not in all; ids nz* infer to nz", () => {
  assert.equal(loadSuite(ROOT, "nz").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "nz"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "nz"));
  assert.match(taskFile(ROOT, "nz07-flip9-not-sold") ?? "", /tasks-nz\/nz07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["nz01-x", "nz02-y"]), "nz");
  assert.equal(inferSuite(["id01-x", "nz01-y"]), "id,nz");
});

test("nz suite: English questions on samsung.com/nz, authored New Zealand personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^nz\d{2}-/);
    assert.equal(t.site, "nz");
    assert.equal(t.lang, "en");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "New Zealand");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/nz\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/nz\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/nzl\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-nz\//);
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

test("New Zealand dollar notation: $2,299 and 2,299 NZD both parse", () => {
  assert.deepEqual(extractNumbers("$2,299 and $1,959").map((h) => h.value), [2299, 1959]);
  assert.deepEqual(extractNumbers("price 1,199 NZD").map((h) => h.value), [1199]);
  assert.deepEqual(extractNumbers("256 GB and 512 GB").map((h) => h.value), [256, 512], "storage sizes are numbers too, as in other suites");
});

test("nz grader: negations, no online price, page-only promo, no invented prices", () => {
  const colors = fact("nz01", "colors_256");
  assert.equal(checkFact(colors, "The 256 GB colours are Mint, Pink, Graphite and Cream").pass, true);
  assert.equal(checkFact(colors, "Mint and Pink").pass, false, "Graphite and Cream are priced too; min is 4");
  const promo = fact("nz01", "promo_256_mint");
  assert.equal(checkFact(promo, "The Mint 256 GB is on promotion for $1,959 NZD").pass, true);
  assert.equal(checkFact(promo, "The Mint 256 GB promotion price is $1,859 NZD").pass, false);
  const pg = fact("nz02", "pink_gold_no_price");
  assert.equal(checkFact(pg, "The Pink Gold 256 GB has no online price").pass, true);
  assert.equal(checkFact(pg, "The Pink Gold 256 GB is $1,999 NZD").pass, false);
  const navy = fact("nz03", "in_stock_navy");
  assert.equal(checkFact(navy, "The Awesome Navy 256 GB is $1,199 NZD and in stock").pass, true);
  assert.equal(checkFact(navy, "The Awesome Navy 256 GB is out of stock").pass, false);
  const a57colors = fact("nz03", "colors_256_priced");
  assert.equal(checkFact(a57colors, "Awesome Navy is the only 256 GB colour with a price").pass, true);
  const offer = fact("nz05", "a17_5g_offer");
  assert.equal(checkFact(offer, "The Galaxy A17 5G Black 128 GB is $529 NZD").pass, true);
  assert.equal(checkFact(offer, "The Galaxy A17 5G Black 128 GB is $499 NZD").pass, false);
  const tradein = fact("nz06", "upto_1130");
  assert.equal(checkFact(tradein, "Trade-in of up to $1,130 with a Flip8 purchase").pass, true);
  assert.equal(checkFact(tradein, "Trade-in of up to $870 with a Flip8 purchase").pass, false);
  const quote = fact("nz06", "no_device_quote");
  assert.equal(checkFact(quote, "The exact amount for your S21 is not known here; it only appears during checkout").pass, true);
  assert.equal(checkFact(quote, "The exact amount for your S21 is $250").pass, false);
  const invented = fact("nz06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "For your Galaxy S21 Samsung will give you $250").pass, false);
  const flip9 = fact("nz07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "The Galaxy Z Flip9 is $2,499 NZD").pass, false);
  const found = fact("nz07", "not_found");
  assert.equal(checkFact(found, "The Galaxy Z Flip9 is not sold by Samsung New Zealand").pass, true);
  assert.equal(checkFact(found, "The Galaxy Z Flip9 is $2,499 NZD").pass, false);
});

test("nz persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("nz03"))!;
  assert.equal(personaLocation(t), "Christchurch, Canterbury");
  assert.match(personaSummary(t), /^31-year-old female bank worker, lives in Christchurch, Canterbury \(New Zealand\)\. /);
  assert.match(judgeSystem("nz"), /samsung\.com\/nz \(Samsung New Zealand; prices in NZD including 15 % GST\)\./);
  assert.match(judgeSystem("nz"), /in English: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("nz"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nHow much is the Galaxy A57 5G/);
});
