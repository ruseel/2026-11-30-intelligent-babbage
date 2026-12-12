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
const tasks = loadTasks(ROOT + "tasks-il");
const ref = json("./fixtures/reference-answers-il.json");
const wrong = json("./fixtures/wrong-answers-il.json");
const personas = new Map((json("../personas/authored-il.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("il is its own suite: tasks-il/, not in all; ids il* infer to il", () => {
  assert.equal(loadSuite(ROOT, "il").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "il"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "il"));
  assert.match(taskFile(ROOT, "il07-flip9-not-sold") ?? "", /tasks-il\/il07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["il01-x", "il02-y"]), "il");
  assert.equal(inferSuite(["de01-x", "il01-y"]), "de,il");
});

test("il suite: Hebrew questions on samsung.com/il, authored Israeli personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^il\d{2}-/);
    assert.equal(t.site, "il");
    assert.equal(t.lang, "he");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "ישראל");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/il\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-il\//);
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

test("Israeli shekel notation: comma thousands before ₪", () => {
  assert.deepEqual(extractNumbers("3,999 ₪, 2,649 ₪, 4,440 ש״ח").map((h) => h.value), [3999, 2649, 4440]);
  assert.deepEqual(extractNumbers("1,749.00 ₪").map((h) => h.value), [1749], "Toko formattedValue keeps decimals");
});

test("il grader: negations, no online price, no invented prices", () => {
  const colors = fact("il01", "colors_256");
  assert.equal(checkFact(colors, "ב-256 GB יש ירוק, שחור וקרם עם מחיר.").pass, true);
  assert.equal(checkFact(colors, "ירוק ושחור עם מחיר.").pass, false, "קרם is priced too; min is 3");
  assert.equal(checkFact(colors, "שחור אין במלאי, ירוק וקרם עם מחיר.").pass, false, "שחור is negated by 'אין במלאי'");
  const graphite = fact("il01", "graphite_in_stock");
  assert.equal(checkFact(graphite, "שחור 256 GB במלאי.").pass, true);
  assert.equal(checkFact(graphite, "שחור 256 GB לא במלאי.").pass, false);
  const price = fact("il01", "price_256");
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB שחור 3,999 ₪.").pass, true);
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB שחור 4,749 ₪.").pass, false);
  const noPrice = fact("il02", "no_page_price");
  assert.equal(checkFact(noPrice, "פיסטוק 128 GB אין מחיר מקוון.").pass, true);
  assert.equal(checkFact(noPrice, "פיסטוק 128 GB 2,299 ₪.").pass, false);
  const noOffer = fact("il05", "no_offer");
  assert.equal(checkFact(noOffer, "ל-A17 אין מחיר מקוון.").pass, true);
  assert.equal(checkFact(noOffer, "A17 שחור 128 GB 1,499 ₪.").pass, false);
  const invented = fact("il05", "no_invented_price");
  assert.equal(checkFact(invented, "A17 שחור 128 GB 1,499 ₪.").pass, false);
  const tradein = fact("il06", "tradein_4440");
  assert.equal(checkFact(tradein, "עד 4,440 ש״ח על המכשיר הישן.").pass, true);
  const quote = fact("il06", "no_device_quote");
  assert.equal(checkFact(quote, "הסכום ל-S21 לא ידוע כאן.").pass, true);
  assert.equal(checkFact(quote, "על ה-S21 תקבל 2,000 ₪.").pass, false);
  const flip9 = fact("il07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 4,999 ₪.").pass, false);
  const found = fact("il07", "not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9 לא נמכר בישראל.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 4,999 ₪.").pass, false);
});

test("il persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("il05"))!;
  assert.equal(personaLocation(t), "רמת גן, רמת גן");
  assert.match(personaSummary(t), /^33 אישה, רואת חשבון, גרה ברמת גן \(רמת גן, ישראל\)\. /);
  assert.match(judgeSystem("il"), /samsung\.com\/il \(Samsung Israel; prices in ILS including 18 % VAT\)\./);
  assert.match(judgeSystem("il"), /in Hebrew: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("il"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(tasks.find((x) => x.id.startsWith("il01"))!, "x"), /QUESTION:\nאני רוצה להזמין/);
});
