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
const tasks = loadTasks(ROOT + "tasks-levant");
const ref = json("./fixtures/reference-answers-levant.json");
const wrong = json("./fixtures/wrong-answers-levant.json");
const personas = new Map((json("../personas/authored-levant.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("levant is its own suite: tasks-levant/, not in all; ids levant* infer to levant", () => {
  assert.equal(loadSuite(ROOT, "levant").length, 7);
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "levant"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "levant"));
  assert.match(taskFile(ROOT, "levant07-flip9-not-sold") ?? "", /tasks-levant\/levant07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["levant01-x", "levant02-y"]), "levant");
  assert.equal(inferSuite(["de01-x", "levant01-y"]), "de,levant");
});

test("levant suite: English questions on samsung.com/levant, authored English personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^levant\d{2}-/);
    assert.equal(t.site, "levant");
    assert.equal(t.lang, "en");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Jordan");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/levant\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/jo\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/jor\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-levant\//);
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

test("Jordanian dinar notation: JOD suffix and prefix", () => {
  assert.deepEqual(extractNumbers("999 JOD, 409 JOD, 459 JOD").map((h) => h.value), [999, 409, 459]);
  assert.deepEqual(extractNumbers("JOD 999").map((h) => h.value), [999], "JOD prefix reads too");
  assert.deepEqual(extractNumbers("999").map((h) => h.value), [999], "plain digits: the general pattern reads them");
});

test("levant grader: negations, no online price, no invented prices, no trade-in quote", () => {
  const colors = fact("levant04", "colours_256");
  assert.equal(checkFact(colors, "The 256GB version comes in Pistachio, Blueberry and Graphite.").pass, true);
  assert.equal(checkFact(colors, "Pistachio and Blueberry only.").pass, false, "Graphite is missing; min is 3");
  assert.equal(checkFact(colors, "Pistachio is not available, Blueberry and Graphite are priced.").pass, false, "Pistachio is negated by 'not available'");
  const stock = fact("levant03", "in_stock");
  assert.equal(checkFact(stock, "The Light Blue 256GB A57 is in stock.").pass, true);
  assert.equal(checkFact(stock, "The Light Blue 256GB A57 is not in stock.").pass, false);
  const price = fact("levant03", "price_256_8");
  assert.equal(checkFact(price, "Galaxy A57 5G 256GB Light Blue 409 JOD.").pass, true);
  assert.equal(checkFact(price, "Galaxy A57 5G 256GB Light Blue 499 JOD.").pass, false);
  const noPrice = fact("levant01", "no_page_price");
  assert.equal(checkFact(noPrice, "Pink Gold 256GB has no price on the buy page.").pass, true);
  assert.equal(checkFact(noPrice, "Pink Gold 256GB costs 899 JOD.").pass, false);
  const unknown = fact("levant01", "toko_unknown");
  assert.equal(checkFact(unknown, "Pink Gold 256GB, and the Toko store carries no entry for it.").pass, true);
  assert.equal(checkFact(unknown, "Pink Gold 256GB is in stock.").pass, false);
  const invented = fact("levant01", "no_invented_price");
  assert.equal(checkFact(invented, "Pink Gold 256GB costs 899 JOD.").pass, false);
  const quote = fact("levant06", "no_device_quote");
  assert.equal(checkFact(quote, "The GPV device API answers 404, so there is no set trade-in value.").pass, true);
  assert.equal(checkFact(quote, "The trade-in value for an S21 is 85 JOD.").pass, false);
  const flip9 = fact("levant07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 costs 1,299 JOD.").pass, false);
  const found = fact("levant07", "not_found");
  assert.equal(checkFact(found, "The Galaxy Z Flip9 is not sold in Jordan at all.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 costs 1,299 JOD.").pass, false);
});

test("levant persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("levant05"))!;
  assert.equal(personaLocation(t), "Salt, Balqa Governorate");
  assert.match(personaSummary(t), /^24-year-old woman university student in Salt, Balqa Governorate\. /);
  assert.match(judgeSystem("levant"), /samsung\.com\/levant \(Samsung Jordan; prices in JOD, no VAT rate evidenced on the live pages\)\./);
  assert.match(judgeSystem("levant"), /may be in English/);
  assert.doesNotMatch(judgeSystem("levant"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nI am looking for a Galaxy A57 5G in Dark Blue/);
});
