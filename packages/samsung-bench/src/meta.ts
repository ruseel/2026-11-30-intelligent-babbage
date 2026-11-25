/** runs/<id>/meta.json: everything needed to tell whether two runs are comparable (cache scope, concurrency, repeats, limits). */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { CacheScope } from "./types.ts";

export type RunMeta = {
  runId: string;
  adapter: string;
  suite: string;
  /** Task ids asked, in suite order. */
  tasks: string[];
  /** Times each task was asked (absent in runs made before repeats: 1). */
  repeats?: number;
  createdAt: string;
  /** "running" until the run finishes; a meta that stays "running" means the process died. */
  status?: "running" | "complete";
  finishedAt?: string;
  /** Wall clock of the run itself (not grading). */
  wallMs?: number;
  config?: {
    concurrency: number;
    timeoutMs: number;
    cacheScope: CacheScope;
    maxTurns: number;
    samsung: { ratePerSec: number; burst: number; maxConcurrent: number; retries: number };
    /** Non-secret PI_* settings that change what the agent sees (provider, model, tool mode, prompt budget). */
    env: Record<string, string>;
  };
  /** From the adapter: samsung.com request counts, retries, limiter waits. */
  adapterSummary?: Record<string, unknown>;
};

export const metaPath = (runsDir: string, id: string) => join(runsDir, id, "meta.json");

export function readMeta(runsDir: string, id: string): RunMeta | undefined {
  const f = metaPath(runsDir, id);
  if (!existsSync(f)) return undefined;
  try {
    return JSON.parse(readFileSync(f, "utf8")) as RunMeta;
  } catch {
    return undefined;
  }
}

export const writeMeta = (runsDir: string, meta: RunMeta) => writeFileSync(metaPath(runsDir, meta.runId), JSON.stringify(meta, null, 2));

/** PI_* variables that are safe to record (never keys): they decide which model and tools the agent had. */
export function recordableEnv(env: NodeJS.ProcessEnv = process.env): Record<string, string> {
  const allow = ["PI_PROVIDER", "PI_MODEL_ID", "PI_BASE_URL", "PI_TOOL_MODE", "PI_CODEMODE_BUDGET", "PI_MAX_TOKENS", "PI_CONTEXT_WINDOW", "PI_REASONING", "PI_SYSTEM"];
  return Object.fromEntries(allow.filter((k) => env[k] !== undefined).map((k) => [k, k === "PI_SYSTEM" ? `(custom, ${env[k]!.length} chars)` : env[k]!]));
}
