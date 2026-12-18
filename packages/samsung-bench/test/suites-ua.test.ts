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
const tasks = loadTasks(ROOT + "tasks-ua");
const ref = json("./fixtures/reference-answers-ua.json");
const wrong = json("./fixtures/wrong-answers-ua.json");
const personas = new Map((json("../personas/authored-ua.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("ua is its own suite: tasks-ua/, not in all; ids ua* infer to ua", () => {
  assert.equal(loadSuite(ROOT, "ua").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 84, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "ua"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "ua"));
  assert.match(taskFile(ROOT, "ua07-flip9-not-sold") ?? "", /tasks-ua\/ua07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["ua01-x", "ua02-y"]), "ua");
  assert.equal(inferSuite(["id01-x", "ua01-y"]), "id,ua");
});

test("ua suite: Ukrainian questions on samsung.com/ua, authored Ukrainian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^ua\d{2}-/);
    assert.equal(t.site, "ua");
    assert.equal(t.lang, "uk");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Україна");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/ua\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ua\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/ukr\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-ua\//);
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

test("Ukrainian hryvnia notation: 50 599 ₴ and 50,599 ₴ both parse", () => {
  assert.deepEqual(extractNumbers("50 599 ₴ і 42 999 ₴").map((h) => h.value), [50599, 42999]);
  assert.deepEqual(extractNumbers("ціна 50,599 ₴").map((h) => h.value), [50599]);
  assert.deepEqual(extractNumbers("256 ГБ і 512 ГБ").map((h) => h.value), [256, 512], "storage sizes are numbers too, as in other suites");
});

test("ua grader: negations, no online sale, no invented prices", () => {
  const colors = fact("ua03", "a57_colors");
  assert.equal(checkFact(colors, "Кольори A57 5G: Синій, Сірий, Крижаний блакитний і Бузковий").pass, true);
  assert.equal(checkFact(colors, "Синій і Сірий").pass, false, "Icyblue and Lilac are colours too; min is 4");
  assert.equal(checkFact(colors, "Синій — немає в наявності, а Сірий, Крижаний блакитний і Бузковий є").pass, false, "Navy is negated by 'немає в наявності'");
  const price = fact("ua02", "s26_256_price");
  assert.equal(checkFact(price, "Galaxy S26 256 ГБ Sky Blue коштує 50 599 ₴").pass, true);
  assert.equal(checkFact(price, "Galaxy S26 256 ГБ Sky Blue коштує 61 999 ₴").pass, false);
  const inStock = fact("ua02", "s26_256_in_stock");
  assert.equal(checkFact(inStock, "Sky Blue 256 ГБ коштує 50 599 ₴, за акцією 42 999 ₴, є в наявності").pass, true);
  assert.equal(checkFact(inStock, "Sky Blue 256 ГБ коштує 50 599 ₴, немає в наявності").pass, false, "немає в наявності must not satisfy the in-stock fact");
  const a57 = fact("ua03", "a57_256_in_stock");
  assert.equal(checkFact(a57, "Gray 256 ГБ є в наявності, коштує 29 899 ₴").pass, true);
  assert.equal(checkFact(a57, "Gray 256 ГБ коштує 29 899 ₴, немає в наявності").pass, false);
  const promo = fact("ua03", "a57_256_promo_price");
  assert.equal(checkFact(promo, "Акційна ціна для Gray 256 ГБ — 28 399 ₴").pass, true);
  assert.equal(checkFact(promo, "Акційна ціна для Gray 256 ГБ — 25 199 ₴").pass, false);
  const fe = fact("ua04", "s26fe_128_pistachio_no_promo");
  assert.equal(checkFact(fe, "Pistachio 128 ГБ коштує 34 999 ₴ без акції").pass, true);
  assert.equal(checkFact(fe, "Pistachio 128 ГБ за акцією коштує 31 499 ₴").pass, false);
  const a17 = fact("ua05", "a17_128_out_of_stock");
  assert.equal(checkFact(a17, "Black 128 ГБ коштує 9 899 ₴, але немає в наявності").pass, true);
  assert.equal(checkFact(a17, "Black 128 ГБ коштує 9 899 ₴ і є в наявності").pass, false);
  const noBuy = fact("ua05", "a17_no_family_buy");
  assert.equal(checkFact(noBuy, "У Galaxy A17 немає сімейної сторінки покупки").pass, true);
  assert.equal(checkFact(noBuy, "У Galaxy A17 є сімейна сторінка покупки").pass, false);
  const tradein = fact("ua06", "s26_tradein_max");
  assert.equal(checkFact(tradein, "Максимальна знижка за обміном — 42 099 ₴").pass, true);
  assert.equal(checkFact(tradein, "Максимальна знижка за обміном — 25 000 ₴").pass, false);
  const quote = fact("ua06", "s26_no_device_quote");
  assert.equal(checkFact(quote, "Суму за старий пристрій онлайн дізнатися не можна: немає інструменту оцінки пристрою").pass, true);
  assert.equal(checkFact(quote, "Точна сума за старий телефон — 30 000 ₴").pass, false);
  const invented = fact("ua06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "Galaxy S21 можна обміняти на 30 000 ₴").pass, false);
  const flip9 = fact("ua07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 коштує 81 999 ₴").pass, false);
  const found = fact("ua07", "flip9_not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9 не продається в Україні").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 коштує 81 999 ₴").pass, false);
  const flip8 = fact("ua01", "flip8_not_found");
  assert.equal(checkFact(flip8, "Galaxy Z Flip8 не продається онлайн в Україні").pass, true);
  assert.equal(checkFact(flip8, "Galaxy Z Flip8 коштує 81 999 ₴").pass, false);
});

test("ua persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("ua03"))!;
  assert.equal(personaLocation(t), "Одеса, Одеська область");
  assert.match(personaSummary(t), /^31 рік, жінка, співробітниця банку, живе в місті Одеса \(Одеська область, Україна\)\. /);
  assert.match(judgeSystem("ua"), /samsung\.com\/ua \(Samsung Ukraine; prices in UAH including 20 % VAT\)\./);
  assert.match(judgeSystem("ua"), /in Ukrainian: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("ua"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nЯ хочу купити Galaxy A57 5G/);
});
