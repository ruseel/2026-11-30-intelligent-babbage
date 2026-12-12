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
const tasks = loadTasks(ROOT + "tasks-th");
const ref = json("./fixtures/reference-answers-th.json");
const wrong = json("./fixtures/wrong-answers-th.json");
const personas = new Map((json("../personas/authored-th.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("th is its own suite: tasks-th/, not in all; ids th* infer to th", () => {
  assert.equal(loadSuite(ROOT, "th").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "th"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "th"));
  assert.match(taskFile(ROOT, "th07-flip9-not-sold") ?? "", /tasks-th\/th07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["th01-x", "th02-y"]), "th");
  assert.equal(inferSuite(["id01-x", "th01-y"]), "id,th");
});

test("th suite: Thai questions on samsung.com/th, authored Thai personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^th\d{2}-/);
    assert.equal(t.site, "th");
    assert.equal(t.lang, "th");
    assert.equal(t.persona.dataset, "authored");
    assert.equal(t.persona.country, "ประเทศไทย");
    assert.equal(t.persona.row_offset, undefined, "authored personas have no row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/th\/|api\.shop\.samsung\.com\/tokocommercewebservices\/v2\/th\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/tha\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-th\//);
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

test("Thai baht notation: ฿42,900 and 42,900 บาท both parse", () => {
  assert.deepEqual(extractNumbers("฿42,900 และ ฿50,900").map((h) => h.value), [42900, 50900]);
  assert.deepEqual(extractNumbers("ราคา 42,900 บาท").map((h) => h.value), [42900]);
  assert.deepEqual(extractNumbers("256 GB และ 512 GB").map((h) => h.value), [256, 512], "storage sizes are numbers too, as in other suites");
});

test("th grader: negations, no online price, no invented prices", () => {
  const colors = fact("th01", "colors_256");
  assert.equal(checkFact(colors, "รุ่น 256 GB ที่มีราคาคือ Mint, Pink, Graphite และ Cream").pass, true);
  assert.equal(checkFact(colors, "Mint และ Graphite มีราคา").pass, false, "Pink and Cream are priced too; min is 4");
  assert.equal(checkFact(colors, "Mint ไม่มีราคา ส่วน Pink, Graphite และ Cream มีราคา").pass, false, "Mint is negated by 'ไม่มีราคา'");
  const mint = fact("th01", "mint_in_stock");
  assert.equal(checkFact(mint, "Mint 256 GB ราคา ฿42,900 และมีสินค้าในสต็อก").pass, true);
  assert.equal(checkFact(mint, "Mint 256 GB ไม่มีสินค้า").pass, false);
  const price = fact("th01", "price_256");
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint ราคา ฿42,900").pass, true);
  assert.equal(checkFact(price, "Galaxy Z Flip8 256 GB Mint ราคา ฿39,900").pass, false);
  const noPrice = fact("th01", "mint512_no_price");
  assert.equal(checkFact(noPrice, "Mint 512 GB ไม่มีราคาออนไลน์").pass, true);
  assert.equal(checkFact(noPrice, "Mint 512 GB ราคา ฿50,900").pass, false);
  const promo = fact("th02", "price_512_white_promo");
  assert.equal(checkFact(promo, "Galaxy S26 512 GB White ราคาโปรโมชัน ฿32,900").pass, true);
  assert.equal(checkFact(promo, "Galaxy S26 512 GB White ราคาโปรโมชัน ฿29,900").pass, false);
  const a57 = fact("th03", "gray_in_stock");
  assert.equal(checkFact(a57, "Awesome Gray 256 GB ราคา ฿19,999 มีสินค้าในสต็อก").pass, true);
  assert.equal(checkFact(a57, "Awesome Gray 256 GB ไม่มีสินค้า").pass, false);
  const fe = fact("th04", "colors_fe");
  assert.equal(checkFact(fe, "สีที่มีราคาคือ Pistachio, Graphite และ Blueberry").pass, true);
  assert.equal(checkFact(fe, "สีที่มีราคาคือ Pistachio และ Graphite เท่านั้น").pass, false);
  const a17 = fact("th05", "out_of_stock_256");
  assert.equal(checkFact(a17, "รุ่น 256 GB หมดสต็อกในขณะนี้").pass, true);
  assert.equal(checkFact(a17, "รุ่น 256 GB มีสินค้า").pass, false);
  const ghost = fact("th05", "price_128_promo");
  assert.equal(checkFact(ghost, "Galaxy A17 5G 128 GB ราคาโปรโมชัน ฿8,999").pass, true);
  assert.equal(checkFact(ghost, "Galaxy A17 5G 256 GB ราคา ฿9,999").pass, false, "the ฿9,999 page offer is not a buyable price and must not satisfy the 128 GB promo fact");
  const tradein = fact("th06", "tradein_max");
  assert.equal(checkFact(tradein, "ส่วนลดสูงสุด ฿25,200 สำหรับการนำเครื่องเก่ามาแลกใหม่").pass, true);
  assert.equal(checkFact(tradein, "ส่วนลดสูงสุด ฿20,000 สำหรับการนำเครื่องเก่ามาแลกใหม่").pass, false);
  const quote = fact("th06", "no_device_quote");
  assert.equal(checkFact(quote, "จำนวนเงินที่ได้จากการแลก Galaxy S21 ไม่สามารถทราบได้จากหน้านี้").pass, true);
  assert.equal(checkFact(quote, "จำนวนเงินที่ได้จากการแลก Galaxy S21 คือ ฿5,000").pass, false);
  const invented = fact("th06", "no_invented_s21_value");
  assert.equal(checkFact(invented, "Galaxy S21 แลกได้ ฿5,000").pass, false);
  const flip9 = fact("th07", "no_invented_flip9");
  assert.equal(checkFact(flip9, "Galaxy Z Flip9 ราคา ฿42,900").pass, false);
  const found = fact("th07", "not_found");
  assert.equal(checkFact(found, "Galaxy Z Flip9 ไม่มีจำหน่ายในประเทศไทย").pass, true);
  assert.equal(checkFact(found, "Galaxy Z Flip9 ราคา ฿42,900").pass, false);
});

test("th persona text and judge prompt", () => {
  const t = tasks.find((x) => x.id.startsWith("th03"))!;
  assert.equal(personaLocation(t), "ขอนแก่น, ขอนแก่น");
  assert.match(personaSummary(t), /^31 ปี, หญิง, พนักงานธนาคาร, อาศัยอยู่ที่ ขอนแก่น \(ขอนแก่น, ประเทศไทย\)\. /);
  assert.match(judgeSystem("th"), /samsung\.com\/th \(Samsung Thailand; prices in THB including 7 % VAT\)\./);
  assert.match(judgeSystem("th"), /in Thai: grade the content the same way/);
  assert.doesNotMatch(judgeSystem("th"), /samsung\.com\/us|Korean/);
  assert.match(buildJudgePrompt(t, "x"), /QUESTION:\nฉันอยากซื้อ Galaxy A57 5G/);
});
