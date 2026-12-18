import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkFact, extractNumbers, gradeFacts } from "../src/checks.ts";
import { inferSuite } from "../src/gradeRun.ts";
import { buildJudgePrompt, judgeSystem } from "../src/judge.ts";
import { loadSuite, loadTasks, personaLocation, personaSummary, taskFile } from "../src/tasks.ts";

const ROOT = new URL("..", import.meta.url).pathname;
const now = new Date("2026-12-13T00:00:00Z");
const json = (rel: string) => JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8"));
const tasks = loadTasks(ROOT + "tasks-latin");
const ref = json("./fixtures/reference-answers-latin.json");
const wrong = json("./fixtures/wrong-answers-latin.json");
const personas = new Map((json("../personas/authored-latin.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("latin is its own suite: tasks-latin/, not in all; ids latin* infer to latin", () => {
  assert.equal(loadSuite(ROOT, "latin").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 84, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "latin"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "latin"));
  assert.match(taskFile(ROOT, "latin06") ?? "", /tasks-latin\/latin06\.json$/);
  assert.equal(inferSuite(["latin01", "latin02"]), "latin");
  assert.equal(inferSuite(["id01-x", "latin01"]), "id,latin");
});

test("latin suite: Spanish questions on shop.samsung.com/latin/ecu/ec, authored Ecuador personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^latin\d{2}$/);
    assert.equal(t.site, "latin");
    assert.equal(t.lang, "es");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:shop\.samsung\.com\/latin\/|www\.samsung\.com\/latin\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-latin\//);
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

test("Latin USD notation: US$ 1,089.99 and 1089.99 both parse; dotted colour labels match via aliases", () => {
  assert.deepEqual(extractNumbers("US$ 1,089.99 y US$ 1,464.98").map((h) => h.value), [1089.99, 1464.98]);
  assert.deepEqual(extractNumbers("cuesta 1555.00").map((h) => h.value), [1555]);
  assert.equal(checkFact(fact("latin03", "colors_flip8_256"), "Colores: Graphite, Cream y Pink.").pass, true, "clean spellings pass through aliases");
  assert.equal(checkFact(fact("latin02", "color_ultra_512"), "El color es Black.").pass, true, "the swatch label passes as an alias of Sky Black");
});

test("latin judge prompt names the Ecuador shop and USD including IVA", () => {
  assert.match(judgeSystem("latin"), /shop\.samsung\.com\/latin\/ecu\/ec \(Samsung Latin America, Ecuador view; prices in USD including IVA\)\./);
  assert.match(judgeSystem("latin"), /in Spanish: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("latin"), /samsung\.com\/us|Korean/);
});
