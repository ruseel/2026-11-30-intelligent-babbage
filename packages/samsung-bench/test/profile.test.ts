// The per-question time profile: pure summary of spans and samsung.com events, and the real harness + codemode wiring offline.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as context } from "@earendil-works/chord/context";
import * as ai from "@earendil-works/pi-ai";
import { CodemodeSandbox } from "@earendil-works/pi-codemode";
import * as durable from "@earendil-works/pi-durable";
import { createCodemodeExtension } from "@earendil-works/pi-durable/codemode";
import { InMemoryTelemetryContext } from "@earendil-works/pi-telemetry";
import { importSamsungLib, PI_DIR } from "../src/adapters/pi-import.ts";
import { aggregate, formatQuestion, formatRun, isTurnLimitReached, observeSamsung, profileHeading, profileQuestion, profileTaskId, summarizeQuestion, unionMs, uniqueAskDir, type Span, type TimedEvent } from "../src/profile.ts";

const U = (p: string) => `https://www.samsung.com${p}`;
const req = (at: number, url: string, status: number | "error", attempt = 0, ms = 100, waitMs = 0): TimedEvent => ({ at, event: { type: "request", url, attempt, status, waitMs, ms } });
const tool = (name: string, outcome: string, ms: number): Span => ({ name: "pi.durable.phase", startedMs: 0, endedMs: ms, attributes: { "task.name": "pi.tool", phase: "call", "tool.name": name, outcome }, events: [] });
const turn = (start: number, ms: number, input: number, output: number): Span => ({ name: "pi.ai.request", startedMs: start, endedMs: start + ms, attributes: { "usage.input": input, "usage.output": output, "usage.cache_read": 0, stop: "stop" }, events: [{ name: "pi.ai.first_chunk", timeMs: 300 }] });

test("summary: duplicates are repeat first attempts, retries and 404s are counted apart, time splits into model / samsung / other", () => {
  const p = summarizeQuestion({
    taskId: "q",
    totalMs: 5000,
    modelRetries: 1,
    spans: [turn(0, 1000, 900, 50), turn(3000, 1500, 1200, 80), tool("codemode", "done", 1500), tool("samsung_get_product", "done", 600), tool("samsung_get_product", "faulted", 20)],
    samsung: [
      req(1100, U("/us/a/buy/"), 200),
      req(1200, U("/us/a/buy/"), 200), // same URL again: a duplicate
      req(1300, U("/us/b/buy/"), 503),
      { at: 1300, event: { type: "backoff", url: U("/us/b/buy/"), ms: 250 } },
      req(1700, U("/us/b/buy/"), 200, 1), // the retry, not a duplicate
      req(2000, U("/us/x/buy/"), 404, 0, 100, 400),
      { at: 2000, event: { type: "cache", layer: "page", key: "smartphones/a", hit: false } },
      { at: 2100, event: { type: "cache", layer: "page", key: "smartphones/a", hit: true } },
    ],
  });
  assert.deepEqual(p.model.turns.map((t) => [t.ms, t.firstChunkMs, t.inputTokens, t.outputTokens]), [[1000, 300, 900, 50], [1500, 300, 1200, 80]]);
  assert.equal(p.model.retries, 1);
  assert.deepEqual([p.tools.calls, p.tools.failed, p.tools.byName.samsung_get_product], [3, 1, { calls: 2, failed: 1, aborted: 0, ms: 620 }]);
  const s = p.samsung;
  assert.deepEqual([s.requests, s.duplicates, s.retries, s.notFound, s.otherErrors, s.backoffMs, s.limiterWaitMs], [5, 1, 1, 1, 1, 250, 400]);
  assert.deepEqual(s.duplicatePaths, [{ path: "/us/a/buy/", count: 1 }]);
  assert.deepEqual(s.notFoundPaths, [{ path: "/us/x/buy/", count: 1 }]);
  assert.deepEqual(s.cache, { page: { hits: 1, misses: 1 } });
  assert.equal(s.slowest.length, 5);
  // samsung intervals [1000,1100] [1100,1200] [1200,1300] [1600,1700] [1500,2000] -> 300 + 500 busy
  assert.deepEqual(p.split, { modelMs: 2500, samsungMs: 800, otherMs: 1700 });
  assert.match(formatQuestion(p), /total 5\.0 s = model 2\.5 s \(50%\) \+ samsung\.com 0\.8 s \(16%\)/);
  const failedTurn = summarizeQuestion({ taskId: "e", totalMs: 10, modelRetries: 0, samsung: [], spans: [{ ...turn(0, 5, 0, 0), attributes: { stop: "error" } }] });
  assert.match(formatQuestion(failedTurn), /1 turns: 0\.0 s \(first chunk 0\.3 s\) \[error\]/, "a turn that did not end normally says so");
  const agg = aggregate([p, { ...p, taskId: "q2", totalMs: 7000 }]);
  assert.deepEqual([agg.questions, agg.totalMs.max, agg.samsung.duplicates, agg.topDuplicates[0]], [2, 7000, 2, { path: "/us/a/buy/", count: 2 }]);
  assert.match(formatRun([p]), /^ALL /m);
});

test("unionMs merges overlapping intervals", () => {
  assert.equal(unionMs([[0, 10], [5, 15], [20, 30], [21, 22]]), 25);
  assert.equal(unionMs([]), 0);
});

test("turnLimitReached is explicit: only set when the harness recorded turn_limit, never from a toolUse finish alone", () => {
  const base = { taskId: "q", totalMs: 100, modelRetries: 0, spans: [turn(0, 50, 10, 4)], samsung: [] as TimedEvent[] };
  const off = summarizeQuestion(base);
  assert.equal(off.turnLimitReached, false);
  assert.doesNotMatch(formatQuestion(off), /turn limit reached/);
  const on = summarizeQuestion({ ...base, turnLimitReached: true });
  assert.equal(on.turnLimitReached, true);
  assert.match(formatQuestion(on), /turn limit reached/);
  assert.equal(aggregate([off, on]).turnLimitHits, 1);
  assert.match(formatRun([off, on]), /turn-limit hits 1/);
  assert.equal(isTurnLimitReached({ submissionStatus: "unanswered (turn_limit)" }), true);
  assert.equal(isTurnLimitReached({ submissionStatus: "done" }), false);
});

test("a returned error still has a profile: the heading does not say otherwise, and the task id shows the status", () => {
  assert.equal(profileHeading(3, 3), "profile (3 of 3 questions):");
  assert.equal(profileHeading(2, 3), "profile (2 of 3 questions; 1 timeout or thrown error had no profile):");
  assert.equal(profileTaskId("q01-s26-ultra-camera-zoom", "error"), "q01-s26-ultra-camera-zoom [error]");
  assert.equal(profileTaskId("q01", "ok", 2), "q01 r2");
});

test("two asks in the same millisecond do not share an output directory", () => {
  const now = new Date("2026-11-27T01:09:12.345Z");
  const seen = new Set<string>();
  const a = uniqueAskDir(now, (p) => seen.has(p));
  seen.add(a);
  const b = uniqueAskDir(now, (p) => seen.has(p));
  assert.equal(a, "runs/ask-2026-11-27T010912345");
  assert.equal(b, "runs/ask-2026-11-27T010912345-2");
  assert.notEqual(a, b);
});

const hasLib = existsSync(join(PI_DIR, "src", "index.ts"));

test("two questions in parallel on one limiter: each profile holds only its own samsung.com requests and tool calls, and no question or answer text", { skip: !hasLib }, async () => {
  const lib = await importSamsungLib();
  const { fakeFetch } = await import(join(PI_DIR, "test", "fake-samsung.ts"));
  let fetched = 0;
  const countingFetch = (async (u: any, i: any) => (fetched++, fakeFetch(u, i))) as typeof fetch;
  const limiter = new lib.RequestLimiter({ ratePerSec: 1000, burst: 1000, maxConcurrent: 2 });
  const catalog = new lib.Catalog(new lib.SamsungUsApi({ fetch: countingFetch, limiter, observe: observeSamsung }));
  const spansOf = async (tel: any): Promise<Span[]> => (await tel.findTraces({ limit: 100 })).traces.flatMap((t: any) => t.spans);

  const ask = (taskId: string, question: string, code: string) =>
    profileQuestion(taskId, new InMemoryTelemetryContext(), spansOf, async (telemetry) => {
      const faux = ai.fauxProvider();
      const models = ai.createModels();
      models.setProvider(faux.provider);
      faux.setResponses([ai.fauxAssistantMessage([ai.fauxToolCall("codemode", { code }, { id: "c1" })], { stopReason: "toolUse" }), ai.fauxAssistantMessage([ai.fauxText(`SECRET-ANSWER-${taskId}`)])]);
      const sandbox = new CodemodeSandbox({ memoryLimitBytes: 64 * 1024 * 1024 });
      const registry = durable.createRegistry();
      registry.install(createCodemodeExtension({ sandbox, models: false }));
      const service = new lib.SamsungService({ fetch: countingFetch, limiter, catalog, observe: observeSamsung, retry: { retries: 0 } });
      registry.install(lib.createSamsungExtension({ service }));
      const harness = await durable.Harness.open(new durable.MemoryStorage(), { models, registry, telemetry }, context);
      try {
        const root = await harness.root(context, { agent: { model: { provider: "faux", modelId: "faux-1" } } });
        const sub = await root.submit({ type: "input", content: question }, context);
        return (await sub.wait(context)).status;
      } finally {
        await harness.close(context);
        await sandbox.close();
      }
    });

  const [a, b] = await Promise.all([
    ask("qa", "SECRET-QUESTION-A", `const p = await tools.samsung_get_product({ family: "galaxy-s26-ultra" }); await tools.samsung_get_product({ family: "galaxy-s26-ultra" }); try { await tools.samsung_get_product({ family: "no-such-phone" }); } catch {} return p.title;`),
    ask("qb", "SECRET-QUESTION-B", `const f = await tools.samsung_get_faq({ family: "galaxy-z-fold8-ultra" }); return f.faq.length;`),
  ]);
  assert.equal(a.value, "done");
  assert.equal(b.value, "done");
  const pa = a.profile, pb = b.profile;
  assert.equal(pa.samsung.requests + pb.samsung.requests, fetched, "every request belongs to exactly one question");
  assert.ok(pa.samsung.notFound >= 1 && pb.samsung.notFound === 0, "the 404 for no-such-phone is question A's");
  assert.equal(pa.samsung.cache.page?.hits, 1, "A's second get_product of the same family is a page cache hit");
  assert.deepEqual(Object.keys(pb.tools.byName).sort(), ["codemode", "samsung_get_faq"]);
  assert.equal(pa.tools.byName.samsung_get_product?.calls, 3);
  assert.equal(pa.tools.failed, 1, "the unknown family is a failed tool call");
  assert.equal(pa.model.turns.length, 2);
  const json = JSON.stringify([pa, pb]);
  assert.doesNotMatch(json, /SECRET-/, "no question or answer text in a profile");
});
