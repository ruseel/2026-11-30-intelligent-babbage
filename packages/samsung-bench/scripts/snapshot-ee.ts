/** GET-only snapshot of the samsung.com/ee data behind tasks-ee/, through the same EeSamsungService the agent's tools run.
 * Writes ground-truth/raw-ee/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-ee.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { EeSamsungService } from "pi-durable-samsung/ee";

const DIR = new URL("../ground-truth/raw-ee/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const ee = new EeSamsungService();
// galaxy-s26's buy page also sells Galaxy S26+ and Galaxy S26 FE as model options.
// galaxy-a57-5g's buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-flip9 is expected to fail: the model is not sold in Estonia (its buy pages answer 404, so it is not a family either).
// galaxy-a17 has no family buy page (404); it is only reachable through per-SKU pages.
// galaxy-a17-5g's family buy page (/smartphones/galaxy-a/galaxy-a17-5g/buy/) is expected to fail with 404.
for (const f of ["galaxy-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-a57-5g", "galaxy-flip9"]) save(`lib_${f}_product.json`, await ee.getProduct({ family: f }).catch(err));
save("lib_galaxy-a17-5g_product.json", await ee.getProduct({ family: "galaxy-a17-5g" }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy flip9"]) searches[q] = await ee.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "s26 fe"]) skuSearches[q] = await ee.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKAEUE", "SM-A175FZKBEUE", "SM-A576BZADEUE", "SM-A576BLBDEUE", "SM-S741BZVDEUE"]) save(`lib_sku_${code}.json`, await ee.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
