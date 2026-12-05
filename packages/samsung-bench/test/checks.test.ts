import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkFact, extractNumbers, findSamsungUrls, gradeFacts } from "../src/checks.ts";
import { loadTasks } from "../src/tasks.ts";
import type { ExpectedFact } from "../src/types.ts";

const tasks = loadTasks(new URL("../tasks", import.meta.url).pathname);
const ref = JSON.parse(readFileSync(new URL("./fixtures/reference-answers.json", import.meta.url), "utf8"));
const wrong = JSON.parse(readFileSync(new URL("./fixtures/wrong-answers.json", import.meta.url), "utf8"));
const now = new Date("2026-11-25T01:00:00Z");

test("number extraction handles $, commas, decimals and skips model numbers", () => {
  const vals = extractNumbers("Galaxy S26 Ultra 512GB is $1,249.99 (was $1,599.99), 6.9” screen, 5,000 mAh, 4.8 stars").map((h) => h.value);
  assert.deepEqual(vals, [512, 1249.99, 1599.99, 6.9, 5000, 4.8]);
});

test("near-word constraint", () => {
  const f: ExpectedFact = { id: "x", kind: "number", value: 800, tolerance: 0, near: ["trade"], window: 30, description: "", verified: true, volatile: true, source_url: "", fetched_at: "", evidence: "" };
  assert.equal(checkFact(f, "up to $800 in trade-in credit").pass, true);
  assert.equal(checkFact(f, "The phone weighs 800 grams and it is a very nice phone, really nice. Trade").pass, false);
});

for (const t of tasks) {
  test(`${t.id}: reference answer passes every verified fact`, () => {
    const r = gradeFacts(t.expected_facts, ref[t.id], { maxAgeDays: 99, strictStale: false, now });
    const fails = r.facts.filter((f) => f.status === "fail");
    assert.equal(fails.length, 0, JSON.stringify(fails, null, 1));
  });
  test(`${t.id}: wrong answer fails every critical fact`, () => {
    const r = gradeFacts(t.expected_facts, wrong[t.id], { maxAgeDays: 99, strictStale: false, now });
    const critPass = r.facts.filter((f) => f.critical && f.status === "pass");
    assert.equal(critPass.length, 0, JSON.stringify(critPass, null, 1));
  });
}

test("stale volatile facts are skipped, not failed", () => {
  const t = tasks.find((x) => x.id.startsWith("q02"))!;
  const r = gradeFacts(t.expected_facts, "nothing", { maxAgeDays: 3, strictStale: false, now: new Date("2027-01-01T00:00:00Z") });
  assert.ok(r.facts.every((f) => f.status === "skipped_stale"));
  assert.equal(r.score, null);
});

test("Samsung subdomain URLs count as samsung.com sources; look-alike hosts do not", () => {
  const ret = "https://order-help.us.samsung.com/articles/returns-refunds/what-is-samsungs-return-policy/669e3173cd7d5a05a5318406";
  assert.deepEqual(findSamsungUrls(`See ${ret}.`), [ret]);
  assert.deepEqual(findSamsungUrls("See https://www.samsung.com/us/support/samsung-care-plus/"), ["https://www.samsung.com/us/support/samsung-care-plus/"]);
  assert.deepEqual(findSamsungUrls("See https://samsung.com.evil.example/us/ or https://notsamsung.com/us/"), []);
});
