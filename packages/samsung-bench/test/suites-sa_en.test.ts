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
const tasks = loadTasks(ROOT + "tasks-sa_en");
const ref = json("./fixtures/reference-answers-sa_en.json");
const wrong = json("./fixtures/wrong-answers-sa_en.json");
const personas = new Map((json("../personas/authored-sa_en.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("sa_en is its own suite: tasks-sa_en/, not in all; ids sa_en* infer to sa_en", () => {
  assert.equal(loadSuite(ROOT, "sa_en").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 84, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "sa_en"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "sa_en"));
  assert.match(taskFile(ROOT, "sa_en07-flip9-not-sold") ?? "", /tasks-sa_en\/sa_en07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["sa_en01-x", "sa_en02-y"]), "sa_en");
  assert.equal(inferSuite(["de01-x", "sa_en01-y"]), "de,sa_en");
});

test("sa_en suite: English questions on samsung.com/sa_en, authored Saudi personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^sa_en\d{2}-/);
    assert.equal(t.site, "sa_en");
    assert.equal(t.lang, "en");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Saudi Arabia");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/sa_en\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-sa_en\//);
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

test("English price notation: Western digits with commas and SAR", () => {
  assert.deepEqual(extractNumbers("5,299 SAR, 3,199 SAR, 2,949 SAR").map((h) => h.value), [5299, 3199, 2949]);
  assert.deepEqual(extractNumbers("5299 SAR").map((h) => h.value), [5299], "plain SAR: the general pattern reads it");
});

test("sa_en grader: negations, no online price, no invented prices", () => {
  const colors = fact("sa_en01", "colors_256");
  assert.equal(checkFact(colors, "The 256 GB colours are: Mint, Pink, Graphite, Cream.").pass, true);
  assert.equal(checkFact(colors, "The 256 GB colours are: Mint and Pink.").pass, false, "Graphite and Cream are colours too; min is 4");
  assert.equal(checkFact(colors, "Mint is unavailable, Pink, Graphite and Cream.").pass, false, "Mint is negated by 'unavailable'");
  const price = fact("sa_en02", "price_512_pinkgold");
  assert.equal(checkFact(price, "Galaxy S26 512 GB Pink Gold 5,299 SAR.").pass, true);
  assert.equal(checkFact(price, "Galaxy S26 512 GB Pink Gold 5,599 SAR.").pass, false);
  const stock = fact("sa_en02", "pinkgold_in_stock");
  assert.equal(checkFact(stock, "The Pink Gold 512 GB is in stock.").pass, true);
  assert.equal(checkFact(stock, "The Pink Gold 512 GB is not in stock.").pass, false);
  const noPrice = fact("sa_en01", "no_price_256");
  assert.equal(checkFact(noPrice, "The 256 GB version has no online price.").pass, true);
  assert.equal(checkFact(noPrice, "The 256 GB version costs 4,799 SAR.").pass, false);
  const noOffer = fact("sa_en05", "no_offer");
  assert.equal(checkFact(noOffer, "A57 5G Awesome Navy 128 GB has no online price.").pass, true);
  assert.equal(checkFact(noOffer, "A57 5G Awesome Navy 128 GB costs 1,799 SAR.").pass, false);
  const invented = fact("sa_en05", "no_invented_price");
  assert.equal(checkFact(invented, "A57 5G Awesome Navy 128 GB costs 1,799 SAR.").pass, false);
  const tradein = fact("sa_en06", "tradein_max");
  assert.equal(checkFact(tradein, "The trade-in maximum is up to 3,085 SAR.").pass, true);
  assert.equal(checkFact(tradein, "The trade-in maximum is up to 3,750 SAR.").pass, false);
  const quote = fact("sa_en06", "no_device_quote");
  assert.equal(checkFact(quote, "The exact value of the old Galaxy S21 cannot be known from the page; it only appears in the trade-in step during checkout.").pass, true);
  assert.equal(checkFact(quote, "You will get 1,500 SAR for your Galaxy S21.").pass, false);
  const flip9 = fact("sa_en07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 costs 5,299 SAR.").pass, false);
  const found = fact("sa_en07", "not_found");
  assert.equal(checkFact(found, "The Galaxy Z Flip9 is not sold on Samsung Saudi Arabia.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 costs 5,299 SAR.").pass, false);
});

test("sa_en persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("sa_en05"))!;
  assert.equal(personaLocation(t), "Al Khobar, Eastern Province");
  assert.match(personaSummary(t), /^34-year-old woman dentist, lives in Al Khobar, Eastern Province \(Saudi Arabia\)\. /);
  assert.match(judgeSystem("sa_en"), /samsung\.com\/sa_en \(Samsung Saudi Arabia, English; prices in SAR including 15 % VAT\)\./);
  assert.match(judgeSystem("sa_en"), /the persona lives in Saudi Arabia, so an answer about the Saudi store in clear English \(SAR prices, VAT included\) counts toward persona_fit\./);
  assert.doesNotMatch(judgeSystem("sa_en"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nI am looking for a reasonably priced phone/);
});
