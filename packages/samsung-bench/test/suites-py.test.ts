import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { extractNumbers, gradeFacts } from "../src/checks.ts";
import { inferSuite } from "../src/gradeRun.ts";
import { judgeSystem } from "../src/judge.ts";
import { loadSuite, loadTasks, taskFile } from "../src/tasks.ts";

const ROOT = new URL("..", import.meta.url).pathname;
const now = new Date("2026-12-15T00:00:00Z");
const json = (rel: string) => JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8"));
const tasks = loadTasks(ROOT + "tasks-py");
const ref = json("./fixtures/reference-answers-py.json");
const wrong = json("./fixtures/wrong-answers-py.json");
const personas = new Map((json("../personas/authored-py.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));

test("py is its own suite: tasks-py/, not in all; ids py* infer to py", () => {
  assert.equal(loadSuite(ROOT, "py").length, 7);
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "py"));
  assert.match(taskFile(ROOT, "py05") ?? "", /tasks-py\/py05\.json$/);
  assert.equal(inferSuite(["py01", "py02"]), "py");
});

test("py suite: Spanish questions on shop.samsung.com/latin/py, authored Paraguay personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^py\d{2}$/);
    assert.equal(t.site, "py");
    assert.equal(t.lang, "es");
    assert.equal(t.persona.dataset, "authored");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:shop\.samsung\.com\/latin\/py\/|www\.samsung\.com\/py\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-py\//);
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

test("PYG notation: Gs. 6.625.999,6 and Gs. 9,900,000 both parse", () => {
  assert.deepEqual(extractNumbers("cuesta Gs. 6.625.999,6 y Gs. 9,900,000").map((h) => h.value), [6625999.6, 9900000]);
});

test("py judge prompt names the Paraguay shop and PYG including IVA", () => {
  assert.match(judgeSystem("py"), /shop\.samsung\.com\/latin\/py \(Samsung Paraguay; prices in PYG including 10 % IVA\)\./);
  assert.match(judgeSystem("py"), /in Spanish: grade the content the same way/);
});
