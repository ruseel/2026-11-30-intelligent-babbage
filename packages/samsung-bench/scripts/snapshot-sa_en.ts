/** GET-only snapshot of the samsung.com/sa_en data behind tasks-sa_en/, through the same SaEnSamsungService the agent's tools run.
 * Writes ground-truth/raw-sa_en/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-sa_en.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { SaEnSamsungService } from "pi-durable-samsung/sa_en";

const DIR = new URL("../ground-truth/raw-sa_en/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const sa_en = new SaEnSamsungService();
// galaxy-a57-5g: its buy page sits under /smartphones/galaxy-a/ and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-z-flip9 is expected to fail: the model is not sold in Saudi Arabia (its buy page answers 404, so it is not a family either).
// galaxy-a17-5g has no family buy page (404); it is only reachable through per-SKU pages.
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await sa_en.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await sa_en.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await sa_en.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZAEMEA", "SM-A576BDBMMEA", "SM-A576BZAVMEA", "SM-A576BZABMEA", "SM-S741BZVVMEA"]) save(`lib_sku_${code}.json`, await sa_en.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
