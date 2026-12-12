/** GET-only snapshot of the samsung.com/tw data behind tasks-tw/, through the same TwSamsungService the agent's tools run.
 * Writes ground-truth/raw-tw/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-tw.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { TwSamsungService } from "pi-durable-samsung/tw";

const DIR = new URL("../ground-truth/raw-tw/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const tw = new TwSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await tw.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await tw.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await tw.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A1760ZKCBRI", "SM-A576BDBTBRI"]) save(`lib_sku_${code}.json`, await tw.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
