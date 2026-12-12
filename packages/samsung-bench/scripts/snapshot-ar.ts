/** GET-only snapshot of the shop.samsung.com/ar data behind tasks-ar/, through the same ArSamsungService the agent's tools run.
 * Writes ground-truth/raw-ar/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-ar.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ArSamsungService } from "pi-durable-samsung/ar";

const DIR = new URL("../ground-truth/raw-ar/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const ar = new ArSamsungService();
// galaxy-z-flip8 and galaxy-z-flip9 are expected to fail: neither model is sold in Argentina (their shop pages
// answer 404, so they are not families either; the current Flip sold is the Galaxy Z Flip7).
for (const f of ["galaxy-z-flip8", "galaxy-z-flip7", "galaxy-s26", "galaxy-s26-", "galaxy-s26-ultra", "galaxy-s26-fe", "galaxy-a57-5g", "galaxy-a17-5g", "galaxy-a17", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await ar.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy z flip7", "galaxy s26", "galaxy s26 plus", "galaxy s26 fe", "galaxy a57", "galaxy a17", "galaxy z flip9", "SM-S947BZKLARO", "SM-F776BZKMARO"]) searches[q] = await ar.search(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches });
console.log("done", new Date().toISOString());
