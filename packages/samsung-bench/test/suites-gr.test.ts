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
const tasks = loadTasks(ROOT + "tasks-gr");
const ref = json("./fixtures/reference-answers-gr.json");
const wrong = json("./fixtures/wrong-answers-gr.json");
const personas = new Map((json("../personas/authored-gr.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("gr is its own suite: tasks-gr/, not in all; ids gr* infer to gr", () => {
  assert.equal(loadSuite(ROOT, "gr").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "gr"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "gr"));
  assert.match(taskFile(ROOT, "gr07-flip9-not-sold") ?? "", /tasks-gr\/gr07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["gr01-x", "gr02-y"]), "gr");
  assert.equal(inferSuite(["id01-x", "gr01-y"]), "id,gr");
});

test("gr suite: Greek questions on samsung.com/gr, authored Greek personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^gr\d{2}-/);
    assert.equal(t.site, "gr");
    assert.equal(t.lang, "el");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Ελλάδα");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/gr\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/gr\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/gbr\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-gr\//);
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

test("Greek euro notation: 1.349,00 € and 669,90 € both parse", () => {
  assert.deepEqual(extractNumbers("1.349,00 € και 669,90 €").map((h) => h.value), [1349, 669.9]);
  assert.deepEqual(extractNumbers("τιμή 1.349 €").map((h) => h.value), [1349]);
  assert.deepEqual(extractNumbers("256 GB και 512 GB").map((h) => h.value), [256, 512], "storage sizes are numbers too, as in other suites");
});

test("gr grader: negations, no online price, no invented prices", () => {
  const colors = fact("gr01", "colors_256");
  assert.equal(checkFact(colors, "Χρώματα 256 GB με τιμή: Mint, Graphite και Cream").pass, true);
  assert.equal(checkFact(colors, "Mint και Pink με τιμή").pass, false, "Pink is unpriced; min is 3");
  assert.equal(checkFact(colors, "Mint — χωρίς τιμή, Graphite και Cream με τιμή").pass, false, "Mint is negated by 'χωρίς τιμή'");
  const pink = fact("gr01", "pink256_no_price");
  assert.equal(checkFact(pink, "Το Pink 256 GB δεν έχει τιμή online").pass, true);
  assert.equal(checkFact(pink, "Το Pink 256 GB κοστίζει 1.349 €").pass, false);
  const price = fact("gr02", "price_512");
  assert.equal(checkFact(price, "Galaxy S26 512 GB Silver Shadow κοστίζει 1.349,00 €").pass, true);
  assert.equal(checkFact(price, "Galaxy S26 512 GB Silver Shadow κοστίζει 1.149,00 €").pass, false);
  const inStock = fact("gr02", "silver_in_stock");
  assert.equal(checkFact(inStock, "Silver Shadow 512 GB κοστίζει 1.349 € και είναι σε απόθεμα").pass, true);
  assert.equal(checkFact(inStock, "Silver Shadow 512 GB κοστίζει 1.349 €, εκτός αποθέματος").pass, false, "εκτός αποθέματος must not satisfy the in-stock fact");
  const s26plus = fact("gr02", "s26plus_priced_codes");
  assert.equal(checkFact(s26plus, "SKU του S26+ με τιμή: SM-S947BLBDEUE, SM-S947BZVGEUE, SM-S947BZKDEUE και SM-S947BZKGEUE").pass, true);
  assert.equal(checkFact(s26plus, "SKU του S26+ με τιμή: SM-S947BLBDEUE και SM-S947BZKDEUE").pass, false, "min is 4");
  const navy = fact("gr03", "navy_out_of_stock");
  assert.equal(checkFact(navy, "Awesome Navy 256 GB είναι εκτός αποθέματος").pass, true);
  assert.equal(checkFact(navy, "Awesome Navy 256 GB είναι σε απόθεμα").pass, false);
  const no512 = fact("gr03", "no_512");
  assert.equal(checkFact(no512, "Δεν υπάρχει έκδοση 512 GB του Galaxy A57 5G στην Ελλάδα").pass, true);
  assert.equal(checkFact(no512, "Υπάρχει έκδοση 512 GB στα 799 €").pass, false);
  const fe = fact("gr04", "colors_256_unpriced");
  assert.equal(checkFact(fe, "Χρώματα 256 GB χωρίς τιμή: Blueberry και Pistachio").pass, true);
  assert.equal(checkFact(fe, "Blueberry 256 GB κοστίζει 899 €").pass, false);
  const a17 = fact("gr05", "price_128_list");
  assert.equal(checkFact(a17, "Galaxy A17 5G 128 GB Black κοστίζει 299,00 €").pass, true);
  assert.equal(checkFact(a17, "Galaxy A17 5G 128 GB Black κοστίζει 459,00 €").pass, false);
  const tradein = fact("gr06", "tradein_notice");
  assert.equal(checkFact(tradein, "Η σελίδα του Flip8 αναφέρει μόνο Trade-In: η Foxway εκτιμά την παλιά συσκευή, χωρίς ποσό").pass, true);
  assert.equal(checkFact(tradein, "Η σελίδα του Flip8 δίνει εκτίμηση 500 € για την ανταλλαγή").pass, false);
  const quote = fact("gr06", "no_device_quote");
  assert.equal(checkFact(quote, "Το GPV sku-devices απαντά 404, άρα δεν υπάρχει εργαλείο εκτίμησης ανά συσκευή").pass, true);
  assert.equal(checkFact(quote, "Το GPV δίνει εκτίμηση 300 € για το S21").pass, false);
  const invented = fact("gr06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "Για το Galaxy S21 δεν δίνεται καμία αξία ανταλλαγής").pass, true);
  assert.equal(checkFact(invented, "Το Galaxy S21 ανταλλάσσεται με 300 €").pass, false);
  const flip9 = fact("gr07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Το Galaxy Z Flip9 δεν πωλείται στην Ελλάδα").pass, true);
  assert.equal(checkFact(flip9, "Το Galaxy Z Flip9 κοστίζει 1.349 € σε Mint").pass, false);
  const found = fact("gr07", "not_found");
  assert.equal(checkFact(found, "Το Galaxy Z Flip9 δεν πωλείται στην Ελλάδα").pass, true);
  assert.equal(checkFact(found, "Το Galaxy Z Flip9 κοστίζει 1.349 €").pass, false);
});

test("gr persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("gr03"))!;
  assert.equal(personaLocation(t), "Πάτρα, Δυτική Ελλάδα");
  assert.match(personaSummary(t), /^41 ετών, γυναίκα, δασκάλα, ζει στην Πάτρα \(Δυτική Ελλάδα, Ελλάδα\)\. /);
  assert.match(judgeSystem("gr"), /samsung\.com\/gr \(Samsung Greece; prices in EUR including 24 % VAT\)\./);
  assert.match(judgeSystem("gr"), /in Greek: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("gr"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nΘέλω να αγοράσω το Galaxy A57 5G/);
});
