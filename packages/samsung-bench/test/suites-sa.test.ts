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
const tasks = loadTasks(ROOT + "tasks-sa");
const ref = json("./fixtures/reference-answers-sa.json");
const wrong = json("./fixtures/wrong-answers-sa.json");
const personas = new Map((json("../personas/authored-sa.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("sa is its own suite: tasks-sa/, not in all; ids sa* infer to sa", () => {
  assert.equal(loadSuite(ROOT, "sa").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "sa"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "sa"));
  assert.match(taskFile(ROOT, "sa07-flip9-not-sold") ?? "", /tasks-sa\/sa07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["sa01-x", "sa02-y"]), "sa");
  assert.equal(inferSuite(["de01-x", "sa01-y"]), "de,sa");
});

test("sa suite: Arabic questions on samsung.com/sa, authored Saudi personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^sa\d{2}-/);
    assert.equal(t.site, "sa");
    assert.equal(t.lang, "ar");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "السعودية");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/sa\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-sa\//);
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

test("Arabic price notation: Western digits with commas, and Arabic-Indic digits with Arabic separators", () => {
  assert.deepEqual(extractNumbers("5,299 ريال، 3,199 ريال، 2,949 ريال").map((h) => h.value), [5299, 3199, 2949]);
  assert.deepEqual(extractNumbers("٥٬٢٩٩ ريال").map((h) => h.value), [5299], "Arabic-Indic digits and ٬ separator");
  assert.deepEqual(extractNumbers("5٬299.00 ﷼").map((h) => h.value), [5299], "Arabic thousands separator with Western digits");
  assert.deepEqual(extractNumbers("5299 SAR").map((h) => h.value), [5299], "plain SAR: the general pattern reads it");
});

test("sa grader: negations, no online price, no invented prices", () => {
  const colors = fact("sa01", "colors_256");
  assert.equal(checkFact(colors, "ألوان 256 GB هي: أخضر فاتح، زهري، جرافيتي، كريمي.").pass, true);
  assert.equal(checkFact(colors, "ألوان 256 GB هي: أخضر فاتح وزهري.").pass, false, "جرافيتي وكريمي are colours too; min is 4");
  assert.equal(checkFact(colors, "أخضر فاتح غير متوفر، زهري وجرافيتي وكريمي.").pass, false, "أخضر فاتح is negated by 'غير متوفر'");
  const price = fact("sa02", "price_512_pinkgold");
  assert.equal(checkFact(price, "Galaxy S26 512 GB ذهبي وردي 5,299 ريال.").pass, true);
  assert.equal(checkFact(price, "Galaxy S26 512 GB ذهبي وردي 5,599 ريال.").pass, false);
  const stock = fact("sa02", "pinkgold_in_stock");
  assert.equal(checkFact(stock, "اللون الذهبي الوردي متوفر في المخزون.").pass, true);
  assert.equal(checkFact(stock, "اللون الذهبي الوردي غير متوفر.").pass, false);
  const noPrice = fact("sa01", "no_price_256");
  assert.equal(checkFact(noPrice, "نسخة 256 GB لا يوجد سعر معروض لها.").pass, true);
  assert.equal(checkFact(noPrice, "نسخة 256 GB سعرها 4,799 ريال.").pass, false);
  const noOffer = fact("sa05", "no_offer");
  assert.equal(checkFact(noOffer, "A57 5G كحلي أوسوم 128 GB لا يوجد سعر معروض له.").pass, true);
  assert.equal(checkFact(noOffer, "A57 5G كحلي أوسوم 128 GB سعره 1,799 ريال.").pass, false);
  const invented = fact("sa05", "no_invented_price");
  assert.equal(checkFact(invented, "A57 5G كحلي أوسوم 128 GB سعره 1,799 ريال.").pass, false);
  const tradein = fact("sa06", "tradein_max");
  assert.equal(checkFact(tradein, "الحد الأقصى للاستبدال 3,085 ريال.").pass, true);
  assert.equal(checkFact(tradein, "الحد الأقصى للاستبدال 3,750 ريال.").pass, false);
  const quote = fact("sa06", "no_device_quote");
  assert.equal(checkFact(quote, "قيمة هاتف Galaxy S21 القديم الدقيقة غير معروفة من الصفحة، إذ تظهر فقط في خطوة الاستبدال أثناء الطلب.").pass, true);
  assert.equal(checkFact(quote, "ستحصل على 1,500 ريال مقابل هاتف Galaxy S21.").pass, false);
  const flip9 = fact("sa07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 سعره 5,299 ريال.").pass, false);
  const found = fact("sa07", "not_found");
  assert.equal(checkFact(found, "هاتف Galaxy Z Flip9 غير متوفر في موقع سامسونج السعودية.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 سعره 5,299 ريال.").pass, false);
});

test("sa persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("sa05"))!;
  assert.equal(personaLocation(t), "الخبر, المنطقة الشرقية");
  assert.match(personaSummary(t), /^34 سنة، امرأة، طبيبة أسنان، يعيش في الخبر \(المنطقة الشرقية، السعودية\)\. /);
  assert.match(judgeSystem("sa"), /samsung\.com\/sa \(Samsung Saudi Arabia; prices in SAR including 15 % VAT\)\./);
  assert.match(judgeSystem("sa"), /in Arabic: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("sa"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nأبحث عن هاتف بسعر معقول/);
});
