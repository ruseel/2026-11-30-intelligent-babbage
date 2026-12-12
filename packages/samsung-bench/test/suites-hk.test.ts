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
const tasks = loadTasks(ROOT + "tasks-hk");
const ref = json("./fixtures/reference-answers-hk.json");
const wrong = json("./fixtures/wrong-answers-hk.json");
const personas = new Map((json("../personas/authored-hk.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("hk is its own suite: tasks-hk/, not in all; ids hk* infer to hk", () => {
  assert.equal(loadSuite(ROOT, "hk").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "hk"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr,it").every((t) => t.site !== "hk"));
  assert.match(taskFile(ROOT, "hk07-flip9-not-sold") ?? "", /tasks-hk\/hk07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["hk01-x", "hk02-y"]), "hk");
  assert.equal(inferSuite(["nl01-x", "hk01-y"]), "nl,hk");
});

test("hk suite: Traditional Chinese questions on samsung.com/hk, authored Hong Kong personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^hk\d{2}-/);
    assert.equal(t.site, "hk");
    assert.equal(t.lang, "zh");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "香港");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/hk\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-hk\//);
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

test("Hong Kong dollar notation: HK$ and 港幣$ before the amount, commas as thousands separators", () => {
  assert.deepEqual(extractNumbers("HK$11,098、港幣$9,398、HK$2,498").map((h) => h.value), [11098, 9398, 2498]);
  assert.deepEqual(extractNumbers("HK$1,200").map((h) => h.value), [1200]);
});

test("hk grader: negations, out of stock, no invented prices", () => {
  const colors = fact("hk01", "in_stock_512_colors");
  assert.equal(checkFact(colors, "512GB 有現貨嘅只有櫻花粉。").pass, true);
  assert.equal(checkFact(colors, "櫻花粉有現貨。").pass, true);
  assert.equal(checkFact(colors, "櫻花粉冇現貨。").pass, false);
  const graphite = fact("hk01", "graphite_no_price");
  assert.equal(checkFact(graphite, "霧岩灰 512GB 沒有網上售價。").pass, true);
  assert.equal(checkFact(graphite, "霧岩灰 512GB 係 HK$11,098。").pass, false);
  const stock = fact("hk04", "cobalt_out_of_stock");
  assert.equal(checkFact(stock, "星暮紫 256GB 缺貨。").pass, true);
  assert.equal(checkFact(stock, "星暮紫 256GB 有現貨。").pass, false);
  const flip9 = fact("hk07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 喺香港未有發售。").pass, true);
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 係 HK$12,998。").pass, false);
  const tradein = fact("hk06", "no_device_quote");
  assert.equal(checkFact(tradein, "S21 嘅具體估價喺呢度唔知，要喺訂購流程先見到。").pass, true);
  assert.equal(checkFact(tradein, "S21 可以抵 HK$1,200。").pass, false);
});

test("hk judge: Traditional Chinese storefront wording", () => {
  assert.match(judgeSystem("hk"), /samsung\.com\/hk/);
  assert.match(judgeSystem("hk"), /HKD/);
  assert.match(judgeSystem("hk"), /no sales tax/);
  const t = tasks.find((x) => x.id.startsWith("hk01"))!;
  assert.match(buildJudgePrompt(t, ref[t.id]), /香港/);
  assert.equal(personaLocation(t), "沙田, 香港");
  assert.match(personaSummary(t), /19歲 女 大學生，居住在沙田（香港）。/);
});
