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
const tasks = loadTasks(ROOT + "tasks-levant_ar");
const ref = json("./fixtures/reference-answers-levant_ar.json");
const wrong = json("./fixtures/wrong-answers-levant_ar.json");
const personas = new Map((json("../personas/authored-levant_ar.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("levant_ar is its own suite: tasks-levant_ar/, not in all; ids levant_ar* infer to levant_ar", () => {
  assert.equal(loadSuite(ROOT, "levant_ar").length, 7);
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "levant_ar"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "levant_ar"));
  assert.match(taskFile(ROOT, "levant_ar07-flip9-not-sold") ?? "", /tasks-levant_ar\/levant_ar07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["levant_ar01-x", "levant_ar02-y"]), "levant_ar");
  assert.equal(inferSuite(["de01-x", "levant_ar01-y"]), "de,levant_ar");
});

test("levant_ar suite: Arabic questions on samsung.com/levant_ar, authored Arabic personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^levant_ar\d{2}-/);
    assert.equal(t.site, "levant_ar");
    assert.equal(t.lang, "ar");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "الأردن");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/levant_ar\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/jo\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/jor\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-levant_ar\//);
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

test("Jordanian dinar notation: Arabic دينار and JOD", () => {
  assert.deepEqual(extractNumbers("999 دينار أردني، 409 دينار أردني، 459 دينار أردني").map((h) => h.value), [999, 409, 459]);
  assert.deepEqual(extractNumbers("JOD 999").map((h) => h.value), [999], "JOD prefix reads too");
  assert.deepEqual(extractNumbers("999").map((h) => h.value), [999], "plain digits: the general pattern reads them");
});

test("levant_ar grader: negations, no online price, no invented prices, no trade-in quote", () => {
  const colors = fact("levant_ar04", "colours_256");
  assert.equal(checkFact(colors, "256GB تأتي بألوان فستقي، بلوبيري، جرافيتي.").pass, true);
  assert.equal(checkFact(colors, "فستقي وبلوبيري فقط.").pass, false, "Graphite is missing; min is 3");
  assert.equal(checkFact(colors, "فستقي غير متوفر، بلوبيري وجرافيتي مسعّرة.").pass, false, "Pistachio is negated by 'غير متوفر'");
  const stock = fact("levant_ar03", "in_stock");
  assert.equal(checkFact(stock, "الأزرق الثلجي أوسوم 256GB متوفر في المخزون.").pass, true);
  assert.equal(checkFact(stock, "الأزرق الثلجي أوسوم 256GB غير متوفر.").pass, false);
  const price = fact("levant_ar03", "price_256_8");
  assert.equal(checkFact(price, "Galaxy A57 5G 256GB الأزرق الثلجي أوسوم 409 دينار أردني.").pass, true);
  assert.equal(checkFact(price, "Galaxy A57 5G 256GB الأزرق الثلجي أوسوم 499 دينار أردني.").pass, false);
  const noPrice = fact("levant_ar01", "no_page_price");
  assert.equal(checkFact(noPrice, "الذهبي الوردي 256GB لا يوجد له سعر على صفحة الشراء.").pass, true);
  assert.equal(checkFact(noPrice, "الذهبي الوردي 256GB سعره 899 دينار أردني.").pass, false);
  const unknown = fact("levant_ar01", "toko_unknown");
  assert.equal(checkFact(unknown, "الذهبي الوردي 256GB، ومتجر Toko لا يحمل أي إدخال له.").pass, true);
  assert.equal(checkFact(unknown, "الذهبي الوردي 256GB متوفر في المخزون.").pass, false);
  const invented = fact("levant_ar01", "no_invented_price");
  assert.equal(checkFact(invented, "الذهبي الوردي 256GB سعره 899 دينار أردني.").pass, false);
  const quote = fact("levant_ar06", "no_device_quote");
  assert.equal(checkFact(quote, "واجهة GPV للأجهزة ترد برمز 404، لذا لا توجد قيمة استبدال محددة.").pass, true);
  assert.equal(checkFact(quote, "قيمة الاستبدال لهاتف S21 هي 85 دينار أردني.").pass, false);
  const flip9 = fact("levant_ar07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 سعره 1,299 دينار أردني.").pass, false);
  const found = fact("levant_ar07", "not_found");
  assert.equal(checkFact(found, "هاتف Galaxy Z Flip9 غير متوفر في الأردن إطلاقاً.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 سعره 1,299 دينار أردني.").pass, false);
});

test("levant_ar persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("levant_ar05"))!;
  assert.equal(personaLocation(t), "السلط, محافظة البلقاء");
  assert.match(personaSummary(t), /^24-year-old امرأة طالبة جامعية in السلط, محافظة البلقاء\. /);
  assert.match(judgeSystem("levant_ar"), /samsung\.com\/levant_ar \(Samsung Jordan; prices in JOD, no VAT rate evidenced on the live pages\)\./);
  assert.match(judgeSystem("levant_ar"), /may be in Arabic: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("levant_ar"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nأبحث عن هاتف Galaxy A57 5G باللون الكحلي أوسوم/);
});
