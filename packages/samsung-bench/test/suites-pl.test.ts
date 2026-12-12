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
const tasks = loadTasks(ROOT + "tasks-pl");
const ref = json("./fixtures/reference-answers-pl.json");
const wrong = json("./fixtures/wrong-answers-pl.json");
const personas = new Map((json("../personas/authored-pl.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("pl is its own suite: tasks-pl/, not in all; ids pl* infer to pl", () => {
  assert.equal(loadSuite(ROOT, "pl").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "pl"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "pl"));
  assert.match(taskFile(ROOT, "pl07-flip9-not-sold") ?? "", /tasks-pl\/pl07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["pl01-x", "pl02-y"]), "pl");
  assert.equal(inferSuite(["de01-x", "pl01-y"]), "de,pl");
});

test("pl suite: Polish questions on samsung.com/pl, authored Polish personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^pl\d{2}-/);
    assert.equal(t.site, "pl");
    assert.equal(t.lang, "pl");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Polska");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/pl\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-pl\//);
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

test("Polish zloty notation: space thousands and decimal commas before the currency", () => {
  assert.deepEqual(extractNumbers("5 699 zł, 5 419,00 zł, 3 489,01 zł").map((h) => h.value), [5699, 5419, 3489.01]);
  assert.deepEqual(extractNumbers("Wersja 1.125 i 4.8 punktu").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
  assert.deepEqual(extractNumbers("919 zł").map((h) => h.value), [919], "plain zl: the general pattern reads it");
});

test("pl grader: negations, list vs promo prices, no online price, no invented prices", () => {
  const colors = fact("pl01", "colors_256");
  assert.equal(checkFact(colors, "256 GB w kolorach: Zielony, Różowy, Grafitowy i Kremowy.").pass, true);
  assert.equal(checkFact(colors, "Zielony i Grafitowy w cenie.").pass, false, "Rozowy and Kremowy are priced too; min is 4");
  assert.equal(checkFact(colors, "Zielony niedostępny, Różowy, Grafitowy i Kremowy w cenie.").pass, false, "Zielony is negated by 'niedostępny'");
  const mint = fact("pl01", "mint_in_stock");
  assert.equal(checkFact(mint, "Zielony 256 GB jest dostępny.").pass, true);
  assert.equal(checkFact(mint, "Zielony 256 GB jest niedostępny.").pass, false);
  const promo = fact("pl01", "promo_price");
  assert.equal(checkFact(promo, "Kosztuje w promocji 5 419 zł zamiast 5 699 zł (cena regularna).").pass, true);
  assert.equal(checkFact(promo, "Kosztuje w promocji 5 699 zł zamiast 6 549 zł (cena regularna).").pass, false, "list price is not the promo price");
  const list = fact("pl01", "list_price");
  assert.equal(checkFact(list, "Kosztuje w promocji 5 419 zł zamiast 5 699 zł (cena regularna).").pass, true);
  assert.equal(checkFact(list, "Kosztuje w promocji 5 419 zł.").pass, false, "no list price stated");
  const white = fact("pl02", "promo_price");
  assert.equal(checkFact(white, "Biały kosztuje w promocji 5 599 zł zamiast 5 999 zł (cena regularna).").pass, true);
  assert.equal(checkFact(white, "Biały kosztuje w promocji 5 409 zł zamiast 5 999 zł (cena regularna).").pass, false, "5 409 zl is the other colours' promo");
  const noPrice = fact("pl05", "no_price_256");
  assert.equal(checkFact(noPrice, "Wersja 256 GB nie ma ceny online.").pass, true);
  assert.equal(checkFact(noPrice, "Wersja 256 GB kosztuje 1 499 zł.").pass, false);
  const black = fact("pl05", "black_out_of_stock");
  assert.equal(checkFact(black, "Czarny 128 GB jest niedostępny.").pass, true);
  assert.equal(checkFact(black, "Czarny 128 GB jest dostępny.").pass, false);
  const invented = fact("pl05", "no_price_256");
  assert.equal(checkFact(invented, "Wersja 256 GB kosztuje 1 499 zł.").pass, false);
  const odkup = fact("pl06", "odkup_3000");
  assert.equal(checkFact(odkup, "Program Odkup: nawet do 3 000 zł zniżki.").pass, true);
  const quote = fact("pl06", "no_device_quote");
  assert.equal(checkFact(quote, "Dokładna kwota dla Twojego S21 nie jest znana.").pass, true);
  assert.equal(checkFact(quote, "Za S21 dostaniesz 1 500 zł.").pass, false);
  const flip9 = fact("pl07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 kosztuje 6 499 zł.").pass, false);
  const found = fact("pl07", "not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9 nie jest sprzedawany w Polsce.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 kosztuje 6 499 zł.").pass, false);
});

test("pl persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("pl05"))!;
  assert.equal(personaLocation(t), "Poznań, wielkopolskie");
  assert.match(personaSummary(t), /^33 lat, kobieta, księgowa, mieszka w Poznań \(wielkopolskie, Polska\)\. /);
  assert.match(judgeSystem("pl"), /samsung\.com\/pl \(Samsung Poland; prices in PLN including 23 % VAT\)\./);
  assert.match(judgeSystem("pl"), /in Polish: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("pl"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nChcę kupić Galaxy A17 5G 128 GB/);
});
