import assert from "node:assert/strict";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createAdapter } from "../src/adapters/index.ts";
import { PI_DIR } from "../src/adapters/pi-import.ts";
import { runTasks } from "../src/runner.ts";
import { loadTasks } from "../src/tasks.ts";

const TASKS = new URL("../tasks", import.meta.url).pathname;
const tasks = loadTasks(TASKS, ["q01", "q02"]);
const runsDir = mkdtempSync(join(tmpdir(), "sbench-"));

test("runner records ok / error / timeout", async () => {
  const ok = await runTasks(tasks, await createAdapter("mock:oracle", TASKS), { runId: "a", runsDir, timeoutMs: 5000, concurrency: 2, log: () => {} });
  assert.deepEqual(ok.map((t) => t.status), ["ok", "ok"]);
  const err = await runTasks(tasks, await createAdapter("mock:error", TASKS), { runId: "b", runsDir, timeoutMs: 5000, concurrency: 1, log: () => {} });
  assert.deepEqual(err.map((t) => t.status), ["error", "error"]);
  const slow = await runTasks(tasks, await createAdapter("mock:slow", TASKS), { runId: "c", runsDir, timeoutMs: 100, concurrency: 2, log: () => {} });
  assert.deepEqual(slow.map((t) => t.status), ["timeout", "timeout"]);
  assert.ok(existsSync(join(runsDir, "a", "transcripts", `${tasks[0]!.id}.json`)));
});

test("cli adapter: JSON on stdin, JSON or text on stdout, killed on timeout", async () => {
  const echo = await createAdapter(`cli:node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.stringify({answer:"Q="+JSON.parse(s).taskId})))'`, TASKS);
  const r = await echo.ask({ taskId: "x1", question: "q", persona: { summary: "", age: 1, occupation: "", location: "" }, site: "us" }, { signal: new AbortController().signal, timeoutMs: 5000 });
  assert.equal(r.answer, "Q=x1");
  const text = await createAdapter(`cli:echo "plain $BENCH_TASK_ID"`, TASKS);
  assert.equal((await text.ask({ taskId: "x2", question: "q", persona: { summary: "", age: 1, occupation: "", location: "" }, site: "us" }, { signal: new AbortController().signal, timeoutMs: 5000 })).answer, "plain x2");
  const hang = await runTasks(tasks.slice(0, 1), await createAdapter("cli:sleep 5", TASKS), { runId: "d", runsDir, timeoutMs: 200, concurrency: 1, log: () => {} });
  assert.equal(hang[0]!.status, "timeout");
});

test("pi-durable adapter wiring with the faux provider", { skip: !existsSync(join(PI_DIR, "src", "index.ts")) }, async () => {
  const prev = { PI_PROVIDER: process.env.PI_PROVIDER, PI_MODEL_ID: process.env.PI_MODEL_ID, PI_BASE_URL: process.env.PI_BASE_URL, PI_FAUX_TEXT: process.env.PI_FAUX_TEXT, PI_FAUX_CODE: process.env.PI_FAUX_CODE };
  process.env.PI_PROVIDER = "faux";
  process.env.PI_MODEL_ID = "faux-1";
  process.env.PI_FAUX_TEXT = "faux says 200 MP";
  delete process.env.PI_BASE_URL;
  delete process.env.PI_FAUX_CODE; // a leftover script would make the faux model call live samsung.com
  try {
    const a = await createAdapter("pi-durable", TASKS);
    const r = await a.ask({ taskId: "q01", question: tasks[0]!.question, persona: { summary: "", age: 1, occupation: "", location: "" }, site: "us" }, { signal: new AbortController().signal, timeoutMs: 30000 });
    assert.equal(r.answer, "faux says 200 MP");
    assert.equal(r.profile, undefined, "profiling is off unless asked for");
    const p = await (await createAdapter("pi-durable", TASKS, { profile: true })).ask({ taskId: "q01", question: tasks[0]!.question, persona: { summary: "", age: 1, occupation: "", location: "" }, site: "us" }, { signal: new AbortController().signal, timeoutMs: 30000 });
    assert.equal(p.profile?.taskId, "q01");
    assert.equal(p.profile?.model.turns.length, 1);
    assert.ok(!JSON.stringify(p.profile).includes("200 MP") && !JSON.stringify(p.profile).includes(tasks[0]!.question.slice(0, 20)), "no answer or question text");
  } finally {
    for (const [k, v] of Object.entries(prev)) if (v === undefined) delete process.env[k]; else process.env[k] = v;
  }
});
