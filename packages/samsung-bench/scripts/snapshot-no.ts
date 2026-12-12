/** GET-only snapshot of the samsung.com/no data behind tasks-no/, through the same NoSamsungService the agent's tools run.
 * Writes ground-truth/raw-no/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-no.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { NoSamsungService } from "pi-durable-samsung/no";

const DIR = new URL("../ground-truth/raw-no/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const no = new NoSamsungService();
// galaxy-a57-5g: its buy page sits under /smartphones/galaxy-a/ and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-z-flip9 is expected to fail: the model is not sold in Norway (its buy page answers 404, so it is not a family either).
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await no.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await no.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await no.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKAEUB", "SM-A576BLBBEUB", "SM-A576BZADEUB", "SM-A576BZABEUB", "SM-S741BZVGEUB"]) save(`lib_sku_${code}.json`, await no.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
