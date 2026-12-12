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
const tasks = loadTasks(ROOT + "tasks-no");
const ref = json("./fixtures/reference-answers-no.json");
const wrong = json("./fixtures/wrong-answers-no.json");
const personas = new Map((json("../personas/authored-no.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("no is its own suite: tasks-no/, not in all; ids no* infer to no", () => {
  assert.equal(loadSuite(ROOT, "no").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "no"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "no"));
  assert.match(taskFile(ROOT, "no07-flip9-not-sold") ?? "", /tasks-no\/no07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["no01-x", "no02-y"]), "no");
  assert.equal(inferSuite(["de01-x", "no01-y"]), "de,no");
});

test("no suite: Norwegian questions on samsung.com/no, authored Norwegian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^no\d{2}-/);
    assert.equal(t.site, "no");
    assert.equal(t.lang, "nb");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Norge");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/no\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-no\//);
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

test("Norwegian krone notation: space thousands and decimal commas before the currency", () => {
  assert.deepEqual(extractNumbers("15 490 kr, 10 690,00 kr, 1 749 kr").map((h) => h.value), [15490, 10690, 1749]);
  assert.deepEqual(extractNumbers("Versjon 1.125 og 4.8 poeng").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
  assert.deepEqual(extractNumbers("521 kr").map((h) => h.value), [521], "plain kr: the general pattern reads it");
});

test("no grader: negations, no online price, no invented prices", () => {
  const colors = fact("no01", "colors_256");
  assert.equal(checkFact(colors, "256 GB med pris: Mint, Rosa, Grafit og Krem.").pass, true);
  assert.equal(checkFact(colors, "Mint og Rosa er på lager.").pass, false, "Graphite and Cream are priced too; min is 4");
  assert.equal(checkFact(colors, "Mint er ikke på lager, Rosa, Grafit og Krem har pris.").pass, false, "Mint is negated by 'ikke på lager'");
  const mint = fact("no01", "mint_in_stock");
  assert.equal(checkFact(mint, "Mint 256 GB er på lager.").pass, true);
  assert.equal(checkFact(mint, "Mint 256 GB er ikke på lager.").pass, false, "the tempered token must not match across 'ikke'");
  const price = fact("no01", "price_256");
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint 15 490 kr.").pass, true);
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint 17 990 kr.").pass, false);
  const noPrice = fact("no02", "no_page_price");
  assert.equal(checkFact(noPrice, "Hvit 512 GB har ingen pris på nettet.").pass, true);
  assert.equal(checkFact(noPrice, "Hvit 512 GB 15 990 kr.").pass, false);
  const noOffer = fact("no05", "no_offer");
  assert.equal(checkFact(noOffer, "A57 5G Awesome Icyblue 128 GB har ingen pris på nettet.").pass, true);
  assert.equal(checkFact(noOffer, "A57 5G Awesome Icyblue 128 GB 6 490 kr.").pass, false);
  const invented = fact("no05", "no_invented_price");
  assert.equal(checkFact(invented, "A57 5G Awesome Icyblue 128 GB 6 490 kr.").pass, false);
  const upto = fact("no06", "upto_1749");
  assert.equal(checkFact(upto, "Samsung gir inntil 1 749 kr i innbytte.").pass, true);
  const quote = fact("no06", "no_device_quote");
  assert.equal(checkFact(quote, "Det nøyaktige beløpet for din S21 vises bare i innbyttetrinnet.").pass, true);
  assert.equal(checkFact(quote, "For S21 får du 5 000 kr i innbytte.").pass, false);
  const flip9 = fact("no07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 17 990 kr.").pass, false);
  const found = fact("no07", "not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9 selges ikke i Norge.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 17 990 kr.").pass, false);
});

test("no persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("no05"))!;
  assert.equal(personaLocation(t), "Tromsø, Troms");
  assert.match(personaSummary(t), /^36 år, kvinne, regnskapsfører, bor i Tromsø \(Troms, Norge\)\. /);
  assert.match(judgeSystem("no"), /samsung\.com\/no \(Samsung Norway; prices in NOK including 25 % VAT\)\./);
  assert.match(judgeSystem("no"), /in Norwegian: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("no"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nJeg leter etter en billig telefon/);
});
