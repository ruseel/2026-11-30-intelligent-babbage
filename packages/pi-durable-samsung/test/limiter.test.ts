import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { RequestLimiter } from "../src/core/limiter.ts";

/** A fake clock: sleeping advances time, so the limiter runs without waiting. */
function clock() {
  let t = 0;
  const sleeps: number[] = [];
  return { now: () => t, sleeps, sleep: async (ms: number) => void (sleeps.push(ms), (t += ms)), advance: (ms: number) => void (t += ms) };
}

test("a burst up to the bucket size goes through without waiting, then the sustained rate applies", async () => {
  const c = clock();
  const lim = new RequestLimiter({ ratePerSec: 2, burst: 3, maxConcurrent: 10, now: c.now, sleep: c.sleep });
  for (let i = 0; i < 3; i++) await lim.run(async () => i);
  assert.deepEqual(c.sleeps, [], "the first `burst` requests must not wait");
  await lim.run(async () => 0);
  assert.equal(c.sleeps.length, 1);
  assert.ok(c.sleeps[0]! >= 500 - 1 && c.sleeps[0]! <= 500 + 1, `4th request waits ~1/rate (500 ms), waited ${c.sleeps[0]}`);
});

test("150 requests at once never exceed the burst + rate budget (the Akamai block threshold)", async () => {
  const c = clock();
  const lim = new RequestLimiter({ ratePerSec: 5, burst: 10, maxConcurrent: 4, now: c.now, sleep: c.sleep });
  const startTimes: number[] = [];
  await Promise.all(Array.from({ length: 150 }, () => lim.run(async () => void startTimes.push(c.now()))));
  const inFirstSecond = startTimes.filter((t) => t < 1000).length;
  assert.ok(inFirstSecond <= 10 + 5 + 1, `at most burst + rate requests in the first second, got ${inFirstSecond}`);
  assert.ok(Math.max(...startTimes) >= (150 - 10) / 5 * 1000 - 1000, "the rest is spread over time, not fired together");
  assert.equal(lim.stats.acquired, 150);
});

test("never more than maxConcurrent requests in flight", async () => {
  const lim = new RequestLimiter({ ratePerSec: 1000, burst: 1000, maxConcurrent: 3 });
  let inFlight = 0;
  let peak = 0;
  await Promise.all(
    Array.from({ length: 12 }, () =>
      lim.run(async () => {
        peak = Math.max(peak, ++inFlight);
        await Promise.resolve();
        await Promise.resolve();
        inFlight--;
      }),
    ),
  );
  assert.equal(peak, 3);
  assert.equal(lim.stats.peakInFlight, 3);
});

test("penalize() pauses every caller until the pause is over", async () => {
  const c = clock();
  const lim = new RequestLimiter({ ratePerSec: 100, burst: 100, now: c.now, sleep: c.sleep });
  lim.penalize(4000);
  let startedAt = -1;
  await lim.run(async () => void (startedAt = c.now()));
  assert.ok(startedAt >= 4000, `request started at ${startedAt}, before the pause ended`);
  assert.equal(lim.stats.penalties, 1);
});

test("a failing request releases its slot", async () => {
  const lim = new RequestLimiter({ maxConcurrent: 1, ratePerSec: 1000, burst: 1000 });
  await assert.rejects(lim.run(async () => Promise.reject(new Error("boom"))), /boom/);
  assert.equal(await lim.run(async () => "next"), "next");
});

test("cancelled queue waiters reject promptly and do not strand the next request", async () => {
  const lim = new RequestLimiter({ maxConcurrent: 1, burst: 10 });
  const active = Promise.withResolvers<void>();
  const running = lim.run(() => active.promise);
  const cancelled = [new AbortController(), new AbortController()];
  let rejected = 0;
  const waiting = cancelled.map((controller) => assert.rejects(
    lim.run(async () => assert.fail("cancelled request ran"), controller.signal),
    (error) => (assert.equal(error, controller.signal.reason), rejected++, true),
  ));
  let nextRan = false;
  const next = lim.run(async () => { nextRan = true; });
  for (const controller of cancelled) controller.abort(new Error("cancel queued request"));
  await setImmediate();
  const rejectedBeforeRelease = rejected;
  active.resolve();
  await running;
  await setImmediate();
  assert.equal(nextRan, true, "a surviving waiter must run when the slot is released");
  await Promise.all([...waiting, next]);
  assert.equal(rejectedBeforeRelease, 2, "cancellation must not wait for the running request");
});

test("a waiter cancelled just after wakeup passes the slot to the next request", async () => {
  const lim = new RequestLimiter({ maxConcurrent: 1, burst: 10 });
  const active = Promise.withResolvers<void>();
  const controller = new AbortController();
  const running = lim.run(() => active.promise);
  await Promise.resolve();
  const cancelled = assert.rejects(lim.run(async () => assert.fail("cancelled request ran"), controller.signal), /cancel after wakeup/);
  let nextRan = false;
  const next = lim.run(async () => { nextRan = true; });
  const aborting = active.promise.then(() => controller.abort(new Error("cancel after wakeup")));
  active.resolve();
  await running;
  await aborting;
  await setImmediate();
  assert.equal(nextRan, true);
  await Promise.all([cancelled, next]);
});

test("cancelling a reserved slot before the callback starts releases it", async () => {
  const lim = new RequestLimiter({ maxConcurrent: 1 });
  const controller = new AbortController();
  const running = lim.run(async () => assert.fail("cancelled request ran"), controller.signal);
  controller.abort(new Error("cancel reserved slot"));
  await assert.rejects(running, /cancel reserved slot/);
  assert.equal(await lim.run(async () => "next"), "next");
});

test("an already cancelled request never runs even when a slot is free", async () => {
  const lim = new RequestLimiter();
  const controller = new AbortController();
  controller.abort(new Error("already cancelled"));
  await assert.rejects(lim.run(async () => assert.fail("cancelled request ran"), controller.signal), /already cancelled/);
  assert.equal(await lim.run(async () => "next"), "next");
});
