import assert from "node:assert/strict";
import { test } from "node:test";
import { createServiceScope } from "../src/adapters/samsung-scope.ts";

type Svc = { id: number; requests: number };
const make = () => {
  let n = 0;
  const made: Svc[] = [];
  return { made, scope: (s: "task" | "repeat" | "run") => createServiceScope<Svc>(s, () => (made.push({ id: ++n, requests: 0 }), made.at(-1)!), (x) => ({ requests: x.requests })) };
};

test("task scope: every task gets its own service, so no task sees another's cache", () => {
  const m = make();
  const sc = m.scope("task");
  const a = sc.acquire(), b = sc.acquire();
  assert.notEqual(a.service, b.service);
  a.service.requests = 5; b.service.requests = 7;
  a.release(); b.release();
  assert.deepEqual(sc.totals(), { requests: 12, services: 2 });
});

test("run scope: one service for the whole run", () => {
  const m = make();
  const sc = m.scope("run");
  const a = sc.acquire(), b = sc.acquire();
  assert.equal(a.service, b.service);
  sc.newRepeat(2);
  assert.equal(sc.acquire().service, a.service, "a new repeat does not reset a run-scoped cache");
  a.service.requests = 3;
  assert.deepEqual(sc.totals(), { requests: 3, services: 1 });
});

test("repeat scope: shared inside a repeat round, dropped when the next round starts, counts kept", () => {
  const m = make();
  const sc = m.scope("repeat");
  const first = sc.acquire().service;
  assert.equal(sc.acquire().service, first);
  first.requests = 4;
  sc.newRepeat(2);
  const second = sc.acquire().service;
  assert.notEqual(second, first);
  second.requests = 6;
  assert.deepEqual(sc.totals(), { requests: 10, services: 2 });
});
