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
const tasks = loadTasks(ROOT + "tasks-tr");
const ref = json("./fixtures/reference-answers-tr.json");
const wrong = json("./fixtures/wrong-answers-tr.json");
const personas = new Map((json("../personas/authored-tr.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("tr is its own suite: tasks-tr/, not in all; ids tr* infer to tr", () => {
  assert.equal(loadSuite(ROOT, "tr").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "tr"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "tr"));
  assert.match(taskFile(ROOT, "tr07-flip9-not-sold") ?? "", /tasks-tr\/tr07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["tr01-x", "tr02-y"]), "tr");
  assert.equal(inferSuite(["de01-x", "tr01-y"]), "de,tr");
});

test("tr suite: Turkish questions on samsung.com/tr, authored Turkish personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^tr\d{2}-/);
    assert.equal(t.site, "tr");
    assert.equal(t.lang, "tr");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Türkiye");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/tr\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-tr\//);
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

test("Turkish lira notation: dot thousands and decimal commas before the currency", () => {
  assert.deepEqual(extractNumbers("115.999 TL, 54.999,00 TL, 7.000 TL").map((h) => h.value), [115999, 54999, 7000]);
  assert.deepEqual(extractNumbers("Versiyon 1.125 ve 4.8 puan").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
  assert.deepEqual(extractNumbers("521 TL").map((h) => h.value), [521], "plain TL: the general pattern reads it");
});

test("tr grader: negations, no online price, no invented prices", () => {
  const colors = fact("tr01", "colors_256");
  assert.equal(checkFact(colors, "256 GB'de Mint, Grafit Gri ve Krem fiyatlı.").pass, true);
  assert.equal(checkFact(colors, "Mint ve Grafit Gri fiyatlı.").pass, false, "Krem is priced too; min is 3");
  assert.equal(checkFact(colors, "Mint stokta yok, Grafit Gri ve Krem fiyatlı.").pass, false, "Mint is negated by 'stokta yok'");
  const mint = fact("tr01", "mint_in_stock");
  assert.equal(checkFact(mint, "Mint 256 GB stokta var.").pass, true);
  assert.equal(checkFact(mint, "Mint 256 GB stokta yok.").pass, false);
  const price = fact("tr01", "price_256");
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint 115.999 TL.").pass, true);
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint 132.999 TL.").pass, false);
  const noPrice = fact("tr02", "no_page_price");
  assert.equal(checkFact(noPrice, "Siyah 512 GB'nin sayfada fiyatı yok.").pass, true);
  assert.equal(checkFact(noPrice, "Siyah 512 GB 86.999 TL.").pass, false);
  const noOffer = fact("tr05", "no_offer");
  assert.equal(checkFact(noOffer, "A57 5G Lacivert 128 GB'nin çevrimiçi fiyatı yok.").pass, true);
  assert.equal(checkFact(noOffer, "A57 5G Lacivert 128 GB 36.999 TL.").pass, false);
  const invented = fact("tr05", "no_invented_price");
  assert.equal(checkFact(invented, "A57 5G Lacivert 128 GB 36.999 TL.").pass, false);
  const takas = fact("tr06", "takas_7000");
  assert.equal(checkFact(takas, "7.000 TL Takas+ desteği var.").pass, true);
  const quote = fact("tr06", "no_device_quote");
  assert.equal(checkFact(quote, "S21 için kesin tutar burada bilinmiyor.").pass, true);
  assert.equal(checkFact(quote, "S21 için 5.000 TL alırsınız.").pass, false);
  const flip9 = fact("tr07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 129.999 TL.").pass, false);
  const found = fact("tr07", "not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9 Samsung Türkiye'de satılmıyor.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 129.999 TL.").pass, false);
  const ship = fact("tr04", "ship_same_day");
  assert.equal(checkFact(ship, "Aynı gün gönderiliyor.").pass, true);
});

test("tr persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("tr05"))!;
  assert.equal(personaLocation(t), "Bursa, Bursa");
  assert.match(personaSummary(t), /^33 yaşında, kadın, muhasebeci, Bursa \(Bursa, Türkiye\)'de yaşıyor\. /);
  assert.match(judgeSystem("tr"), /samsung\.com\/tr \(Samsung Türkiye; prices in TRY including 20 % KDV\)\./);
  assert.match(judgeSystem("tr"), /in Turkish: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("tr"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nUcuz bir telefon/);
});
