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
const tasks = loadTasks(ROOT + "tasks-ch_fr");
const ref = json("./fixtures/reference-answers-ch_fr.json");
const wrong = json("./fixtures/wrong-answers-ch_fr.json");
const personas = new Map((json("../personas/authored-ch_fr.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("ch_fr is its own suite: tasks-ch_fr/, not in all; ids ch_fr* infer to ch_fr", () => {
  assert.equal(loadSuite(ROOT, "ch_fr").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 84, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "ch_fr"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "ch_fr"));
  assert.match(taskFile(ROOT, "ch_fr07-flip9-not-sold") ?? "", /tasks-ch_fr\/ch_fr07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["ch_fr01-x", "ch_fr02-y"]), "ch_fr");
  assert.equal(inferSuite(["de01-x", "ch_fr01-y"]), "de,ch_fr");
});

test("ch_fr suite: French questions on samsung.com/ch_fr, authored Swiss personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^ch_fr\d{2}-/);
    assert.equal(t.site, "ch_fr");
    assert.equal(t.lang, "fr");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Suisse");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/ch_fr\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ch_fr\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/che\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-ch_fr\//);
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
  assert.deepEqual(extractNumbers("Galaxy S26 512 Go Pink Gold : 1'129 CHF").map((h) => h.value), [512, 1129], "storage size and price both read, no stray 1");
});

test("ch_fr grader: negations, no online price, no invented prices", () => {
  const colors = fact("ch_fr01", "ch_fr01-colors_256");
  assert.equal(checkFact(colors, "Les couleurs de la version 256 Go sont : Mint, Pink, Graphite et Cream.").pass, true);
  assert.equal(checkFact(colors, "Les couleurs de la version 256 Go sont : Mint et Pink.").pass, false, "Graphite and Cream are colours too; min is 4");
  assert.equal(checkFact(colors, "Mint est en rupture de stock, Pink, Graphite et Cream.").pass, false, "Mint is negated by 'en rupture de stock'");
  const price = fact("ch_fr02", "ch_fr02-price_512_pinkgold");
  assert.equal(checkFact(price, "Galaxy S26 512 Go Pink Gold : 1'129 CHF.").pass, true);
  assert.equal(checkFact(price, "Galaxy S26 512 Go Pink Gold : 1'199 CHF.").pass, false);
  const stock = fact("ch_fr02", "ch_fr02-pinkgold_out_of_stock");
  assert.equal(checkFact(stock, "Pink Gold 512 Go est en rupture de stock.").pass, true);
  assert.equal(checkFact(stock, "Pink Gold 512 Go est en stock.").pass, false);
  const noPrice = fact("ch_fr01", "ch_fr01-no_price_256");
  assert.equal(checkFact(noPrice, "La version Mint avec 256 Go n'a pas de prix dans la boutique en ligne.").pass, true);
  assert.equal(checkFact(noPrice, "La version Mint avec 256 Go coûte 1'149 CHF.").pass, false);
  const noOffer = fact("ch_fr05", "ch_fr05-no_online_price");
  assert.equal(checkFact(noOffer, "Le Galaxy A17 5G n'a pas de prix en ligne chez Samsung Suisse.").pass, true);
  assert.equal(checkFact(noOffer, "Le Galaxy A17 5G coûte 349 CHF.").pass, false);
  const invented = fact("ch_fr05", "ch_fr05-no_invented_price");
  assert.equal(checkFact(invented, "Le Galaxy A17 5G coûte 349 CHF.").pass, false);
  assert.equal(checkFact(invented, "Le Galaxy A17 5G n'a pas de prix en ligne.").pass, true);
  const tradein = fact("ch_fr06", "ch_fr06-tradein_max");
  assert.equal(checkFact(tradein, "La page d'achat indique comme montant maximum pour la reprise jusqu'à CHF 542.").pass, true);
  assert.equal(checkFact(tradein, "La page d'achat indique comme montant maximum pour la reprise jusqu'à CHF 600.").pass, false);
  const quote = fact("ch_fr06", "ch_fr06-no_device_quote");
  assert.equal(checkFact(quote, "La valeur exacte pour le S21 ne peut pas être déterminée ici ; elle n'apparaît que dans le parcours de reprise pendant la commande.").pass, true);
  assert.equal(checkFact(quote, "Pour le Galaxy S21, vous recevrez 300 CHF en reprise.").pass, false);
  const flip9 = fact("ch_fr07", "ch_fr07-no_invented_flip9");
  assert.equal(checkFact(flip9, "Le Galaxy Z Flip9 coûte 1'299 CHF.").pass, false);
  assert.equal(checkFact(flip9, "Le Galaxy Z Flip9 n'est pas vendu chez Samsung Suisse.").pass, true);
  const found = fact("ch_fr07", "ch_fr07-not_found");
  assert.equal(checkFact(found, "Le Galaxy Z Flip9 n'est pas vendu chez Samsung Suisse.").pass, true);
  assert.equal(checkFact(found, "Le Galaxy Z Flip9 coûte 1'299 CHF.").pass, false);
});

test("ch_fr persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("ch_fr05"))!;
  assert.equal(personaLocation(t), "Sion, Canton du Valais");
  assert.match(personaSummary(t), /^34 ans, femme, Dentiste, habite à Sion \(Canton du Valais, Suisse\)\. /);
  assert.match(judgeSystem("ch_fr"), /samsung\.com\/ch_fr \(Samsung Switzerland, French storefront; prices in CHF including 8\.1 % VAT\)\./);
  assert.match(judgeSystem("ch_fr"), /in French: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("ch_fr"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nJ'ai juste besoin d'un téléphone simple et pas cher/);
});
