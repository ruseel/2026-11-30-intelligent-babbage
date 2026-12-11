// A guessed family slug: the prompt steers the model to samsung_search, and a 404 is remembered instead of asked again.
import assert from "node:assert/strict";
import { test } from "node:test";
import { SAMSUNG_CODEMODE_TIPS } from "../src/extension.ts";
import { SamsungLookupError } from "../src/core/errors.ts";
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

test("a real family whose buy page is gone is reported as no buy page, and never suggests itself", async () => {
  const s = new SamsungService({ fetch: fakeFetch, retry: { retries: 0 } });
  await assert.rejects(s.getProduct({ family: "galaxy-a37-5g" }), (e: unknown) => {
    assert.ok(e instanceof SamsungLookupError);
    assert.equal(e.code, "no_data");
    assert.ok(!e.didYouMean.includes("galaxy-a37-5g"), "the slug itself is not a suggestion");
    assert.match(e.message, /no buy page/);
    return true;
  });
});

test("a 200 page that is not a buy page (an old model redirected to a category page) is a no_data answer, remembered like a 404", async () => {
  const notBuy = "https://www.samsung.com/us/smartphones/galaxy-z-flip6/buy/";
  const fetchImpl = (async (input: string | URL | Request, init?: RequestInit) => {
    if (String(input) === notBuy) return (requested.push(notBuy), new Response("<html>category page</html>", { status: 200 }));
    return fakeFetch(input, init);
  }) as typeof fetch;
  const s = new SamsungService({ fetch: fetchImpl, retry: { retries: 0 } });
  requested.length = 0;
  for (let i = 0; i < 2; i++) await assert.rejects(s.getSpecs({ family: "galaxy-z-flip6" }), (e: unknown) => e instanceof SamsungLookupError && e.code === "no_data");
  assert.equal(requested.filter((u) => u === notBuy).length, 1);
});
