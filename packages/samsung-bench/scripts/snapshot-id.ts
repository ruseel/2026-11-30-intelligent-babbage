/** GET-only snapshot of the samsung.com/id data behind tasks-id/, through the same IdSamsungService the agent's tools run.
 * Writes ground-truth/raw-id/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-id.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { IdSamsungService } from "pi-durable-samsung/id";

const DIR = new URL("../ground-truth/raw-id/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const id = new IdSamsungService();
// galaxy-a57: its buy page sits under /smartphones/galaxy-a57/ and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-z-flip9 is expected to fail: the model is not sold in Indonesia (its buy page answers 404, so it is not a family either).
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await id.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await id.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "s26 fe"]) skuSearches[q] = await id.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZAJXID", "SM-A576BDBTXID", "SM-A576BZASXID", "SM-A576BZAQXID", "SM-S741BZVBXID"]) save(`lib_sku_${code}.json`, await id.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
