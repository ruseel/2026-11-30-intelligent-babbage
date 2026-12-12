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
const tasks = loadTasks(ROOT + "tasks-co");
const ref = json("./fixtures/reference-answers-co.json");
const wrong = json("./fixtures/wrong-answers-co.json");
const personas = new Map((json("../personas/authored-co.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("co is its own suite: tasks-co/, not in all; ids co* infer to co", () => {
  assert.equal(loadSuite(ROOT, "co").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "co"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "co"));
  assert.match(taskFile(ROOT, "co07-flip9-not-sold") ?? "", /tasks-co\/co07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["co01-x", "co02-y"]), "co");
  assert.equal(inferSuite(["de01-x", "co01-y"]), "de,co");
});

test("co suite: Spanish questions on samsung.com/co, authored Spanish personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^co\d{2}-/);
    assert.equal(t.site, "co");
    assert.equal(t.lang, "es");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Colombia");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/co\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-co\//);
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

test("Colombian peso notation: dot thousands after $, comma thousands stay Western", () => {
  assert.deepEqual(extractNumbers("$4.679.900, $2.561.200, $32,999").map((h) => h.value), [4679900, 2561200, 32999]);
  assert.deepEqual(extractNumbers("Versión 1.125 y 4.8 puntos").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
  assert.deepEqual(extractNumbers("$521").map((h) => h.value), [521], "plain $: the general pattern reads it");
  assert.deepEqual(extractNumbers("R$ 6.998,89").map((h) => h.value), [6998.89], "Brazilian real is not read as pesos");
});

test("co grader: negations, no online price, no invented prices", () => {
  const colors = fact("co02", "in_stock_colors");
  assert.equal(checkFact(colors, "256 GB con precio: Violeta Cobalto, Negro, Azul Cielo y Blanco.").pass, true);
  assert.equal(checkFact(colors, "Violeta Cobalto y Negro están en stock.").pass, false, "Azul Cielo and Blanco are priced too; min is 4");
  assert.equal(checkFact(colors, "Violeta Cobalto no está en stock, Negro, Azul Cielo y Blanco tienen precio.").pass, false, "Violeta Cobalto is negated by 'no está en stock'");
  const navy = fact("co03", "navy_in_stock");
  assert.equal(checkFact(navy, "Azul Marino 256 GB está en stock.").pass, true);
  assert.equal(checkFact(navy, "Azul Marino 256 GB no está en stock.").pass, false, "the tempered token must not match across 'no'");
  const price = fact("co03", "price_256");
  assert.equal(checkFact(price, "Galaxy A57 5G 256 GB Azul Marino $2.899.900.").pass, true);
  assert.equal(checkFact(price, "Galaxy A57 5G 256 GB Azul Marino $2.499.900.").pass, false);
  const noPrice = fact("co02", "s26plus_no_page_price");
  assert.equal(checkFact(noPrice, "El S26+ de 256 GB no tiene precio en la página.").pass, true);
  assert.equal(checkFact(noPrice, "El S26+ de 256 GB cuesta $5.549.901.").pass, false);
  const noOffer = fact("co03", "a57_128_no_price");
  assert.equal(checkFact(noOffer, "La versión de 128 GB no tiene precio en línea.").pass, true);
  assert.equal(checkFact(noOffer, "La versión de 128 GB cuesta $1.999.900.").pass, false);
  const invented = fact("co03", "no_invented_128_price");
  assert.equal(checkFact(invented, "La versión de 128 GB cuesta $1.999.900.").pass, false);
  const upto = fact("co06", "upto_2561200");
  assert.equal(checkFact(upto, "Samsung da hasta $2.561.200 en retoma.").pass, true);
  const quote = fact("co06", "no_device_quote");
  assert.equal(checkFact(quote, "El importe exacto para tu teléfono antiguo solo aparece durante el pedido.").pass, true);
  assert.equal(checkFact(quote, "Por tu teléfono antiguo te dan $2.000.000.").pass, false);
  const flip9 = fact("co07", "no_invented_flip9_price");
  assert.equal(checkFact(flip9, "El Galaxy Z Flip9 cuesta $5.679.900.").pass, false);
  const found = fact("co07", "not_found");
  assert.equal(checkFact(found, "El Galaxy Z Flip9 no se vende en Colombia.").pass, true);
  assert.equal(checkFact(found, "El Galaxy Z Flip9 cuesta $5.679.900.").pass, false);
});

test("co persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("co05"))!;
  assert.equal(personaLocation(t), "Bucaramanga, Santander");
  assert.match(personaSummary(t), /^36 años, mujer, contadora, vive en Bucaramanga \(Santander, Colombia\)\. /);
  assert.match(judgeSystem("co"), /samsung\.com\/co \(Samsung Colombia; prices in COP including 19 % IVA\)\./);
  assert.match(judgeSystem("co"), /in Spanish: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("co"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nQuiero comprar el Galaxy A17 5G de 256 GB/);
});
