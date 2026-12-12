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
const tasks = loadTasks(ROOT + "tasks-ch");
const ref = json("./fixtures/reference-answers-ch.json");
const wrong = json("./fixtures/wrong-answers-ch.json");
const personas = new Map((json("../personas/authored-ch.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("ch is its own suite: tasks-ch/, not in all; ids ch* infer to ch", () => {
  assert.equal(loadSuite(ROOT, "ch").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "ch"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "ch"));
  assert.match(taskFile(ROOT, "ch07-flip9-not-sold") ?? "", /tasks-ch\/ch07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["ch01-x", "ch02-y"]), "ch");
  assert.equal(inferSuite(["de01-x", "ch01-y"]), "de,ch");
});

test("ch suite: German questions on samsung.com/ch, authored Swiss personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^ch\d{2}-/);
    assert.equal(t.site, "ch");
    assert.equal(t.lang, "de");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Schweiz");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/ch\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ch\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/che\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-ch\//);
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

test("Swiss franc notation: apostrophe thousands separator, comma decimal, CHF/Fr. markers", () => {
  assert.deepEqual(extractNumbers("1'149,00 CHF").map((h) => h.value), [1149], "typographic apostrophe + comma decimal");
  assert.deepEqual(extractNumbers("1'149,00 CHF").map((h) => h.value), [1149], "ASCII apostrophe after normalize()");
  assert.deepEqual(extractNumbers("CHF 1'149").map((h) => h.value), [1149], "CHF prefix");
  assert.deepEqual(extractNumbers("979,00 CHF").map((h) => h.value), [979], "no thousands separator");
  assert.deepEqual(extractNumbers("549 CHF").map((h) => h.value), [549], "plain CHF: the general pattern reads it");
  assert.deepEqual(extractNumbers("1'299,00 CHF statt 1'199,00 CHF").map((h) => h.value), [1299, 1199]);
  assert.deepEqual(extractNumbers("Fr. 1'149.–").map((h) => h.value), [1149], "Fr. prefix");
  assert.deepEqual(extractNumbers("Version 1.125 und 4.8 Sterne").map((h) => h.value), [1.125, 4.8], "plain decimals untouched");
  assert.deepEqual(extractNumbers("Galaxy S26 512 GB Pink Gold: 1'129 CHF").map((h) => h.value), [512, 1129], "storage size and price both read, no stray 1");
});

test("ch grader: negations, no online price, no invented prices", () => {
  const colors = fact("ch01", "colors_256");
  assert.equal(checkFact(colors, "Farben der 256-GB-Version sind: Mint, Pink, Graphite und Cream.").pass, true);
  assert.equal(checkFact(colors, "Farben der 256-GB-Version sind: Mint und Pink.").pass, false, "Graphite and Cream are colours too; min is 4");
  assert.equal(checkFact(colors, "Mint ist ausverkauft, Pink, Graphite und Cream.").pass, false, "Mint is negated by 'ausverkauft'");
  const price = fact("ch02", "price_512_pinkgold");
  assert.equal(checkFact(price, "Galaxy S26 512 GB Pink Gold: 1'129 CHF.").pass, true);
  assert.equal(checkFact(price, "Galaxy S26 512 GB Pink Gold: 1'199 CHF.").pass, false);
  const stock = fact("ch02", "pinkgold_out_of_stock");
  assert.equal(checkFact(stock, "Pink Gold 512 GB ist ausverkauft.").pass, true);
  assert.equal(checkFact(stock, "Pink Gold 512 GB ist auf Lager.").pass, false);
  const noPrice = fact("ch01", "no_price_256");
  assert.equal(checkFact(noPrice, "Die Mint-Version mit 256 GB hat keinen Preis im Online-Shop.").pass, true);
  assert.equal(checkFact(noPrice, "Die Mint-Version mit 256 GB kostet 1'149 CHF.").pass, false);
  const noOffer = fact("ch05", "no_online_price");
  assert.equal(checkFact(noOffer, "Das Galaxy A17 5G hat keinen Online-Preis bei Samsung Schweiz.").pass, true);
  assert.equal(checkFact(noOffer, "Das Galaxy A17 5G kostet 349 CHF.").pass, false);
  const invented = fact("ch05", "no_invented_price");
  assert.equal(checkFact(invented, "Das Galaxy A17 5G kostet 349 CHF.").pass, false);
  assert.equal(checkFact(invented, "Das Galaxy A17 5G hat keinen Online-Preis.").pass, true);
  const tradein = fact("ch06", "tradein_max");
  assert.equal(checkFact(tradein, "Die Kaufseite nennt als Höchstbetrag für den Eintausch bis zu CHF 542.").pass, true);
  assert.equal(checkFact(tradein, "Die Kaufseite nennt als Höchstbetrag für den Eintausch bis zu CHF 600.").pass, false);
  const quote = fact("ch06", "no_device_quote");
  assert.equal(checkFact(quote, "Der genaue Wert für das S21 kann hier nicht ermittelt werden; er wird erst im Eintausch-Ablauf während der Bestellung angezeigt.").pass, true);
  assert.equal(checkFact(quote, "Für das Galaxy S21 bekommen Sie 300 CHF im Eintausch.").pass, false);
  const flip9 = fact("ch07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Das Galaxy Z Flip9 kostet 1'299 CHF.").pass, false);
  assert.equal(checkFact(flip9, "Das Galaxy Z Flip9 ist bei Samsung Schweiz nicht erhältlich.").pass, true);
  const found = fact("ch07", "not_found");
  assert.equal(checkFact(found, "Das Galaxy Z Flip9 ist bei Samsung Schweiz nicht erhältlich.").pass, true);
  assert.equal(checkFact(found, "Das Galaxy Z Flip9 kostet 1'299 CHF.").pass, false);
});

test("ch persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("ch05"))!;
  assert.equal(personaLocation(t), "Luzern, Kanton Luzern");
  assert.match(personaSummary(t), /^34 Jahre alt, Frau, Zahnärztin, wohnt in Luzern \(Kanton Luzern, Schweiz\)\. /);
  assert.match(judgeSystem("ch"), /samsung\.com\/ch \(Samsung Switzerland; prices in CHF including 8\.1 % VAT\)\./);
  assert.match(judgeSystem("ch"), /in German: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("ch"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nIch brauche nur ein einfaches, günstiges Handy/);
});
