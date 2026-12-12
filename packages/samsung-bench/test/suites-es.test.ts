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
const tasks = loadTasks(ROOT + "tasks-es");
const ref = json("./fixtures/reference-answers-es.json");
const wrong = json("./fixtures/wrong-answers-es.json");
const personas = new Map((json("../personas/authored-es.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("es is its own suite: tasks-es/, not in all; ids es* infer to es", () => {
  assert.equal(loadSuite(ROOT, "es").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "es"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr,it").every((t) => t.site !== "es"));
  assert.match(taskFile(ROOT, "es07-flip9-not-sold") ?? "", /tasks-es\/es07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["es01-x", "es02-y"]), "es");
  assert.equal(inferSuite(["it01-x", "es01-y"]), "it,es");
});

test("es suite: Spanish questions on samsung.com/es, authored Spanish personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^es\d{2}-/);
    assert.equal(t.site, "es");
    assert.equal(t.lang, "es");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "España");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/es\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-es\//);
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

test("Spanish euro notation: dot thousands and decimal commas before the currency", () => {
  assert.deepEqual(extractNumbers("1.499 € en lugar de 1.299,00 €, 899,01 €, 319 EUR, 826 €").map((h) => h.value), [1499, 1299, 899.01, 319, 826]);
  assert.deepEqual(extractNumbers("Versión 1.125 y 4.8 estrellas").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
});

test("es grader: negations, promotion vs list price, no invented prices", () => {
  const colors = fact("es01", "in_stock_512_colors");
  assert.equal(checkFact(colors, "En 512 GB, Grafito y Blanco están disponibles.").pass, true);
  assert.equal(checkFact(colors, "Grafito está disponible.").pass, false, "Blanco is in stock too; min is 2");
  assert.equal(checkFact(colors, "Grafito no está disponible, Blanco tampoco.").pass, false);
  const menta = fact("es01", "menta_no_price");
  assert.equal(checkFact(menta, "El Menta de 512 GB no tiene precio online.").pass, true);
  assert.equal(checkFact(menta, "El Menta de 512 GB cuesta 1.499 €.").pass, false);
  const promo = fact("es03", "promo_price"), list = fact("es03", "list_price");
  const right = "Actualmente en promoción a 489 € en lugar de 579 €.";
  assert.deepEqual([checkFact(promo, right).pass, checkFact(list, right).pass], [true, true]);
  const swapped = "Actualmente a 579 € en lugar de 489 €.";
  assert.deepEqual([checkFact(promo, swapped).pass, checkFact(list, swapped).pass], [false, false], "swapped prices fail");
  const stock = fact("es03", "in_stock");
  assert.equal(checkFact(stock, "El A57 está disponible.").pass, true);
  assert.equal(checkFact(stock, "El A57 no está disponible.").pass, false);
  const noPrice = fact("es02", "no_page_price");
  assert.equal(checkFact(noPrice, "El Pistacho de 512 GB no tiene precio online.").pass, true);
  assert.equal(checkFact(noPrice, "El Pistacho de 512 GB cuesta 899,01 €.").pass, false);
  const flip9 = fact("es07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "El Flip9 cuesta 1.399 €.").pass, false);
  const a17price = fact("es05", "page_price");
  assert.equal(checkFact(a17price, "La página indica 319 € para el A17 5G.").pass, true);
  assert.equal(checkFact(a17price, "La página indica 299 € para el A17 5G.").pass, false);
  const a17stock = fact("es05", "out_of_stock");
  assert.equal(checkFact(a17stock, "El A17 5G está agotado.").pass, true);
  assert.equal(checkFact(a17stock, "El A17 5G está disponible.").pass, false);
});

test("es persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("es05"))!;
  assert.equal(personaLocation(t), "Bilbao, País Vasco");
  assert.match(personaSummary(t), /^45 años, mujer, administrativa, vive en Bilbao \(País Vasco, España\)\. /);
  assert.match(judgeSystem("es"), /samsung\.com\/es \(Samsung Spain; prices in EUR including 21 % VAT\)\./);
  assert.match(judgeSystem("es"), /in Spanish: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("es"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nBusco un móvil sencillo/);
});
