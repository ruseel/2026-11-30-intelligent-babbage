import type { Adapter, AdapterOptions } from "../types.ts";
import { createCliAdapter } from "./cli.ts";
import { createMockAdapter } from "./mock.ts";
import { createModuleAdapter } from "./module.ts";

/**
 * Adapter spec strings:
 *   mock:oracle | mock:naive | mock:error | mock:slow
 *   cli:<shell command>            (or ADAPTER_CMD env with --adapter cli)
 *   module:<file.ts>#<export>
 *   pi-retrieval                   pi-durable-samsung SamsungClient, no LLM
 *   pi-durable                     full pi-durable harness + codemode + samsung extension + PI_PROVIDER model
 */
export async function createAdapter(spec: string, tasksDir: string, options?: Partial<AdapterOptions>): Promise<Adapter> {
  if (spec.startsWith("mock:")) return createMockAdapter(spec.slice(5), tasksDir);
  if (spec === "mock") return createMockAdapter("oracle", tasksDir);
  if (spec === "cli") {
    if (!process.env.ADAPTER_CMD) throw new Error("--adapter cli needs ADAPTER_CMD");
    return createCliAdapter(process.env.ADAPTER_CMD);
  }
  if (spec.startsWith("cli:")) return createCliAdapter(spec.slice(4));
  if (spec.startsWith("module:")) return createModuleAdapter(spec.slice(7));
  if (spec === "pi-retrieval") return (await import("./pi-samsung-retrieval.ts")).createPiRetrievalAdapter();
  if (spec === "pi-durable") return (await import("./pi-durable.ts")).createPiDurableAdapter(options);
  throw new Error(`unknown adapter "${spec}"`);
}
