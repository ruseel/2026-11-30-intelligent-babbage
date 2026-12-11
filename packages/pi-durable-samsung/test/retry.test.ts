import assert from "node:assert/strict";
import { test } from "node:test";
import { SamsungApiError, SamsungUsApi } from "../src/api/client.ts";
import { RequestLimiter } from "../src/core/limiter.ts";

const URL1 = "https://www.samsung.com/us/smartphones/galaxy-s26/buy/";
/** Scripted responses, one per attempt; a function entry throws like a network failure. */
const script = (...steps: (Response | Error)[]) => {
  const seen: string[] = [];
  const fetchImpl = (async (u: string) => {
    seen.push(String(u));
    const step = steps[Math.min(seen.length - 1, steps.length - 1)]!;
    if (step instanceof Error) throw step;
    return step.clone();
  }) as typeof fetch;
  return { fetchImpl, seen };
};
/** A limiter on a fake clock: sleeping advances time, so a penalty pause costs no wall time. */
const fakeLimiter = () => {
  let t = 0;
  return new RequestLimiter({ ratePerSec: 1000, burst: 1000, now: () => t, sleep: async (ms) => void (t += ms) });
};
const noWait = () => {
  const sleeps: number[] = [];
  return { sleeps, retry: { retries: 2, baseDelayMs: 500, maxDelayMs: 8000, random: () => 1, sleep: async (ms: number) => void sleeps.push(ms) } };
};

test("HTTP 503 is retried with exponential backoff and then succeeds", async () => {
  const { fetchImpl, seen } = script(new Response("busy", { status: 503 }), new Response("busy", { status: 503 }), new Response("ok", { status: 200 }));
  const w = noWait();
  const api = new SamsungUsApi({ fetch: fetchImpl, retry: w.retry });
  assert.equal(await api.text(URL1), "ok");
  assert.equal(seen.length, 3);
  assert.deepEqual(w.sleeps, [500, 1000], "backoff doubles: base*2^attempt with jitter");
  assert.deepEqual(api.stats, { requests: 3, retries: 2, failures: 0 });
});

test("a network error is retried, and gives up after `retries` extra attempts", async () => {
  const { fetchImpl, seen } = script(new Error("ECONNRESET"));
  const w = noWait();
  const api = new SamsungUsApi({ fetch: fetchImpl, retry: w.retry });
  await assert.rejects(api.text(URL1), (e: unknown) => e instanceof SamsungApiError && /Request failed/.test(e.message));
  assert.equal(seen.length, 3);
  assert.equal(api.stats.failures, 1);
});

test("HTTP 404 is an answer: no retry, no backoff", async () => {
  const { fetchImpl, seen } = script(new Response("nope", { status: 404 }));
  const w = noWait();
  const api = new SamsungUsApi({ fetch: fetchImpl, retry: w.retry });
  await assert.rejects(api.text(URL1), (e: unknown) => e instanceof SamsungApiError && e.status === 404);
  assert.equal(seen.length, 1);
  assert.deepEqual(w.sleeps, []);
});

test("Retry-After is honored (capped at maxDelayMs) and a 429 tells the shared limiter to pause everyone", async () => {
  const { fetchImpl } = script(new Response("slow down", { status: 429, headers: { "retry-after": "3" } }), new Response("ok", { status: 200 }));
  const w = noWait();
  const limiter = fakeLimiter();
  const api = new SamsungUsApi({ fetch: fetchImpl, retry: w.retry, limiter });
  assert.equal(await api.text(URL1), "ok");
  assert.deepEqual(w.sleeps, [3000]);
  assert.equal(limiter.stats.penalties, 1);
});

test("a caller abort is never retried", async () => {
  const ctrl = new AbortController();
  const fetchImpl = (async () => (ctrl.abort(new Error("stop")), Promise.reject(new Error("aborted")))) as typeof fetch;
  const w = noWait();
  const api = new SamsungUsApi({ fetch: fetchImpl, retry: w.retry });
  await assert.rejects(api.text(URL1, ctrl.signal));
  assert.equal(api.stats.requests, 1);
  assert.deepEqual(w.sleeps, []);
});

test("retries: 0 turns retrying off", async () => {
  const { fetchImpl, seen } = script(new Response("busy", { status: 503 }));
  const api = new SamsungUsApi({ fetch: fetchImpl, retry: { retries: 0 } });
  await assert.rejects(api.text(URL1));
  assert.equal(seen.length, 1);
});

test("every attempt goes through the shared limiter", async () => {
  const { fetchImpl } = script(new Response("busy", { status: 503 }), new Response("ok", { status: 200 }));
  const w = noWait();
  const limiter = fakeLimiter();
  const api = new SamsungUsApi({ fetch: fetchImpl, retry: w.retry, limiter });
  await api.text(URL1);
  assert.equal(limiter.stats.acquired, 2);
});
