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
const tasks = loadTasks(ROOT + "tasks-nl");
const ref = json("./fixtures/reference-answers-nl.json");
const wrong = json("./fixtures/wrong-answers-nl.json");
const personas = new Map((json("../personas/authored-nl.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("nl is its own suite: tasks-nl/, not in all; ids nl* infer to nl", () => {
  assert.equal(loadSuite(ROOT, "nl").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "nl"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "nl"));
  assert.match(taskFile(ROOT, "nl07-flip9-not-sold") ?? "", /tasks-nl\/nl07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["nl01-x", "nl02-y"]), "nl");
  assert.equal(inferSuite(["de01-x", "nl01-y"]), "de,nl");
});

test("nl suite: Dutch questions on samsung.com/nl, authored Dutch personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^nl\d{2}-/);
    assert.equal(t.site, "nl");
    assert.equal(t.lang, "nl");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Nederland");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/nl\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/nl\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/nld\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-nl\//);
      if (f.critical && (f.kind === "number" || f.kind === "enum")) assert.ok(f.raw, `${t.id}/${f.id} raw`);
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

test("Dutch euro notation: currency first, dot thousands and decimal commas", () => {
  assert.deepEqual(extractNumbers("€ 1.299, € 1.299,00, € 309, € 1.099").map((h) => h.value), [1299, 1299, 309, 1099]);
  assert.deepEqual(extractNumbers("1.299 €, 1.499,00 €").map((h) => h.value), [1299, 1499], "currency after: the French pattern still reads it");
  assert.deepEqual(extractNumbers("Versie 1.125 en 4.8 punten").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
  assert.deepEqual(extractNumbers("€ 521").map((h) => h.value), [521], "plain euro-first: read once, not twice");
});

test("nl grader: negations, no online price, no invented prices", () => {
  const colors = fact("nl01", "colors_256");
  assert.equal(checkFact(colors, "256 GB is er in Mint, Pink, Graphite en Cream.").pass, true);
  assert.equal(checkFact(colors, "Mint, Pink en Graphite zijn er.").pass, false, "Cream is priced too; min is 4");
  assert.equal(checkFact(colors, "Mint is niet op voorraad, Pink, Graphite en Cream wel.").pass, false, "Mint is negated by 'niet op voorraad'");
  const mint = fact("nl01", "mint_in_stock");
  assert.equal(checkFact(mint, "Mint 256 GB is op voorraad.").pass, true);
  assert.equal(checkFact(mint, "Mint 256 GB is niet op voorraad.").pass, false);
  const price = fact("nl01", "price_256");
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint kost € 1.299.").pass, true);
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint kost € 1.499.").pass, false);
  const noPrice = fact("nl02", "no_page_price");
  assert.equal(checkFact(noPrice, "De S26+ 256 GB heeft geen prijs op de kooppagina.").pass, true);
  assert.equal(checkFact(noPrice, "De S26+ 256 GB kost € 1.349.").pass, false);
  const archived = fact("nl02", "toko_archived");
  assert.equal(checkFact(archived, "De Galaxy S26+ 256 GB staat bij Toko als ARCHIVED vermeld.").pass, true);
  assert.equal(checkFact(archived, "De Galaxy S26+ 256 GB is te bestellen.").pass, false);
  const invented = fact("nl02", "no_invented_price");
  assert.equal(checkFact(invented, "De S26+ 256 GB kost € 1.349.").pass, false);
  const max = fact("nl06", "max_credit");
  assert.equal(checkFact(max, "Je krijgt maximaal € 309 inruilvoordeel.").pass, true);
  assert.equal(checkFact(max, "Je krijgt € 500 inruilvoordeel.").pass, false);
  const flip9 = fact("nl07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "De Galaxy Z Flip9 kost € 1.299.").pass, false);
  const found = fact("nl07", "not_found");
  assert.equal(checkFact(found, "De Galaxy Z Flip9 wordt niet verkocht op samsung.com/nl.").pass, true);
  assert.equal(checkFact(found, "De Galaxy Z Flip9 kost € 1.299.").pass, false);
  const lilac = fact("nl05", "no_invented_price");
  assert.equal(checkFact(lilac, "De Galaxy A57 5G 512 GB in Awesome Lilac kost € 549.").pass, false);
});

test("nl persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("nl05"))!;
  assert.equal(personaLocation(t), "Groningen, Groningen");
  assert.match(personaSummary(t), /^52 jaar, vrouw, boekhouder, woont in Groningen \(Groningen, Nederland\)\. /);
  assert.match(judgeSystem("nl"), /samsung\.com\/nl \(Samsung Netherlands; prices in EUR including 21 % VAT\)\./);
  assert.match(judgeSystem("nl"), /in Dutch: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("nl"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nIk wil een Galaxy A57/);
});
