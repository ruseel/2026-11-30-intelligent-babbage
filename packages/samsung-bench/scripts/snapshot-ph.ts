/** GET-only snapshot of the samsung.com/ph data behind tasks-ph/, through the same PhSamsungService the agent's tools run.
 * Writes ground-truth/raw-ph/ (Samsung content; the NL suite commits its raw-* dumps, so the PH suite does the same).
 *    node --experimental-strip-types scripts/snapshot-ph.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PhSamsungService } from "pi-durable-samsung/ph";

const DIR = new URL("../ground-truth/raw-ph/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const ph = new PhSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await ph.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await ph.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "s26 fe"]) skuSearches[q] = await ph.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKHPHL", "SM-A576BDBSPHL", "SM-S741BLGCPHL"]) save(`lib_sku_${code}.json`, await ph.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
