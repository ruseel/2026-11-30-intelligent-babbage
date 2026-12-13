import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkFact, extractNumbers, gradeFacts } from "../src/checks.ts";
import { inferSuite } from "../src/gradeRun.ts";
import { buildJudgePrompt, judgeSystem } from "../src/judge.ts";
import { loadSuite, loadTasks, personaLocation, personaSummary, taskFile } from "../src/tasks.ts";

const ROOT = new URL("..", import.meta.url).pathname;
const now = new Date("2026-12-13T00:00:00Z");
const json = (rel: string) => JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8"));
const tasks = loadTasks(ROOT + "tasks-hu");
const ref = json("./fixtures/reference-answers-hu.json");
const wrong = json("./fixtures/wrong-answers-hu.json");
const personas = new Map((json("../personas/authored-hu.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("hu is its own suite: tasks-hu/, not in all; ids hu* infer to hu", () => {
  assert.equal(loadSuite(ROOT, "hu").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "hu"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "hu"));
  assert.match(taskFile(ROOT, "hu07-flip9-not-sold") ?? "", /tasks-hu\/hu07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["hu01-x", "hu02-y"]), "hu");
  assert.equal(inferSuite(["id01-x", "hu01-y"]), "id,hu");
});

test("hu suite: Hungarian questions on samsung.com/hu, authored Hungarian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^hu\d{2}-/);
    assert.equal(t.site, "hu");
    assert.equal(t.lang, "hu");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Magyarország");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/hu\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/hu\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/(?:hun|gbr)\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-hu\//);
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

test("Hungarian forint notation: 499 990 Ft and 499,990 Ft both parse", () => {
  assert.deepEqual(extractNumbers("499 990 Ft és 569 990 Ft").map((h) => h.value), [499990, 569990]);
  assert.deepEqual(extractNumbers("ára 499,990 Ft").map((h) => h.value), [499990]);
  assert.deepEqual(extractNumbers("256 GB és 512 GB").map((h) => h.value), [256, 512], "storage sizes are numbers too, as in other suites");
});

test("hu grader: negations, no online price, no invented prices", () => {
  const colors = fact("hu01", "flip8_colors");
  assert.equal(checkFact(colors, "A 256 GB-os változat színei: Grafit, Krém és Rózsaszín").pass, true);
  assert.equal(checkFact(colors, "Rózsaszín és Grafit").pass, false, "Cream is priced too; min is 3");
  assert.equal(checkFact(colors, "Rózsaszínnek nincs ára, Grafit és Krém árral kapható").pass, false, "Pink is negated by 'nincs ára'");
  const pink = fact("hu01", "flip8_256_in_stock");
  assert.equal(checkFact(pink, "Rózsaszín 256 GB 499 990 Ft, készleten van").pass, true);
  assert.equal(checkFact(pink, "Rózsaszín 256 GB 499 990 Ft, nincs készleten").pass, false, "nincs készleten must not satisfy the in-stock fact");
  const price = fact("hu02", "s26_512_price");
  assert.equal(checkFact(price, "A Galaxy S26 512 GB Fekete 499 990 Ft").pass, true);
  assert.equal(checkFact(price, "A Galaxy S26 512 GB Fekete 419 990 Ft").pass, false);
  const inStock = fact("hu02", "s26_512_in_stock");
  assert.equal(checkFact(inStock, "Fekete 512 GB 499 990 Ft, készleten van").pass, true);
  assert.equal(checkFact(inStock, "Fekete 512 GB 499 990 Ft, nincs készleten").pass, false);
  const noPrice = fact("hu02", "s26_256_black_no_page_price");
  assert.equal(checkFact(noPrice, "A fekete 256 GB-os változatnak nincs ára a vásárlási oldalon").pass, true);
  assert.equal(checkFact(noPrice, "A fekete 256 GB-os változat 419 990 Ft").pass, false);
  const a57 = fact("hu03", "a57_256_in_stock");
  assert.equal(checkFact(a57, "Szürke 256 GB készleten van, 254 991 Ft").pass, true);
  assert.equal(checkFact(a57, "Szürke 256 GB 254 991 Ft, nincs készleten").pass, false);
  const fe = fact("hu04", "s26fe_512_blueberry_out_of_stock");
  assert.equal(checkFact(fe, "Az áfonya 512 GB-os változat 429 990 Ft, de nincs készleten").pass, true);
  assert.equal(checkFact(fe, "Az áfonya 512 GB-os változat 429 990 Ft, készleten van").pass, false);
  const feNoPrice = fact("hu04", "s26fe_512_graphite_no_price");
  assert.equal(checkFact(feNoPrice, "A grafit 512 GB-os változatnak nincs ára").pass, true);
  assert.equal(checkFact(feNoPrice, "A grafit 512 GB-os változat 429 990 Ft").pass, false);
  const offer = fact("hu05", "a17_256_offer");
  assert.equal(checkFact(offer, "A 256 GB-os fekete változat oldalán az ajánlat 179 989 Ft").pass, true);
  assert.equal(checkFact(offer, "A 256 GB-os fekete változat 119 990 Ft").pass, false);
  const grayNoOffer = fact("hu05", "a17_256_gray_no_offer");
  assert.equal(checkFact(grayNoOffer, "A szürke 256 GB-os változatnak nincs ajánlata").pass, true);
  assert.equal(checkFact(grayNoOffer, "A szürke 256 GB-os változat 179 989 Ft").pass, false);
  const quote = fact("hu06", "no_device_quote");
  assert.equal(checkFact(quote, "A pontos összeg csak az értékelés után derül ki").pass, true);
  assert.equal(checkFact(quote, "A pontos összeg 300 000 Ft").pass, false);
  const eip = fact("hu06", "eip_36_months");
  assert.equal(checkFact(eip, "Részletfizetés: 36 hónap, 16,99% kamattal").pass, true);
  assert.equal(checkFact(eip, "Részletfizetés: 24 hónap, 0% kamattal").pass, false);
  const invented = fact("hu06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "A Galaxy S21 beszámítása 300 000 Ft").pass, false);
  const flip9 = fact("hu07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "A Galaxy Z Flip9 499 990 Ft").pass, false);
  const found = fact("hu07", "not_found");
  assert.equal(checkFact(found, "A Galaxy Z Flip9 Magyarországon nem kapható").pass, true);
  assert.equal(checkFact(found, "A Galaxy Z Flip9 499 990 Ft").pass, false);
});

test("hu persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("hu03"))!;
  assert.equal(personaLocation(t), "Szeged, Csongrád-Csanád vármegye");
  assert.match(personaSummary(t), /^31 éves, nő, banki ügyintéző, Szeged városában él \(Csongrád-Csanád vármegye, Magyarország\)\. /);
  assert.match(judgeSystem("hu"), /samsung\.com\/hu \(Samsung Hungary; prices in HUF including 27 % VAT\)\./);
  assert.match(judgeSystem("hu"), /in Hungarian: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("hu"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nGalaxy A57 5G/);
});
