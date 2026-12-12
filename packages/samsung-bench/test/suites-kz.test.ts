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
const tasks = loadTasks(ROOT + "tasks-kz");
const ref = json("./fixtures/reference-answers-kz.json");
const wrong = json("./fixtures/wrong-answers-kz.json");
const personas = new Map((json("../personas/authored-kz.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("kz is its own suite: tasks-kz/, not in all; ids kz* infer to kz", () => {
  assert.equal(loadSuite(ROOT, "kz").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "kz"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "kz"));
  assert.match(taskFile(ROOT, "kz07-flip9-not-sold") ?? "", /tasks-kz\/kz07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["kz01-x", "kz02-y"]), "kz");
  assert.equal(inferSuite(["id01-x", "kz01-y"]), "id,kz");
});

test("kz suite: Russian questions on samsung.com/kz_ru, authored Russian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^kz\d{2}-/);
    assert.equal(t.site, "kz");
    assert.equal(t.lang, "ru");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Казахстан");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/kz_ru\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/kz\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/kaz\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-kz\//);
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

test("Kazakh tenge notation: 617 990 ₸ and 617,990 ₸ both parse", () => {
  assert.deepEqual(extractNumbers("617 990 ₸ и 737 990 ₸").map((h) => h.value), [617990, 737990]);
  assert.deepEqual(extractNumbers("цена 617,990 ₸").map((h) => h.value), [617990]);
  assert.deepEqual(extractNumbers("256 GB и 512 GB").map((h) => h.value), [256, 512], "storage sizes are numbers too, as in other suites");
});

test("kz grader: negations, no online price, no invented prices", () => {
  const colors = fact("kz01", "colors_256_unpriced");
  assert.equal(checkFact(colors, "Цвета 256 ГБ без цены: Мятный, Розовый, Серый и Бежевый").pass, true);
  assert.equal(checkFact(colors, "Мятный и Розовый без цены").pass, false, "Graphite and Cream are unpriced too; min is 4");
  assert.equal(checkFact(colors, "Мятный — нет цены, а Розовый, Серый и Бежевый с ценой").pass, false, "Mint is negated by 'нет цены'");
  const mint = fact("kz01", "mint256_no_price");
  assert.equal(checkFact(mint, "Mint 256 ГБ не имеет цены онлайн").pass, true);
  assert.equal(checkFact(mint, "Mint 256 ГБ стоит 617 990 ₸").pass, false);
  const price = fact("kz02", "s26_256_price");
  assert.equal(checkFact(price, "Galaxy S26 256 ГБ Pink Gold стоит 617 990 ₸").pass, true);
  assert.equal(checkFact(price, "Galaxy S26 256 ГБ Pink Gold стоит 737 990 ₸").pass, false);
  const inStock = fact("kz02", "s26_256_in_stock");
  assert.equal(checkFact(inStock, "Pink Gold 256 ГБ стоит 617 990 ₸ и есть в наличии").pass, true);
  assert.equal(checkFact(inStock, "Pink Gold 256 ГБ стоит 737 990 ₸, нет в наличии").pass, false, "нет в наличии must not satisfy the in-stock fact");
  const archived = fact("kz02", "s26_512_pink_gold_archived");
  assert.equal(checkFact(archived, "В Toko Pink Gold 512 ГБ указан как ARCHIVED по цене 737 990 ₸").pass, true);
  assert.equal(checkFact(archived, "Pink Gold 512 ГБ стоит 617 990 ₸").pass, false);
  const a57 = fact("kz03", "a57_256_in_stock");
  assert.equal(checkFact(a57, "Gray 256 ГБ есть в наличии, стоит 339 990 ₸").pass, true);
  assert.equal(checkFact(a57, "Gray 256 ГБ стоит 339 990 ₸, нет в наличии").pass, false);
  const promo = fact("kz03", "a57_256_promo_price");
  assert.equal(checkFact(promo, "Цена по акции для Gray 256 ГБ — 279 990 ₸").pass, true);
  assert.equal(checkFact(promo, "Цена по акции для Gray 256 ГБ — 259 990 ₸").pass, false);
  const fe = fact("kz04", "s26fe_blueberry_no_price");
  assert.equal(checkFact(fe, "Blueberry не имеет цены: ни версия 128 ГБ, ни версия 256 ГБ").pass, true);
  assert.equal(checkFact(fe, "Blueberry 256 ГБ стоит 489 990 ₸").pass, false);
  const a17 = fact("kz05", "a17_256_archived_stock");
  assert.equal(checkFact(a17, "В Toko Black 256 ГБ указан как ARCHIVED по цене 169 990 ₸, нет в наличии").pass, true);
  assert.equal(checkFact(a17, "Black 256 ГБ стоит 169 990 ₸ и есть в наличии").pass, false);
  const noOffer = fact("kz05", "a17_256_no_offer");
  assert.equal(checkFact(noOffer, "На странице Galaxy A17 256 ГБ Black нет поля offers, поэтому цены онлайн нет").pass, true);
  assert.equal(checkFact(noOffer, "Galaxy A17 256 ГБ Black стоит 169 990 ₸").pass, false);
  const tradein = fact("kz06", "tradein_max");
  assert.equal(checkFact(tradein, "Максимальная скидка по обмену — 500 000 ₸").pass, true);
  assert.equal(checkFact(tradein, "Максимальная скидка по обмену — 250 000 ₸").pass, false);
  const quote = fact("kz06", "no_device_quote");
  assert.equal(checkFact(quote, "Точная сумма за старый телефон станет известна только после оценки").pass, true);
  assert.equal(checkFact(quote, "Точная сумма за старый телефон — 300 000 ₸").pass, false);
  const invented = fact("kz06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "Galaxy S21 можно обменять на 300 000 ₸").pass, false);
  const flip9 = fact("kz07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 стоит 617 990 ₸").pass, false);
  const found = fact("kz07", "not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9 в Казахстане не продаётся").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 стоит 617 990 ₸").pass, false);
});

test("kz persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("kz03"))!;
  assert.equal(personaLocation(t), "Шымкент, Шымкент");
  assert.match(personaSummary(t), /^31 год, женщина, сотрудник банка, живёт в городе Шымкент \(Шымкент, Казахстан\)\. /);
  assert.match(judgeSystem("kz"), /samsung\.com\/kz_ru \(Samsung Kazakhstan; prices in KZT including 16 % VAT\)\./);
  assert.match(judgeSystem("kz"), /in Russian: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("kz"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nЯ хочу купить Galaxy A57 5G/);
});
