/** GET-only snapshot of the samsung.com/au data behind tasks-au/, through the same AuSamsungService the agent's tools run.
 * Writes ground-truth/raw-au/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-au.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { AuSamsungService } from "pi-durable-samsung/au";

const DIR = new URL("../ground-truth/raw-au/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const au = new AuSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await au.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await au.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy s26 fe"]) skuSearches[q] = await au.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKCATS"]) save(`lib_sku_${code}.json`, await au.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
