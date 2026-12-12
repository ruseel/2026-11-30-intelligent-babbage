/** GET-only snapshot of the samsung.com/tr data behind tasks-tr/, through the same TrSamsungService the agent's tools run.
 * Writes ground-truth/raw-tr/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-tr.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { TrSamsungService } from "pi-durable-samsung/tr";

const DIR = new URL("../ground-truth/raw-tr/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const tr = new TrSamsungService();
// galaxy-a57-5g: its buy page sits under /smartphones/galaxy-a/ and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-z-flip9 is expected to fail: the model is not sold in Türkiye (its buy page answers 404, so it is not a family either).
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await tr.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await tr.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await tr.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZABTUR", "SM-A576BDBBTUR", "SM-A576BZADTUR", "SM-A576BZABTUR", "SM-S741BZVGTUR"]) save(`lib_sku_${code}.json`, await tr.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
