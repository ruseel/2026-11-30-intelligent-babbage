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
const tasks = loadTasks(ROOT + "tasks-ro");
const ref = json("./fixtures/reference-answers-ro.json");
const wrong = json("./fixtures/wrong-answers-ro.json");
const personas = new Map((json("../personas/authored-ro.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("ro is its own suite: tasks-ro/, not in all; ids ro* infer to ro", () => {
  assert.equal(loadSuite(ROOT, "ro").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "ro"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "ro"));
  assert.match(taskFile(ROOT, "ro07-flip9-not-sold") ?? "", /tasks-ro\/ro07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["ro01-x", "ro02-y"]), "ro");
  assert.equal(inferSuite(["de01-x", "ro01-y"]), "de,ro");
});

test("ro suite: Romanian questions on samsung.com/ro, authored Romanian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^ro\d{2}-/);
    assert.equal(t.site, "ro");
    assert.equal(t.lang, "ro");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "România");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/ro\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-ro\//);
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

test("Romanian lei notation: dot thousands and decimal commas before the currency", () => {
  assert.deepEqual(extractNumbers("6.849,00 lei, 4.748,63 lei, 2.043 lei").map((h) => h.value), [6849, 4748.63, 2043]);
  assert.deepEqual(extractNumbers("Versiunea 1.125 și 4.8 puncte").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
  assert.deepEqual(extractNumbers("1.599 lei").map((h) => h.value), [1599], "dot thousands before lei");
  assert.deepEqual(extractNumbers("3.049,01 RON").map((h) => h.value), [3049.01], "decimal comma before RON");
});

test("ro grader: negations, no online price, no invented prices", () => {
  const colors = fact("ro01", "colors_256");
  assert.equal(checkFact(colors, "256 GB cu preț: Pink, Graphite și Cream.").pass, true);
  assert.equal(checkFact(colors, "Pink și Graphite sunt în stoc.").pass, false, "Cream is priced too; min is 3");
  assert.equal(checkFact(colors, "Cream nu este în stoc, Pink și Graphite au preț.").pass, false, "Cream is negated by 'nu este în stoc'");
  const stock = fact("ro01", "graphite_in_stock");
  assert.equal(checkFact(stock, "Graphite 256 GB este în stoc.").pass, true);
  assert.equal(checkFact(stock, "Graphite 256 GB nu este în stoc.").pass, false, "the tempered token must not match across 'nu'");
  const price = fact("ro01", "price_256");
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Graphite 6.849 lei.").pass, true);
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Graphite 7.899 lei.").pass, false);
  const noPrice = fact("ro02", "no_page_price");
  assert.equal(checkFact(noPrice, "Pink Gold 512 GB nu are preț online.").pass, true);
  assert.equal(checkFact(noPrice, "Pink Gold 512 GB 6.849 lei.").pass, false);
  const noOffer = fact("ro05", "no_price_256");
  assert.equal(checkFact(noOffer, "A17 5G 256 GB nu are preț online.").pass, true);
  assert.equal(checkFact(noOffer, "A17 5G 256 GB 2.499 lei.").pass, false);
  const upto = fact("ro06", "upto_2043");
  assert.equal(checkFact(upto, "Samsung oferă până la 2.043 lei la trade-in.").pass, true);
  const quote = fact("ro06", "no_device_quote");
  assert.equal(checkFact(quote, "Suma exactă pentru S21 apare doar în pasul de trade-in.").pass, true);
  assert.equal(checkFact(quote, "Pentru S21 primești 5.000 lei la trade-in.").pass, false);
  const flip9 = fact("ro07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 7.899 lei.").pass, false);
  const found = fact("ro07", "not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9 nu se vinde în România.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 7.899 lei.").pass, false);
});

test("ro persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("ro05"))!;
  assert.equal(personaLocation(t), "Brașov, Brașov");
  assert.match(personaSummary(t), /^36 ani, femeie, contabilă, locuiește în Brașov \(Brașov, România\)\. /);
  assert.match(judgeSystem("ro"), /samsung\.com\/ro \(Samsung Romania; prices in RON including 21 % VAT\)\./);
  assert.match(judgeSystem("ro"), /in Romanian: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("ro"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nCât costă Galaxy A17 5G 128 GB Black/);
});
