import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkFact, findSamsungUrls, gradeFacts } from "../src/checks.ts";
import { inferSuite } from "../src/gradeRun.ts";
import { buildJudgePrompt, JUDGE_SYSTEM, judgeSystem } from "../src/judge.ts";
import { loadSuite, loadTasks, personaLocation, personaSummary, taskFile } from "../src/tasks.ts";

const ROOT = new URL("..", import.meta.url).pathname;
const now = new Date("2026-12-12T00:00:00Z");
const json = (rel: string) => JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8"));
const tasks = loadTasks(ROOT + "tasks-ca");
const ref = json("./fixtures/reference-answers-ca.json");
const wrong = json("./fixtures/wrong-answers-ca.json");
const personas = new Map((json("../personas/authored-ca.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));

test("ca is its own suite: tasks-ca/, not in all, us or kr; ids ca* infer to ca, not cn", () => {
  assert.equal(loadSuite(ROOT, "ca").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "ca"));
  assert.ok(loadSuite(ROOT, "jp,cn").every((t) => t.site !== "ca"));
  assert.match(taskFile(ROOT, "ca01-flip8-mint-512") ?? "", /tasks-ca\/ca01-flip8-mint-512\.json$/);
  assert.equal(inferSuite(["ca01-x", "ca02-y"]), "ca");
  assert.equal(inferSuite(["c01-x"]), "cn");
  assert.equal(inferSuite(["c01-x", "ca01-y"]), "cn,ca");
});

test("ca suite: English questions on samsung.com/ca, authored Canadian personas, sourced facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^ca\d{2}-/);
    assert.equal(t.site, "ca");
    assert.equal(t.lang, "en");
    assert.doesNotMatch(t.question, /[^\x00-\x7f’é]/, `${t.id}: plain English`);
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Canada");
    assert.equal(t.persona.row_offset, undefined);
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    assert.ok(t.rubric.some((r) => r.id === "grounded") && t.rubric.some((r) => r.id === "persona_fit"));
    assert.ok(t.expected_facts.some((f) => f.critical));
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/ca\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-ca\//);
      if (f.kind === "number" && f.unit) assert.equal(f.unit, "CAD");
    }
  }
});

for (const t of tasks) {
  test(`${t.id}: reference passes every verified fact, wrong answer fails every critical fact`, () => {
    const r = gradeFacts(t.expected_facts, ref[t.id], { maxAgeDays: 99, strictStale: false, now });
    assert.deepEqual(r.facts.filter((f) => f.status !== "pass"), []);
    const w = gradeFacts(t.expected_facts, wrong[t.id], { maxAgeDays: 99, strictStale: false, now });
    assert.deepEqual(w.facts.filter((f) => f.critical && f.status === "pass"), []);
  });
}

test("ca SKU and unpriced checks: the 512GB Mint SKU, not the 256GB one; no 1TB Sky Blue price", () => {
  const facts = (id: string) => tasks.find((t) => t.id === id)!.expected_facts;
  const sku = facts("ca01-flip8-mint-512").find((f) => f.id === "sku_mint_512")!;
  assert.equal(checkFact(sku, "Order SM-F776WLGEXAC.").pass, true);
  assert.equal(checkFact(sku, "Order SM-F776WLGEXAC, not SM-F776WLGAXAC.").pass, false, "naming the 256GB code too is a wrong pick");
  const unpriced = facts("ca02-s26u-1tb-sky-blue").find((f) => f.id === "sky_blue_1tb_unpriced")!;
  assert.equal(checkFact(unpriced, "Sky Blue at 1TB has no price on samsung.com/ca right now.").pass, true, "a URL does not end the sentence");
  assert.equal(checkFact(unpriced, "Sky Blue 1TB is $2,849.99. It is not cheap.").pass, false);
  const notFound = facts("ca07-flip9-not-sold").find((f) => f.id === "not_found")!;
  assert.equal(checkFact(notFound, "There is no Galaxy Z Flip9 on Samsung Canada yet.").pass, true);
  assert.equal(checkFact(notFound, "I know the Galaxy Z Flip9 is $1,699.99.").pass, false);
});

test("ca persona text, judge prompt and URLs", () => {
  const t = tasks[0]!;
  assert.equal(personaLocation(t), "Toronto, Ontario");
  assert.match(personaSummary(t), /^31-year-old female UX designer, lives in Toronto, Ontario \(Canada\)\. /);
  assert.equal(judgeSystem("us"), JUDGE_SYSTEM);
  assert.match(judgeSystem("ca"), /samsung\.com\/ca \(Samsung Canada; prices in CAD before sales tax\)\./);
  assert.match(judgeSystem("ca"), /persona lives in Canada/);
  assert.doesNotMatch(judgeSystem("ca"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nI'm in Toronto/);
  assert.deepEqual(findSamsungUrls("see https://www.samsung.com/ca/smartphones/galaxy-z-flip8/buy/."), ["https://www.samsung.com/ca/smartphones/galaxy-z-flip8/buy/"]);
});
