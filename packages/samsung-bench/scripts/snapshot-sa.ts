/** GET-only snapshot of the samsung.com/sa data behind tasks-sa/, through the same SaSamsungService the agent's tools run.
 * Writes ground-truth/raw-sa/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-sa.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { SaSamsungService } from "pi-durable-samsung/sa";

const DIR = new URL("../ground-truth/raw-sa/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const sa = new SaSamsungService();
// galaxy-a57-5g: its buy page sits under /smartphones/galaxy-a/ and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-z-flip9 is expected to fail: the model is not sold in Saudi Arabia (its buy page answers 404, so it is not a family either).
// galaxy-a17-5g has no family buy page (404); it is only reachable through per-SKU pages.
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await sa.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await sa.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await sa.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZAEMEA", "SM-A576BDBMMEA", "SM-A576BZAVMEA", "SM-A576BZABMEA", "SM-S741BZVVMEA"]) save(`lib_sku_${code}.json`, await sa.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
