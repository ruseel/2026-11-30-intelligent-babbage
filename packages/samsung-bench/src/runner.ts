/** Calls the agent under test for each task with a hard timeout and saves one transcript per task. */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { personaLocation, personaSummary } from "./tasks.ts";
import type { Adapter, AgentRequest, Task, Transcript } from "./types.ts";

export async function runTasks(tasks: Task[], adapter: Adapter, opts: { runId: string; runsDir: string; timeoutMs: number; concurrency: number; log?: (s: string) => void }): Promise<Transcript[]> {
  const dir = join(opts.runsDir, opts.runId, "transcripts");
  mkdirSync(dir, { recursive: true });
  const log = opts.log ?? console.log;
  const out: Transcript[] = new Array(tasks.length);
  let next = 0;
  const worker = async () => {
    while (next < tasks.length) {
      const i = next++;
      const task = tasks[i]!;
      const req: AgentRequest = {
        taskId: task.id,
        question: task.question,
        persona: { summary: personaSummary(task), age: task.persona.age, occupation: task.persona.occupation, location: personaLocation(task) },
        site: task.site,
      };
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(new Error(`timeout after ${opts.timeoutMs} ms`)), opts.timeoutMs);
      const started = Date.now();
      let t: Transcript;
      try {
        const response = await Promise.race([
          adapter.ask(req, { signal: ctrl.signal, timeoutMs: opts.timeoutMs }),
          new Promise<never>((_, reject) => ctrl.signal.addEventListener("abort", () => reject(ctrl.signal.reason), { once: true })),
        ]);
        if (typeof response?.answer !== "string") throw new Error("adapter returned no answer string");
        t = base("ok");
        t.response = response;
      } catch (e) {
        t = base(ctrl.signal.aborted ? "timeout" : "error");
        t.error = e instanceof Error ? e.message : String(e);
      } finally {
        clearTimeout(timer);
      }
      function base(status: Transcript["status"]): Transcript {
        const finished = Date.now();
        return { runId: opts.runId, taskId: task.id, adapter: adapter.name, request: req, startedAt: new Date(started).toISOString(), finishedAt: new Date(finished).toISOString(), latencyMs: finished - started, status };
      }
      writeFileSync(join(dir, `${task.id}.json`), JSON.stringify(t, null, 2));
      log(`  ${t.status.padEnd(7)} ${task.id} (${t.latencyMs} ms)${t.error ? " " + t.error.slice(0, 120) : ""}`);
      out[i] = t;
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, opts.concurrency) }, worker));
  return out;
}
