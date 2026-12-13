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
const tasks = loadTasks(ROOT + "tasks-be_fr");
const ref = json("./fixtures/reference-answers-be_fr.json");
const wrong = json("./fixtures/wrong-answers-be_fr.json");
const personas = new Map((json("../personas/authored-be_fr.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("be_fr is its own suite: tasks-be_fr/, not in all; ids be_fr* infer to be_fr, before be", () => {
  assert.equal(loadSuite(ROOT, "be_fr").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "be_fr"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "be_fr"));
  assert.match(taskFile(ROOT, "be_fr07-flip9-not-sold") ?? "", /tasks-be_fr\/be_fr07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["be_fr01-x", "be_fr02-y"]), "be_fr");
  assert.equal(inferSuite(["be01-x", "be_fr01-y"]), "be_fr,be");
  assert.equal(inferSuite(["de01-x", "be_fr01-y"]), "de,be_fr");
});

test("be_fr suite: French questions on samsung.com/be_fr, authored Luxembourg personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^be_fr\d{2}-/);
    assert.equal(t.site, "be_fr");
    assert.equal(t.lang, "fr");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Luxembourg");
    assert.equal(typeof t.persona.row_offset, "undefined", "authored personas carry no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/be_fr\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/be_fr\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-be_fr\//);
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

test("French euro notation: space thousands and decimal commas", () => {
  assert.deepEqual(extractNumbers("1 299 €, 1 499 €, 659 €, 1 099 €").map((h) => h.value), [1299, 1499, 659, 1099]);
  assert.deepEqual(extractNumbers("1 299,00 €, 739 €").map((h) => h.value), [1299, 739]);
  assert.deepEqual(extractNumbers("Version 1.125 et 4.8 points").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
  assert.deepEqual(extractNumbers("899 €").map((h) => h.value), [899], "plain euro-after: read once, not twice");
});

test("be_fr grader: negations, no online price, no invented prices, no trade-in quote", () => {
  const colors = fact("be_fr01", "colors_256");
  assert.equal(checkFact(colors, "Le 256 Go existe en Mint, Pink, Graphite et Cream.").pass, true);
  assert.equal(checkFact(colors, "Mint, Pink et Graphite sont là.").pass, false, "Cream is priced too; min is 4");
  assert.equal(checkFact(colors, "Mint n'est pas en stock, Pink, Graphite et Cream le sont.").pass, false, "Mint is negated by 'pas en stock'");
  const mint = fact("be_fr01", "mint_in_stock");
  assert.equal(checkFact(mint, "Le Mint 256 Go est en stock.").pass, true);
  assert.equal(checkFact(mint, "Le Mint 256 Go n'est pas en stock.").pass, false);
  const price = fact("be_fr01", "price_256");
  assert.equal(checkFact(price, "Le Galaxy Z Flip8 256 Go en Mint coûte 1 299 €.").pass, true);
  assert.equal(checkFact(price, "Le Galaxy Z Flip8 256 Go en Mint coûte 1 499 €.").pass, false);
  const noPrice = fact("be_fr02", "no_page_price");
  assert.equal(checkFact(noPrice, "Le S26+ 256 Go n'a pas de prix sur la page d'achat.").pass, true);
  assert.equal(checkFact(noPrice, "Le S26+ 256 Go coûte 1 349 €.").pass, false);
  const archived = fact("be_fr02", "toko_archived");
  assert.equal(checkFact(archived, "Le Galaxy S26+ 256 Go est indiqué ARCHIVED chez Toko.").pass, true);
  assert.equal(checkFact(archived, "Le Galaxy S26+ 256 Go est commandable.").pass, false);
  const invented = fact("be_fr02", "no_invented_price");
  assert.equal(checkFact(invented, "Le S26+ 256 Go coûte 1 349 €.").pass, false);
  const quote = fact("be_fr06", "no_device_quote");
  assert.equal(checkFact(quote, "Pour votre Galaxy S21, aucun montant précis n'est affiché : le montant exact n'est connu que pendant la commande.").pass, true);
  assert.equal(checkFact(quote, "Le S21 vaut 200 €.").pass, false);
  const s21 = fact("be_fr06", "no_invented_s21_value");
  assert.equal(checkFact(s21, "Le S21 vaut 200 €.").pass, false);
  const flip9 = fact("be_fr07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Le Galaxy Z Flip9 coûte 1 299 €.").pass, false);
  const found = fact("be_fr07", "not_found");
  assert.equal(checkFact(found, "Le Galaxy Z Flip9 n'est pas vendu sur samsung.com/be_fr.").pass, true);
  assert.equal(checkFact(found, "Le Galaxy Z Flip9 coûte 1 299 €.").pass, false);
  const lilac = fact("be_fr05", "no_invented_price");
  assert.equal(checkFact(lilac, "Le Galaxy A57 5G 512 Go en Awesome Lilac coûte 739 €.").pass, false);
});

test("be_fr persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("be_fr05"))!;
  assert.equal(personaLocation(t), "Ettelbruck, Ettelbruck");
  assert.match(personaSummary(t), /^38 ans, homme, comptable, habite à Ettelbruck \(Ettelbruck, Luxembourg\)\. /);
  assert.match(judgeSystem("be_fr"), /samsung\.com\/be_fr \(Samsung Belgium, French storefront; prices in EUR including 21 % VAT\)\./);
  assert.match(judgeSystem("be_fr"), /in French: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("be_fr"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nJe veux acheter un Galaxy A57/);
});
