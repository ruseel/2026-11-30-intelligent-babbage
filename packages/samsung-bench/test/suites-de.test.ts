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
const tasks = loadTasks(ROOT + "tasks-de");
const ref = json("./fixtures/reference-answers-de.json");
const wrong = json("./fixtures/wrong-answers-de.json");
const personas = new Map((json("../personas/sampled-de.json").personas as { uuid: string; age: number; row_offset: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("de is its own suite: tasks-de/, not in all; ids de* infer to de", () => {
  assert.equal(loadSuite(ROOT, "de").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "de"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca").every((t) => t.site !== "de"));
  assert.match(taskFile(ROOT, "de07-flip9-not-sold") ?? "", /tasks-de\/de07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["de01-x", "de02-y"]), "de");
  assert.equal(inferSuite(["ca01-x", "de01-y"]), "ca,de");
});

test("de suite: German questions on samsung.com/de, Nemotron-Personas-Germany personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^de\d{2}-/);
    assert.equal(t.site, "de");
    assert.equal(t.lang, "de");
    assert.equal(t.persona.dataset, "nvidia/Nemotron-Personas-Germany");
    assert.equal(t.persona.country, "Deutschland");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.row_offset === t.persona.row_offset && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/de\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-de\//);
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

test("German euro notation: thousands dots and decimal commas before the currency", () => {
  assert.deepEqual(extractNumbers("1.499 € statt 1.599,00 €, 521,00 Euro, 2.149 EUR, 579 €").map((h) => h.value), [1499, 1599, 521, 2149, 579]);
  assert.deepEqual(extractNumbers("Version 1.125 und 4.8 Sterne").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
});

test("de grader: negations, promotion vs list price, no invented prices", () => {
  const colors = fact("de01", "in_stock_512_colors");
  assert.equal(checkFact(colors, "Mit 512 GB sind Graphite, Pink und Cream auf Lager.").pass, true);
  assert.equal(checkFact(colors, "Graphit, Rosa und Creme sind lieferbar.").pass, true, "German colour names");
  assert.equal(checkFact(colors, "Graphite ist nicht auf Lager, Pink nicht, Cream auch nicht.").pass, false);
  const mint = fact("de01", "mint_out_of_stock");
  assert.equal(checkFact(mint, "Mint mit 512 GB ist derzeit ausverkauft.").pass, true);
  assert.equal(checkFact(mint, "Mint ist auf Lager.").pass, false);
  const promo = fact("de03", "promo_price"), list = fact("de03", "list_price");
  const right = "Aktuell im Angebot für 521 € statt regulär 579 €.";
  assert.deepEqual([checkFact(promo, right).pass, checkFact(list, right).pass], [true, true]);
  const swapped = "Aktuell für 579 € statt regulär 521 €.";
  assert.deepEqual([checkFact(promo, swapped).pass, checkFact(list, swapped).pass], [false, false], "swapped prices fail");
  const stock = fact("de03", "in_stock");
  assert.equal(checkFact(stock, "Awesome Navy ist auf Lager.").pass, true);
  assert.equal(checkFact(stock, "Awesome Navy ist nicht lieferbar.").pass, false);
  const a17 = fact("de05", "no_invented_price");
  assert.equal(checkFact(a17, "Das Galaxy A17 5G kostet 199 €.").pass, false);
  assert.equal(checkFact(a17, "Das Galaxy A17 5G hat im Shop keinen Preis.").pass, true);
  const flip9 = fact("de07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Das Flip9 kostet 1.399 €.").pass, false);
  const ship = fact("de02", "ships_from_25_12");
  assert.equal(checkFact(ship, "Voraussichtlicher Versand ab dem 25. Dezember.").pass, true);
  assert.equal(checkFact(ship, "Lieferung in 2–3 Werktagen.").pass, false);
});

test("de persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("de05"))!;
  assert.equal(personaLocation(t), "Plön, Schleswig-Holstein");
  assert.match(personaSummary(t), /^81 Jahre, weiblich, wohnt in Plön \(Schleswig-Holstein, Deutschland\)\. /);
  assert.match(judgeSystem("de"), /samsung\.com\/de \(Samsung Germany; prices in EUR including 19 % VAT\)\./);
  assert.match(judgeSystem("de"), /in German: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("de"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nIch brauche nur ein einfaches/);
});
