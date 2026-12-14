// Runs every workspace's tests at the same time (the packages share no ports, temp dirs or state), prints one summary line per
// package and exits non-zero if any failed. TEST_WORKERS=1 runs them one after another for debugging.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = dirname(fileURLToPath(new URL(".", import.meta.url)));
const root = JSON.parse(readFileSync(join(rootDir, "package.json"), "utf8"));
const workspaces = root.workspaces;
const serial = process.env.TEST_WORKERS === "1";
const t0 = Date.now();

const run = (ws) =>
  new Promise((resolve) => {
    const started = Date.now();
    const child = spawn("bun", ["run", "--cwd", join(rootDir, ws), "--silent", "test"], { env: process.env });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("close", (code) => {
      const n = (k) => Number(new RegExp(`^ℹ ${k} (\\d+)`, "m").exec(out)?.[1] ?? 0);
      resolve({ ws, code, out, tests: n("tests"), pass: n("pass"), fail: n("fail"), skipped: n("skipped"), cancelled: n("cancelled"), secs: (Date.now() - started) / 1000 });
    });
  });

const results = serial ? await workspaces.reduce(async (acc, ws) => [...(await acc), await run(ws)], Promise.resolve([])) : await Promise.all(workspaces.map(run));
let failed = false;
for (const r of results) {
  const bad = r.code !== 0 || r.fail > 0 || r.cancelled > 0;
  failed ||= bad;
  console.log(`${bad ? "FAIL" : "ok  "} ${r.ws}: ${r.pass}/${r.tests} passed, ${r.fail} failed, ${r.skipped} skipped, ${r.cancelled} cancelled, ${r.secs.toFixed(1)} s`);
  if (bad) console.log(r.out.split("\n").filter((l) => /^(✖|not ok|# Subtest|\s+(Error|AssertionError))/.test(l.trim()) || l.includes("failing tests")).slice(0, 40).join("\n"));
}
console.log(`total ${results.reduce((a, r) => a + r.tests, 0)} tests, ${results.reduce((a, r) => a + r.skipped, 0)} skipped, wall ${((Date.now() - t0) / 1000).toFixed(1)} s${serial ? " (serial)" : ""}`);
process.exit(failed ? 1 : 0);
