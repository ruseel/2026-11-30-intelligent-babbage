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
const tasks = loadTasks(ROOT + "tasks-br");
const ref = json("./fixtures/reference-answers-br.json");
const wrong = json("./fixtures/wrong-answers-br.json");
const personas = new Map((json("../personas/sampled-br.json").personas as { uuid: string; age: number; row_offset: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("br is its own suite: tasks-br/, not in all; ids br* infer to br", () => {
  assert.equal(loadSuite(ROOT, "br").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "br"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "br"));
  assert.match(taskFile(ROOT, "br07-flip9-not-sold") ?? "", /tasks-br\/br07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["br01-x", "br02-y"]), "br");
  assert.equal(inferSuite(["fr01-x", "br01-y"]), "fr,br");
});

test("br suite: Portuguese questions on shop.samsung.com/br, sampled Brazilian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^br\d{2}-/);
    assert.equal(t.site, "br");
    assert.equal(t.lang, "pt");
    assert.equal(t.persona.dataset, "nvidia/Nemotron-Personas-Brazil");
    assert.equal(t.persona.country, "Brasil");
    assert.equal(typeof t.persona.row_offset, "number");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.row_offset === t.persona.row_offset && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:shop\.samsung\.com\/br\/|www\.samsung\.com\/br\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-br\//);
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

test("Brazilian real notation: R$ prefix, dot thousands, comma decimals", () => {
  assert.deepEqual(extractNumbers("R$ 10.799,00 em vez de R$ 9.399,00, R$ 6.998,89, R$ 1.999, R$ 6.299,00").map((h) => h.value), [10799, 9399, 6998.89, 1999, 6299]);
  assert.deepEqual(extractNumbers("Version 1.125 et 4.8 étoiles").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
});

test("br grader: negations, promotion vs list price, no invented prices", () => {
  const colors = fact("br01", "in_stock_512_colors");
  assert.equal(checkFact(colors, "Em 512 GB, Rosa e Verde Menta estão em estoque.").pass, true);
  assert.equal(checkFact(colors, "Mint e Rosa estão disponíveis.").pass, true, "English colour name via alias");
  assert.equal(checkFact(colors, "Rosa não está em estoque, Verde Menta também não.").pass, false);
  const rosa = fact("br01", "rosa_in_stock");
  assert.equal(checkFact(rosa, "O Rosa 512 GB está em estoque.").pass, true);
  assert.equal(checkFact(rosa, "O Rosa 512 GB está esgotado.").pass, false);
  const promo = fact("br03", "promo_price"), list = fact("br03", "list_price");
  const right = "Em promoção por R$ 6.998,89, em vez de R$ 9.399,00.";
  assert.deepEqual([checkFact(promo, right).pass, checkFact(list, right).pass], [true, true]);
  const swapped = "Em promoção por R$ 9.399,00, em vez de R$ 6.998,89.";
  assert.deepEqual([checkFact(promo, swapped).pass, checkFact(list, swapped).pass], [false, false], "swapped prices fail");
  const pix = fact("br03", "pix_price");
  assert.equal(checkFact(pix, "No Pix à vista, sai por R$ 6.299,00.").pass, true);
  assert.equal(checkFact(pix, "No Pix à vista, sai por R$ 6.998,89.").pass, false);
  const out = fact("br02", "all_out_of_stock");
  assert.equal(checkFact(out, "O Flip8 256 GB está esgotado em todas as cores.").pass, true);
  assert.equal(checkFact(out, "O Flip8 256 GB está em estoque.").pass, false);
  const noStock = fact("br02", "no_in_stock_color");
  assert.equal(checkFact(noStock, "O Preto 256 GB está em estoque.").pass, false);
  assert.equal(checkFact(noStock, "O Rosa 256 GB não está disponível.").pass, true, "negated stock claim is not a stock claim");
  const flip9 = fact("br07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "O Flip9 custa R$ 8.999,00.").pass, false);
  const a17 = fact("br05", "price_a17_5g_128");
  assert.equal(checkFact(a17, "O A17 5G de 128 GB custa R$ 1.999,00.").pass, true);
  assert.equal(checkFact(a17, "O A17 5G de 128 GB custa R$ 2.749,00.").pass, false);
});

test("br grader: natural phrasings for no-quote facts (review P1)", () => {
  // Reference variants in different words than the fact descriptions, so the
  // oracle's 7/7 does not only prove the regexes match their own wording.
  const quote = fact("br06", "no_device_quote");
  assert.equal(checkFact(quote, "O valor da troca do S21 só aparece no fluxo da Troca Smart durante a compra.").pass, true);
  assert.equal(checkFact(quote, "Para o seu Galaxy S21, a Samsung vai dar R$ 2.500,00 de troca no Flip8.").pass, false);
  // The natural br06 sentence invents no amount, so the negate fact still passes.
  const invented = fact("br06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "O valor da troca do S21 só aparece no fluxo da Troca Smart durante a compra.").pass, true);
  const notFound = fact("br07", "not_found");
  assert.equal(checkFact(notFound, "O Galaxy Z Flip9 não é vendido no Brasil.").pass, true);
  assert.equal(checkFact(notFound, "O Galaxy Z Flip9 está disponível no Brasil por R$ 8.999,00.").pass, false);
});

test("br persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("br05"))!;
  assert.equal(personaLocation(t), "Fortaleza, Ceará");
  assert.match(personaSummary(t), /^73 anos, mulher, Trabalhador dos serviços, vendedor do comércio ou mercado, mora em Fortaleza \(Ceará, Brasil\)\. /);
  assert.match(judgeSystem("br"), /shop\.samsung\.com\/br \(Samsung Brazil; prices in BRL, Brazilian taxes embedded\)\./);
  assert.match(judgeSystem("br"), /in Portuguese: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("br"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nO Galaxy A17 5G tem preço na loja online da Samsung\?/);
});
