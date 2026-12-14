import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// Guard for the fast-tests change (2026-12-14): per-file process startup and
// module re-import cost ~0.8 CPU s per test file, which dominated the suite
// (serial CPU 81 s + 62 s for ~14 s of test work). Each package therefore runs
// its files in one process (--experimental-test-isolation=none, Node >= 22.8);
// the two packages still run in parallel via scripts/test-all.mjs. Removing
// the flag silently makes verify several times slower, so fail loudly here.
// The trade-off is shared module/env state within a package: tests must
// restore anything global they touch (see TESTING.md).
const pkg = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));

test("package test scripts keep single-process isolation and the root gate runs every workspace", () => {
  for (const path of ["../../pi-durable-samsung/package.json", "../package.json"]) {
    assert.match(pkg(path).scripts.test, /--experimental-test-isolation=none/, `${path} test script`);
  }
  const root = pkg("../../../package.json");
  assert.equal(root.scripts.test, "node scripts/test-all.mjs", "root test runs all workspaces");
  assert.equal(root.engines.node, ">=22.8", "test-isolation flag needs Node >= 22.8");
});
