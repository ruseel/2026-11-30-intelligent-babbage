import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkFact, gradeFacts } from "../src/checks.ts";
import { assessCodemode, codemodeScripts } from "../src/codemode.ts";
import { inferSuite } from "../src/gradeRun.ts";
import { gradeTranscript } from "../src/grader.ts";
import { buildJudgePrompt } from "../src/judge.ts";
import { loadSuite, loadTasks, taskFile } from "../src/tasks.ts";
import type { Transcript } from "../src/types.ts";

const ROOT = new URL("..", import.meta.url).pathname;
const now = new Date("2026-12-18T00:00:00Z");
const json = (rel: string) => JSON.parse(readFileSync(new URL(rel, import.meta.url), "utf8"));
const tasks = loadTasks(ROOT + "tasks-spec");
const ref = json("./fixtures/reference-answers-spec.json");
const wrong = json("./fixtures/wrong-answers-spec.json");
const personas = new Map((json("../personas/sampled-spec.json").personas as { uuid: string; age: number; persona: string }[]).map((p) => [p.uuid, p]));

test("spec is its own suite: tasks-spec/, not in all; ids spec* infer to spec", () => {
  assert.equal(loadSuite(ROOT, "spec").length, 7);
  assert.ok(!loadSuite(ROOT, "all").some((t) => t.id.startsWith("spec")));
  assert.match(taskFile(ROOT, "spec01-screen-over-6-7") ?? "", /tasks-spec\/spec01-screen-over-6-7\.json$/);
  assert.equal(inferSuite(["spec01-screen-over-6-7", "spec02-screen-at-most-6-7"]), "spec");
});

test("spec suite: English filtering questions on samsung.com/us, sampled USA personas, codemode requirement on every task", () => {
  assert.equal(new Set(tasks.map((t) => t.persona.uuid)).size, 7);
  for (const t of tasks) {
    assert.match(t.id, /^spec\d{2}-/);
    assert.equal(t.site, "us", t.id);
    assert.equal(t.persona.dataset, "nvidia/Nemotron-Personas-USA", t.id);
    const p = personas.get(t.persona.uuid);
    assert.ok(p && p.age === t.persona.age && p.persona === t.persona.persona, t.id);
    assert.ok(t.codemode?.toolsAny.length && t.codemode.thresholds.length, t.id);
    assert.ok(t.rubric.some((r) => r.id === "codemode_filter"), t.id);
    for (const f of t.expected_facts) assert.match(f.source_url, /^https:\/\/www\.samsung\.com\/us\//, `${t.id}/${f.id}`);
  }
});

for (const t of tasks) {
  test(`${t.id}: reference passes every fact, wrong answer fails a critical one`, () => {
    const r = gradeFacts(t.expected_facts, ref[t.id], { maxAgeDays: 99, strictStale: false, now });
    assert.deepEqual(r.facts.filter((f) => f.status === "fail").map((f) => f.id), []);
    const w = gradeFacts(t.expected_facts, wrong[t.id], { maxAgeDays: 99, strictStale: false, now });
    assert.ok(w.facts.some((f) => f.status === "fail" && t.expected_facts.find((x) => x.id === f.id)?.critical), t.id);
  });
}

test("exact set: boundary models listed as qualifying fail, named as excluded pass, S26 is not inside S26+", () => {
  const t = tasks.find((x) => x.id.startsWith("spec01"))!;
  const fact = t.expected_facts.find((f) => f.id === "qualifying_set")!;
  const good = "Qualifying: Galaxy S26 Ultra, Galaxy Z Flip8, Galaxy Z Fold8, Galaxy Z Fold8 Ultra. Excluded: Galaxy S26 (6.3-inch), Galaxy S26+ (6.7-inch) and Galaxy A57 5G (6.7-inch) do not qualify.";
  assert.equal(checkFact(fact, good).pass, true, checkFact(fact, good).detail);
  const boundaryIn = "Qualifying: Galaxy S26+, Galaxy S26 Ultra, Galaxy Z Flip8, Galaxy Z Fold8, Galaxy Z Fold8 Ultra.";
  const r = checkFact(fact, boundaryIn);
  assert.equal(r.pass, false);
  assert.match(r.detail, /wrongly included: Galaxy S26\+/);
  // "Galaxy S26" must not be counted as present from "Galaxy S26+" alone (spec02 needs the plain S26).
  const t2 = tasks.find((x) => x.id.startsWith("spec02"))!;
  const fact2 = t2.expected_facts.find((f) => f.id === "qualifying_set")!;
  const noPlainS26 = "Qualifying: Galaxy S26 FE, Galaxy S26+, Galaxy A17 5G, Galaxy A57 5G.";
  const r2 = checkFact(fact2, noPlainS26);
  assert.equal(r2.pass, false);
  assert.match(r2.detail, /missing: Galaxy S26(,|;|$)/);
});

const goodScript = `
const families = ["galaxy-s26", "galaxy-s26-plus", "galaxy-a57-5g", "galaxy-s26-ultra", "galaxy-z-flip8", "galaxy-z-fold8", "galaxy-z-fold8-ultra"];
const rows = await Promise.all(families.map(async (family) => {
  const specs = await tools.samsung_get_specs({ family });
  const row = specs.groups.flatMap((g) => g.specs).find((s) => s.name === "Size (Main_Display)");
  const inches = Number(row.value.match(/\\(([0-9.]+)"/)[1]);
  return { family, inches, url: specs.url };
}));
console.log(JSON.stringify(rows.filter((r) => r.inches > 6.7)));
`;

test("codemode assessment: filtering script passes; print-only, missing and mock traces are distinguished", () => {
  const t = tasks.find((x) => x.id.startsWith("spec01"))!;
  const trace = [{ type: "codemode_script", code: goodScript }];
  assert.deepEqual(codemodeScripts(trace), [goodScript]);
  assert.equal(assessCodemode(t, trace, "pi-durable")?.status, "pass");
  // Scripts also parse out of the pi-durable message trace shape.
  const msgTrace = [{ role: "assistant", content: JSON.stringify([{ type: "toolCall", name: "codemode", arguments: { code: goodScript } }]) }];
  assert.equal(assessCodemode(t, msgTrace, "pi-durable")?.status, "pass");
  const printOnly = [{ type: "codemode_script", code: `const s = await tools.samsung_get_specs({ family: "galaxy-s26-ultra" }); console.log(JSON.stringify(s));` }];
  assert.equal(assessCodemode(t, printOnly, "pi-durable")?.status, "fail");
  const wrongThreshold = [{ type: "codemode_script", code: goodScript.replace("> 6.7", ">= 6.7") }];
  assert.equal(assessCodemode(t, wrongThreshold, "pi-durable")?.status, "pass", "operator correctness is the judge's call, not the shape check");
  assert.equal(assessCodemode(t, [], "pi-durable")?.status, "fail");
  assert.equal(assessCodemode(t, [{ type: "mock", mode: "oracle" }], "mock:oracle")?.status, "skipped");
});

test("codemode assessment: spec06 also requires the product/price tool and both thresholds", () => {
  const t = tasks.find((x) => x.id.startsWith("spec06"))!;
  const specsOnly = [{ type: "codemode_script", code: `const rows = []; console.log(rows.filter((r) => r.battery >= 4900 && r.price <= 850)); await tools.samsung_get_specs({ family: "galaxy-a57-5g" });` }];
  const r = assessCodemode(t, specsOnly, "pi-durable");
  assert.equal(r?.status, "fail");
  assert.match(r!.detail, /samsung_get_product/);
  const both = [{ type: "codemode_script", code: specsOnly[0]!.code + ` await tools.samsung_get_product({ family: "galaxy-a57-5g" });` }];
  assert.equal(assessCodemode(t, both, "pi-durable")?.status, "pass");
});

test("grader: right answer without codemode filtering fails the task; mock oracle is exempt", async () => {
  const t = tasks.find((x) => x.id.startsWith("spec01"))!;
  const opts = { judge: null, maxAgeDays: 99, strictStale: false, now, detWeight: 0.6, passThreshold: 0.7, maxAnswerChars: 6000 };
  const mk = (adapter: string, trace: unknown[]): Transcript => ({
    runId: "test", taskId: t.id, adapter, startedAt: "", finishedAt: "", latencyMs: 1, status: "ok",
    request: { taskId: t.id, question: t.question, persona: { summary: "", age: 0, occupation: "", location: "" }, site: "us" },
    response: { answer: ref[t.id], trace },
  });
  const withCode = await gradeTranscript(t, mk("pi-durable", [{ type: "codemode_script", code: goodScript }]), opts);
  assert.equal(withCode.codemode?.status, "pass");
  assert.equal(withCode.pass, true, withCode.failReasons.join("; "));
  const noCode = await gradeTranscript(t, mk("pi-durable", []), opts);
  assert.equal(noCode.codemode?.status, "fail");
  assert.equal(noCode.pass, false);
  assert.ok(noCode.failReasons.some((r) => r.includes("codemode filtering failed")));
  const mock = await gradeTranscript(t, mk("mock:oracle", [{ type: "mock", mode: "oracle" }]), opts);
  assert.equal(mock.codemode?.status, "skipped");
  assert.equal(mock.pass, true, mock.failReasons.join("; "));
});

test("judge prompt carries the codemode script for the codemode_filter criterion", () => {
  const t = tasks.find((x) => x.id.startsWith("spec01"))!;
  const prompt = buildJudgePrompt(t, ref[t.id], undefined, `CODEMODE TRACE:\n<<<CODE\n${goodScript}\nCODE>>>`);
  assert.match(prompt, /CODEMODE TRACE/);
  assert.match(prompt, /samsung_get_specs/);
  assert.match(prompt, /codemode_filter/);
});
