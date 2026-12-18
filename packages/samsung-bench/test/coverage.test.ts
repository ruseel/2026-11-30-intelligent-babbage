import assert from "node:assert/strict";
import { test } from "node:test";
import { evalTypeOf, formatCoverage, typeCoverage } from "../src/coverage.ts";
import { loadSuite } from "../src/tasks.ts";

const ROOT = new URL("..", import.meta.url).pathname;

test("existing US and KR tasks map onto eval types; offers and feature are empty", () => {
  const all = loadSuite(ROOT, "all");
  const cov = typeCoverage(all);
  const count = (t: string) => cov.byType.find((x) => x.type === t)?.count ?? 0;
  assert.equal(all.length, 84);
  assert.ok(count("specs") >= 1);
  assert.ok(count("price") >= 1);
  assert.ok(count("compare") >= 1);
  assert.equal(count("offers"), 0, "offers is a known type but has no tasks yet");
  assert.equal(count("feature"), 0, "feature is a known type but has no tasks yet");
  assert.ok(count("water_resistance") >= 1, "KR water-resistance tasks stay visible");
  assert.deepEqual(cov.emptyTypes, ["offers", "feature"]);
  assert.equal(cov.unmapped.length, 0);
  assert.match(formatCoverage(cov), /empty: offers, feature/);
});

test("US and KR suites have different shapes but share the same empty types", () => {
  const us = typeCoverage(loadSuite(ROOT, "us"));
  const kr = typeCoverage(loadSuite(ROOT, "kr"));
  assert.equal(us.byType.find((x) => x.type === "specs")?.count, 2);
  assert.equal(kr.byType.find((x) => x.type === "faq")?.count, 3);
  assert.equal(us.byType.find((x) => x.type === "faq")?.count, 7, "Galaxy Card (q16–q18), S-Series soundbar subwoofer (q19), 0% financing (q47–q49)");
  assert.equal(us.byType.find((x) => x.type === "abstain")?.count, 2, "q21 fridge repair rate plus q42 US Cellular / T-Mobile device list");
  assert.ok(kr.emptyTypes.includes("abstain"), "abstain: no KR task yet");
  for (const t of ["false_premise", "installation_fit", "compatibility", "recommendation", "returns_policy", "warranty", "care_plus", "energy", "software_updates"]) {
    assert.equal(us.byType.find((x) => x.type === t)?.count, 1, `${t}: one US task (q20–q30)`);
    assert.ok(kr.emptyTypes.includes(t), `${t}: no KR task yet`);
  }
  assert.ok(us.emptyTypes.includes("offers") && us.emptyTypes.includes("feature") && !us.emptyTypes.includes("faq"));
  assert.ok(kr.emptyTypes.includes("offers") && kr.emptyTypes.includes("feature"));
});

test("an unknown category is listed as unmapped instead of being dropped", () => {
  const cov = typeCoverage([{ id: "x1", category: "brand_new" }]);
  assert.deepEqual(cov.unmapped, [{ category: "brand_new", taskIds: ["x1"] }]);
  assert.equal(cov.byType.find((x) => x.type === "brand_new")?.count, 1);
  assert.equal(evalTypeOf("price_deals"), "price");
  assert.equal(evalTypeOf("brand_new"), "brand_new");
});
