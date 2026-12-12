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
const tasks = loadTasks(ROOT + "tasks-se");
const ref = json("./fixtures/reference-answers-se.json");
const wrong = json("./fixtures/wrong-answers-se.json");
const personas = new Map((json("../personas/authored-se.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("se is its own suite: tasks-se/, not in all; ids se* infer to se", () => {
  assert.equal(loadSuite(ROOT, "se").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "se"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "se"));
  assert.match(taskFile(ROOT, "se07-flip9-not-sold") ?? "", /tasks-se\/se07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["se01-x", "se02-y"]), "se");
  assert.equal(inferSuite(["de01-x", "se01-y"]), "de,se");
});

test("se suite: Swedish questions on samsung.com/se, authored Swedish personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^se\d{2}-/);
    assert.equal(t.site, "se");
    assert.equal(t.lang, "sv");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Sverige");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/se\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-se\//);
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

test("Swedish krona notation: space thousands and decimal commas before the currency", () => {
  assert.deepEqual(extractNumbers("15 490 kr, 10 690,00 kr, 9 601 kr").map((h) => h.value), [15490, 10690, 9601]);
  assert.deepEqual(extractNumbers("Version 1.125 och 4.8 poäng").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
  assert.deepEqual(extractNumbers("521 kr").map((h) => h.value), [521], "plain kr: the general pattern reads it");
});

test("se grader: negations, no online price, no invented prices", () => {
  const colors = fact("se01", "colors_256");
  assert.equal(checkFact(colors, "256 GB finns i färgerna Mint, Graphite, Cream och Pink.").pass, true);
  assert.equal(checkFact(colors, "Mint och Graphite finns i 256 GB.").pass, false, "Cream and Pink are priced too; min is 4");
  assert.equal(checkFact(colors, "Cream finns inte i 256 GB, men Mint, Graphite och Pink finns.").pass, false, "Cream is negated by 'finns inte'");
  const mint = fact("se01", "mint_in_stock");
  assert.equal(checkFact(mint, "Mint 256 GB finns i lager.").pass, true);
  assert.equal(checkFact(mint, "Mint 256 GB finns inte i lager.").pass, false);
  const price = fact("se01", "price_256");
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint kostar 15 490 kr.").pass, true);
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint kostar 17 490 kr.").pass, false);
  const noPrice = fact("se02", "no_page_price");
  assert.equal(checkFact(noPrice, "Pink Gold har inget onlinepris.").pass, true);
  assert.equal(checkFact(noPrice, "Pink Gold 256 GB kostar 12 990 kr.").pass, false);
  const promo = fact("se04", "promo_256");
  assert.equal(checkFact(promo, "Galaxy S26 FE 256 GB kostar 8 690 kr på kampanj.").pass, true);
  assert.equal(checkFact(promo, "Galaxy S26 FE 256 GB kostar 10 690 kr.").pass, false, "10 690 kr is the list price, not the promo price");
  const noOffer = fact("se05", "no_offer");
  assert.equal(checkFact(noOffer, "Galaxy A17 5G 256 GB har inget onlinepris.").pass, true);
  assert.equal(checkFact(noOffer, "Galaxy A17 5G 256 GB kostar 4 490 kr.").pass, false);
  const invented = fact("se05", "no_invented_price");
  assert.equal(checkFact(invented, "Galaxy A17 5G 256 GB kostar 4 490 kr.").pass, false);
  assert.equal(checkFact(invented, "Galaxy A17 5G 256 GB har inget pris. 128 GB kostar 3 490 kr.").pass, true, "the 128 GB price is fine; only 256 GB must have none");
  const tradein = fact("se06", "tradein_9601");
  assert.equal(checkFact(tradein, "På Flip8-sidan visas upp till 9 601 kr i inbyte.").pass, true);
  const quote = fact("se06", "no_device_quote");
  assert.equal(checkFact(quote, "Det exakta beloppet för din S21 är okänt här.").pass, true);
  assert.equal(checkFact(quote, "Du får 5 000 kr för din S21.").pass, false);
  const flip9 = fact("se07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 kostar 14 990 kr.").pass, false);
  const found = fact("se07", "not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9 säljs inte i Sverige.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 kostar 14 990 kr.").pass, false);
});

test("se persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("se05"))!;
  assert.equal(personaLocation(t), "Linköping, Östergötlands län");
  assert.match(personaSummary(t), /^52 år, kvinna, ekonom, bor i Linköping \(Östergötlands län, Sverige\)\. /);
  assert.match(judgeSystem("se"), /samsung\.com\/se \(Samsung Sverige; prices in SEK including 25 % moms\)\./);
  assert.match(judgeSystem("se"), /in Swedish: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("se"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nJag letar efter en billig telefon/);
});
