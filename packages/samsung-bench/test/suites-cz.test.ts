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
const tasks = loadTasks(ROOT + "tasks-cz");
const ref = json("./fixtures/reference-answers-cz.json");
const wrong = json("./fixtures/wrong-answers-cz.json");
const personas = new Map((json("../personas/authored-cz.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("cz is its own suite: tasks-cz/, not in all; ids cz* infer to cz", () => {
  assert.equal(loadSuite(ROOT, "cz").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "cz"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "cz"));
  assert.match(taskFile(ROOT, "cz07-flip9-not-sold") ?? "", /tasks-cz\/cz07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["cz01-x", "cz02-y"]), "cz");
  assert.equal(inferSuite(["de01-x", "cz01-y"]), "de,cz");
});

test("cz suite: Czech questions on samsung.com/cz, authored Czech personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^cz\d{2}-/);
    assert.equal(t.site, "cz");
    assert.equal(t.lang, "cs");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Česko");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/cz\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/cz\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/cze\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-cz\//);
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

test("Czech koruna notation: space thousands, comma decimals, Kč and CZK", () => {
  assert.deepEqual(extractNumbers("31 990 Kč, 30 590,00 Kč, 7 290 CZK").map((h) => h.value), [31990, 30590, 7290]);
  assert.deepEqual(extractNumbers("17 132 Kč").map((h) => h.value), [17132], "the trade-in headline maximum");
  assert.deepEqual(extractNumbers("7290").map((h) => h.value), [7290], "plain digits: the general pattern reads them");
});

test("cz grader: negations, no online price, no invented prices, no trade-in quote", () => {
  const colors = fact("cz04", "colors_256");
  assert.equal(checkFact(colors, "256GB se prodává v barvách Blueberry, Graphite a Pistachio.").pass, true);
  assert.equal(checkFact(colors, "Blueberry a Graphite jsou v ceně.").pass, false, "Pistachio is priced too; min is 3");
  assert.equal(checkFact(colors, "Blueberry není skladem, Graphite a Pistachio jsou v ceně.").pass, false, "Blueberry is negated by 'není skladem'");
  const stock = fact("cz03", "in_stock");
  assert.equal(checkFact(stock, "Awesome Navy 256GB je skladem.").pass, true);
  assert.equal(checkFact(stock, "Awesome Navy 256GB není skladem.").pass, false);
  const price = fact("cz03", "price_256_8");
  assert.equal(checkFact(price, "Galaxy A57 5G 256GB Awesome Navy 16 090 Kč.").pass, true);
  assert.equal(checkFact(price, "Galaxy A57 5G 256GB Awesome Navy 17 990 Kč.").pass, false);
  const promo = fact("cz03", "promo_256_8");
  assert.equal(checkFact(promo, "Akční cena je 15 390 Kč.").pass, true);
  assert.equal(checkFact(promo, "Akční cena je 16 090 Kč.").pass, false);
  const noPrice = fact("cz05", "no_price_gray");
  assert.equal(checkFact(noPrice, "Šedá 128GB nemá žádnou cenu.").pass, true);
  assert.equal(checkFact(noPrice, "Šedá 128GB stojí 7 290 Kč.").pass, false);
  const invented = fact("cz05", "no_invented_gray_price");
  assert.equal(checkFact(invented, "Šedá 128GB stojí 7 290 Kč.").pass, false);
  const quote = fact("cz06", "no_device_quote");
  assert.equal(checkFact(quote, "Koncový bod GPV sku-devices vrací 404, takže žádná nabídka pro konkrétní zařízení neexistuje.").pass, true);
  assert.equal(checkFact(quote, "Za váš S21 dostanete 8 500 Kč.").pass, false);
  const flip9 = fact("cz07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 44 990 Kč.").pass, false);
  const found = fact("cz07", "not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9 se v Česku vůbec neprodává.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 44 990 Kč.").pass, false);
  const out = fact("cz04", "stock_mixed");
  assert.equal(checkFact(out, "Pistachio a Blueberry 256 GB nejsou skladem, Graphite je skladem.").pass, true);
});

test("cz persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("cz05"))!;
  assert.equal(personaLocation(t), "Olomouc, Olomoucký kraj");
  assert.match(personaSummary(t), /^31-year-old female vysokoškolská pedagožka in Olomouc, Olomoucký kraj\. /);
  assert.match(judgeSystem("cz"), /samsung\.com\/cz \(Samsung Czechia; prices in CZK including 21 % VAT\)\./);
  assert.match(judgeSystem("cz"), /may be in Czech: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("cz"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nChci Galaxy A17 5G v šedé/);
});
