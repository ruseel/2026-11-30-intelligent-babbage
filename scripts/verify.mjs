#!/usr/bin/env node
// One command that confirms a change is done: typecheck every workspace (including the
// core bench adapters), the offline unit tests, task-file validation, and the bb eval runner's offline tests.
// Evidence is written to .verify/ and is not deleted by this script.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(new URL(".", import.meta.url)));
const evidenceDir = join(root, ".verify");
const lastRun = join(evidenceDir, "last-run.txt");
const doctorOnly = process.argv.includes("--doctor");

function run(cmd, args, env = process.env) {
  return new Promise((resolve) => {
    const started = Date.now();
    const child = spawn(cmd, args, { cwd: root, env, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    child.stdout.on("data", (d) => {
      out += d;
      process.stdout.write(d);
    });
    child.stderr.on("data", (d) => {
      out += d;
      process.stderr.write(d);
    });
    child.on("close", (code) => resolve({ code: code ?? 1, out, ms: Date.now() - started }));
  });
}

function doctor() {
  const issues = [];
  const majorMinor = (v) => v.replace(/^v/, "").split(".").slice(0, 2).map(Number);
  const [maj, min] = majorMinor(process.version);
  if (maj < 22 || (maj === 22 && min < 6)) issues.push(`Node ${process.version} is too old (need >= 22.6)`);
  const rootPkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  if (!Array.isArray(rootPkg.workspaces) || rootPkg.workspaces.length === 0) issues.push("root package.json has no workspaces");
  const pkgJson = (id) => join(root, "node_modules", ...id.split("/"), "package.json");
  for (const id of ["pi-durable-samsung", "@earendil-works/pi-durable", "@earendil-works/pi-schema", "typescript"]) {
    if (!existsSync(pkgJson(id))) issues.push(`${id} is not installed (run npm install at the repo root)`);
  }
  if (spawnSync("bb", ["--version"], { stdio: "ignore" }).status !== 0) issues.push("babashka (bb) is not on PATH (needed for the bb eval tests; https://github.com/babashka/babashka#installation)");
  const benchTs = readFileSync(join(root, "packages/samsung-bench/tsconfig.json"), "utf8");
  if (benchTs.includes("pi-durable.ts") && benchTs.includes("exclude")) {
    issues.push("packages/samsung-bench/tsconfig.json excludes a core adapter; typecheck would miss it");
  }
  return issues;
}

mkdirSync(evidenceDir, { recursive: true });
const started = new Date();
const lines = [`verify ${doctorOnly ? "--doctor" : "full"}`, `cwd ${root}`, `node ${process.version}`, `started ${started.toISOString()}`];

const issues = doctor();
if (issues.length) {
  for (const i of issues) {
    console.error(`doctor: ${i}`);
    lines.push(`doctor FAIL ${i}`);
  }
  lines.push(`ended ${new Date().toISOString()} exit 1`);
  writeFileSync(lastRun, lines.join("\n") + "\n");
  process.exit(1);
}
console.log(`doctor: ok (node ${process.version})`);
lines.push("doctor ok");
if (doctorOnly) {
  lines.push(`ended ${new Date().toISOString()} exit 0`);
  writeFileSync(lastRun, lines.join("\n") + "\n");
  process.exit(0);
}

const steps = [
  ["typecheck", "npm", ["run", "typecheck"]],
  ["test", "npm", ["test"]],
  ["validate", "npm", ["run", "validate"]],
  ["bb-test", "bb", ["test"]],
];
let failed = false;
for (const [name, cmd, args] of steps) {
  console.log(`\n== ${name} ==`);
  const r = await run(cmd, args);
  lines.push(`${name} exit ${r.code} ${ (r.ms / 1000).toFixed(1) }s`);
  lines.push(r.out.trimEnd());
  if (r.code !== 0) {
    failed = true;
    break;
  }
}
lines.push(`ended ${new Date().toISOString()} exit ${failed ? 1 : 0}`);
writeFileSync(lastRun, lines.join("\n") + "\n");
console.log(`\nevidence: ${lastRun}`);
process.exit(failed ? 1 : 0);
