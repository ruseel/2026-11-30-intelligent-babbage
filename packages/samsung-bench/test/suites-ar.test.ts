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
const tasks = loadTasks(ROOT + "tasks-ar");
const ref = json("./fixtures/reference-answers-ar.json");
const wrong = json("./fixtures/wrong-answers-ar.json");
const personas = new Map((json("../personas/authored-ar.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("ar is its own suite: tasks-ar/, not in all; ids ar* infer to ar", () => {
  assert.equal(loadSuite(ROOT, "ar").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "ar"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "ar"));
  assert.match(taskFile(ROOT, "ar07-flip9-not-sold") ?? "", /tasks-ar\/ar07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["ar01-x", "ar02-y"]), "ar");
  assert.equal(inferSuite(["de01-x", "ar01-y"]), "de,ar");
});

test("ar suite: Spanish questions on shop.samsung.com/ar, authored Spanish personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^ar\d{2}-/);
    assert.equal(t.site, "ar");
    assert.equal(t.lang, "es");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Argentina");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:shop\.samsung\.com\/ar\/|www\.samsung\.com\/ar\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-ar\//);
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

test("Argentine peso notation: $ prefix and dot thousands", () => {
  assert.deepEqual(extractNumbers("$ 2.899.999, ARS 1.499.999, $ 499.999").map((h) => h.value), [2899999, 1499999, 499999]);
  assert.deepEqual(extractNumbers("$3.099.999").map((h) => h.value), [3099999], "no space after $");
  assert.deepEqual(extractNumbers("24 cuotas").map((h) => h.value), [24], "plain digits: the general pattern reads them");
});

test("ar grader: negations, out of stock, no invented prices, no trade-in quote", () => {
  const colors = fact("ar04", "colors_256");
  assert.equal(checkFact(colors, "El S26 FE 256 GB viene en Graphite, Blueberry y Pistachio.").pass, true);
  assert.equal(checkFact(colors, "El S26 FE viene en Graphite y Blueberry.").pass, false, "Pistachio is in stock too; min is 3");
  const stock = fact("ar03", "black_256_in_stock");
  assert.equal(checkFact(stock, "El S26 256 GB Black está en stock.").pass, true);
  assert.equal(checkFact(stock, "El S26 256 GB Black está agotado.").pass, false, "the regex looks for 'en stock'; 'agotado' is the opposite");
  const price = fact("ar03", "price_256");
  assert.equal(checkFact(price, "El Galaxy S26 256 GB Black cuesta $2.329.999.").pass, true);
  assert.equal(checkFact(price, "El Galaxy S26 256 GB Black cuesta $2.849.999.").pass, false);
  const list = fact("ar02", "list_512");
  assert.equal(checkFact(list, "El precio de lista del S26 Ultra 512 GB es $3.799.999.").pass, true);
  assert.equal(checkFact(list, "El precio de lista del S26 Ultra 512 GB es $3.099.999.").pass, false);
  const out = fact("ar02", "black_512_out");
  assert.equal(checkFact(out, "El S26 Ultra 512 GB Black está sin stock.").pass, true);
  assert.equal(checkFact(out, "El S26 Ultra 512 GB Black está en stock.").pass, false);
  const canje = fact("ar06", "canje_44");
  assert.equal(checkFact(canje, "El Plan Canje ofrece hasta 44 % en el S26 Ultra.").pass, true);
  assert.equal(checkFact(canje, "El Plan Canje ofrece hasta 32 % en el S26 Ultra.").pass, false);
  const quote = fact("ar06", "no_device_quote");
  assert.equal(checkFact(quote, "El valor exacto para tu S21 no es público: sólo aparece en el flujo de Plan Canje durante la compra.").pass, true);
  assert.equal(checkFact(quote, "Tu S21 vale $500.000 en el Plan Canje.").pass, false);
  const flip9 = fact("ar07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "El Galaxy Z Flip9 cuesta $2.999.999.").pass, false);
  const found = fact("ar07", "not_found");
  assert.equal(checkFact(found, "El Galaxy Z Flip9 no se vende en Argentina.").pass, true);
  assert.equal(checkFact(found, "El Galaxy Z Flip9 cuesta $2.999.999.").pass, false);
});

test("ar persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("ar05"))!;
  assert.equal(personaLocation(t), "La Plata, Buenos Aires");
  assert.match(personaSummary(t), /^23 años, mujer, estudiante universitaria, vive en La Plata \(Buenos Aires, Argentina\)\. /);
  assert.match(judgeSystem("ar"), /shop\.samsung\.com\/ar \(Samsung Argentina; prices in ARS including 21 % IVA\)\./);
  assert.match(judgeSystem("ar"), /may be in Spanish: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("ar"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nEstoy entre el Galaxy A57 5G y el Galaxy A17 5G/);
});
