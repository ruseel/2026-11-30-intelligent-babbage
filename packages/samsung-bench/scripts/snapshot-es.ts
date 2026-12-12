/** GET-only snapshot of the samsung.com/es data behind tasks-es/, through the same EsSamsungService the agent's tools run.
 * Writes ground-truth/raw-es/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-es.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { EsSamsungService } from "pi-durable-samsung/es";

const DIR = new URL("../ground-truth/raw-es/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const es = new EsSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await es.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await es.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy s26 fe"]) skuSearches[q] = await es.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKDEUB"]) save(`lib_sku_${code}.json`, await es.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
