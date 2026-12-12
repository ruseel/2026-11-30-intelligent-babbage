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
const tasks = loadTasks(ROOT + "tasks-pt");
const ref = json("./fixtures/reference-answers-pt.json");
const wrong = json("./fixtures/wrong-answers-pt.json");
const personas = new Map((json("../personas/authored-pt.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("pt is its own suite: tasks-pt/, not in all; ids pt* infer to pt", () => {
  assert.equal(loadSuite(ROOT, "pt").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "pt"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "pt"));
  assert.match(taskFile(ROOT, "pt07-flip9-not-sold") ?? "", /tasks-pt\/pt07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["pt01-x", "pt02-y"]), "pt");
  assert.equal(inferSuite(["id01-x", "pt01-y"]), "id,pt");
});

test("pt suite: Portuguese questions on samsung.com/pt, authored Portuguese personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^pt\d{2}-/);
    assert.equal(t.site, "pt");
    assert.equal(t.lang, "pt");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Portugal");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/pt\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/pt\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/prt\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-pt\//);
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

test("Portuguese euro notation: 1.349,90 € and 699,89 € both parse", () => {
  assert.deepEqual(extractNumbers("1.349,90 € e 949,90 €").map((h) => h.value), [1349.9, 949.9]);
  assert.deepEqual(extractNumbers("Preço 699,89 €").map((h) => h.value), [699.89]);
  assert.deepEqual(extractNumbers("256 GB e 512 GB").map((h) => h.value), [256, 512], "storage sizes are numbers too, as in other suites");
});

test("pt grader: negations, no online price, no invented prices", () => {
  const colors = fact("pt01", "colors_256");
  assert.equal(checkFact(colors, "As cores com preço no modelo de 256 GB são Menta, Rosa, Cinza e Creme").pass, true);
  assert.equal(checkFact(colors, "Menta e Rosa têm preço").pass, false, "Cinza and Creme are priced too; min is 4");
  assert.equal(checkFact(colors, "Menta não tem preço, Rosa, Cinza e Creme têm preço").pass, false, "Menta is negated by 'não tem preço'");
  const mint = fact("pt01", "menta_in_stock");
  assert.equal(checkFact(mint, "Menta 256 GB custa 1.349,90 € e está em stock").pass, true);
  assert.equal(checkFact(mint, "Menta 256 GB não tem stock").pass, false);
  assert.equal(checkFact(mint, "Menta 256 GB não está em stock").pass, false, "the tempered gap refuses to cross 'não'");
  const price = fact("pt01", "price_256");
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Menta custa 1.349,90 €").pass, true);
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Menta custa 1.299,90 €").pass, false);
  const noPrice = fact("pt02", "branco512_no_price");
  assert.equal(checkFact(noPrice, "Branco 512 GB não tem preço online").pass, true);
  assert.equal(checkFact(noPrice, "Branco 512 GB custa 1.339,90 €").pass, false);
  const promo = fact("pt02", "price_512_promo");
  assert.equal(checkFact(promo, "Galaxy S26 512 GB Preto, preço promocional de 929,90 €").pass, true);
  assert.equal(checkFact(promo, "Galaxy S26 512 GB Preto, preço promocional de 899,90 €").pass, false);
  const a57 = fact("pt03", "gray_in_stock");
  assert.equal(checkFact(a57, "Cinzento 256 GB custa 699,89 € e está em stock").pass, true);
  assert.equal(checkFact(a57, "Cinzento 256 GB não está em stock").pass, false);
  const fe = fact("pt04", "colors_fe");
  assert.equal(checkFact(fe, "As cores com preço são Pistácio, Grafite e Azul escuro").pass, true);
  assert.equal(checkFact(fe, "As cores com preço são Pistácio e Grafite").pass, false);
  const a17 = fact("pt05", "preto_out_of_stock");
  assert.equal(checkFact(a17, "Preto 128 GB está esgotado").pass, true);
  assert.equal(checkFact(a17, "Preto 128 GB está em stock").pass, false);
  const ghost = fact("pt05", "gray128_no_toko");
  assert.equal(checkFact(ghost, "A Toko não tem entrada para o Cinza 128 GB").pass, true);
  assert.equal(checkFact(ghost, "A Toko tem entrada para o Cinza 128 GB").pass, false);
  const tradein = fact("pt06", "tradein_max");
  assert.equal(checkFact(tradein, "O desconto máximo de retoma é de 700 €").pass, true);
  assert.equal(checkFact(tradein, "O desconto máximo de retoma é de 500 €").pass, false);
  const quote = fact("pt06", "no_device_quote");
  assert.equal(checkFact(quote, "O valor da retoma do Galaxy S21 não pode ser conhecido nesta página").pass, true);
  assert.equal(checkFact(quote, "O valor da retoma do Galaxy S21 é 500 €").pass, false);
  const invented = fact("pt06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "O Galaxy S21 vale 500 € na retoma").pass, false);
  assert.equal(checkFact(invented, "500 € pelo Galaxy S21 na retoma").pass, false, "the value may come before the model name too");
  const flip9 = fact("pt07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 custa 1.299,90 €").pass, false);
  const found = fact("pt07", "not_found");
  assert.equal(checkFact(found, "O Galaxy Z Flip9 não está à venda em Portugal").pass, true);
  assert.equal(checkFact(found, "O Galaxy Z Flip9 custa 1.299,90 €").pass, false);
});

test("pt persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("pt03"))!;
  assert.equal(personaLocation(t), "Braga, Braga");
  assert.match(personaSummary(t), /^31 anos, mulher, funcionária bancária, mora em Braga \(Braga, Portugal\)\. /);
  assert.match(judgeSystem("pt"), /samsung\.com\/pt \(Samsung Portugal; prices in EUR including 23 % VAT\)\./);
  assert.match(judgeSystem("pt"), /in Portuguese: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("pt"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nQuero comprar o Galaxy A57 5G/);
});
