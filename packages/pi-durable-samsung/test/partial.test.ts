// One bad product in a compare costs only its own column.
import assert from "node:assert/strict";
import { test } from "node:test";
import { SamsungLookupError } from "../src/core/errors.ts";
import { SamsungService } from "../src/service.ts";
import { fakeFetch } from "./fake-samsung.ts";

const svc = () => new SamsungService({ fetch: fakeFetch, now: () => new Date("2026-11-25T00:00:00Z"), retry: { retries: 0 } });

test("compare with one unknown family returns the other products and says which one failed", async () => {
  const cmp = await svc().compare([{ family: "galaxy-s26-ultra" }, { family: "galaxy-s26-ultra-5g" }, { family: "galaxy-z-flip8" }]);
  assert.equal(cmp.skus[0], "SM-S948UZVEXAA");
  assert.equal(cmp.skus[1], null);
  assert.ok(cmp.skus[2]);
  const price = cmp.rows.find((r) => r.field === "Price (USD)")!;
  assert.equal(price.values[1], null);
  assert.ok(price.values[0] && price.values[2]);
  assert.equal(cmp.errors?.length, 1);
  assert.deepEqual({ index: cmp.errors![0]!.index, family: cmp.errors![0]!.family, code: cmp.errors![0]!.code }, { index: 1, family: "galaxy-s26-ultra-5g", code: "unknown_family" });
});

test("compare where every product fails is an error", async () => {
  await assert.rejects(svc().compare([{ family: "galaxy-s98" }, { family: "galaxy-s99" }]), (e: unknown) => e instanceof SamsungLookupError && e.code === "unknown_family");
});

test("a SKU from another family is an unknown_sku lookup error naming the right family", async () => {
  await assert.rejects(svc().getSpecs({ family: "galaxy-s26-fe", sku: "SM-S942ULBEXAA" }), (e: unknown) => e instanceof SamsungLookupError && e.code === "unknown_sku" && e.didYouMean.includes("galaxy-s26"));
});
