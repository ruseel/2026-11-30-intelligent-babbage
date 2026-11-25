import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createCliAdapter } from "../src/adapters/cli.ts";

const alive = (pid: number) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const until = async (cond: () => boolean, ms = 3000) => { const end = Date.now() + ms; while (!cond() && Date.now() < end) await new Promise((r) => setTimeout(r, 10)); return cond(); };

test("a timed-out cli agent is killed with everything it started (no grandchild left holding the pipes)", async () => {
  const pidFile = join(mkdtempSync(join(tmpdir(), "sbench-cli-")), "pid");
  // the shell starts a background grandchild, records its pid, and waits: killing only the shell would leave `sleep` running
  const adapter = createCliAdapter(`sleep 30 & echo $! > ${pidFile}; wait`);
  const ctrl = new AbortController();
  const asked = adapter.ask({ taskId: "t", question: "q", persona: { summary: "", age: 1, occupation: "", location: "" }, site: "us" }, { signal: ctrl.signal, timeoutMs: 5000 });
  asked.catch(() => {});
  assert.ok(await until(() => existsSync(pidFile) && readFileSync(pidFile, "utf8").trim() !== ""), "grandchild never started");
  const pid = Number(readFileSync(pidFile, "utf8").trim());
  assert.ok(alive(pid));
  ctrl.abort(new Error("timeout"));
  await assert.rejects(asked, /timeout/);
  assert.ok(await until(() => !alive(pid)), "the grandchild survived the abort");
});
