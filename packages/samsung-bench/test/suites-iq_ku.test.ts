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
const tasks = loadTasks(ROOT + "tasks-iq_ku");
const ref = json("./fixtures/reference-answers-iq_ku.json");
const wrong = json("./fixtures/wrong-answers-iq_ku.json");
const personas = new Map((json("../personas/authored-iq_ku.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("iq_ku is its own suite: tasks-iq_ku/, not in all; ids iq_ku* infer to iq_ku", () => {
  assert.equal(loadSuite(ROOT, "iq_ku").length, 7);
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "iq_ku"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "iq_ku"));
  assert.match(taskFile(ROOT, "iq_ku07-flip9-not-sold") ?? "", /tasks-iq_ku\/iq_ku07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["iq_ku01-x", "iq_ku02-y"]), "iq_ku");
  assert.equal(inferSuite(["de01-x", "iq_ku01-y"]), "de,iq_ku");
});

test("iq_ku suite: Kurdish questions on samsung.com/iq_ku, authored Kurdish personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^iq_ku\d{2}-/);
    assert.equal(t.site, "iq_ku");
    assert.equal(t.lang, "ku");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "عێراق");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/iq_ku\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/iq_ku\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/irq\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-iq_ku\//);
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

test("Iraqi dinar notation: Kurdish د.ع and دینار, comma-grouped digits", () => {
  assert.deepEqual(extractNumbers("1,885,000 د.ع، 2,220,000 د.ع، 1,230,000 د.ع").map((h) => h.value), [1885000, 2220000, 1230000]);
  assert.deepEqual(extractNumbers("IQD 1,570,000").map((h) => h.value), [1570000], "IQD prefix reads too");
  assert.deepEqual(extractNumbers("1885000").map((h) => h.value), [1885000], "plain digits: the general pattern reads them");
});

test("iq_ku grader: negations, no online price, no invented prices, no trade-in quote", () => {
  const colors = fact("iq_ku04", "colours_256");
  assert.equal(checkFact(colors, "256GB بە ڕەنگی Blueberry، Graphite و Pistachio دێت.").pass, true);
  assert.equal(checkFact(colors, "Blueberry و Graphite تەنها.").pass, false, "Pistachio is missing; min is 3");
  const stock = fact("iq_ku03", "black_out_of_stock");
  assert.equal(checkFact(stock, "ڕەنگی ڕەش 256 GB لە کۆگا نەماوە.").pass, true);
  assert.equal(checkFact(stock, "ڕەنگی ڕەش 256 GB لە کۆگادا هەیە.").pass, false);
  const price = fact("iq_ku03", "price_256");
  assert.equal(checkFact(price, "Galaxy S26 256 GB ڕەنگی ڕەش نرخەکەی 1,885,000 د.ع.").pass, true);
  assert.equal(checkFact(price, "Galaxy S26 256 GB ڕەنگی ڕەش نرخەکەی 1,750,000 د.ع.").pass, false);
  const noPrice = fact("iq_ku02", "no_page_price");
  assert.equal(checkFact(noPrice, "وەنەوشەیی کۆباڵتی 256 GB نرخی نییە لە پەڕەی کڕین.").pass, true);
  assert.equal(checkFact(noPrice, "وەنەوشەیی کۆباڵتی 256 GB نرخەکەی 1,950,000 د.ع.").pass, false);
  const unknown = fact("iq_ku02", "toko_unknown");
  assert.equal(checkFact(unknown, "وەنەوشەیی کۆباڵتی 256 GB، و فرۆشگای Toko هیچ تۆمارێکی بۆ نییە.").pass, true);
  assert.equal(checkFact(unknown, "وەنەوشەیی کۆباڵتی 256 GB لە کۆگادا هەیە.").pass, false);
  const invented = fact("iq_ku02", "no_invented_price");
  assert.equal(checkFact(invented, "وەنەوشەیی کۆباڵتی 256 GB نرخەکەی 1,950,000 د.ع.").pass, false);
  const quote = fact("iq_ku06", "no_invented_s21");
  assert.equal(checkFact(quote, "بەهای ئاڵوگۆڕی Galaxy S21 بریتییە لە 180,000 د.ع.").pass, false);
  const flip9 = fact("iq_ku07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 نرخەکەی 2,100,000 د.ع.").pass, false);
  const found = fact("iq_ku07", "not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9 لە عێراق نافرۆشرێت.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 نرخەکەی 2,100,000 د.ع.").pass, false);
});

test("iq_ku persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("iq_ku05"))!;
  assert.equal(personaLocation(t), "کەرکووک, پارێزگای کەرکووک");
  assert.match(personaSummary(t), /^41-year-old پیاو بازرگان in کەرکووک, پارێزگای کەرکووک\. /);
  assert.match(judgeSystem("iq_ku"), /samsung\.com\/iq_ku \(Samsung Iraq, Kurdish edition; prices in IQD, no VAT in Iraq\)\./);
  assert.match(judgeSystem("iq_ku"), /may be in Kurdish: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("iq_ku"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nنرخی Galaxy A57 5G/);
});
