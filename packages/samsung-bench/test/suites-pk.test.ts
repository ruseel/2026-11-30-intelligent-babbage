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
const tasks = loadTasks(ROOT + "tasks-pk");
const ref = json("./fixtures/reference-answers-pk.json");
const wrong = json("./fixtures/wrong-answers-pk.json");
const personas = new Map((json("../personas/authored-pk.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("pk is its own suite: tasks-pk/, not in all; ids pk* infer to pk", () => {
  assert.equal(loadSuite(ROOT, "pk").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "pk"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "pk"));
  assert.match(taskFile(ROOT, "pk07-flip9-not-sold") ?? "", /tasks-pk\/pk07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["pk01-x", "pk02-y"]), "pk");
  assert.equal(inferSuite(["de01-x", "pk01-y"]), "de,pk");
});

test("pk suite: English questions on samsung.com/pk, authored English personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^pk\d{2}-/);
    assert.equal(t.site, "pk");
    assert.equal(t.lang, "en");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Pakistan");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/pk\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/pk\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/pak\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-pk\//);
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

test("Pakistani rupee notation: Rs. prefix and comma thousands", () => {
  assert.deepEqual(extractNumbers("Rs. 182,999, PKR 333,999, Rs. 153,999").map((h) => h.value), [182999, 333999, 153999]);
  assert.deepEqual(extractNumbers("Rs. 249,500").map((h) => h.value), [249500], "a .500 price stays a whole number of rupees");
  assert.deepEqual(extractNumbers("104999").map((h) => h.value), [104999], "plain digits: the general pattern reads them");
});

test("pk grader: negations, no online price, no invented prices, no trade-in quote", () => {
  const colors = fact("pk04", "colors_256");
  assert.equal(checkFact(colors, "256GB comes in Blueberry, Graphite and Pistachio.").pass, true);
  assert.equal(checkFact(colors, "Blueberry and Graphite are priced.").pass, false, "Pistachio is priced too; min is 3");
  assert.equal(checkFact(colors, "Blueberry is out of stock, Graphite and Pistachio are priced.").pass, false, "Blueberry is negated by 'out of stock'");
  const stock = fact("pk03", "in_stock");
  assert.equal(checkFact(stock, "Light Blue 256GB is in stock.").pass, true);
  assert.equal(checkFact(stock, "Light Blue 256GB is not in stock.").pass, false);
  const price = fact("pk03", "price_256_8");
  assert.equal(checkFact(price, "Galaxy A57 5G 256GB Light Blue Rs. 182,999.").pass, true);
  assert.equal(checkFact(price, "Galaxy A57 5G 256GB Light Blue Rs. 199,999.").pass, false);
  const promo = fact("pk03", "promo_256_8");
  assert.equal(checkFact(promo, "The current promotion price is Rs. 153,999.").pass, true);
  assert.equal(checkFact(promo, "The current promotion price is Rs. 182,999.").pass, false);
  const noPrice = fact("pk02", "no_page_price");
  assert.equal(checkFact(noPrice, "Pink Gold 256GB has no price on the buy page.").pass, true);
  assert.equal(checkFact(noPrice, "Pink Gold 256GB costs Rs. 333,999.").pass, false);
  const archived = fact("pk02", "toko_archived");
  assert.equal(checkFact(archived, "Pink Gold 256GB is listed as ARCHIVED, so it is not orderable online.").pass, true);
  assert.equal(checkFact(archived, "Pink Gold 256GB is in stock.").pass, false);
  const invented = fact("pk02", "no_invented_price");
  assert.equal(checkFact(invented, "Pink Gold 256GB costs Rs. 333,999.").pass, false);
  const quote = fact("pk06", "no_device_quote");
  assert.equal(checkFact(quote, "The GPV sku-devices endpoint answers 404, so there is no per-device quote.").pass, true);
  assert.equal(checkFact(quote, "Your S21 is worth Rs. 85,000 in trade-in.").pass, false);
  const flip9 = fact("pk07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 Rs. 449,999.").pass, false);
  const found = fact("pk07", "not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9 is not sold in Pakistan at all.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 Rs. 449,999.").pass, false);
  const out = fact("pk04", "out_of_stock");
  assert.equal(checkFact(out, "S26 FE 256GB comes in Blueberry, Graphite and Pistachio, and all three colours are out of stock.").pass, true);
});

test("pk persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("pk05"))!;
  assert.equal(personaLocation(t), "Faisalabad, Punjab");
  assert.match(personaSummary(t), /^31-year-old female university lecturer in Faisalabad, Punjab\. /);
  assert.match(judgeSystem("pk"), /samsung\.com\/pk \(Samsung Pakistan; prices in PKR including 17 % GST\)\./);
  assert.match(judgeSystem("pk"), /may be in English: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("pk"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nI want the Galaxy A57 5G in Navy/);
});
