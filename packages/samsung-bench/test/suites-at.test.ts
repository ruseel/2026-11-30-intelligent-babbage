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
const tasks = loadTasks(ROOT + "tasks-at");
const ref = json("./fixtures/reference-answers-at.json");
const wrong = json("./fixtures/wrong-answers-at.json");
const personas = new Map((json("../personas/authored-at.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("at is its own suite: tasks-at/, not in all; ids at* infer to at", () => {
  assert.equal(loadSuite(ROOT, "at").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "at"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "at"));
  assert.match(taskFile(ROOT, "at07-flip9-not-sold") ?? "", /tasks-at\/at07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["at01-x", "at02-y"]), "at");
  assert.equal(inferSuite(["de01-x", "at01-y"]), "de,at");
});

test("at suite: German questions on samsung.com/at, authored Austrian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^at\d{2}-/);
    assert.equal(t.site, "at");
    assert.equal(t.lang, "de");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Österreich");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/at\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/at\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/aut\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-at\//);
      if (f.critical && (f.kind === "number" || f.kind === "enum")) assert.ok(f.raw, `${t.id}/${f.id} raw`);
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

test("German euro notation: currency first, dot thousands and decimal commas", () => {
  assert.deepEqual(extractNumbers("€ 1.299, € 1.299,00, € 309, € 1.099").map((h) => h.value), [1299, 1299, 309, 1099]);
  assert.deepEqual(extractNumbers("1.299 €, 1.499,00 €").map((h) => h.value), [1299, 1499], "currency after: the French pattern still reads it");
  assert.deepEqual(extractNumbers("Version 1.125 und 4.8 Punkte").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
  assert.deepEqual(extractNumbers("€ 521").map((h) => h.value), [521], "plain euro-first: read once, not twice");
});

test("at grader: negations, no online price, no invented prices", () => {
  const colors = fact("at01", "colors_256");
  assert.equal(checkFact(colors, "256 GB gibt es in Mint, Pink, Graphite und Cream.").pass, true);
  assert.equal(checkFact(colors, "Mint, Pink und Graphite gibt es.").pass, false, "Cream is priced too; min is 4");
  assert.equal(checkFact(colors, "Mint ist nicht auf Lager, Pink, Graphite und Cream schon.").pass, false, "Mint is negated by 'nicht auf Lager'");
  const mint = fact("at01", "mint_in_stock");
  assert.equal(checkFact(mint, "Mint 256 GB ist auf Lager.").pass, true);
  assert.equal(checkFact(mint, "Mint 256 GB ist nicht auf Lager.").pass, false);
  const price = fact("at01", "price_256");
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint kostet 1.299 €.").pass, true);
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint kostet 1.499 €.").pass, false);
  const noPrice = fact("at02", "no_page_price");
  assert.equal(checkFact(noPrice, "Die S26+ 256 GB hat keinen Preis auf der Kaufseite.").pass, true);
  assert.equal(checkFact(noPrice, "Die S26+ 256 GB kostet 1.349 €.").pass, false);
  const stub = fact("at02", "toko_stub");
  assert.equal(checkFact(stub, "Die Galaxy S26+ 256 GB ist nicht online bestellbar.").pass, true);
  assert.equal(checkFact(stub, "Die Galaxy S26+ 256 GB ist zu bestellen.").pass, false);
  const invented = fact("at02", "no_invented_price");
  assert.equal(checkFact(invented, "Die S26+ 256 GB kostet 1.349 €.").pass, false);
  const fe = fact("at04", "fe256_out_of_stock");
  assert.equal(checkFact(fe, "Beide S26 FE 256 GB Farben sind ausverkauft.").pass, true);
  assert.equal(checkFact(fe, "Das S26 FE 256 GB ist in Graphite auf Lager.").pass, false);
  const noTradein = fact("at06", "no_tradein_amount");
  assert.equal(checkFact(noTradein, "Die Flip8-Kaufseite zeigt keinen Eintausch-Betrag.").pass, true);
  assert.equal(checkFact(noTradein, "Der Eintausch-Betrag beträgt 350 €.").pass, false);
  const noQuote = fact("at06", "no_device_quote");
  assert.equal(checkFact(noQuote, "Ein genauer Betrag ist hier nicht bekannt.").pass, true);
  const flip9 = fact("at07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Der Galaxy Z Flip9 kostet 1.299 €.").pass, false);
  const found = fact("at07", "not_found");
  assert.equal(checkFact(found, "Der Galaxy Z Flip9 wird in Österreich nicht verkauft.").pass, true);
  assert.equal(checkFact(found, "Der Galaxy Z Flip9 kostet 1.299 €.").pass, false);
  const a17 = fact("at05", "no_online_price");
  assert.equal(checkFact(a17, "Das Galaxy A17 5G hat im Samsung Online-Shop keinen Online-Preis.").pass, true);
  assert.equal(checkFact(a17, "Das Galaxy A17 5G kostet 279 €.").pass, false);
});

test("at persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("at05"))!;
  assert.equal(personaLocation(t), "Innsbruck, Tirol");
  assert.match(personaSummary(t), /^52 Jahre, weiblich, Buchhalterin, wohnt in Innsbruck \(Tirol, Österreich\)\. /);
  assert.match(judgeSystem("at"), /samsung\.com\/at \(Samsung Austria; prices in EUR including 20 % VAT\)\./);
  assert.match(judgeSystem("at"), /in German: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("at"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nIch brauche nur ein einfaches/);
});
