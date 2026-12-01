import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkFact, extractNumbers, gradeFacts, normalize, spellings } from "../src/checks.ts";
import { loadSuite, loadTasks, personaSummary } from "../src/tasks.ts";
import type { ExpectedFact } from "../src/types.ts";

const ROOT = new URL("..", import.meta.url).pathname;
const tasks = loadTasks(new URL("../tasks-kr", import.meta.url).pathname);
const ref = JSON.parse(readFileSync(new URL("./fixtures/reference-answers-kr.json", import.meta.url), "utf8"));
const wrong = JSON.parse(readFileSync(new URL("./fixtures/wrong-answers-kr.json", import.meta.url), "utf8"));
const now = new Date("2026-11-25T12:00:00Z");
const fact = (f: Partial<ExpectedFact> & Pick<ExpectedFact, "kind">): ExpectedFact => ({ id: "x", description: "", verified: true, volatile: false, source_url: "", fetched_at: "", evidence: "", ...f } as ExpectedFact);

test("Korean units normalize to symbols and pixel counts to MP", () => {
  assert.deepEqual(extractNumbers(normalize("메인 2억 화소, 망원 5천만 화소, 셀카 1,200만 화소, 1억 800만 화소")).map((h) => h.value), [200, 50, 12, 108]);
  assert.match(normalize("256기가, 1테라"), /256GB, 1TB/);
  assert.deepEqual(extractNumbers(normalize("배터리는 5천mAh, 가격은 1,049.99달러")).map((h) => h.value), [5000, 1049.99]);
});

test("Hangul model names do not leak numbers (폴드8, 플립 8, Fold 8)", () => {
  assert.deepEqual(extractNumbers("Z 폴드8은 7.6인치, 플립 8은 6.9인치, Fold 8 is 7.6").map((h) => h.value), [7.6, 6.9, 7.6]);
});

test("set/enum values accept Korean spellings; near words accept Korean", () => {
  assert.ok(spellings("Silver Shadow").includes("실버 섀도우"));
  assert.equal(checkFact(fact({ kind: "set", values: ["Mint", "Graphite"] }), "민트와 그래파이트가 있어요").pass, true);
  assert.equal(checkFact(fact({ kind: "number", value: 720, near: ["trade"], window: 30 }), "보상판매하면 최대 $720까지").pass, true);
  assert.equal(checkFact(fact({ kind: "number", value: 720, near: ["trade"], window: 30 }), "그 폰 무게는 720g이고 아주 멋진 폰이에요 정말 좋아요").pass, false);
  assert.equal(checkFact(fact({ kind: "enum", value: "IP48", forbidden: ["IP68"] }), "IP48이고 IP68은 아니에요").pass, false);
});

test("kr suite: 35 tasks, Korean persona summaries", () => {
  assert.equal(tasks.length, 35);
  assert.match(personaSummary(tasks[0]!), /세 .* 거주 \(대한민국\)/);
  assert.equal(loadSuite(ROOT, "all").length, 50);
  assert.equal(loadSuite(ROOT, "us").length, 15);
});

for (const t of tasks) {
  test(`${t.id}: Korean reference answer passes every verified fact`, () => {
    const r = gradeFacts(t.expected_facts, ref[t.id], { maxAgeDays: 99, strictStale: false, now });
    const fails = r.facts.filter((f) => f.status === "fail");
    assert.equal(fails.length, 0, JSON.stringify(fails, null, 1));
  });
  test(`${t.id}: Korean wrong answer fails every critical fact`, () => {
    const r = gradeFacts(t.expected_facts, wrong[t.id], { maxAgeDays: 99, strictStale: false, now });
    const critPass = r.facts.filter((f) => f.critical && f.status === "pass");
    assert.equal(critPass.length, 0, JSON.stringify(critPass, null, 1));
  });
}
