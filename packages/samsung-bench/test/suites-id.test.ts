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
const tasks = loadTasks(ROOT + "tasks-id");
const ref = json("./fixtures/reference-answers-id.json");
const wrong = json("./fixtures/wrong-answers-id.json");
const personas = new Map((json("../personas/authored-id.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("id is its own suite: tasks-id/, not in all; ids id* infer to id", () => {
  assert.equal(loadSuite(ROOT, "id").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "id"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "id"));
  assert.match(taskFile(ROOT, "id07-flip9-not-sold") ?? "", /tasks-id\/id07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["id01-x", "id02-y"]), "id");
  assert.equal(inferSuite(["tr01-x", "id01-y"]), "tr,id");
});

test("id suite: Indonesian questions on samsung.com/id, authored Indonesian personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^id\d{2}-/);
    assert.equal(t.site, "id");
    assert.equal(t.lang, "id");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Indonesia");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/id\//, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-id\//);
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

test("Indonesian rupiah notation: dot thousands after Rp", () => {
  assert.deepEqual(extractNumbers("Rp23.999.000, Rp9.499.000, Rp17.499.000").map((h) => h.value), [23999000, 9499000, 17499000]);
  assert.deepEqual(extractNumbers("Versi 1.125 dan 4.8 poin").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
  assert.deepEqual(extractNumbers("Rp1 Juta hingga Rp8.9 Juta").map((h) => h.value), [], "the 1 in 'Rp1 Juta' is a count and 8.9 is millions, not a rupiah price");
});

test("id grader: negations, no online price, no invented prices", () => {
  const colors = fact("id01", "colors_512");
  assert.equal(checkFact(colors, "Warna 512 GB yang memiliki harga adalah Mint, Pink, Graphite, dan Cream.").pass, true);
  assert.equal(checkFact(colors, "Mint dan Graphite memiliki harga.").pass, false, "Pink and Cream are priced too; min is 4");
  assert.equal(checkFact(colors, "Mint tidak tersedia, Pink, Graphite, dan Cream memiliki harga.").pass, false, "Mint is negated by 'tidak tersedia'");
  const mint = fact("id01", "mint_in_stock");
  assert.equal(checkFact(mint, "Mint 512 GB Rp23.999.000 dan tersedia.").pass, true);
  assert.equal(checkFact(mint, "Mint 512 GB tidak tersedia.").pass, false);
  const price = fact("id01", "price_512");
  assert.equal(checkFact(price, "Galaxy Z Flip8 512 GB Mint Rp23.999.000.").pass, true);
  assert.equal(checkFact(price, "Galaxy Z Flip8 512 GB Mint Rp19.999.000.").pass, false);
  const noPrice = fact("id02", "no_page_price");
  assert.equal(checkFact(noPrice, "Hitam 512 GB tidak ada harga di halaman.").pass, true);
  assert.equal(checkFact(noPrice, "Hitam 512 GB Rp21.499.000.").pass, false);
  const noOffer = fact("id05", "no_offer");
  assert.equal(checkFact(noOffer, "A57 5G Navy 256 GB 12 GB tidak ada harga online.").pass, true);
  assert.equal(checkFact(noOffer, "A57 5G Navy 256 GB 12 GB Rp10.999.000.").pass, false);
  const invented = fact("id05", "no_invented_price");
  assert.equal(checkFact(invented, "A57 5G Navy 256 GB 12 GB Rp10.999.000.").pass, false);
  const tradein = fact("id06", "tradein_range");
  assert.equal(checkFact(tradein, "Potongan Rp1 Juta hingga Rp8.9 Juta untuk Flip8 dengan tukar tambah.").pass, true);
  const quote = fact("id06", "no_device_quote");
  assert.equal(checkFact(quote, "Untuk Galaxy S21 lama Anda, jumlah pastinya tidak diketahui di sini.").pass, true);
  assert.equal(checkFact(quote, "Untuk Galaxy S21 lama Anda, Samsung akan memberikan potongan Rp5.000.000.").pass, false);
  const flip9 = fact("id07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 Rp23.999.000.").pass, false);
  const found = fact("id07", "not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9 tidak dijual di Samsung Indonesia.").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 Rp23.999.000.").pass, false);
  const fe = fact("id04", "colors");
  assert.equal(checkFact(fe, "Warna S26 FE: Pistachio, Graphite, dan Blueberry.").pass, true);
  assert.equal(checkFact(fe, "Warna S26 FE: Hitam dan Putih.").pass, false);
});

test("id persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("id05"))!;
  assert.equal(personaLocation(t), "Semarang, Jawa Tengah");
  assert.match(personaSummary(t), /^31 tahun, perempuan, akuntan, tinggal di Semarang \(Jawa Tengah, Indonesia\)\. /);
  assert.match(judgeSystem("id"), /samsung\.com\/id \(Samsung Indonesia; prices in IDR including 11 % PPN\)\./);
  assert.match(judgeSystem("id"), /in Indonesian: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("id"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nSaya mencari ponsel murah/);
});
