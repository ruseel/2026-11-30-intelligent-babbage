/** GET-only snapshot of the samsung.com/cz data behind tasks-cz/, through the same CzSamsungService the agent's tools run.
 * Writes ground-truth/raw-cz/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-cz.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CzSamsungService } from "pi-durable-samsung/cz";

const DIR = new URL("../ground-truth/raw-cz/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const cz = new CzSamsungService();
// galaxy-s26-plus and galaxy-z-flip9 are expected to fail: the S26+ has no family buy page (it is sold as a model option
// on the galaxy-s26 page) and the Flip9 is not sold in Czechia at all (its buy page answers 404, so neither is a family).
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await cz.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await cz.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await cz.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKAEUE", "SM-A176BZAAEUE", "SM-A576BDBDEUE", "SM-S741BZVGEUE"]) save(`lib_sku_${code}.json`, await cz.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
