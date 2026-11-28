// A guessed family slug: the prompt steers the model to samsung_search, and a 404 is remembered instead of asked again.
import assert from "node:assert/strict";
import { test } from "node:test";
import { SAMSUNG_CODEMODE_TIPS } from "../src/extension.ts";
import { SamsungService } from "../src/service.ts";
import { fakeFetch, requested } from "./fake-samsung.ts";

const guessed = "https://www.samsung.com/us/smartphones/galaxy-s26-ultra-5g/buy/";

test("a 404 family is not requested again within the page TTL, and the error still names candidates", async () => {
  let t = Date.parse("2026-11-25T00:00:00Z");
  const s = new SamsungService({ fetch: fakeFetch, now: () => new Date(t), retry: { retries: 0 } });
  requested.length = 0;
  await assert.rejects(s.getProduct({ family: "galaxy-s26-ultra-5g" }), /Did you mean: galaxy-s26-ultra/);
  await assert.rejects(s.getSpecs({ family: "galaxy-s26-ultra-5g" }), /Did you mean: galaxy-s26-ultra/);
  assert.equal(requested.filter((u) => u === guessed).length, 1);
  t += 11 * 60_000;
  await assert.rejects(s.getProduct({ family: "galaxy-s26-ultra-5g" }));
  assert.equal(requested.filter((u) => u === guessed).length, 2, "after the page TTL the slug is checked again");
});

test("a server error is not remembered as an unknown family", async () => {
  let down = true;
  const flaky = (async (input: string | URL | Request, init?: RequestInit) => (down && String(input).includes("/buy/") ? new Response("busy", { status: 503 }) : fakeFetch(input, init))) as typeof fetch;
  const s = new SamsungService({ fetch: flaky, retry: { retries: 0 } });
  await assert.rejects(s.getProduct({ family: "galaxy-s26-ultra" }), /HTTP 503/);
  down = false;
  assert.equal((await s.getProduct({ family: "galaxy-s26-ultra" })).family, "galaxy-s26-ultra");
});

test("the per-turn tips say to take family slugs from samsung_search, and show no hard-coded slug to copy", () => {
  assert.match(SAMSUNG_CODEMODE_TIPS, /samsung_search/);
  assert.ok(SAMSUNG_CODEMODE_TIPS.indexOf("samsung_search") < SAMSUNG_CODEMODE_TIPS.indexOf("samsung_get_"), "search comes first");
  assert.doesNotMatch(SAMSUNG_CODEMODE_TIPS, /family: "galaxy-/);
  assert.match(SAMSUNG_CODEMODE_TIPS, /never guess/i);
});
