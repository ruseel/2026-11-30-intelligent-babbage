/** GET-only snapshot of the samsung.com/in data behind tasks-in/, through the same InSamsungService the agent's tools run.
 * Writes ground-truth/raw-in/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-in.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { InSamsungService } from "pi-durable-samsung/in";

const DIR = new URL("../ground-truth/raw-in/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const inSvc = new InSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57", "galaxy-a17", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await inSvc.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy s26", "galaxy s26 fe", "galaxy a17", "galaxy a57", "galaxy z flip9"]) searches[q] = await inSvc.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a57", "galaxy a17", "galaxy s26 fe"]) skuSearches[q] = await inSvc.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A576BLBFINS"]) save(`lib_sku_${code}.json`, await inSvc.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
