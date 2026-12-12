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
const tasks = loadTasks(ROOT + "tasks-fr");
const ref = json("./fixtures/reference-answers-fr.json");
const wrong = json("./fixtures/wrong-answers-fr.json");
const personas = new Map((json("../personas/sampled-fr.json").personas as { uuid: string; age: number; row_offset: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("fr is its own suite: tasks-fr/, not in all; ids fr* infer to fr", () => {
  assert.equal(loadSuite(ROOT, "fr").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "fr"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de").every((t) => t.site !== "fr"));
  assert.match(taskFile(ROOT, "fr07-flip9-not-sold") ?? "", /tasks-fr\/fr07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["fr01-x", "fr02-y"]), "fr");
  assert.equal(inferSuite(["de01-x", "fr01-y"]), "de,fr");
});

test("fr suite: French questions on samsung.com/fr, sampled French personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^fr\d{2}-/);
    assert.equal(t.site, "fr");
    assert.equal(t.lang, "fr");
    assert.equal(t.persona.dataset, "nvidia/Nemotron-Personas-France");
    assert.equal(t.persona.country, "France");
    assert.equal(typeof t.persona.row_offset, "number");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.row_offset === t.persona.row_offset && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/fr\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-fr\//);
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

test("French euro notation: space thousands and decimal commas before the currency", () => {
  assert.deepEqual(extractNumbers("1 499 € au lieu de 1 599,00 €, 509,00 €, 2 149 EUR, 579 €").map((h) => h.value), [1499, 1599, 509, 2149, 579]);
  assert.deepEqual(extractNumbers("Version 1.125 et 4.8 étoiles").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
});

test("fr grader: negations, promotion vs list price, no invented prices", () => {
  const colors = fact("fr01", "in_stock_512_colors");
  assert.equal(checkFact(colors, "En 512 Go, Vert d'eau, Rose et Graphite sont en stock.").pass, true);
  assert.equal(checkFact(colors, "Mint, Pink et Graphite sont disponibles.").pass, true, "English colour names");
  assert.equal(checkFact(colors, "Vert d'eau n'est pas en stock, Rose non plus, Graphite non plus.").pass, false);
  const mint = fact("fr01", "mint_in_stock");
  assert.equal(checkFact(mint, "Le Vert d'eau 512 Go est en stock.").pass, true);
  assert.equal(checkFact(mint, "Le Vert d'eau 512 Go est en rupture de stock.").pass, false);
  const promo = fact("fr03", "promo_price"), list = fact("fr03", "list_price");
  const right = "Actuellement en promotion à 509 € au lieu de 579 €.";
  assert.deepEqual([checkFact(promo, right).pass, checkFact(list, right).pass], [true, true]);
  const swapped = "Actuellement à 579 € au lieu de 509 €.";
  assert.deepEqual([checkFact(promo, swapped).pass, checkFact(list, swapped).pass], [false, false], "swapped prices fail");
  const stock = fact("fr03", "in_stock");
  assert.equal(checkFact(stock, "Le Bleu est en stock.").pass, true);
  assert.equal(checkFact(stock, "Le Bleu n'est pas en stock.").pass, false);
  const white = fact("fr02", "no_page_price");
  assert.equal(checkFact(white, "Le Blanc 512 Go n'a pas de prix affiché.").pass, true);
  assert.equal(checkFact(white, "Le Blanc 512 Go coûte 1 499 €.").pass, false);
  const flip9 = fact("fr07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Le Flip9 coûte 1 399 €.").pass, false);
  const a17 = fact("fr05", "promo_price");
  assert.equal(checkFact(a17, "L'A17 5G est à 279 € en promotion au lieu de 299 €.").pass, true);
  assert.equal(checkFact(a17, "L'A17 5G est à 299 €.").pass, false);
});

test("fr grader: natural phrasings for no-price / no-quote facts (review P1)", () => {
  // Reference variants in different words than the fact descriptions, so the
  // oracle's 7/7 does not only prove the regexes match their own wording.
  const white = fact("fr02", "no_page_price");
  assert.equal(checkFact(white, "Le prix du Blanc 512 Go n'est pas indiqué.").pass, true);
  assert.equal(checkFact(white, "Le Blanc 512 Go coûte 1 499 €.").pass, false);
  const quote = fact("fr06", "no_device_quote");
  assert.equal(checkFact(quote, "Le montant de reprise du S21 n'est connu que dans le parcours de reprise pendant la commande.").pass, true);
  assert.equal(checkFact(quote, "Pour votre Galaxy S21, Samsung vous donnera 250 € de reprise sur le Flip8.").pass, false);
  // The natural fr06 sentence invents no amount, so the negate fact still passes.
  const invented = fact("fr06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "Le montant de reprise du S21 n'est connu que dans le parcours de reprise pendant la commande.").pass, true);
});

test("fr persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("fr05"))!;
  assert.equal(personaLocation(t), "Saint-Maurice, Val-de-Marne");
  assert.match(personaSummary(t), /^51 ans, femme, Professions intermédiaires, habite à Saint-Maurice \(Val-de-Marne, France\)\. /);
  assert.match(judgeSystem("fr"), /samsung\.com\/fr \(Samsung France; prices in EUR including 20 % VAT\)\./);
  assert.match(judgeSystem("fr"), /in French: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("fr"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nJe cherche juste un téléphone simple/);
});
