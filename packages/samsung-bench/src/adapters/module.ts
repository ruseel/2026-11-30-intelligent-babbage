/**
 * Import a TS/JS module and call one exported function: `--adapter module:./path/to/agent.ts#ask`.
 * Signature: (req: AgentRequest, opts: { signal: AbortSignal; timeoutMs: number }) => Promise<AgentResponse | string>.
 * A default export that is an Adapter object ({ ask }) also works.
 */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Adapter, AgentResponse } from "../types.ts";

export async function createModuleAdapter(spec: string): Promise<Adapter> {
  const [file, exportName = "ask"] = spec.split("#") as [string, string?];
  const mod = await import(pathToFileURL(resolve(file)).href);
  const target = mod[exportName] ?? mod.default;
  const fn: (...a: any[]) => Promise<AgentResponse | string> = typeof target === "function" ? target : target?.ask?.bind(target);
  if (typeof fn !== "function") throw new Error(`${file} has no function export "${exportName}" (or default Adapter)`);
  return {
    name: `module:${spec}`,
    async ask(req, opts) {
      const r = await fn(req, opts);
      return typeof r === "string" ? { answer: r } : r;
    },
    ...(typeof target?.close === "function" ? { close: () => target.close() } : {}),
  };
}
