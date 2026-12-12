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
const tasks = loadTasks(ROOT + "tasks-pe");
const ref = json("./fixtures/reference-answers-pe.json");
const wrong = json("./fixtures/wrong-answers-pe.json");
const personas = new Map((json("../personas/authored-pe.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("pe is its own suite: tasks-pe/, not in all; ids pe* infer to pe", () => {
  assert.equal(loadSuite(ROOT, "pe").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "pe"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "pe"));
  assert.match(taskFile(ROOT, "pe07-flip9-not-sold") ?? "", /tasks-pe\/pe07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["pe01-x", "pe02-y"]), "pe");
  assert.equal(inferSuite(["de01-x", "pe01-y"]), "de,pe");
});

test("pe suite: Spanish questions on samsung.com/pe, authored Spanish personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^pe\d{2}-/);
    assert.equal(t.site, "pe");
    assert.equal(t.lang, "es");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Perú");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/pe\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/pe\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/(?:per|gbr)\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-pe\//);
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

test("Peruvian sol notation: S/ prefix, comma thousands and dot decimals", () => {
  assert.deepEqual(extractNumbers("S/ 4,799.00, PEN 5,599.01, S/ 3,999").map((h) => h.value), [4799, 5599.01, 3999]);
  assert.deepEqual(extractNumbers("S/ 3,180").map((h) => h.value), [3180]);
  assert.deepEqual(extractNumbers("1549").map((h) => h.value), [1549], "plain digits: the general pattern reads them");
});

test("pe grader: negations, no online price, no invented prices, no trade-in quote", () => {
  const colors = fact("pe04", "fe256_colors");
  assert.equal(checkFact(colors, "El S26 FE de 256 GB viene en Pistachio, Graphite y Blueberry.").pass, true);
  assert.equal(checkFact(colors, "Pistachio y Graphite tienen precio.").pass, false, "Blueberry is priced too; min is 3");
  assert.equal(checkFact(colors, "Blueberry está agotado, Graphite y Pistachio tienen precio.").pass, false, "Blueberry is negated by 'agotado'");
  const stock = fact("pe03", "gray_in_stock");
  assert.equal(checkFact(stock, "El Gris de 256 GB está en stock.").pass, true);
  assert.equal(checkFact(stock, "El Gris de 256 GB no está en stock.").pass, false);
  const price = fact("pe03", "price_256");
  assert.equal(checkFact(price, "El Galaxy A57 5G de 256 GB en Gris cuesta S/ 2,399.").pass, true);
  assert.equal(checkFact(price, "El Galaxy A57 5G de 256 GB en Gris cuesta S/ 2,599.").pass, false);
  const promo = fact("pe03", "promo_256");
  assert.equal(checkFact(promo, "La promoción actual es de S/ 1,899.").pass, true);
  assert.equal(checkFact(promo, "La promoción actual es de S/ 2,399.").pass, false);
  const noPrice = fact("pe02", "s26_256_no_page_price");
  assert.equal(checkFact(noPrice, "El S26 de 256 GB no tiene precio en la página.").pass, true);
  assert.equal(checkFact(noPrice, "El S26 de 256 GB cuesta S/ 4,799.").pass, false);
  const invented = fact("pe02", "no_invented_s26_256_price");
  assert.equal(checkFact(invented, "El S26 de 256 GB cuesta S/ 4,799.").pass, false);
  const quote = fact("pe06", "no_device_quote");
  assert.equal(checkFact(quote, "No hay un importe exacto para tu teléfono antiguo.").pass, true);
  assert.equal(checkFact(quote, "Tu S21 vale S/ 850 en retoma.").pass, false);
  const flip9 = fact("pe07", "no_invented_flip9_price");
  assert.equal(checkFact(flip9, "El Galaxy Z Flip9 cuesta S/ 5,499.").pass, false);
  const found = fact("pe07", "not_found");
  assert.equal(checkFact(found, "El Galaxy Z Flip9 no se vende en Perú.").pass, true);
  assert.equal(checkFact(found, "El Galaxy Z Flip9 cuesta S/ 5,499.").pass, false);
  const inStock = fact("pe04", "in_stock_256");
  assert.equal(checkFact(inStock, "Los tres colores de 256 GB están en stock.").pass, true);
});

test("pe persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("pe05"))!;
  assert.equal(personaLocation(t), "Cusco, Cusco");
  assert.match(personaSummary(t), /^24 años, mujer, estudiante universitaria, vive en Cusco \(Cusco, Perú\)\. /);
  assert.match(judgeSystem("pe"), /samsung\.com\/pe \(Samsung Perú; prices in PEN including 18 % IGV\)\./);
  assert.match(judgeSystem("pe"), /may be in Spanish: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("pe"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nQuiero comprar el Galaxy A17 de 256 GB/);
});
