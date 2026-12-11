/**
 * Live check of the undici HTTP cache against samsung.com: one buy page and one landing page,
 * fetched twice. The second fetch of each should be a cache hit with no network.
 * Run sparingly (Akamai rate limits).
 *
 *   npm run live:cache
 *   npm run live:cache -- galaxy-s26
 */
import { SamsungUsApi } from "../src/api/client.ts";
import { endpoints } from "../src/api/endpoints.ts";
import { createHttpCache } from "../src/core/http-cache.ts";
import type { SamsungEvent } from "../src/core/observe.ts";

const family = process.argv[2] ?? "galaxy-s26";
const events: SamsungEvent[] = [];
const cache = createHttpCache({ ttlSeconds: 86_400 });
const api = new SamsungUsApi({ fetch: cache.fetch, observe: (e) => void events.push(e), retry: { retries: 1 } });

type Row = { label: string; bytes: number; ms: number; network: number; outcome: string };

function snapshot(): { requests: number; http: SamsungEvent[] } {
  return { requests: events.filter((e) => e.type === "request").length, http: events.filter((e) => e.type === "cache" && e.layer === "http") };
}

async function once(label: string, run: () => Promise<string>): Promise<Row> {
  const before = snapshot();
  const t0 = performance.now();
  const body = await run();
  const ms = performance.now() - t0;
  const after = snapshot();
  const added = after.http.slice(before.http.length);
  const last = added[added.length - 1];
  const outcome = last && last.type === "cache" ? (last.revalidated ? "revalidated" : last.hit ? "hit" : "miss") : "none";
  return { label, bytes: Buffer.byteLength(body), ms, network: after.requests - before.requests, outcome };
}

function fmt(r: Row): string {
  return `${r.label.padEnd(16)} ${String(r.bytes).padStart(9)} bytes  ${r.ms.toFixed(0).padStart(6)} ms  network ${r.network}  ${r.outcome}`;
}

const html = "text/html,application/xhtml+xml";
try {
  const rows: Row[] = [];
  const buy = endpoints.buyPage("smartphones", family);
  const land = endpoints.landingPage("smartphones", family);
  rows.push(await once("buy first", () => api.text(buy, undefined, html)));
  rows.push(await once("buy second", () => api.text(buy, undefined, html)));
  rows.push(await once("landing first", () => api.text(land, undefined, html)));
  rows.push(await once("landing second", () => api.text(land, undefined, html)));
  console.log(`family ${family}`);
  for (const r of rows) console.log(fmt(r));
  const buyOk = rows[1]!.network === 0 && rows[1]!.outcome === "hit" && rows[1]!.bytes === rows[0]!.bytes;
  const landOk = rows[3]!.network === 0 && rows[3]!.outcome === "hit" && rows[3]!.bytes === rows[2]!.bytes;
  if (!buyOk || !landOk) {
    console.error("expected the second fetch of each page to be a zero-network cache hit with the same bytes");
    process.exitCode = 1;
  }
} finally {
  await cache.close();
}
