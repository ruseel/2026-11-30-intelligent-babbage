/** runs/<id>/meta.json: everything needed to tell whether two runs are comparable (cache scope, concurrency, repeats, limits). */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { CacheScope } from "./types.ts";

export type RunMeta = {
  runId: string;
  adapter: string;
  suite: string;
  /** Commit the run was made from, so two evals can be compared. */
  gitSha?: string;
  /** Model provider (e.g. fireworks, upstage, faux). */
  provider?: string;
  /** Model id (e.g. accounts/fireworks/models/deepseek-v4p1-flash-1017). */
  model?: string;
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
    /** undici HTTP cache used for samsung.com page fetches. */
    httpCache?: { ttlSec: number; store: "memory" | "sqlite"; path?: string };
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

/** HTTP cache settings that change whether two runs are like-for-like. Never includes secrets. */
export function httpCacheConfig(env: NodeJS.ProcessEnv = process.env): { ttlSec: number; store: "memory" | "sqlite"; path?: string } {
  const path = env.SAMSUNG_HTTP_CACHE;
  const raw = env.SAMSUNG_HTTP_CACHE_TTL;
  const ttlSec = raw !== undefined && Number.isFinite(Number(raw)) && Number(raw) >= 0 ? Number(raw) : 86400;
  return path ? { ttlSec, store: "sqlite", path } : { ttlSec, store: "memory" };
}

/** HEAD of the repo that contains `cwd`. Undefined when git is missing or cwd is not a checkout. */
export function gitSha(cwd: string): string | undefined {
  try {
    const sha = execFileSync("git", ["rev-parse", "HEAD"], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    return /^[0-9a-f]{7,40}$/i.test(sha) ? sha : undefined;
  } catch {
    return undefined;
  }
}
