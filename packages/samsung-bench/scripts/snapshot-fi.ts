/** GET-only snapshot of the samsung.com/fi data behind tasks-fi/, through the same FiSamsungService the agent's tools run.
 * Writes ground-truth/raw-fi/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-fi.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FiSamsungService } from "pi-durable-samsung/fi";

const DIR = new URL("../ground-truth/raw-fi/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const fi = new FiSamsungService();
// galaxy-a57-5g: its buy page sits under /smartphones/galaxy-a/ and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-z-flip9 is expected to fail: the model is not sold in Finland (its buy page answers 404, so it is not a family either;
// the newest Flip sold is the Galaxy Z Flip8).
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await fi.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await fi.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await fi.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKAEUB", "SM-A576BDBDEUB", "SM-A576BLBBEUB", "SM-A176BZADEUB", "SM-S741BZVDEUB"]) save(`lib_sku_${code}.json`, await fi.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
