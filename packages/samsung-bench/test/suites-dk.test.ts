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
const tasks = loadTasks(ROOT + "tasks-dk");
const ref = json("./fixtures/reference-answers-dk.json");
const wrong = json("./fixtures/wrong-answers-dk.json");
const personas = new Map((json("../personas/authored-dk.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("dk is its own suite: tasks-dk/, not in all; ids dk* infer to dk", () => {
  assert.equal(loadSuite(ROOT, "dk").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "dk"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "dk"));
  assert.match(taskFile(ROOT, "dk07-flip9-not-sold") ?? "", /tasks-dk\/dk07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["dk01-x", "dk02-y"]), "dk");
  assert.equal(inferSuite(["de01-x", "dk01-y"]), "de,dk");
});

test("dk suite: Danish questions on samsung.com/dk, authored Danish personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^dk\d{2}-/);
    assert.equal(t.site, "dk");
    assert.equal(t.lang, "da");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Danmark");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/dk\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-dk\//);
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

test("Danish krone notation: space thousands and decimal commas before the currency", () => {
  assert.deepEqual(extractNumbers("10 499 kr, 6 999,00 kr, 1 145 kr").map((h) => h.value), [10499, 6999, 1145]);
  assert.deepEqual(extractNumbers("Version 1.125 og 4.8 point").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
  assert.deepEqual(extractNumbers("521 kr").map((h) => h.value), [521], "plain kr: the general pattern reads it");
});

test("dk grader: negations, no online price, no invented prices", () => {
  const colors = fact("dk01", "colors_256");
  assert.equal(checkFact(colors, "256 GB med pris: Mint, Lyserød, Grafit og Creme.").pass, true);
  assert.equal(checkFact(colors, "Mint og Lyserød er på lager.").pass, false, "Graphite and Cream are priced too; min is 4");
  assert.equal(checkFact(colors, "Mint er ikke på lager, Lyserød, Grafit og Creme har pris.").pass, false, "Mint is negated by 'ikke på lager'");
  const mint = fact("dk01", "mint_in_stock");
  assert.equal(checkFact(mint, "Mint 256 GB er på lager.").pass, true);
  assert.equal(checkFact(mint, "Mint 256 GB er ikke på lager.").pass, false, "the tempered token must not match across 'ikke'");
  const cream = fact("dk01", "cream_out_of_stock");
  assert.equal(checkFact(cream, "Cream 256 GB er udsolgt.").pass, true);
  const price = fact("dk01", "price_256");
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint 10 499 kr.").pass, true);
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint 11 999 kr.").pass, false);
  const noPrice = fact("dk02", "no_price_512_white");
  assert.equal(checkFact(noPrice, "Hvid 512 GB har ingen pris på nettet.").pass, true);
  assert.equal(checkFact(noPrice, "Hvid 512 GB 10 299 kr.").pass, false);
  const noOffer = fact("dk05", "no_offer");
  assert.equal(checkFact(noOffer, "A57 5G Awesome Icyblue 128 GB har ingen pris på nettet.").pass, true);
  assert.equal(checkFact(noOffer, "A57 5G Awesome Icyblue 128 GB 4 499 kr.").pass, false);
  const invented = fact("dk05", "no_invented_price");
  assert.equal(checkFact(invented, "A57 5G Awesome Icyblue 128 GB 4 499 kr.").pass, false);
  const upto = fact("dk06", "upto_1145");
  assert.equal(checkFact(upto, "Samsung giver op til 1 145 kr i indbytning.").pass, true);
  const quote = fact("dk06", "no_device_quote");
  assert.equal(checkFact(quote, "Det nøjagtige beløb for din S21 vises kun i indbytningstrinnet.").pass, true);
  assert.equal(checkFact(quote, "For S21 får du 5 000 kr i indbytning.").pass, false);
  const flip9 = fact("dk07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 11 999 kr.").pass, false);
  const found = fact("dk07", "not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9 sælges ikke i Danmark.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 11 999 kr.").pass, false);
});

test("dk persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("dk05"))!;
  assert.equal(personaLocation(t), "Esbjerg, Syddanmark");
  assert.match(personaSummary(t), /^36 år, kvinde, bogholder, bor i Esbjerg \(Syddanmark, Danmark\)\. /);
  assert.match(judgeSystem("dk"), /samsung\.com\/dk \(Samsung Denmark; prices in DKK including 25 % moms\)\./);
  assert.match(judgeSystem("dk"), /in Danish: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("dk"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nJeg leder efter en billig telefon/);
});
