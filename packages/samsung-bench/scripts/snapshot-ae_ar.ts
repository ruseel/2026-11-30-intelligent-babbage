/** GET-only snapshot of the samsung.com/ae_ar data behind tasks-ae_ar/, through the same AeArSamsungService the agent's tools run.
 * Writes ground-truth/raw-ae_ar/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-ae_ar.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { AeArSamsungService } from "pi-durable-samsung/ae_ar";

const DIR = new URL("../ground-truth/raw-ae_ar/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const aeAr = new AeArSamsungService();
// galaxy-a57-5g: its buy page sits under /smartphones/galaxy-a/ and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-z-flip9 is expected to fail: the model is not sold in the UAE (its buy page answers 404, so it is not a family either).
// galaxy-a17-5g has no family buy page (404); it is only reachable through per-SKU pages.
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await aeAr.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await aeAr.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await aeAr.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZAEMEA", "SM-A576BDBMMEA", "SM-A576BDBVMEA", "SM-A576BZAMMEA", "SM-S741BZVVMEA"]) save(`lib_sku_${code}.json`, await aeAr.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
