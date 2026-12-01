import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as context } from "@earendil-works/chord/context";
import { createSamsungExtension, SAMSUNG_CODEMODE_TIPS } from "../src/index.ts";

test("the extension ships a samsung prompt section that tells scripts to print only needed fields", async () => {
  const ext = createSamsungExtension({ fetch: async () => new Response("{}", { status: 404 }) });
  const sec = ext.sections?.find((s) => s.key === "samsung");
  assert.ok(sec, "expected a section keyed 'samsung'");
  const text = await sec!.render({} as never, context);
  assert.equal(text, SAMSUNG_CODEMODE_TIPS);
  assert.match(text!, /Print only the fields the question needs/);
  assert.match(text!, /Never JSON\.stringify a whole product, compare, specs, or offers object/);
  assert.match(text!, /variants\.filter/);
  assert.match(text!, /cmp\.rows\.filter/);
  assert.match(text!, /allSettled|\.error/);
  assert.match(text!, /url: p\.url/);
  assert.doesNotMatch(text!, /p\.buyUrl/);
  assert.ok(text!.length < 2500, `section should stay short, was ${text!.length} chars`);
});
