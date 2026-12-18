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
const tasks = loadTasks(ROOT + "tasks-bg");
const ref = json("./fixtures/reference-answers-bg.json");
const wrong = json("./fixtures/wrong-answers-bg.json");
const personas = new Map((json("../personas/authored-bg.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("bg is its own suite: tasks-bg/, not in all; ids bg* infer to bg", () => {
  assert.equal(loadSuite(ROOT, "bg").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 84, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "bg"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "bg"));
  assert.match(taskFile(ROOT, "bg07-flip9-not-sold") ?? "", /tasks-bg\/bg07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["bg01-x", "bg02-y"]), "bg");
  assert.equal(inferSuite(["id01-x", "bg01-y"]), "id,bg");
});

test("bg suite: Bulgarian questions on samsung.com/bg, authored Bulgarian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^bg\d{2}-/);
    assert.equal(t.site, "bg");
    assert.equal(t.lang, "bg");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "България");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/bg\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/bg\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/bgr\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-bg\//);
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

test("Bulgarian euro notation: 1 299 € parses, as do 256 GB and 512 GB", () => {
  assert.deepEqual(extractNumbers("1 299 € и 1 499 €").map((h) => h.value), [1299, 1499]);
  assert.deepEqual(extractNumbers("цена 1 099 €").map((h) => h.value), [1099]);
  assert.deepEqual(extractNumbers("256 GB и 512 GB").map((h) => h.value), [256, 512], "storage sizes are numbers too, as in other suites");
});

test("bg grader: negations, no online price, no invented prices", () => {
  const colors = fact("bg01", "colors_256_priced");
  assert.equal(checkFact(colors, "Цветове 256 GB с цена: Розово, Графит и Кремаво").pass, true);
  assert.equal(checkFact(colors, "Мента, Розово и Графит с цена").pass, false, "Mint is unpriced; only two of the three priced colours are named");
  assert.equal(checkFact(colors, "Розово — няма цена, а Графит и Кремаво с цена").pass, false, "Розово is negated by 'няма цена'");
  const mint = fact("bg01", "mint256_no_price");
  assert.equal(checkFact(mint, "Мента 256 GB няма цена онлайн").pass, true);
  assert.equal(checkFact(mint, "Мента 256 GB струва 1 299 €").pass, false);
  const price = fact("bg02", "s26_256_price");
  assert.equal(checkFact(price, "Galaxy S26 256 GB Cobalt Violet струва 1 099 €").pass, true);
  assert.equal(checkFact(price, "Galaxy S26 256 GB Cobalt Violet струва 1 299 €").pass, false);
  const inStock = fact("bg02", "s26_256_in_stock");
  assert.equal(checkFact(inStock, "Cobalt Violet 256 GB струва 1 099 € и е в наличност").pass, true);
  assert.equal(checkFact(inStock, "Cobalt Violet 256 GB струва 1 299 €, няма в наличност").pass, false, "няма в наличност must not satisfy the in-stock fact");
  const a57 = fact("bg03", "a57_256_in_stock");
  assert.equal(checkFact(a57, "Gray 256 GB е в наличност, струва 659 €").pass, true);
  assert.equal(checkFact(a57, "Gray 256 GB струва 659 €, няма в наличност").pass, false);
  const a57price = fact("bg03", "a57_256_price");
  assert.equal(checkFact(a57price, "Gray 256 GB струва 659 €").pass, true);
  assert.equal(checkFact(a57price, "Gray 256 GB струва 579 €").pass, false);
  const fe = fact("bg04", "s26fe_256_price");
  assert.equal(checkFact(fe, "Graphite 256 GB струва 899 €").pass, true);
  assert.equal(checkFact(fe, "Graphite 256 GB струва 799 €").pass, false);
  const feColors = fact("bg04", "s26fe_colors");
  assert.equal(checkFact(feColors, "Цветове на S26 FE: Пистачо, Графит и Боровинка").pass, true);
  assert.equal(checkFact(feColors, "Цветове: Пистачо и Графит").pass, false, "Blueberry is missing; min is 3");
  const noToko = fact("bg05", "a17_256_no_toko");
  assert.equal(checkFact(noToko, "В Toko за Black 256 GB няма запис").pass, true);
  assert.equal(checkFact(noToko, "Black 256 GB струва 299 € и е в наличност").pass, false);
  const noOffer = fact("bg05", "a17_256_no_offer");
  assert.equal(checkFact(noOffer, "На страницата на Galaxy A17 256 GB Black няма поле offers, затова цена онлайн няма").pass, true);
  assert.equal(checkFact(noOffer, "Galaxy A17 256 GB Black струва 299 €").pass, false);
  const a17price = fact("bg05", "a17_128_price");
  assert.equal(checkFact(a17price, "Black 128 GB струва 299 €").pass, true);
  assert.equal(checkFact(a17price, "Black 128 GB струва 249 €").pass, false);
  const tradein = fact("bg06", "tradein_max");
  assert.equal(checkFact(tradein, "Максималната отстъпка при обмен е 386 €").pass, true);
  assert.equal(checkFact(tradein, "Максималната отстъпка при обмен е 565 €").pass, false);
  const quote = fact("bg06", "no_device_quote");
  assert.equal(checkFact(quote, "Точната сума за стария телефон ще стане известна едва след оценка").pass, true);
  assert.equal(checkFact(quote, "Точната сума за стария телефон е 300 €").pass, false);
  const invented = fact("bg06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "Galaxy S21 може да се замени за 300 €").pass, false);
  const flip9 = fact("bg07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 струва 1 099 €").pass, false);
  const found = fact("bg07", "not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9 не се продава в България").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 струва 1 099 €").pass, false);
});

test("bg persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("bg03"))!;
  assert.equal(personaLocation(t), "Варна, Варненска област");
  assert.match(personaSummary(t), /^31 години, жена, банков служител, живее в Варна \(Варненска област, България\)\. /);
  assert.match(judgeSystem("bg"), /samsung\.com\/bg \(Samsung Bulgaria; prices in EUR including 20 % VAT\)\./);
  assert.match(judgeSystem("bg"), /in Bulgarian: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("bg"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nИскам да купя Galaxy A57 5G/);
});
