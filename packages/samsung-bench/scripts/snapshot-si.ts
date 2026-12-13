/** GET-only snapshot of the samsung.com/si data behind tasks-si/, through the same SiSamsungService the agent's tools run.
 * Writes ground-truth/raw-si/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-si.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { SiSamsungService } from "pi-durable-samsung/si";

const DIR = new URL("../ground-truth/raw-si/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const si = new SiSamsungService();
// galaxy-s26's buy page also sells Galaxy S26+ and Galaxy S26 FE as model options.
// galaxy-a57-5g's buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-z-flip9 is expected to fail: the model is not sold in Slovenia (its buy page answers 404, so it is not a family either).
// galaxy-a17 has no family buy page (404); it is only reachable through per-SKU pages.
// galaxy-s26-fe per-SKU pages carry a schema.org Product with an offer, so getSkuPage for SM-S741BZVGEUE answers 899 € inStock.
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await si.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await si.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "s26 fe"]) skuSearches[q] = await si.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKDEUE", "SM-A175FZKBEUE", "SM-A176BZAAEUE", "SM-A576BZADEUE", "SM-A576BDBDEUE", "SM-S741BZVGEUE"]) save(`lib_sku_${code}.json`, await si.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
