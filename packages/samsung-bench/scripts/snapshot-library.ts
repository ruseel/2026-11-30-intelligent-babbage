/**
 * Snapshot what pi-durable-samsung's SamsungService returns for a list of families into ground-truth/raw-kr/
 * (one JSON per family x view), sequentially and paced, so ground truth for tasks-kr/ can be written and re-checked
 * without hammering samsung.com (Akamai blocks bursts of ~150 requests for minutes).
 *
 *   node --experimental-strip-types scripts/snapshot-library.ts [--out ground-truth/raw-kr] [--pace-ms 2500] [--families a,b] [--views product,specs,...]
 */
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { importSamsungLib } from "../src/adapters/pi-import.ts";

const argv = process.argv.slice(2);
const opt = (k: string, d: string) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1]! : d; };
const OUT = opt("--out", "ground-truth/raw-kr");
const PACE = Number(opt("--pace-ms", "2500"));
const FAMILIES = opt("--families", "galaxy-s26,galaxy-s26-fe,galaxy-s26-ultra,galaxy-z-fold8,galaxy-z-fold8-ultra,galaxy-z-flip8,galaxy-a57-5g,galaxy-a37-5g,galaxy-a27-5g,galaxy-a17-5g").split(",");
const VIEWS = opt("--views", "product,specs,features,offers,deviceFacts,faq,footnotes,reviews").split(",");
const SKIP_EXISTING = argv.includes("--skip-existing");
mkdirSync(OUT, { recursive: true });
const lib = await importSamsungLib();
const svc = new lib.SamsungService({});
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function save(name: string, f: () => Promise<unknown>) {
  const file = join(OUT, `${name}.json`);
  if (SKIP_EXISTING && existsSync(file)) { console.log(`skip ${name}`); return; }
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const t0 = Date.now();
      const r = await f();
      writeFileSync(file, JSON.stringify({ snapshotAt: new Date().toISOString(), result: r }, null, 2));
      console.log(`ok   ${name} (${Date.now() - t0} ms)`);
      await sleep(PACE);
      return;
    } catch (e) {
      console.log(`fail ${name}: ${e instanceof Error ? e.message : e}`);
      if (attempt === 0) await sleep(30_000);
    }
  }
}

await save("trade-in", () => svc.getTradeInInfo());
for (const family of FAMILIES) {
  const ref = { family, category: "smartphones" };
  const calls: Record<string, () => Promise<unknown>> = {
    product: () => svc.getProduct(ref),
    specs: () => svc.getSpecs(ref),
    features: () => svc.getFeatures(ref),
    offers: () => svc.getOffers(ref),
    deviceFacts: () => svc.getDeviceFacts(ref),
    faq: () => svc.getFaq(ref),
    footnotes: () => svc.getFootnotes(ref),
    reviews: () => svc.getReviews(ref),
  };
  for (const v of VIEWS) await save(`lib_${family}_${v}`, calls[v]!);
}
