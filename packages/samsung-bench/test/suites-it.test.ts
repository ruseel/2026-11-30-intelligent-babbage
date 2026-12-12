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
const tasks = loadTasks(ROOT + "tasks-it");
const ref = json("./fixtures/reference-answers-it.json");
const wrong = json("./fixtures/wrong-answers-it.json");
const personas = new Map((json("../personas/authored-it.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("it is its own suite: tasks-it/, not in all; ids it* infer to it", () => {
  assert.equal(loadSuite(ROOT, "it").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "it"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "it"));
  assert.match(taskFile(ROOT, "it07-flip9-not-sold") ?? "", /tasks-it\/it07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["it01-x", "it02-y"]), "it");
  assert.equal(inferSuite(["de01-x", "it01-y"]), "de,it");
});

test("it suite: Italian questions on samsung.com/it, authored Italian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^it\d{2}-/);
    assert.equal(t.site, "it");
    assert.equal(t.lang, "it");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Italia");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/it\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-it\//);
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

test("Italian euro notation: dot thousands and decimal commas before the currency", () => {
  assert.deepEqual(extractNumbers("1.579 € invece di 1.679,00 €, 599,90 €, 919 EUR, 671 €").map((h) => h.value), [1579, 1679, 599.9, 919, 671]);
  assert.deepEqual(extractNumbers("Versione 1.125 e 4.8 stelle").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
});

test("it grader: negations, promotion vs list price, no invented prices", () => {
  const colors = fact("it01", "in_stock_512_colors");
  assert.equal(checkFact(colors, "In 512 GB, Mint, Pink, Graphite e Cream sono disponibili.").pass, true);
  assert.equal(checkFact(colors, "Mint, Pink e Graphite sono disponibili.").pass, false, "Cream is in stock too; min is 4");
  assert.equal(checkFact(colors, "Mint non è disponibile, Pink nemmeno, Graphite nemmeno.").pass, false);
  const mint = fact("it01", "mint_in_stock");
  assert.equal(checkFact(mint, "Il Mint 512 GB è disponibile.").pass, true);
  assert.equal(checkFact(mint, "Il Mint 512 GB è esaurito.").pass, false);
  const promo = fact("it03", "promo_price"), list = fact("it03", "list_price");
  const right = "Attualmente in promozione a 599 € invece di 599,90 €.";
  assert.deepEqual([checkFact(promo, right).pass, checkFact(list, right).pass], [true, true]);
  const swapped = "Attualmente a 599,90 € invece di 599 €.";
  assert.deepEqual([checkFact(promo, swapped).pass, checkFact(list, swapped).pass], [false, false], "swapped prices fail");
  const stock = fact("it03", "in_stock");
  assert.equal(checkFact(stock, "L'A57 è disponibile.").pass, true);
  assert.equal(checkFact(stock, "L'A57 non è disponibile.").pass, false);
  const noPrice = fact("it02", "no_page_price");
  assert.equal(checkFact(noPrice, "Il Pistachio 128 GB non ha un prezzo online.").pass, true);
  assert.equal(checkFact(noPrice, "Il Pistachio 128 GB costa 819 €.").pass, false);
  const flip9 = fact("it07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Il Flip9 costa 1.399 €.").pass, false);
  const a17 = fact("it05", "no_offer");
  assert.equal(checkFact(a17, "L'A17 5G non ha un prezzo online.").pass, true);
  assert.equal(checkFact(a17, "L'A17 5G costa 299 €.").pass, false);
});

test("it persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("it05"))!;
  assert.equal(personaLocation(t), "Firenze, Toscana");
  assert.match(personaSummary(t), /^45 anni, donna, impiegata amministrativa, abita a Firenze \(Toscana, Italia\)\. /);
  assert.match(judgeSystem("it"), /samsung\.com\/it \(Samsung Italy; prices in EUR including 22 % VAT\)\./);
  assert.match(judgeSystem("it"), /in Italian: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("it"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nCerco un telefono semplice/);
});
