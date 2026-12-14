/** GET-only snapshot of the samsung.com/sk data behind tasks-sk/, through the same SkSamsungService the agent's tools run.
 * Writes ground-truth/raw-sk/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-sk.ts
 * NOTE: on 2026-12-14 samsung.com answered Akamai 403 to this VM, so a live run will fail until that clears; the
 * tasks' ground truth comes from the preserved raw captures collected 2026-12-12 (see ground-truth/MANIFEST.md). */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { SkSamsungService } from "pi-durable-samsung/sk";

const DIR = new URL("../ground-truth/raw-sk/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const sk = new SkSamsungService();
// galaxy-s26's buy page also sells Galaxy S26+ and Galaxy S26 FE as model options.
// galaxy-a57-5g's buy page sits under /smartphones/galaxy-a/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-z-flip9 is expected to fail: the model is not sold in Slovakia (its buy pages answer 404, so it is not a family either).
// galaxy-a17 has no family buy page (404); it is only reachable through per-SKU pages.
// galaxy-a17-5g's family buy page (/smartphones/galaxy-a/galaxy-a17-5g/buy/) is expected to fail with 404.
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await sk.getProduct({ family: f }).catch(err));
save("lib_galaxy-a17-5g_product.json", await sk.getProduct({ family: "galaxy-a17-5g" }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy flip9"]) searches[q] = await sk.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "s26 fe"]) skuSearches[q] = await sk.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKAEUE", "SM-A175FZKBEUE", "SM-A576BDBDEUE", "SM-S741BZVGEUE"]) save(`lib_sku_${code}.json`, await sk.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
