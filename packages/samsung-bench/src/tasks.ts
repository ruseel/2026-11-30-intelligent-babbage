import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Task } from "./types.ts";

/** Task suites: `us` = tasks/ (q01-q10, Nemotron-Personas-USA), `kr` = tasks-kr/ (k01-k30, Nemotron-Personas-Korea). */
export const SUITES = { us: "tasks", kr: "tasks-kr" } as const;
export type SuiteName = keyof typeof SUITES;
export const SUITE_NAMES = Object.keys(SUITES) as SuiteName[];

export function loadTasks(dir: string, filter?: string[]): Task[] {
  const tasks = readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as Task);
  if (!filter || filter.length === 0) return tasks;
  return tasks.filter((t) => filter.some((x) => t.id === x || t.id.startsWith(x)));
}

/** Directories of a suite spec: "us" | "kr" | "all" (or a comma list "us,kr"). */
export function suiteDirs(root: string, suite: string): string[] {
  const names = suite === "all" ? SUITE_NAMES : suite.split(",").map((s) => s.trim());
  return names.map((n) => {
    if (!(n in SUITES)) throw new Error(`unknown suite "${n}" (use ${SUITE_NAMES.join(" | ")} | all)`);
    return join(root, SUITES[n as SuiteName]);
  }).filter((d) => existsSync(d));
}

export function loadSuite(root: string, suite: string, filter?: string[]): Task[] {
  return suiteDirs(root, suite).flatMap((d) => loadTasks(d, filter));
}

/** Which tasks/ dir holds a task id (mock oracle reads the file). */
export function taskFile(root: string, id: string): string | undefined {
  for (const d of suiteDirs(root, "all")) { const f = join(d, `${id}.json`); if (existsSync(f)) return f; }
  return undefined;
}

export function personaLocation(t: Task): string {
  const p = t.persona;
  return p.country === "대한민국" ? p.city : `${p.city}, ${p.state}`;
}

export function personaSummary(t: Task): string {
  const p = t.persona;
  if (p.country === "대한민국") return `${p.age}세 ${p.sex} ${p.occupation}, ${p.city} 거주 (대한민국). ${p.persona}`;
  return `${p.age}-year-old ${p.sex.toLowerCase()} ${p.occupation.replace(/_/g, " ")} in ${p.city}, ${p.state}. ${p.persona}`;
}
