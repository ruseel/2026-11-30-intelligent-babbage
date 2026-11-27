/** Load pi-durable packages and the pi-durable-samsung library from the npm workspace (or a custom checkout via PI_SAMSUNG_DIR). */
import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
/** Library checkout: PI_SAMSUNG_DIR if set, else the sibling workspace package packages/pi-durable-samsung. */
export const PI_DIR = process.env.PI_SAMSUNG_DIR ?? resolve(HERE, "..", "..", "..", "pi-durable-samsung");

/** node_modules directories to search: the library checkout's own, then every ancestor of this file (workspace root hoisting). */
function nodeModulesDirs(): string[] {
  const dirs = [join(PI_DIR, "node_modules")];
  for (let d = HERE; ; d = dirname(d)) {
    dirs.push(join(d, "node_modules"));
    if (dirname(d) === d) break;
  }
  return dirs;
}

export async function piImport(pkg: string, sub = "."): Promise<any> {
  const dir = nodeModulesDirs().map((d) => join(d, pkg)).find((d) => existsSync(join(d, "package.json")));
  if (!dir) throw new Error(`${pkg} not installed (run npm install at the repo root)`);
  const pj = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  let entry = pj.exports?.[sub];
  if (!entry && pj.exports) {
    // wildcard like "./providers/*"
    for (const [k, v] of Object.entries<any>(pj.exports)) {
      if (k.endsWith("/*") && sub.startsWith(k.slice(0, -1))) {
        const rest = sub.slice(k.length - 1);
        entry = typeof v === "string" ? v.replace("*", rest) : Object.fromEntries(Object.entries<string>(v).map(([c, p]) => [c, p.replace("*", rest)]));
      }
    }
  }
  const file = typeof entry === "string" ? entry : entry?.import ?? entry?.default ?? pj.module ?? pj.main;
  if (!file) throw new Error(`cannot resolve ${pkg}${sub === "." ? "" : sub.slice(1)} in ${dir}`);
  return import(pathToFileURL(join(dir, file)).href);
}

export async function importSamsungLib(): Promise<any> {
  const p = join(PI_DIR, "src", "index.ts");
  if (!existsSync(p)) throw new Error(`pi-durable-samsung not found at ${p} (set PI_SAMSUNG_DIR)`);
  return import(pathToFileURL(p).href);
}

/** Node-only undici HTTP cache from the library. Missing in an older checkout: callers fall back to plain fetch. */
export async function importSamsungHttpCache(): Promise<any> {
  const p = join(PI_DIR, "src", "api", "http-cache.ts");
  if (!existsSync(p)) return undefined;
  return import(pathToFileURL(p).href);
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
  return cache.fetch as typeof fetch;
}
