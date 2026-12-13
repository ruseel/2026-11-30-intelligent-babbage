/** GET-only snapshot of the samsung.com/hu data behind tasks-hu/, through the same HuSamsungService the agent's tools run.
 * Writes ground-truth/raw-hu/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-hu.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { HuSamsungService } from "pi-durable-samsung/hu";

const DIR = new URL("../ground-truth/raw-hu/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const hu = new HuSamsungService();
// galaxy-s26's buy page also sells Galaxy S26+ and Galaxy S26 FE as model options.
// galaxy-a57-5g's buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-z-flip9 is expected to fail: the model is not sold in Hungary (its buy page answers 404, so it is not a family either).
// galaxy-a17 has no family buy page (404); it is only reachable through per-SKU pages, whose schema.org Product DOES carry an offer.
// galaxy-s26-fe per-SKU pages carry a schema.org Product with an offer, unlike KZ.
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await hu.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await hu.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "s26 fe"]) skuSearches[q] = await hu.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKAEUE", "SM-A176BZKDEUE", "SM-A176BZADEUE", "SM-A576BZADEUE", "SM-A576BDBHEUE", "SM-S741BZVDEUE"]) save(`lib_sku_${code}.json`, await hu.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
