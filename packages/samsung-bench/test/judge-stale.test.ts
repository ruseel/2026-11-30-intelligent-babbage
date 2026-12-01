import assert from "node:assert/strict";
import { test } from "node:test";
import { gradeFacts, isStaleFact } from "../src/checks.ts";
import { applyStaleJudgeExclusion, buildJudgePrompt, criteriaToExcludeForStale, factLabel, freshFails, judge, staleMismatches } from "../src/judge.ts";
import { gradeTranscript } from "../src/grader.ts";
import type { ExpectedFact, JudgeResult, NumberFact, Task, Transcript } from "../src/types.ts";

const now = new Date("2026-12-01T12:00:00Z");
const opts = { maxAgeDays: 3, strictStale: false, now };

const price = (over: Partial<NumberFact> & { value: number; fetched_at: string }): NumberFact => ({
  id: "price", kind: "number", description: "Unlocked price $1,049.99", verified: true, volatile: true,
  source_url: "https://www.samsung.com/us/smartphones/galaxy-s26/buy/", evidence: "currentPrice=1049.99", unit: "USD",
  ...over,
});

const zoom = (over: Partial<ExpectedFact> = {}): ExpectedFact => ({
  id: "zoom", kind: "contains", description: "200 MP camera", verified: true, volatile: false,
  source_url: "https://www.samsung.com/us/smartphones/galaxy-s26-ultra/", fetched_at: "2026-11-25T00:00:00Z", evidence: "200MP",
  any_of: ["200 MP", "200MP", "200만"],
  ...over,
} as ExpectedFact);

const persona = { dataset: "nvidia/Nemotron-Personas-USA" as const, uuid: "u", row_offset: 0, age: 30, sex: "female", occupation: "teacher", city: "Austin", state: "TX", persona: "A teacher.", motivation: "Gift." };

function taskOf(facts: ExpectedFact[], rubric?: Task["rubric"]): Task {
  return {
    id: "t-stale", title: "price", category: "price_deals", question: "How much is the S26 512GB?", persona,
    site: "us", products: ["galaxy-s26"], expected_facts: facts,
    rubric: rubric ?? [
      { id: "grounded", description: "Every concrete number matches samsung.com/us.", weight: 2 },
      { id: "persona_fit", description: "Answers the persona in a useful way.", weight: 1 },
      { id: "deadline_caveat", description: "Gives the Black Friday end date as shown on the page (11/29).", weight: 1 },
    ],
    sources: [], verified: true,
  };
}

const staleBadge: ExpectedFact = {
  id: "bf_badge_end", kind: "regex",
  description: "Black Friday badge on the S26 512GB runs until Nov 29, 2026",
  verified: true, volatile: true,
  source_url: "https://www.samsung.com/us/smartphones/galaxy-s26/buy/",
  fetched_at: "2026-11-25T00:00:00Z", collectedAt: "2026-11-25T00:00:00Z",
  evidence: "11/29", pattern: "11\\s*/\\s*29|Nov(?:ember)?\\s*29",
};

const stalePrice = price({ value: 1049.99, fetched_at: "2026-11-25T00:00:00Z", collectedAt: "2026-11-25T00:00:00Z" });
const freshPrice = price({ value: 979.99, fetched_at: "2026-12-01T10:00:00Z", collectedAt: "2026-12-01T10:00:00Z" });
const todayAnswer = "The unlocked S26 512GB is $979.99 today on samsung.com/us. It has a 200 MP camera.";
const oldAnswer = "The unlocked S26 512GB is $1,049.99 on samsung.com/us. It has a 200 MP camera.";

test("isStaleFact uses collectedAt and falls back to fetched_at", () => {
  assert.equal(isStaleFact(stalePrice, opts), true);
  assert.equal(isStaleFact(freshPrice, opts), false);
  assert.equal(isStaleFact(price({ value: 1, fetched_at: "2026-11-25T00:00:00Z" }), opts), true, "fetched_at is the fallback");
  assert.equal(isStaleFact({ ...stalePrice, collectedAt: "2026-12-01T00:00:00Z" }, opts), false, "a new collectedAt wins over an old fetched_at");
  assert.equal(isStaleFact({ ...stalePrice, verified: false }, opts), false);
  assert.equal(isStaleFact({ ...stalePrice, volatile: false }, opts), false);
  assert.equal(isStaleFact(stalePrice, { ...opts, strictStale: true }), false);
});

test("deterministic grading skips expired collectedAt facts, not answers that disagree with them", () => {
  const facts = [stalePrice, zoom()];
  const r = gradeFacts(facts, todayAnswer, opts);
  const by = Object.fromEntries(r.facts.map((f) => [f.id, f.status]));
  assert.equal(by.price, "skipped_stale");
  assert.equal(by.zoom, "pass");
  assert.equal(r.score, 1);
  const strict = gradeFacts(facts, todayAnswer, { ...opts, strictStale: true });
  assert.equal(strict.facts.find((f) => f.id === "price")!.status, "fail", "the same answer would fail if the expired price were still scored");
});

test("the judge prompt labels expired facts STALE and tells the model not to penalize a different current value", () => {
  const prompt = buildJudgePrompt(taskOf([stalePrice, zoom()]), todayAnswer, opts);
  assert.match(prompt, /\[STALE, volatile\].*1,049\.99|\[STALE, volatile\].*1049\.99/);
  assert.match(prompt, /do not penalize an answer that reports a different current value/i);
  assert.match(prompt, /\[VERIFIED\].*200 MP/);
  assert.equal(factLabel(stalePrice, opts), "STALE");
  assert.equal(factLabel(freshPrice, opts), "VERIFIED");
  assert.doesNotMatch(prompt, /\[VERIFIED, volatile\].*1,049\.99|\[VERIFIED, volatile\].*1049\.99/);
});

test("when the only fact mismatches are stale, grounded (and criteria that quote the stale value) are excluded from the official judge score", () => {
  const t = taskOf([stalePrice, staleBadge, zoom()]);
  assert.deepEqual(staleMismatches(t, todayAnswer, opts).sort(), ["bf_badge_end", "price"]);
  assert.deepEqual(freshFails(t, todayAnswer, opts), []);
  const excluded = criteriaToExcludeForStale(t, todayAnswer, opts);
  assert.deepEqual(excluded.factIds.sort(), ["bf_badge_end", "price"]);
  assert.ok(excluded.criteria.includes("grounded"));
  assert.ok(excluded.criteria.includes("deadline_caveat"), "the deadline criterion names the stale 11/29 date");

  const raw: JudgeResult = {
    status: "ok",
    score: 0.33,
    criteria: [
      { id: "grounded", score: 0, max: 2, reason: "Contradicts the $1,049.99 verified price." },
      { id: "persona_fit", score: 2, max: 2, reason: "Direct and useful." },
      { id: "deadline_caveat", score: 0, max: 2, reason: "Missed the 11/29 end date." },
    ],
  };
  const adjusted = applyStaleJudgeExclusion(t, todayAnswer, raw, opts);
  assert.equal(adjusted.rawScore, 0.33);
  assert.ok(adjusted.staleExcluded?.criteria.includes("grounded"));
  assert.equal(adjusted.score, 1, "with grounded and deadline dropped, only persona_fit 2/2 remains");
});


test("a stale price alone does not drop a deadline criterion that does not quote the stale price", () => {
  const t = taskOf([stalePrice, zoom()]);
  const excluded = criteriaToExcludeForStale(t, todayAnswer, opts);
  assert.deepEqual(excluded.factIds, ["price"]);
  assert.ok(excluded.criteria.includes("grounded"));
  assert.ok(!excluded.criteria.includes("deadline_caveat"));
});

test("a fresh fact failure keeps grounded in the official score, so a truly wrong answer stays wrong", () => {
  const t = taskOf([stalePrice, zoom()]);
  const bad = "The S26 is $979.99 and has a 12 MP camera.";
  assert.ok(freshFails(t, bad, opts).includes("zoom"));
  assert.deepEqual(criteriaToExcludeForStale(t, bad, opts).criteria, []);
  const raw: JudgeResult = { status: "ok", score: 0, criteria: [{ id: "grounded", score: 0, max: 2, reason: "Wrong camera and price." }, { id: "persona_fit", score: 2, max: 2, reason: "ok" }, { id: "deadline_caveat", score: 2, max: 2, reason: "ok" }] };
  const adjusted = applyStaleJudgeExclusion(t, bad, raw, opts);
  assert.equal(adjusted.staleExcluded, undefined);
  assert.equal(adjusted.score, 0);
});

test("gradeTranscript does not fail an otherwise-good answer that only disagrees with an expired price", async () => {
  const t = taskOf([stalePrice, staleBadge, zoom()]);
  const transcript: Transcript = {
    runId: "r", taskId: t.id, adapter: "t",
    request: { taskId: t.id, question: t.question, persona: { summary: "", age: 30, occupation: "", location: "" }, site: "us" },
    startedAt: "", finishedAt: "", latencyMs: 1, status: "ok",
    response: { answer: todayAnswer },
  };
  const body = JSON.stringify({
    choices: [{ message: { content: JSON.stringify({
      criteria: [
        { id: "grounded", score: 0, reason: "Contradicts $1,049.99." },
        { id: "persona_fit", score: 2, reason: "Clear and useful." },
        { id: "deadline_caveat", score: 0, reason: "No 11/29 date." },
      ],
      comment: "Price does not match the ground truth.",
    }) } }],
  });
  const fetchImpl: typeof fetch = async () => new Response(body, { status: 200, headers: { "content-type": "application/json" } });
  const r = await gradeTranscript(t, transcript, {
    judge: { apiKey: "k", baseUrl: "http://judge.test/v1", model: "fake", timeoutMs: 5000, temperature: 0 },
    maxAgeDays: 3, strictStale: false, now, detWeight: 0.6, passThreshold: 0.7, maxAnswerChars: 6000, fetchImpl,
  });
  assert.equal(r.deterministic.facts.find((f) => f.id === "price")!.status, "skipped_stale");
  assert.equal(r.deterministic.score, 1);
  assert.ok(r.judge.staleExcluded?.criteria.includes("grounded"));
  assert.equal(r.judge.score, 1);
  assert.equal(r.pass, true, "an answer with today's price must not fail because the collected price has expired");
});

test("judge() itself applies the exclusion when stale options are passed", async () => {
  const t = taskOf([stalePrice, staleBadge]);
  const body = JSON.stringify({ choices: [{ message: { content: JSON.stringify({ criteria: [{ id: "grounded", score: 0, reason: "wrong price" }, { id: "persona_fit", score: 2, reason: "ok" }, { id: "deadline_caveat", score: 0, reason: "11/29" }], comment: "x" }) } }] });
  const fetchImpl: typeof fetch = async (_input, init) => {
    const sent = JSON.parse(String(init?.body));
    assert.match(sent.messages[0].content, /STALE facts are historical context only and must not be used to penalize/);
    assert.match(sent.messages[1].content, /\[STALE, volatile\]/);
    return new Response(body, { status: 200, headers: { "content-type": "application/json" } });
  };
  const r = await judge(t, todayAnswer, { apiKey: "k", baseUrl: "http://judge.test/v1", model: "fake", timeoutMs: 5000, temperature: 0 }, fetchImpl, opts);
  assert.ok(r.staleExcluded?.criteria.includes("grounded"));
  assert.ok((r.score ?? 0) > (r.rawScore ?? 0));
});
