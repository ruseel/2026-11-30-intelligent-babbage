/** GET-only snapshot of the samsung.com/ca_fr data behind tasks-ca_fr/, through the same CaFrSamsungService the agent's tools run.
 * Writes ground-truth/raw-ca_fr/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-ca_fr.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CaFrSamsungService } from "pi-durable-samsung/ca_fr";

const DIR = new URL("../ground-truth/raw-ca_fr/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const caFr = new CaFrSamsungService();
// galaxy-a57-5g: no family buy page (404 in both locales); it is only reachable through per-SKU pages.
// galaxy-z-flip9 is expected to fail: the model is not sold in Canada (its buy page answers 404, so it is not a family either).
for (const f of ["galaxy-z-flip8", "galaxy-s26-ultra", "galaxy-s26", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await caFr.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "s26 ultra", "galaxy s26", "galaxy z flip9"]) searches[q] = await caFr.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a57", "galaxy a17", "s26 fe"]) skuSearches[q] = await caFr.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A576WDBAXAC", "SM-A576WDBFXAC", "SM-A176WZKAXAC"]) save(`lib_sku_${code}.json`, await caFr.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
