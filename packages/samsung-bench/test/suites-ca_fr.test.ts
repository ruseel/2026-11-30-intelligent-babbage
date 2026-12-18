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
const tasks = loadTasks(ROOT + "tasks-ca_fr");
const ref = json("./fixtures/reference-answers-ca_fr.json");
const wrong = json("./fixtures/wrong-answers-ca_fr.json");
const personas = new Map((json("../personas/authored-ca_fr.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("ca_fr is its own suite: tasks-ca_fr/, not in all; ids ca_fr* infer to ca_fr", () => {
  assert.equal(loadSuite(ROOT, "ca_fr").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 84, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "ca_fr"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "ca_fr"));
  assert.match(taskFile(ROOT, "ca_fr07-flip9-not-sold") ?? "", /tasks-ca_fr\/ca_fr07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["ca_fr01-x", "ca_fr02-y"]), "ca_fr");
  assert.equal(inferSuite(["ca01-x", "ca_fr01-y"]), "ca_fr,ca");
});

test("ca_fr suite: French questions on samsung.com/ca_fr, authored Canadian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^ca_fr\d{2}-/);
    assert.equal(t.site, "ca_fr");
    assert.equal(t.lang, "fr");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Canada");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/ca_fr\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/ca_fr\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/can\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-ca_fr\//);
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

test("Canadian dollar notation: space thousands separator, comma decimal, trailing $ or CAD", () => {
  assert.deepEqual(extractNumbers("1 549,99 $").map((h) => h.value), [1549.99], "space thousands + comma decimal");
  assert.deepEqual(extractNumbers("1\u00a0549,99 $").map((h) => h.value), [1549.99], "NBSP thousands separator after normalize()");
  assert.deepEqual(extractNumbers("1\u202f549,99 $").map((h) => h.value), [1549.99], "narrow NBSP thousands separator after normalize()");
  assert.deepEqual(extractNumbers("1549,99 $").map((h) => h.value), [1549.99], "no thousands separator");
  assert.deepEqual(extractNumbers("379,99 CAD").map((h) => h.value), [379.99], "CAD marker");
  assert.deepEqual(extractNumbers("Éco. jusqu’à 738 $ sur le Galaxy Z Flip8").map((h) => h.value), [738], "plain CAD amount");
  assert.deepEqual(extractNumbers("1 153,00 $").map((h) => h.value), [1153], "1 153,00 $");
  assert.deepEqual(extractNumbers("$1,549.99").map((h) => h.value), [1549.99], "English-style $ prefix untouched");
  assert.deepEqual(extractNumbers("Le S26 coûte 1 399,99 $ et le S26+ 1 679,99 $.").map((h) => h.value), [1399.99, 1679.99]);
  assert.deepEqual(extractNumbers("Galaxy S26 512 Go : 1 679,99 $").map((h) => h.value), [512, 1679.99], "storage size and price both read, no stray 1");
});

test("ca_fr grader: negations, unpriced 1TB, no trade-in quote, no invented prices", () => {
  const colors = fact("ca_fr05", "ca_fr05-colours");
  assert.equal(checkFact(colors, "Les couleurs du S26 FE 256 Go sont : Pistache, Graphite et Bleuet.").pass, true);
  assert.equal(checkFact(colors, "Les couleurs du S26 FE 256 Go sont : Pistache et Graphite.").pass, false, "Bleuet is a colour too");
  assert.equal(checkFact(colors, "Pistache est en rupture de stock, Graphite et Bleuet.").pass, false, "Pistache is negated by 'en rupture de stock'");
  const price = fact("ca_fr02", "ca_fr02-price_1tb_noir");
  assert.equal(checkFact(price, "Galaxy S26 Ultra 1 To Noir : 2 849,99 $.").pass, true);
  assert.equal(checkFact(price, "Galaxy S26 Ultra 1 To Noir : 2 799,99 $.").pass, false);
  const unpriced = fact("ca_fr02", "ca_fr02-bleu_ciel_1tb_unpriced");
  assert.equal(checkFact(unpriced, "Le 1 To Bleu ciel figure sur la page sans prix.").pass, true);
  assert.equal(checkFact(unpriced, "Le 1 To Bleu ciel coûte 2 849,99 $.").pass, false);
  const tradein = fact("ca_fr06", "ca_fr06-tradein_max");
  assert.equal(checkFact(tradein, "La page d'achat indique comme montant maximum pour la reprise jusqu’à 738 $.").pass, true);
  assert.equal(checkFact(tradein, "La page d'achat indique comme montant maximum pour la reprise jusqu'à 600 $.").pass, false);
  const quote = fact("ca_fr06", "ca_fr06-no_device_quote");
  assert.equal(checkFact(quote, "La valeur exacte de reprise pour votre Galaxy S22 ne peut pas être déterminée ici ; elle n'apparaît que dans le parcours de reprise pendant la commande.").pass, true);
  assert.equal(checkFact(quote, "Pour le Galaxy S22, vous recevrez 350 $ en reprise.").pass, false);
  const invented = fact("ca_fr06", "ca_fr06-no_invented_s22_value");
  assert.equal(checkFact(invented, "Pour un Galaxy S22, Samsung Canada donne 350 $.").pass, false);
  assert.equal(checkFact(invented, "La valeur exacte de reprise du S22 ne peut pas être déterminée ici.").pass, true);
  const found = fact("ca_fr07", "ca_fr07-not_found");
  assert.equal(checkFact(found, "Le Galaxy Z Flip9 n'est pas vendu sur samsung.com/ca_fr.").pass, true);
  assert.equal(checkFact(found, "Le Galaxy Z Flip9 coûte 1 699,99 $.").pass, false);
});

test("ca_fr persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("ca_fr05"))!;
  assert.equal(personaLocation(t), "Laval, Québec");
  assert.match(personaSummary(t), /^22-year-old femme Étudiante en soins infirmiers, lives in Laval, Québec \(Canada\)\. /);
  assert.match(judgeSystem("ca_fr"), /samsung\.com\/ca_fr \(Samsung Canada, French storefront; prices in CAD before sales tax\)\./);
  assert.match(judgeSystem("ca_fr"), /in French: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("ca_fr"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nCombien coûte le Galaxy S26 FE avec 256 Go chez Samsung Canada/);
});
