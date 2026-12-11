/** Load the samsung library (the workspace package, or another checkout via PI_SAMSUNG_DIR). */
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as defaultLib from "pi-durable-samsung";
import { createHttpCache } from "pi-durable-samsung/http-cache";

export type SamsungLib = typeof defaultLib;
export type SamsungHttpCache = { createHttpCache: typeof createHttpCache };

const HERE = dirname(fileURLToPath(import.meta.url));

/** Checkout used when PI_SAMSUNG_DIR is set; otherwise the workspace package path (tests use it for fixtures). */
export const PI_DIR = process.env.PI_SAMSUNG_DIR ?? resolve(HERE, "..", "..", "..", "pi-durable-samsung");

export async function importSamsungLib(): Promise<SamsungLib> {
  if (!process.env.PI_SAMSUNG_DIR) return defaultLib;
  const p = join(process.env.PI_SAMSUNG_DIR, "src", "index.ts");
  if (!existsSync(p)) throw new Error(`pi-durable-samsung not found at ${p} (set PI_SAMSUNG_DIR)`);
  return import(pathToFileURL(p).href) as Promise<SamsungLib>;
}

/** Node-only undici HTTP cache from the library. An older override checkout may not have it: callers fall back to plain fetch. */
export async function importSamsungHttpCache(): Promise<SamsungHttpCache | undefined> {
  if (!process.env.PI_SAMSUNG_DIR) return { createHttpCache };
  // src/core/ since the core split; older checkouts keep it in src/api/.
  const p = ["core", "api"].map((d) => join(process.env.PI_SAMSUNG_DIR!, "src", d, "http-cache.ts")).find((f) => existsSync(f));
  if (!p) return undefined;
  return import(pathToFileURL(p).href) as Promise<SamsungHttpCache>;
}

/** A process-wide cached `fetch` for samsung.com. `SAMSUNG_HTTP_CACHE` is a SQLite path; `SAMSUNG_HTTP_CACHE_TTL` is seconds (default 86400). */
export async function samsungHttpFetch(): Promise<typeof fetch | undefined> {
  const mod = await importSamsungHttpCache();
  if (typeof mod?.createHttpCache !== "function") return undefined;
  const path = process.env.SAMSUNG_HTTP_CACHE;
  const ttl = process.env.SAMSUNG_HTTP_CACHE_TTL;
  const cache = mod.createHttpCache({
    ...(path ? { path } : {}),
    ...(ttl !== undefined && Number.isFinite(Number(ttl)) && Number(ttl) >= 0 ? { ttlSeconds: Number(ttl) } : {}),
  });
  return cache.fetch;
}
