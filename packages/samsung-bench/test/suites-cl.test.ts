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
const tasks = loadTasks(ROOT + "tasks-cl");
const ref = json("./fixtures/reference-answers-cl.json");
const wrong = json("./fixtures/wrong-answers-cl.json");
const personas = new Map((json("../personas/authored-cl.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("cl is its own suite: tasks-cl/, not in all; ids cl* infer to cl", () => {
  assert.equal(loadSuite(ROOT, "cl").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "cl"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "cl"));
  assert.match(taskFile(ROOT, "cl07-flip9-not-sold") ?? "", /tasks-cl\/cl07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["cl01-x", "cl02-y"]), "cl");
  assert.equal(inferSuite(["id01-x", "cl01-y"]), "id,cl");
});

test("cl suite: Spanish questions on samsung.com/cl, authored Chilean personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^cl\d{2}-/);
    assert.equal(t.site, "cl");
    assert.equal(t.lang, "es");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Chile");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/cl\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/cl\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/chl\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-cl\//);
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

test("Chilean peso notation: $1.209.990 and 1209990 pesos both parse", () => {
  assert.deepEqual(extractNumbers("$1.209.990 y $1.439.990").map((h) => h.value), [1209990, 1439990]);
  assert.deepEqual(extractNumbers("precio 1209990 pesos").map((h) => h.value), [1209990]);
  assert.deepEqual(extractNumbers("256 GB y 512 GB").map((h) => h.value), [256, 512], "storage sizes are numbers too, as in other suites");
});

test("cl grader: no online price, no invented prices", () => {
  const colors = fact("cl02", "in_stock_colors");
  assert.equal(checkFact(colors, "256 GB en stock en Cobalt Violet, Black, Sky Blue y White").pass, true);
  assert.equal(checkFact(colors, "Cobalt Violet y Black en stock").pass, false, "Sky Blue and White are in stock too; min is 4");
  const price = fact("cl02", "price_256");
  assert.equal(checkFact(price, "Galaxy S26 256 GB cuesta $1.209.990, IVA incluido").pass, true);
  assert.equal(checkFact(price, "Galaxy S26 256 GB cuesta $1.439.990").pass, false);
  const noPrice = fact("cl02", "s26plus_other_no_price");
  assert.equal(checkFact(noPrice, "El S26+ 256 GB en Pink Gold no tiene precio en la página").pass, true);
  assert.equal(checkFact(noPrice, "El S26+ 256 GB en otros colores no tiene precio en la página").pass, true);
  assert.equal(checkFact(noPrice, "El S26+ 256 GB en Pink Gold cuesta $1.439.990").pass, false);
  const invented = fact("cl02", "no_invented_s26plus_price");
  assert.equal(checkFact(invented, "El S26+ 256 GB en Black cuesta $1.439.990").pass, true, "Black is the one priced S26+ 256 GB colour");
  assert.equal(checkFact(invented, "El S26+ 256 GB en Pink Gold cuesta $1.439.990").pass, false);
  const navy = fact("cl03", "navy_in_stock");
  assert.equal(checkFact(navy, "Azul Marino 256 GB cuesta $749.990 y está en stock").pass, true);
  assert.equal(checkFact(navy, "Azul Marino 256 GB no está en stock").pass, false);
  const a57price = fact("cl03", "price_256");
  assert.equal(checkFact(a57price, "Galaxy A57 5G 256 GB Azul Marino cuesta $749.990").pass, true);
  assert.equal(checkFact(a57price, "Galaxy A57 5G 256 GB Azul Marino cuesta $659.989").pass, false);
  const shipping = fact("cl04", "shipping");
  assert.equal(checkFact(shipping, "La entrega es en 1-3 días laborables").pass, true);
  assert.equal(checkFact(shipping, "La entrega es el mismo día").pass, false);
  const gray = fact("cl05", "gray256_no_price");
  assert.equal(checkFact(gray, "El Gray de 256 GB no tiene precio en línea").pass, true);
  assert.equal(checkFact(gray, "El Gray de 256 GB cuesta $479.990").pass, false);
  const tradein = fact("cl06", "upto_523000");
  assert.equal(checkFact(tradein, "Con Recicla y Ahorra puedes obtener hasta $523.000 por tu teléfono antiguo").pass, true);
  assert.equal(checkFact(tradein, "Con Recicla y Ahorra puedes obtener hasta $300.000 por tu teléfono antiguo").pass, false);
  const quote = fact("cl06", "no_device_quote");
  assert.equal(checkFact(quote, "El importe exacto para tu teléfono antiguo no se puede saber aquí: aparece solo en el proceso de retoma durante el pedido").pass, true);
  assert.equal(checkFact(quote, "El importe exacto para tu teléfono antiguo es $300.000").pass, false);
  const inventedDevice = fact("cl06", "no_invented_device_value");
  assert.equal(checkFact(inventedDevice, "Tu teléfono antiguo vale $300.000 con Recicla y Ahorra").pass, false);
  const flip7 = fact("cl01", "flip7_no_page_price");
  assert.equal(checkFact(flip7, "El Galaxy Z Flip7 no tiene precio en su página de compra").pass, true);
  assert.equal(checkFact(flip7, "El Galaxy Z Flip7 cuesta $1.269.989").pass, false);
  const flip9 = fact("cl07", "no_invented_flip9_price");
  assert.equal(checkFact(flip9, "El Galaxy Z Flip9 cuesta $1.499.990").pass, false);
  const found = fact("cl07", "not_found");
  assert.equal(checkFact(found, "El Galaxy Z Flip9 no se vende en Chile").pass, true);
  assert.equal(checkFact(found, "El Galaxy Z Flip9 cuesta $1.499.990").pass, false);
});

test("cl persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("cl03"))!;
  assert.equal(personaLocation(t), "Concepción, Biobío");
  assert.match(personaSummary(t), /^34 años, mujer, enfermera, vive en Concepción \(Biobío, Chile\)\. /);
  assert.match(judgeSystem("cl"), /samsung\.com\/cl \(Samsung Chile; prices in CLP including 19 % IVA\)\./);
  assert.match(judgeSystem("cl"), /in Spanish: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("cl"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nQuiero comprar el Galaxy A57 5G/);
});
