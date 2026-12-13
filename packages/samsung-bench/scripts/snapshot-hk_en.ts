/** GET-only snapshot of the samsung.com/hk_en data behind tasks-hk_en/, through the same HkEnSamsungService the agent's tools run.
 * Writes ground-truth/raw-hk_en/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-hk_en.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { HkEnSamsungService } from "pi-durable-samsung/hk_en";

const DIR = new URL("../ground-truth/raw-hk_en/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const hk_en = new HkEnSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await hk_en.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await hk_en.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy s26 fe"]) skuSearches[q] = await hk_en.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A1760ZKBTGY"]) save(`lib_sku_${code}.json`, await hk_en.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
