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
const tasks = loadTasks(ROOT + "tasks-ae");
const ref = json("./fixtures/reference-answers-ae.json");
const wrong = json("./fixtures/wrong-answers-ae.json");
const personas = new Map((json("../personas/authored-ae.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("ae is its own suite: tasks-ae/, not in all; ids ae* infer to ae", () => {
  assert.equal(loadSuite(ROOT, "ae").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "ae"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "ae"));
  assert.match(taskFile(ROOT, "ae07-flip9-not-sold") ?? "", /tasks-ae\/ae07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["ae01-x", "ae02-y"]), "ae");
  assert.equal(inferSuite(["de01-x", "ae01-y"]), "de,ae");
});

test("ae suite: English questions on samsung.com/ae, authored Emirati personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^ae\d{2}-/);
    assert.equal(t.site, "ae");
    assert.equal(t.lang, "en");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "United Arab Emirates");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/ae\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-ae\//);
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

test("English price notation: AED with Western digits and commas", () => {
  assert.deepEqual(extractNumbers("5,499 AED, 3,999 AED, 2,619 AED").map((h) => h.value), [5499, 3999, 2619]);
  assert.deepEqual(extractNumbers("AED 5,499").map((h) => h.value), [5499], "AED before the number");
  assert.deepEqual(extractNumbers("5499 AED").map((h) => h.value), [5499], "plain AED: the general pattern reads it");
});

test("ae grader: negations, no online price, no invented prices", () => {
  const colors = fact("ae01", "colors_512_priced");
  assert.equal(checkFact(colors, "The 512 GB colours are Mint, Graphite and Cream.").pass, true);
  assert.equal(checkFact(colors, "The 512 GB colours are Mint and Graphite.").pass, false, "Cream is a colour too; min is 3");
  assert.equal(checkFact(colors, "Mint is not available, Graphite and Cream are.").pass, false, "Mint is negated by 'not available'");
  const price = fact("ae01", "price_512_mint");
  assert.equal(checkFact(price, "The Galaxy Z Flip8 Mint 512 GB costs 5,499 AED.").pass, true);
  assert.equal(checkFact(price, "The Galaxy Z Flip8 Mint 512 GB costs 5,799 AED.").pass, false);
  const stock = fact("ae01", "mint_512_in_stock");
  assert.equal(checkFact(stock, "The Mint 512 GB is in stock.").pass, true);
  assert.equal(checkFact(stock, "The Mint 512 GB is out of stock.").pass, false);
  const noPrice = fact("ae01", "no_price_256");
  assert.equal(checkFact(noPrice, "The 256 GB version has no online price.").pass, true);
  assert.equal(checkFact(noPrice, "The 256 GB version costs 4,799 AED.").pass, false);
  const noOffer = fact("ae05", "no_offer");
  assert.equal(checkFact(noOffer, "The A57 5G Gray 128 GB has no online price.").pass, true);
  assert.equal(checkFact(noOffer, "The A57 5G Gray 128 GB costs 1,799 AED.").pass, false);
  const invented = fact("ae05", "no_invented_price");
  assert.equal(checkFact(invented, "The A57 5G Gray 128 GB costs 1,799 AED.").pass, false);
  const tradein = fact("ae06", "tradein_max");
  assert.equal(checkFact(tradein, "Trade-in of up to 1,630 AED.").pass, true);
  assert.equal(checkFact(tradein, "Trade-in of up to 1,800 AED.").pass, false);
  const quote = fact("ae06", "no_device_quote");
  assert.equal(checkFact(quote, "The exact amount for your Galaxy S21 is not known here: it only appears in the trade-in flow during checkout.").pass, true);
  assert.equal(checkFact(quote, "You will get 1,500 AED for your Galaxy S21.").pass, false);
  const flip9 = fact("ae07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "The Galaxy Z Flip9 costs 5,299 AED.").pass, false);
  const found = fact("ae07", "not_found");
  assert.equal(checkFact(found, "The Galaxy Z Flip9 is not available on Samsung UAE.").pass, true);
  assert.equal(checkFact(found, "The Galaxy Z Flip9 costs 5,299 AED.").pass, false);
});

test("ae persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("ae05"))!;
  assert.equal(personaLocation(t), "Ajman, Ajman");
  assert.match(personaSummary(t), /^45-year-old female school teacher, lives in Ajman, Ajman \(United Arab Emirates\)\. /);
  assert.match(judgeSystem("ae"), /samsung\.com\/ae \(Samsung United Arab Emirates; prices in AED including 5 % VAT\)\./);
  assert.match(judgeSystem("ae"), /The question, persona and answer are in English; the persona lives in the United Arab Emirates/);
  assert.doesNotMatch(judgeSystem("ae"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nCan I buy the Galaxy A57 5G/);
});
