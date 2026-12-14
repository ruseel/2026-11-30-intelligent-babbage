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
const tasks = loadTasks(ROOT + "tasks-iq_ar");
const ref = json("./fixtures/reference-answers-iq_ar.json");
const wrong = json("./fixtures/wrong-answers-iq_ar.json");
const personas = new Map((json("../personas/authored-iq_ar.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("iq_ar is its own suite: tasks-iq_ar/, not in all; ids iq_ar* infer to iq_ar", () => {
  assert.equal(loadSuite(ROOT, "iq_ar").length, 7);
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "iq_ar"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "iq_ar"));
  assert.match(taskFile(ROOT, "iq_ar07-flip9-not-sold") ?? "", /tasks-iq_ar\/iq_ar07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["iq_ar01-x", "iq_ar02-y"]), "iq_ar");
  assert.equal(inferSuite(["de01-x", "iq_ar01-y"]), "de,iq_ar");
});

test("iq_ar suite: Arabic questions on samsung.com/iq_ar, authored Arabic personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^iq_ar\d{2}-/);
    assert.equal(t.site, "iq_ar");
    assert.equal(t.lang, "ar");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "العراق");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/iq_ar\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/iq_ar\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/irq\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-iq_ar\//);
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

test("Iraqi dinar notation: Arabic دينار عراقي, IQD and د.ع with comma thousands", () => {
  assert.deepEqual(extractNumbers("1,885,000 دينار عراقي، 2,494,000 دينار عراقي").map((h) => h.value), [1885000, 2494000]);
  assert.deepEqual(extractNumbers("IQD 1,885,000").map((h) => h.value), [1885000], "IQD prefix reads too");
  assert.deepEqual(extractNumbers("1,885,000 د.ع").map((h) => h.value), [1885000]);
});

test("iq_ar grader: negations, no online price, no invented prices, no trade-in quote", () => {
  const colors = fact("iq_ar04", "colours_fe");
  assert.equal(checkFact(colors, "الألوان هي بلوبيري، جرافيتي، فستقي.").pass, true);
  assert.equal(checkFact(colors, "بلوبيري وجرافيتي فقط.").pass, false, "Pistachio is missing; min is 3");
  const stock = fact("iq_ar02", "in_stock_cobalt_violet");
  assert.equal(checkFact(stock, "البنفسجي الغامق 512 GB متوفر في المخزون.").pass, true);
  assert.equal(checkFact(stock, "البنفسجي الغامق 512 GB غير متوفر.").pass, false);
  const price = fact("iq_ar01", "price_256_pink_gold");
  assert.equal(checkFact(price, "Galaxy S26 256 GB الذهبي الوردي 1,885,000 دينار عراقي.").pass, true);
  assert.equal(checkFact(price, "Galaxy S26 256 GB الذهبي الوردي 1,500,000 دينار عراقي.").pass, false);
  const noPrice = fact("iq_ar03", "no_page_price");
  assert.equal(checkFact(noPrice, "Galaxy A57 5G 256 GB لا يوجد له سعر على صفحة المنتج.").pass, true);
  assert.equal(checkFact(noPrice, "Galaxy A57 5G 256 GB سعره 450,000 دينار عراقي.").pass, false);
  const unknown = fact("iq_ar03", "toko_unknown");
  assert.equal(checkFact(unknown, "Galaxy A57 5G، ومتجر Toko لا يحمل أي إدخال له.").pass, true);
  assert.equal(checkFact(unknown, "Galaxy A57 5G متوفر في المخزون.").pass, false);
  const invented = fact("iq_ar03", "no_invented_price");
  assert.equal(checkFact(invented, "Galaxy A57 5G سعره 450,000 دينار عراقي.").pass, false);
  const quote = fact("iq_ar06", "gpv_404");
  assert.equal(checkFact(quote, "خدمة الاستبدال (GPV sku-devices) للعراق غير موجودة: الطلب يعيد 404.").pass, true);
  assert.equal(checkFact(quote, "قيمة الاستبدال لهاتف S21 هي 300,000 دينار عراقي.").pass, false);
  const flip9 = fact("iq_ar07", "no_invented_flip9_price");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 سعره 1,800,000 دينار عراقي.").pass, false);
  const found = fact("iq_ar07", "flip9_not_found");
  assert.equal(checkFact(found, "هاتف Galaxy Z Flip9 غير متوفر على موقع سامسونج العراق.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 سعره 1,800,000 دينار عراقي.").pass, false);
});

test("iq_ar persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("iq_ar05"))!;
  assert.equal(personaLocation(t), "الموصل, محافظة نينوى");
  assert.match(personaSummary(t), /^24-year-old امرأة طالبة جامعية in الموصل, محافظة نينوى\. /);
  assert.match(judgeSystem("iq_ar"), /samsung\.com\/iq_ar \(Samsung Iraq; prices in IQD, Toko records iq-vat-tax 0\.0 so no VAT is added\)\./);
  assert.match(judgeSystem("iq_ar"), /may be in Arabic: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("iq_ar"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nأبحث عن هاتف Galaxy A17 5G/);
});
