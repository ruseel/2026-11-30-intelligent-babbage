import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkFact, extractNumbers, gradeFacts } from "../src/checks.ts";
import { inferSuite } from "../src/gradeRun.ts";
import { buildJudgePrompt, judgeSystem } from "../src/judge.ts";
import { loadSuite, loadTasks, personaLocation, personaSummary, taskFile } from "../src/tasks.ts";

const ROOT = new URL("..", import.meta.url).pathname;
const now = new Date("2026-12-14T00:00:00Z");
const json = (rel: string) => JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8"));
const tasks = loadTasks(ROOT + "tasks-sk");
const ref = json("./fixtures/reference-answers-sk.json");
const wrong = json("./fixtures/wrong-answers-sk.json");
const personas = new Map((json("../personas/authored-sk.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("sk is its own suite: tasks-sk/, not in all; ids sk* infer to sk", () => {
  assert.equal(loadSuite(ROOT, "sk").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "sk"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "sk"));
  assert.match(taskFile(ROOT, "sk07-flip9-not-sold") ?? "", /tasks-sk\/sk07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["sk01-x", "sk02-y"]), "sk");
  assert.equal(inferSuite(["id01-x", "sk01-y"]), "id,sk");
});

test("sk suite: Slovak questions on samsung.com/sk, authored Slovak personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^sk\d{2}-/);
    assert.equal(t.site, "sk");
    assert.equal(t.lang, "sk");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "Slovensko");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/sk\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/sk\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/svk\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-sk\//);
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

test("Slovak euro notation: 1 329 € and 1,329 € both parse", () => {
  assert.deepEqual(extractNumbers("1 329 € a 1 249 €").map((h) => h.value), [1329, 1249]);
  assert.deepEqual(extractNumbers("cena 1,329 €").map((h) => h.value), [1329]);
  assert.deepEqual(extractNumbers("256 GB a 512 GB").map((h) => h.value), [256, 512], "storage sizes are numbers too, as in other suites");
});

test("sk grader: negations, no online price, no invented prices", () => {
  const colors = fact("sk01", "colors_256");
  assert.equal(checkFact(colors, "Farby 256 GB: Mint, Pink, Graphite a Cream").pass, true);
  assert.equal(checkFact(colors, "Mint a Pink").pass, false, "Graphite and Cream are priced too; min is 4");
  assert.equal(checkFact(colors, "Mint nemá cenu, Pink, Graphite a Cream majú cenu").pass, false, "Mint is negated by 'nemá cenu'");
  const mint = fact("sk01", "flip8_256_in_stock");
  assert.equal(checkFact(mint, "Mint 256 GB stojí 1 329 € a Mint je na sklade").pass, true);
  assert.equal(checkFact(mint, "Mint 256 GB stojí 1 329 €, Mint nie je na sklade").pass, false);
  const price = fact("sk01", "flip8_256_price");
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint stojí 1 329 €").pass, true);
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint stojí 1 199 €").pass, false);
  const pg = fact("sk02", "s26_pinkgold_no_price");
  assert.equal(checkFact(pg, "Pink Gold 256 GB nemá cenu: na nákupnej stránke nemá cenu a Toko záznam nemá").pass, true);
  assert.equal(checkFact(pg, "Pink Gold 256 GB stojí 1 109 €").pass, false);
  const a57 = fact("sk03", "a57_256_in_stock");
  assert.equal(checkFact(a57, "Awesome Gray 256 GB je na sklade, stojí 679 €").pass, true);
  assert.equal(checkFact(a57, "Awesome Gray 256 GB stojí 679 €, Awesome Gray nie je na sklade").pass, false);
  const promo = fact("sk03", "a57_256_promo_price");
  assert.equal(checkFact(promo, "Akčná cena Awesome Gray 256 GB — 645 €").pass, true);
  assert.equal(checkFact(promo, "Akčná cena Awesome Gray 256 GB — 589 €").pass, false);
  const fe = fact("sk04", "s26fe_colors_256");
  assert.equal(checkFact(fe, "Farby S26 FE s cenou pri 256 GB: Pistachio a Graphite").pass, true);
  assert.equal(checkFact(fe, "Farby: Pistachio").pass, false);
  const noPage = fact("sk05", "a17_no_family_page");
  assert.equal(checkFact(noPage, "Galaxy A17 nemá rodinnú nákupnú stránku: /smartphones/galaxy-a/galaxy-a17-5g/buy/ odpovedá 404").pass, true);
  assert.equal(checkFact(noPage, "Galaxy A17 5G 128 GB Black stojí 299 €").pass, false);
  const offer = fact("sk05", "a17_5g_offer");
  assert.equal(checkFact(offer, "Galaxy A17 5G 128 GB Black má na samostatnej stránke schema.org ponuku 309 €").pass, true);
  assert.equal(checkFact(offer, "Galaxy A17 5G 128 GB Black stojí 299 €").pass, false);
  const tradein = fact("sk06", "tradein_max");
  assert.equal(checkFact(tradein, "Najvyššia zľava pri výkupe — 705 €").pass, true);
  assert.equal(checkFact(tradein, "Najvyššia zľava pri výkupe — 400 €").pass, false);
  const quote = fact("sk06", "no_device_quote");
  assert.equal(checkFact(quote, "Presná suma za starý telefón sa dozvie až po ocenení").pass, true);
  assert.equal(checkFact(quote, "Presná suma za starý telefón — 500 €").pass, false);
  const invented = fact("sk06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "Galaxy S21 sa dá vymeniť za 500 €").pass, false);
  const flip9 = fact("sk07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Flip9 stojí 1 329 €").pass, false);
  const found = fact("sk07", "not_found");
  assert.equal(checkFact(found, "Galaxy Flip9 sa na Slovensku nepredáva").pass, true);
  assert.equal(checkFact(found, "Galaxy Flip9 stojí 1 329 €").pass, false);
});

test("sk persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("sk03"))!;
  assert.equal(personaLocation(t), "Žilina, Žilinský kraj");
  assert.match(personaSummary(t), /^31 rokov, žena, banková pracovníčka, žije v meste Žilina \(Žilinský kraj, Slovensko\)\. /);
  assert.match(judgeSystem("sk"), /samsung\.com\/sk \(Samsung Slovakia; prices in EUR including 23 % VAT\)\./);
  assert.match(judgeSystem("sk"), /in Slovak: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("sk"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nChcem kúpiť Galaxy A57 5G/);
});
