/** GET-only snapshot of the samsung.com/at data behind tasks-at/, through the same AtSamsungService the agent's tools run.
 * Writes ground-truth/raw-at/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-at.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { AtSamsungService } from "pi-durable-samsung/at";

const DIR = new URL("../ground-truth/raw-at/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const at = new AtSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await at.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await at.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "s26 fe"]) skuSearches[q] = await at.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZAAEUE", "SM-A576BDBBEUE", "SM-A576BZADEUE", "SM-S741BZVGEUE"]) save(`lib_sku_${code}.json`, await at.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
