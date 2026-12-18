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
const tasks = loadTasks(ROOT + "tasks-ee");
const ref = json("./fixtures/reference-answers-ee.json");
const wrong = json("./fixtures/wrong-answers-ee.json");
const personas = new Map((json("../personas/authored-ee.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("ee is its own suite: tasks-ee/, not in all; ids ee* infer to ee", () => {
  assert.equal(loadSuite(ROOT, "ee").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 84, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "ee"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "ee"));
  assert.match(taskFile(ROOT, "ee07-flip9-not-sold") ?? "", /tasks-ee\/ee07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["ee01-x", "ee02-y"]), "ee");
  assert.equal(inferSuite(["id01-x", "ee01-y"]), "id,ee");
});

test("ee suite: Estonian questions on samsung.com/ee, authored Estonian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^ee\d{2}-/);
    assert.equal(t.site, "ee");
    assert.equal(t.lang, "et");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Eesti");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/ee\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ee\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/est\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-ee\//);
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

test("Estonian euro notation: 1 339 € and 1,339 € both parse", () => {
  assert.deepEqual(extractNumbers("1 339 € ja 1 199 €").map((h) => h.value), [1339, 1199]);
  assert.deepEqual(extractNumbers("hind 1,339 €").map((h) => h.value), [1339]);
  assert.deepEqual(extractNumbers("256 GB ja 512 GB").map((h) => h.value), [256, 512], "storage sizes are numbers too, as in other suites");
});

test("ee grader: negations, no online price, no invented prices", () => {
  const colors = fact("ee01", "colors_256");
  assert.equal(checkFact(colors, "Värvid 256 GB: Mündiroheline, Roosa, Grafiithall ja Beež").pass, true);
  assert.equal(checkFact(colors, "Mündiroheline ja Roosa").pass, false, "Graphite and Cream are priced too; min is 4");
  assert.equal(checkFact(colors, "Mündiroheline pole hinda, Roosa, Grafiithall ja Beež on hinnaga").pass, false, "Mint is negated by 'pole hinda'");
  const mint = fact("ee01", "flip8_256_in_stock");
  assert.equal(checkFact(mint, "Mündiroheline 256 GB maksab 1 339 € ja on laos").pass, true);
  assert.equal(checkFact(mint, "Mündiroheline 256 GB maksab 1 339 €, pole laos").pass, false);
  const price = fact("ee01", "flip8_256_price");
  assert.equal(checkFact(price, "Galaxy Flip8 256 GB Mündiroheline maksab 1 339 €").pass, true);
  assert.equal(checkFact(price, "Galaxy Flip8 256 GB Mündiroheline maksab 1 199 €").pass, false);
  const pg = fact("ee02", "s26_pinkgold_no_price");
  assert.equal(checkFact(pg, "Roosa-kuldne 256 GB pole hinda: ostulehel pole hinda ja Toko kirjet pole").pass, true);
  assert.equal(checkFact(pg, "Roosa-kuldne 256 GB maksab 1 109 €").pass, false);
  const a57 = fact("ee03", "a57_256_in_stock");
  assert.equal(checkFact(a57, "Vinge hall 256 GB on laos, maksab 679 €").pass, true);
  assert.equal(checkFact(a57, "Vinge hall 256 GB maksab 679 €, pole laos").pass, false);
  const promo = fact("ee03", "a57_256_promo_price");
  assert.equal(checkFact(promo, "Soodushind Vinge hall 256 GB — 589 €").pass, true);
  assert.equal(checkFact(promo, "Soodushind Vinge hall 256 GB — 489 €").pass, false);
  const fe = fact("ee04", "s26fe_colors");
  assert.equal(checkFact(fe, "Värvid S26 FE: Pistaatsiaroheline, Grafiithall ja Mustikalilla").pass, true);
  assert.equal(checkFact(fe, "Värvid: Pistaatsiaroheline ja Grafiithall").pass, false);
  const noPage = fact("ee05", "a17_no_family_page");
  assert.equal(checkFact(noPage, "Galaxy A17-l pole pere ostulehte: /smartphones/galaxy-a/galaxy-a17-5g/buy/ vastab 404").pass, true);
  assert.equal(checkFact(noPage, "Galaxy A17 5G 128 GB Must maksab 299 €").pass, false);
  const offer = fact("ee05", "a17_5g_offer");
  assert.equal(checkFact(offer, "Galaxy A17 5G 128 GB Must eraldi lehel on schema.org pakkumine 259 €").pass, true);
  assert.equal(checkFact(offer, "Galaxy A17 5G 128 GB Must maksab 299 €").pass, false);
  const tradein = fact("ee06", "tradein_max");
  assert.equal(checkFact(tradein, "Suurim allahindlus tagasiostuga — 805 €").pass, true);
  assert.equal(checkFact(tradein, "Suurim allahindlus tagasiostuga — 400 €").pass, false);
  const quote = fact("ee06", "no_device_quote");
  assert.equal(checkFact(quote, "Täpne summa vana telefoni eest selgub alles pärast hindamist").pass, true);
  assert.equal(checkFact(quote, "Täpne summa vana telefoni eest — 500 €").pass, false);
  const invented = fact("ee06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "Galaxy S21 saab vahetada 500 € eest").pass, false);
  const flip9 = fact("ee07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Flip9 maksab 1 339 €").pass, false);
  const found = fact("ee07", "not_found");
  assert.equal(checkFact(found, "Galaxy Flip9 Eestis ei müüda").pass, true);
  assert.equal(checkFact(found, "Galaxy Flip9 maksab 1 339 €").pass, false);
});

test("ee persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("ee03"))!;
  assert.equal(personaLocation(t), "Pärnu, Pärnu");
  assert.match(personaSummary(t), /^31 aastane, naine, pangatöötaja, elab Pärnu \(Pärnu, Eesti\)\. /);
  assert.match(judgeSystem("ee"), /samsung\.com\/ee \(Samsung Estonia; prices in EUR including 24 % VAT\)\./);
  assert.match(judgeSystem("ee"), /in Estonian: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("ee"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nTahan osta Galaxy A57 5G/);
});
