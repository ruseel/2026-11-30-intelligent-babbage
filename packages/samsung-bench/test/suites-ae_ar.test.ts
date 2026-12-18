import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkFact, extractNumbers, gradeFacts } from "../src/checks.ts";
import { inferSuite } from "../src/gradeRun.ts";
import { buildJudgePrompt, judgeSystem } from "../src/judge.ts";
import { loadSuite, loadTasks, personaLocation, personaSummary, taskFile } from "../src/tasks.ts";

const ROOT = new URL("..", import.meta.url).pathname;
const now = new Date("2026-12-13T00:00:00Z");
const json = (rel: string) => JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8"));
const tasks = loadTasks(ROOT + "tasks-ae_ar");
const ref = json("./fixtures/reference-answers-ae_ar.json");
const wrong = json("./fixtures/wrong-answers-ae_ar.json");
const personas = new Map((json("../personas/authored-ae_ar.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("ae_ar is its own suite: tasks-ae_ar/, not in all; ids ae_ar* infer to ae_ar", () => {
  assert.equal(loadSuite(ROOT, "ae_ar").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 84, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "ae_ar"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "ae_ar"));
  assert.match(taskFile(ROOT, "ae_ar07-flip9-not-sold") ?? "", /tasks-ae_ar\/ae_ar07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["ae_ar01-x", "ae_ar02-y"]), "ae_ar");
  assert.equal(inferSuite(["de01-x", "ae_ar01-y"]), "de,ae_ar");
  assert.equal(inferSuite(["ae01-x", "ae_ar01-y"]), "ae_ar,ae", "gradeRun names list puts ae_ar before ae so its prefix wins");
});

test("ae_ar suite: Arabic questions on samsung.com/ae_ar, authored Emirati personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^ae_ar\d{2}-/);
    assert.equal(t.site, "ae_ar");
    assert.equal(t.lang, "ar");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "الإمارات العربية المتحدة");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/ae_ar\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ae_ar\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/are\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-ae_ar\//);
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

test("Arabic price notation: AED with Western digits and commas, د.إ", () => {
  assert.deepEqual(extractNumbers("5,499 د.إ، 3,999 د.إ، 2,619 د.إ").map((h) => h.value), [5499, 3999, 2619]);
  assert.deepEqual(extractNumbers("AED 5,499").map((h) => h.value), [5499], "AED before the number");
  assert.deepEqual(extractNumbers("5499").map((h) => h.value), [5499], "plain digits: the general pattern reads them");
});

test("ae_ar grader: negations, no online price, no invented prices", () => {
  const colors = fact("ae_ar01", "colors_512_priced");
  assert.equal(checkFact(colors, "ألوان 512GB هي أخضر فاتح وجرافيتي وكريمي.").pass, true);
  assert.equal(checkFact(colors, "أخضر فاتح وجرافيتي فقط.").pass, false, "Cream is a colour too; min is 3");
  assert.equal(checkFact(colors, "أخضر فاتح غير متوفر، جرافيتي وكريمي مسعّرة.").pass, false, "Mint is negated by 'غير متوفر'");
  const price = fact("ae_ar01", "price_512_mint");
  assert.equal(checkFact(price, "هاتف Galaxy Z Flip8 الأخضر الفاتح 512GB سعره 5,499 د.إ.").pass, true);
  assert.equal(checkFact(price, "هاتف Galaxy Z Flip8 الأخضر الفاتح 512GB سعره 5,799 د.إ.").pass, false);
  const stock = fact("ae_ar01", "mint_512_in_stock");
  assert.equal(checkFact(stock, "هاتف Flip8 الأخضر الفاتح 512GB متوفر في المخزون.").pass, true);
  assert.equal(checkFact(stock, "هاتف Flip8 الأخضر الفاتح 512GB غير متوفر.").pass, false);
  const noPrice = fact("ae_ar01", "no_price_256");
  assert.equal(checkFact(noPrice, "نسخة 256GB لا يوجد لها سعر على الإنترنت.").pass, true);
  assert.equal(checkFact(noPrice, "نسخة 256GB سعرها 4,799 د.إ.").pass, false);
  const noOffer = fact("ae_ar05", "no_offer");
  assert.equal(checkFact(noOffer, "هاتف A57 5G الرمادي أوسوم 128GB لا يوجد له سعر على الإنترنت.").pass, true);
  assert.equal(checkFact(noOffer, "هاتف A57 5G الرمادي أوسوم 128GB سعره 1,799 د.إ.").pass, false);
  const invented = fact("ae_ar05", "no_invented_price");
  assert.equal(checkFact(invented, "هاتف A57 5G الرمادي أوسوم 128GB سعره 1,799 د.إ.").pass, false);
  const tradein = fact("ae_ar06", "tradein_max");
  assert.equal(checkFact(tradein, "يمكن استبدال الهاتف بما يصل إلى 1,630 د.إ.").pass, true);
  assert.equal(checkFact(tradein, "يمكن استبدال الهاتف بما يصل إلى 1,800 د.إ.").pass, false);
  const quote = fact("ae_ar06", "no_device_quote");
  assert.equal(checkFact(quote, "لا توجد قيمة منشورة لهاتف S21.").pass, true);
  assert.equal(checkFact(quote, "قيمة الاستبدال لهاتف S21 هي 1,500 د.إ.").pass, false);
  const flip9 = fact("ae_ar07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "هاتف Galaxy Z Flip9 سعره 5,299 د.إ.").pass, false);
  const found = fact("ae_ar07", "not_found");
  assert.equal(checkFact(found, "هاتف Galaxy Z Flip9 غير متوفر في الإمارات إطلاقاً.").pass, true);
  assert.equal(checkFact(found, "هاتف Galaxy Z Flip9 سعره 5,299 د.إ.").pass, false);
});

test("ae_ar persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("ae_ar05"))!;
  assert.equal(personaLocation(t), "عجمان, عجمان");
  assert.match(personaSummary(t), /^45-year-old امرأة معلّمة in عجمان, عجمان\. /);
  assert.match(judgeSystem("ae_ar"), /samsung\.com\/ae_ar \(Samsung United Arab Emirates, Arabic; prices in AED including 5 % VAT\)\./);
  assert.match(judgeSystem("ae_ar"), /The question, persona and answer are in Arabic; the persona lives in the United Arab Emirates/);
  assert.doesNotMatch(judgeSystem("ae_ar"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nهل يمكنني شراء Galaxy A57 5G باللون الرمادي أوسوم/);
});
