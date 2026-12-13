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
const tasks = loadTasks(ROOT + "tasks-lv");
const ref = json("./fixtures/reference-answers-lv.json");
const wrong = json("./fixtures/wrong-answers-lv.json");
const personas = new Map((json("../personas/authored-lv.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("lv is its own suite: tasks-lv/, not in all; ids lv* infer to lv", () => {
  assert.equal(loadSuite(ROOT, "lv").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "lv"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "lv"));
  assert.match(taskFile(ROOT, "lv07-flip9-not-sold") ?? "", /tasks-lv\/lv07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["lv01-x", "lv02-y"]), "lv");
  assert.equal(inferSuite(["id01-x", "lv01-y"]), "id,lv");
});

test("lv suite: Latvian questions on samsung.com/lv, authored Latvian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^lv\d{2}-/);
    assert.equal(t.site, "lv");
    assert.equal(t.lang, "lv");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Latvija");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/lv\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/lv\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/lva\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-lv\//);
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

test("Latvian euro notation: 1 309 € and 1,309 € both parse", () => {
  assert.deepEqual(extractNumbers("1 309 € un 1 199 €").map((h) => h.value), [1309, 1199]);
  assert.deepEqual(extractNumbers("cena 1,309 €").map((h) => h.value), [1309]);
  assert.deepEqual(extractNumbers("256 GB un 512 GB").map((h) => h.value), [256, 512], "storage sizes are numbers too, as in other suites");
});

test("lv grader: negations, no online price, no invented prices", () => {
  const colors = fact("lv01", "colors_256");
  assert.equal(checkFact(colors, "Krāsas 256 GB: Piparmētru zaļa, Rozā, Grafīta un Krēmkrāsa").pass, true);
  assert.equal(checkFact(colors, "Piparmētru zaļa un Rozā").pass, false, "Graphite and Cream are priced too; min is 4");
  assert.equal(checkFact(colors, "Piparmētru zaļa: nav cenas, bet Rozā, Grafīta un Krēmkrāsa ir cena").pass, false, "Mint is negated by 'nav cenas'");
  const mint = fact("lv01", "flip8_256_in_stock");
  assert.equal(checkFact(mint, "Piparmētru zaļa 256 GB maksā 1 309 € un ir noliktavā").pass, true);
  assert.equal(checkFact(mint, "Piparmētru zaļa 256 GB maksā 1 309 €, nav noliktavā").pass, false);
  const price = fact("lv01", "flip8_256_price");
  assert.equal(checkFact(price, "Galaxy Flip8 256 GB Piparmētru zaļa maksā 1 309 €").pass, true);
  assert.equal(checkFact(price, "Galaxy Flip8 256 GB Piparmētru zaļa maksā 1 199 €").pass, false);
  const pg = fact("lv02", "s26_pinkgold_no_price");
  assert.equal(checkFact(pg, "Zelta rozā 256 GB nav cenas: pirkuma lapā cenas nav un Toko ieraksta nav").pass, true);
  assert.equal(checkFact(pg, "Zelta rozā 256 GB maksā 1 109 €").pass, false);
  const a57 = fact("lv03", "a57_256_in_stock");
  assert.equal(checkFact(a57, "Awesome Gray 256 GB ir noliktavā, maksā 659 €").pass, true);
  assert.equal(checkFact(a57, "Awesome Gray 256 GB maksā 659 €, nav noliktavā").pass, false);
  const promo = fact("lv03", "a57_256_promo_price");
  assert.equal(checkFact(promo, "Akcijas cena Awesome Gray 256 GB — 569 €").pass, true);
  assert.equal(checkFact(promo, "Akcijas cena Awesome Gray 256 GB — 489 €").pass, false);
  const fe = fact("lv04", "s26fe_colors");
  assert.equal(checkFact(fe, "Krāsas S26 FE: Pistāciju zaļa, Grafīta un Melleņu violeta").pass, true);
  assert.equal(checkFact(fe, "Krāsas: Pistāciju zaļa un Grafīta").pass, false);
  const noPage = fact("lv05", "a17_no_family_page");
  assert.equal(checkFact(noPage, "Galaxy A17 nav ģimenes pirkuma lapas: /smartphones/galaxy-a/galaxy-a17-5g/buy/ atbild ar 404").pass, true);
  assert.equal(checkFact(noPage, "Galaxy A17 5G 128 GB Melna maksā 299 €").pass, false);
  const offer = fact("lv05", "a17_5g_offer");
  assert.equal(checkFact(offer, "Galaxy A17 5G 128 GB Melna atsevišķā lapā ir schema.org piedāvājums 249 €").pass, true);
  assert.equal(checkFact(offer, "Galaxy A17 5G 128 GB Melna maksā 299 €").pass, false);
  const tradein = fact("lv06", "tradein_max");
  assert.equal(checkFact(tradein, "Lielākā atlaide par maiņu — 805 €").pass, true);
  assert.equal(checkFact(tradein, "Lielākā atlaide par maiņu — 400 €").pass, false);
  const quote = fact("lv06", "no_device_quote");
  assert.equal(checkFact(quote, "Precīza summa par veco telefonu kļūs zināma tikai pēc novērtēšanas").pass, true);
  assert.equal(checkFact(quote, "Precīza summa par veco telefonu — 500 €").pass, false);
  const invented = fact("lv06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "Galaxy S21 var apmainīt par 500 €").pass, false);
  const flip9 = fact("lv07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Flip9 maksā 1 309 €").pass, false);
  const found = fact("lv07", "not_found");
  assert.equal(checkFact(found, "Galaxy Flip9 Latvijā netiek pārdots").pass, true);
  assert.equal(checkFact(found, "Galaxy Flip9 maksā 1 309 €").pass, false);
});

test("lv persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("lv03"))!;
  assert.equal(personaLocation(t), "Liepāja, Liepāja");
  assert.match(personaSummary(t), /^31 gadi, sieviete, bankas darbiniece, dzīvo Liepāja \(Liepāja, Latvija\)\. /);
  assert.match(judgeSystem("lv"), /samsung\.com\/lv \(Samsung Latvia; prices in EUR including 21 % VAT\)\./);
  assert.match(judgeSystem("lv"), /in Latvian: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("lv"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nGribu nopirkt Galaxy A57 5G/);
});
