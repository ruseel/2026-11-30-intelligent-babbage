/** GET-only snapshot of the samsung.com/dk data behind tasks-dk/, through the same DkSamsungService the agent's tools run.
 * Writes ground-truth/raw-dk/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-dk.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DkSamsungService } from "pi-durable-samsung/dk";

const DIR = new URL("../ground-truth/raw-dk/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const dk = new DkSamsungService();
// galaxy-a57-5g: its buy page sits under /smartphones/galaxy-a/ and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-z-flip9 is expected to fail: the model is not sold in Denmark (its buy page answers 404, so it is not a family either).
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await dk.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await dk.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await dk.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKAEUB", "SM-A576BLBBEUB", "SM-A576BZADEUB", "SM-A576BZABEUB", "SM-S741BZVGEUB"]) save(`lib_sku_${code}.json`, await dk.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
