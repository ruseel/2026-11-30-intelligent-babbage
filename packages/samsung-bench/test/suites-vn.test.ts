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
const tasks = loadTasks(ROOT + "tasks-vn");
const ref = json("./fixtures/reference-answers-vn.json");
const wrong = json("./fixtures/wrong-answers-vn.json");
const personas = new Map((json("../personas/sampled-vn.json").personas as { uuid: string; age: number; persona: string; row_offset: number }[]).map((p) => [p.uuid, p]));
const fact = (task: string, id: string) => tasks.find((t) => t.id.startsWith(task))!.expected_facts.find((f) => f.id === id)!;

test("vn is its own suite: tasks-vn/, not in all; ids vn* infer to vn", () => {
  assert.equal(loadSuite(ROOT, "vn").length, 7);
  assert.equal(loadSuite(ROOT, "all").length, 81, "all stays us + kr");
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.site === "vn"));
  assert.ok(loadSuite(ROOT, "jp,cn,ca,de,fr").every((t) => t.site !== "vn"));
  assert.match(taskFile(ROOT, "vn07-flip9-not-sold") ?? "", /tasks-vn\/vn07-flip9-not-sold\.json$/);
  assert.equal(inferSuite(["vn01-x", "vn02-y"]), "vn");
  assert.equal(inferSuite(["de01-x", "vn01-y"]), "de,vn");
});

test("vn suite: Vietnamese questions on samsung.com/vn, sampled Vietnamese personas, raw-bound facts", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^vn\d{2}-/);
    assert.equal(t.site, "vn");
    assert.equal(t.lang, "vi");
    assert.equal(t.persona.dataset, "nvidia/Nemotron-Personas-Vietnam");
    assert.equal(t.persona.country, "Việt Nam");
    assert.ok(typeof t.persona.row_offset === "number", "sampled personas keep row_offset");
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    for (const f of t.expected_facts) {
      assert.match(f.source_url, /^https:\/\/(?:www\.samsung\.com\/vn\/|p1\.ecom\.samsung\.com\/v1\/exchange\/api\/vnm\/)/, `${t.id}/${f.id}`);
      assert.match(f.evidence_file ?? "", /^raw-vn\//);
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

test("Vietnamese đồng notation: dot thousands before the currency", () => {
  assert.deepEqual(extractNumbers("31.990.000 ₫, 12.990.000 đồng, 5.189.000 VND").map((h) => h.value), [31990000, 12990000, 5189000]);
  assert.deepEqual(extractNumbers("Phiên bản 1.125 và 4.8 điểm").map((h) => h.value), [1.125, 4.8], "no currency: dots stay decimals");
  assert.deepEqual(extractNumbers("5189000 ₫").map((h) => h.value), [5189000], "plain VND: the general pattern reads it");
});

test("Vietnamese negations flip a no-price / out-of-stock fact", () => {
  assert.equal(checkFact(fact("vn02", "pink_gold_no_price"), "Galaxy S26+ 512 GB màu Vàng Hồng chưa có giá trực tuyến.").pass, true);
  assert.equal(checkFact(fact("vn02", "pink_gold_no_price"), "Galaxy S26+ 512 GB màu Vàng Hồng có giá 35.990.000 ₫.").pass, false);
  assert.equal(checkFact(fact("vn01", "mint_in_stock"), "Xanh Mint 256 GB đã hết hàng.").pass, false);
});

test("vn persona summary is Vietnamese and names the region", () => {
  const t = tasks.find((x) => x.id.startsWith("vn01"))!;
  assert.equal(personaLocation(t), "Bắc Trung Bộ và Duyên hải miền Trung, Nông Thôn");
  assert.match(personaSummary(t), /68 tuổi, nam, Nghỉ hưu, sống tại khu vực Bắc Trung Bộ và Duyên hải miền Trung \(Nông Thôn\), Việt Nam\./);
});

test("vn judge prompt is Vietnamese, VND including 8 % VAT", () => {
  assert.match(judgeSystem("vn"), /samsung\.com\/vn \(Samsung Vietnam; prices in VND including 8 % VAT\)/);
  assert.match(judgeSystem("vn"), /Vietnamese/);
  assert.match(buildJudgePrompt(tasks[0]!, "test"), /Tôi muốn đặt mua Galaxy Z Flip8/);
});
