/** GET-only snapshot of the samsung.com/ca data behind tasks-ca/, through the same CaSamsungService the agent's tools run.
 * Writes ground-truth/raw-ca/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-ca.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CaSamsungService } from "pi-durable-samsung/ca";

const DIR = new URL("../ground-truth/raw-ca/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const ca = new CaSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-s26-ultra", "galaxy-s26", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await ca.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "s26 ultra", "galaxy s26", "galaxy z flip9"]) searches[q] = await ca.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a57", "s26 fe"]) skuSearches[q] = await ca.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A576WDBAXAC", "SM-A576WDBFXAC"]) save(`lib_sku_${code}.json`, await ca.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
