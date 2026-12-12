/** GET-only snapshot of the samsung.com/it data behind tasks-it/, through the same ItSamsungService the agent's tools run.
 * Writes ground-truth/raw-it/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-it.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ItSamsungService } from "pi-durable-samsung/it";

const DIR = new URL("../ground-truth/raw-it/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const it = new ItSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await it.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await it.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy s26 fe"]) skuSearches[q] = await it.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKAEUE"]) save(`lib_sku_${code}.json`, await it.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
