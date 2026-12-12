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
const tasks = loadTasks(ROOT + "tasks-tw");
const ref = json("./fixtures/reference-answers-tw.json");
const wrong = json("./fixtures/wrong-answers-tw.json");
const personas = new Map((json("../personas/authored-tw.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("tw is its own suite: tasks-tw/, not in all; ids tw* infer to tw", () => {
  assert.equal(loadSuite(ROOT, "tw").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "tw"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr,it").every((t) => t.site !== "tw"));
  assert.match(taskFile(ROOT, "tw07-flip9-not-sold") ?? "", /tasks-tw\/tw07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["tw01-x", "tw02-y"]), "tw");
  assert.equal(inferSuite(["nl01-x", "tw01-y"]), "nl,tw");
});

test("tw suite: Traditional Chinese questions on samsung.com/tw, authored Taiwan personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^tw\d{2}-/);
    assert.equal(t.site, "tw");
    assert.equal(t.lang, "zh");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "台灣");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/tw\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-tw\//);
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

test("New Taiwan dollar notation: NT$ and 台幣$ before the amount, commas as thousands separators", () => {
  assert.deepEqual(extractNumbers("NT$44,900、台幣$39,900、NT$11,490").map((h) => h.value), [44900, 39900, 11490]);
  assert.deepEqual(extractNumbers("NT$12,000").map((h) => h.value), [12000]);
});

test("tw grader: negations, pre-order, no invented prices", () => {
  const colors = fact("tw01", "in_stock_512_colors");
  assert.equal(checkFact(colors, "512GB 有現貨的顏色有櫻花粉、石墨灰、奶油白、薄荷綠。").pass, true);
  assert.equal(checkFact(colors, "512GB 有現貨的顏色有櫻花粉、石墨灰、奶油白。").pass, false);
  assert.equal(checkFact(colors, "薄荷綠沒有 256GB。").pass, false);
  const mint = fact("tw01", "mint_no_256");
  assert.equal(checkFact(mint, "薄荷綠沒有 256GB 這個容量。").pass, true);
  assert.equal(checkFact(mint, "薄荷綠 256GB 是 NT$38,900。").pass, false);
  const preorder = fact("tw02", "blue_preorder");
  assert.equal(checkFact(preorder, "漫遊藍 512GB 是預購，2027/01/08 起陸續出貨。").pass, true);
  assert.equal(checkFact(preorder, "漫遊藍 512GB 有現貨。").pass, false);
  const flip9 = fact("tw07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 在台灣沒有販售。").pass, true);
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 是 NT$44,900。").pass, false);
  const tradein = fact("tw06", "no_device_quote");
  assert.equal(checkFact(tradein, "S21 的具體估價在這裡不知道，要到訂購流程才知道。").pass, true);
  assert.equal(checkFact(tradein, "S21 可以折抵 NT$12,000。").pass, false);
});

test("tw judge: Traditional Chinese storefront wording", () => {
  assert.match(judgeSystem("tw"), /samsung\.com\/tw/);
  assert.match(judgeSystem("tw"), /TWD/);
  assert.match(judgeSystem("tw"), /5 % VAT/);
  const t = tasks.find((x) => x.id.startsWith("tw01"))!;
  assert.match(buildJudgePrompt(t, ref[t.id]), /台灣/);
  assert.equal(personaLocation(t), "台北, 台灣");
  assert.match(personaSummary(t), /19歲 女 大學生，居住在台北（台灣）。/);
});
