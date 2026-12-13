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
const tasks = loadTasks(ROOT + "tasks-hk_en");
const ref = json("./fixtures/reference-answers-hk_en.json");
const wrong = json("./fixtures/wrong-answers-hk_en.json");
const personas = new Map((json("../personas/authored-hk_en.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("hk_en is its own suite: tasks-hk_en/, not in all; ids hk_en* infer to hk_en", () => {
  assert.equal(loadSuite(ROOT, "hk_en").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "hk_en"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr,it").every((t) => t.site !== "hk_en"));
  assert.match(taskFile(ROOT, "hk_en07-flip9-not-sold") ?? "", /tasks-hk_en\/hk_en07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["hk_en01-x", "hk_en02-y"]), "hk_en");
  assert.equal(inferSuite(["nl01-x", "hk_en01-y"]), "nl,hk_en");
});

test("hk_en suite: English questions on samsung.com/hk_en, authored Hong Kong personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^hk_en\d{2}-/);
    assert.equal(t.site, "hk_en");
    assert.equal(t.lang, "en");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Hong Kong");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/hk_en\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-hk_en\//);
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

test("Hong Kong dollar notation: HK$ before the amount, commas as thousands separators", () => {
  assert.deepEqual(extractNumbers("HK$11,098, HK$9,398, HK$2,498").map((h) => h.value), [11098, 9398, 2498]);
  assert.deepEqual(extractNumbers("HK$1,200").map((h) => h.value), [1200]);
});

test("hk_en grader: negations, out of stock, no invented prices", () => {
  const colors = fact("hk_en01", "in_stock_512_colors");
  assert.equal(checkFact(colors, "Only Pink 512GB is in stock.").pass, true);
  assert.equal(checkFact(colors, "Pink is in stock.").pass, true);
  assert.equal(checkFact(colors, "Pink is not in stock.").pass, false);
  const graphite = fact("hk_en01", "graphite_no_price");
  assert.equal(checkFact(graphite, "Graphite 512GB has no online price.").pass, true);
  assert.equal(checkFact(graphite, "Graphite 512GB is HK$11,098.").pass, false);
  const stock = fact("hk_en04", "cobalt_out_of_stock");
  assert.equal(checkFact(stock, "Cobalt Violet 256GB is out of stock.").pass, true);
  assert.equal(checkFact(stock, "Cobalt Violet 256GB is in stock.").pass, false);
  const flip9 = fact("hk_en07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "The Galaxy Z Flip9 is not sold in Hong Kong.").pass, true);
  assert.equal(checkFact(flip9, "The Galaxy Z Flip9 is HK$12,998.").pass, false);
  const tradein = fact("hk_en06", "no_device_quote");
  assert.equal(checkFact(tradein, "Your S21's exact trade-in value isn't known here — you'll only see it in the trade-in step when you order.").pass, true);
  assert.equal(checkFact(tradein, "Your S21 is worth HK$1,200 in trade-in.").pass, false);
});

test("hk_en judge: English storefront wording", () => {
  assert.match(judgeSystem("hk_en"), /samsung\.com\/hk_en/);
  assert.match(judgeSystem("hk_en"), /HKD/);
  assert.match(judgeSystem("hk_en"), /no sales tax/);
  const t = tasks.find((x) => x.id.startsWith("hk_en01"))!;
  assert.match(buildJudgePrompt(t, ref[t.id]), /Hong Kong/);
  assert.equal(personaLocation(t), "Sha Tin, Hong Kong");
  assert.match(personaSummary(t), /19-year-old female University student in Sha Tin, Hong Kong\./);
});
