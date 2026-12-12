/**
 * GET-only snapshot of the samsung.com/mx data behind tasks-mx/, through the same MxSamsungService the agent's tools run.
 * Writes ground-truth/raw-mx/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-mx.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { MxSamsungService } from "pi-durable-samsung/mx";

const DIR = new URL("../ground-truth/raw-mx/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const mx = new MxSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await mx.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy s26", "galaxy a17", "galaxy z flip9"]) searches[q] = await mx.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy s26 fe", "galaxy a57"]) skuSearches[q] = await mx.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKRLTM", "SM-A576BZAJLTM", "SM-S741BLGMLTM"]) save(`lib_sku_${code}.json`, await mx.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
