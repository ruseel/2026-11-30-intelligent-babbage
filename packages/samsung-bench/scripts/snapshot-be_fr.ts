/** GET-only snapshot of the samsung.com/be_fr data behind tasks-be_fr/, through the same BeFrSamsungService the agent's tools run.
 * Writes ground-truth/raw-be_fr/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-be_fr.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BeFrSamsungService } from "pi-durable-samsung/be_fr";

const DIR = new URL("../ground-truth/raw-be_fr/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const be_fr = new BeFrSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await be_fr.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await be_fr.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "s26 fe"]) skuSearches[q] = await be_fr.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZAAEUB", "SM-A576BDBBEUB", "SM-A576BZADEUB", "SM-S741BZVGEUB"]) save(`lib_sku_${code}.json`, await be_fr.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
