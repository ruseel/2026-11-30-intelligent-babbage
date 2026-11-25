/**
 * Calls the agent under test for every (task, repeat) with a hard timeout and saves one transcript each.
 * - A run id is used once: transcripts of an earlier run with the same id are refused (or wiped with `overwrite`), never mixed in.
 * - A response that is not a real answer (empty, cut off by max tokens, run ended unanswered) is recorded as an error, not as ok.
 */
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { personaLocation, personaSummary } from "./tasks.ts";
import type { Adapter, AgentRequest, AgentResponse, Task, Transcript } from "./types.ts";

export type RunOptions = {
  runId: string;
  runsDir: string;
  timeoutMs: number;
  concurrency: number;
  /** Each task is asked this many times (default 1). */
  repeats?: number;
  /** Wipe an existing run directory's transcripts, meta.json and grades.json instead of refusing. */
  overwrite?: boolean;
  /** The caller already ran prepareRunDir (and may have written meta.json since): do not check or wipe again. */
  prepared?: boolean;
  log?: (s: string) => void;
};

/** `<task>.json` for a single pass (the layout of every older run), `<task>.r<k>.json` once there are repeats. */
export const transcriptFile = (taskId: string, repeat: number, repeats: number): string => (repeats > 1 ? `${taskId}.r${repeat}.json` : `${taskId}.json`);

/** Why a response is not a real answer, or undefined when it is. */
export function invalidAnswer(r: AgentResponse): string | undefined {
  if (r.answer.trim() === "") return "empty answer: the agent produced no final text";
  if (r.finishReason && r.finishReason !== "stop") return r.finishReason === "length" ? "finish_reason=length: the answer was cut off by the token limit" : `finish_reason=${r.finishReason}: the last model turn did not end in an answer`;
  if (r.submissionStatus && r.submissionStatus !== "done") return `run ended ${r.submissionStatus} (no answer)`;
  return undefined;
}

/** Create `runs/<id>/transcripts`, refusing to reuse an id that already holds results. Returns the transcripts dir. */
export function prepareRunDir(runsDir: string, runId: string, overwrite = false): string {
  const root = join(runsDir, runId);
  const dir = join(root, "transcripts");
  const used = (existsSync(dir) && readdirSync(dir).length > 0) || existsSync(join(root, "meta.json")) || existsSync(join(root, "grades.json"));
  if (used) {
    if (!overwrite) throw new Error(`run id "${runId}" already has results in ${root}: pick a new --run-id (or pass --overwrite to wipe them). Reusing an id would mix old transcripts into the new run.`);
    rmSync(dir, { recursive: true, force: true });
    for (const f of ["meta.json", "grades.json"]) rmSync(join(root, f), { force: true });
  }
  mkdirSync(dir, { recursive: true });
  return dir;
}

export async function runTasks(tasks: Task[], adapter: Adapter, opts: RunOptions): Promise<Transcript[]> {
  const repeats = Math.max(1, Math.floor(opts.repeats ?? 1));
  const dir = opts.prepared ? join(opts.runsDir, opts.runId, "transcripts") : prepareRunDir(opts.runsDir, opts.runId, opts.overwrite);
  const log = opts.log ?? console.log;
  const jobs = Array.from({ length: repeats }, (_, r) => tasks.map((task, i) => ({ task, i, repeat: r + 1 }))).flat();
  const out: Transcript[] = new Array(jobs.length);

  const runJob = async (job: (typeof jobs)[number], slot: number) => {
    const { task, repeat } = job;
    const req: AgentRequest = {
      taskId: task.id,
      question: task.question,
      persona: { summary: personaSummary(task), age: task.persona.age, occupation: task.persona.occupation, location: personaLocation(task) },
      site: task.site,
    };
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(new Error(`timeout after ${opts.timeoutMs} ms`)), opts.timeoutMs);
    const started = Date.now();
    const base = (status: Transcript["status"]): Transcript => {
      const finished = Date.now();
      return { runId: opts.runId, taskId: task.id, adapter: adapter.name, request: req, startedAt: new Date(started).toISOString(), finishedAt: new Date(finished).toISOString(), latencyMs: finished - started, status, ...(repeats > 1 ? { repeat } : {}) };
    };
    let t: Transcript;
    try {
      const response = await Promise.race([
        adapter.ask(req, { signal: ctrl.signal, timeoutMs: opts.timeoutMs, repeat }),
        new Promise<never>((_, reject) => ctrl.signal.addEventListener("abort", () => reject(ctrl.signal.reason), { once: true })),
      ]);
      if (typeof response?.answer !== "string") throw new Error("adapter returned no answer string");
      const bad = invalidAnswer(response);
      t = base(bad ? "error" : "ok");
      if (bad) t.error = bad;
      t.response = response; // kept even when invalid: the partial text and trace are the evidence
    } catch (e) {
      t = base(ctrl.signal.aborted ? "timeout" : "error");
      t.error = e instanceof Error ? e.message : String(e);
    } finally {
      clearTimeout(timer);
    }
    writeFileSync(join(dir, transcriptFile(task.id, repeat, repeats)), JSON.stringify(t, null, 2));
    log(`  ${t.status.padEnd(7)} ${task.id}${repeats > 1 ? ` r${repeat}` : ""} (${t.latencyMs} ms)${t.error ? " " + t.error.slice(0, 120) : ""}`);
    out[slot] = t;
  };

  const pool = async (batch: { job: (typeof jobs)[number]; slot: number }[]) => {
    let next = 0;
    const worker = async () => {
      while (next < batch.length) {
        const b = batch[next++]!;
        await runJob(b.job, b.slot);
      }
    };
    await Promise.all(Array.from({ length: Math.max(1, Math.min(opts.concurrency, batch.length)) }, worker));
  };

  const indexed = jobs.map((job, slot) => ({ job, slot }));
  if (adapter.newRepeat) {
    // The adapter keeps state per repeat round (e.g. a cache): finish a round completely before the next one starts.
    for (let r = 1; r <= repeats; r++) {
      await adapter.newRepeat(r);
      await pool(indexed.filter((x) => x.job.repeat === r));
    }
  } else {
    await pool(indexed);
  }
  return out;
}
