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
const tasks = loadTasks(ROOT + "tasks-mx");
const ref = json("./fixtures/reference-answers-mx.json");
const wrong = json("./fixtures/wrong-answers-mx.json");
const personas = new Map((json("../personas/authored-mx.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("mx is its own suite: tasks-mx/, not in all; ids mx* infer to mx", () => {
  assert.equal(loadSuite(ROOT, "mx").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "mx"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "mx"));
  assert.match(taskFile(ROOT, "mx07-flip9-not-sold") ?? "", /tasks-mx\/mx07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["mx01-x", "mx02-y"]), "mx");
  assert.equal(inferSuite(["it01-x", "mx01-y"]), "it,mx");
});

test("mx suite: Spanish questions on samsung.com/mx, authored Spanish personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^mx\d{2}-/);
    assert.equal(t.site, "mx");
    assert.equal(t.lang, "es");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "México");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/mx\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/mx\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/mex\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-mx\//);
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

test("Mexican peso notation: comma thousands and dot decimals after the dollar sign", () => {
  assert.deepEqual(extractNumbers("$32,999.00 MXN, $4,599.01, $10,999.00, $16,930 y $200").map((h) => h.value), [32999, 4599.01, 10999, 16930, 200]);
  assert.deepEqual(extractNumbers("Versión 1.125 y 4.8 estrellas").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
});

test("mx grader: negations, pre-order vs in stock, no invented prices", () => {
  const colors = fact("mx01", "in_stock_512_colors");
  assert.equal(checkFact(colors, "En 512 GB, Rosa y Grafito tienen precio en la página.").pass, true);
  assert.equal(checkFact(colors, "En 512 GB, solo Rosa tiene precio.").pass, false, "Grafito has a page price too; min is 2");
  assert.equal(checkFact(colors, "Rosa está agotado, Grafito tampoco.").pass, false);
  const rosa = fact("mx01", "rosa_in_stock");
  assert.equal(checkFact(rosa, "El Rosa 512 GB está disponible.").pass, true);
  assert.equal(checkFact(rosa, "El Rosa 512 GB está agotado, Grafito tampoco.").pass, false);
  const preorder = fact("mx01", "grafito_preorder");
  assert.equal(checkFact(preorder, "El Grafito de 512 GB está en preventa.").pass, true);
  assert.equal(checkFact(preorder, "El Grafito de 512 GB no está en preventa.").pass, false);
  const mint = fact("mx01", "no_price_mint");
  assert.equal(checkFact(mint, "El Menta de 512 GB no tiene precio en la página.").pass, true);
  assert.equal(checkFact(mint, "El Menta de 512 GB cuesta $32,999.00 MXN.").pass, false);
  const noPrice = fact("mx02", "no_page_price");
  assert.equal(checkFact(noPrice, "El Galaxy S26 no tiene precio en la página.").pass, true);
  assert.equal(checkFact(noPrice, "El Galaxy S26 cuesta $24,499.00 MXN.").pass, false);
  const a57stock = fact("mx03", "out_of_stock");
  assert.equal(checkFact(a57stock, "El A57 5G Awesome Gray de 128 GB está agotado.").pass, true);
  assert.equal(checkFact(a57stock, "El A57 5G Awesome Gray de 128 GB está disponible.").pass, false);
  const feColors = fact("mx04", "colors");
  assert.equal(checkFact(feColors, "Hay en Pistache, Grafito y Mora azul.").pass, true);
  assert.equal(checkFact(feColors, "Hay en Pistache y Grafito.").pass, false, "Mora azul is in stock too; min is 3");
  const a17 = fact("mx05", "no_offer");
  assert.equal(checkFact(a17, "El A17 5G no tiene precio en línea.").pass, true);
  assert.equal(checkFact(a17, "El A17 5G cuesta $4,599.01 MXN.").pass, false);
  const flip9 = fact("mx07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "El Flip9 cuesta $34,999.00 MXN.").pass, false);
});

test("mx persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("mx05"))!;
  assert.equal(personaLocation(t), "Mérida, Yucatán");
  assert.match(personaSummary(t), /^44 años, mujer, contadora, vive en Mérida \(Yucatán, México\)\. /);
  assert.match(judgeSystem("mx"), /samsung\.com\/mx \(Samsung México; prices in MXN including 16 % IVA\)\./);
  assert.match(judgeSystem("mx"), /in Spanish: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("mx"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nBusco un teléfono sencillo/);
});
