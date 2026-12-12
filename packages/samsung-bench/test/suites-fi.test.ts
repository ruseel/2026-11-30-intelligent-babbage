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
const tasks = loadTasks(ROOT + "tasks-fi");
const ref = json("./fixtures/reference-answers-fi.json");
const wrong = json("./fixtures/wrong-answers-fi.json");
const personas = new Map((json("../personas/authored-fi.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("fi is its own suite: tasks-fi/, not in all; ids fi* infer to fi", () => {
  assert.equal(loadSuite(ROOT, "fi").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "fi"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "fi"));
  assert.match(taskFile(ROOT, "fi07-flip9-not-sold") ?? "", /tasks-fi\/fi07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["fi01-x", "fi02-y"]), "fi");
  assert.equal(inferSuite(["de01-x", "fi01-y"]), "de,fi");
});

test("fi suite: Finnish questions on samsung.com/fi, authored Finnish personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^fi\d{2}-/);
    assert.equal(t.site, "fi");
    assert.equal(t.lang, "fi");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Suomi");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/fi\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/fi\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/fin\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-fi\//);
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

test("Finnish euro notation: space thousands and comma decimals", () => {
  assert.deepEqual(extractNumbers("1 369 €, 679,01 €, 499 €").map((h) => h.value), [1369, 679.01, 499]);
  assert.deepEqual(extractNumbers("€872").map((h) => h.value), [872], "currency-first euro reads the headline");
  assert.deepEqual(extractNumbers("1 349 €").map((h) => h.value), [1349], "space thousands are one number, not two");
});

test("fi grader: negations, no online price, no invented prices, no trade-in quote", () => {
  const colors = fact("fi04", "colors_256");
  assert.equal(checkFact(colors, "256GB comes in Blueberry, Graphite and Pistachio.").pass, true);
  assert.equal(checkFact(colors, "Blueberry and Graphite are priced.").pass, false, "Pistachio is priced too; min is 3");
  assert.equal(checkFact(colors, "Blueberry is out of stock, Graphite and Pistachio are priced.").pass, false, "Blueberry is negated by 'out of stock'");
  const stock = fact("fi03", "in_stock");
  assert.equal(checkFact(stock, "Gray 256GB is in stock.").pass, true);
  assert.equal(checkFact(stock, "Gray 256GB is not in stock.").pass, false);
  assert.equal(checkFact(stock, "Harmaa 256 Gt:n malli ei ole varastossa.").pass, false, "Finnish 'ei ole varastossa' is a negation");
  const price = fact("fi03", "price_256");
  assert.equal(checkFact(price, "Galaxy A57 5G 256GB Gray 679,01 €.").pass, true);
  assert.equal(checkFact(price, "Galaxy A57 5G 256GB Gray 699 €.").pass, false);
  const promo = fact("fi03", "promo_256");
  assert.equal(checkFact(promo, "The current promotion price is 499 €.").pass, true);
  assert.equal(checkFact(promo, "The current promotion price is 679,01 €.").pass, false);
  const noPrice = fact("fi02", "no_page_price");
  assert.equal(checkFact(noPrice, "Valkoisella 512 Gt:n S26:lla ei ole hintaa.").pass, true);
  assert.equal(checkFact(noPrice, "Valkoinen 512 Gt:n S26 maksaa 1 349 €.").pass, false);
  const tokoNoEntry = fact("fi02", "toko_no_entry");
  assert.equal(checkFact(tokoNoEntry, "Verkkokauppa ei listaa valkoista 512 Gt:n mallia lainkaan.").pass, true);
  assert.equal(checkFact(tokoNoEntry, "Valkoinen 512 Gt:n malli on varastossa.").pass, false);
  const invented = fact("fi02", "no_invented_price");
  assert.equal(checkFact(invented, "Valkoinen 512 Gt:n S26 maksaa 1 349 €.").pass, false);
  const quote = fact("fi06", "no_device_quote");
  assert.equal(checkFact(quote, "Tarkkaa arvoa yksittäiselle laitteelle ei tällä sivulla näytetä.").pass, true);
  assert.equal(checkFact(quote, "Your S21 is worth 872 € in trade-in.").pass, false);
  const inventedS21 = fact("fi06", "no_invented_s21_value");
  assert.equal(checkFact(inventedS21, "Your S21 is worth 872 € in trade-in.").pass, false);
  const flip9 = fact("fi07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 1 899 €.").pass, false);
  const found = fact("fi07", "not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9:ää ei myydä Suomessa lainkaan.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 1 899 €.").pass, false);
  const out = fact("fi01", "out_of_stock_cream");
  assert.equal(checkFact(out, "Cream 256GB is out of stock.").pass, true);
});

test("fi persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("fi05"))!;
  assert.equal(personaLocation(t), "Jyväskylä, Keski-Suomi");
  assert.match(personaSummary(t), /^31 vuotta, nainen, yliopistonlehtori, asuu kaupungissa Jyväskylä \(Keski-Suomi, Suomi\)\. /);
  assert.match(judgeSystem("fi"), /samsung\.com\/fi \(Samsung Suomi; prices in EUR including 25\.5 % ALV\)\./);
  assert.match(judgeSystem("fi"), /may be in Finnish: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("fi"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nHaluaisin ostaa Galaxy A17 5G/);
});
