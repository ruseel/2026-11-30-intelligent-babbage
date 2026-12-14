/** GET-only snapshot of the samsung.com/nz data behind tasks-nz/, through the same NzSamsungService the agent's tools run.
 * Writes ground-truth/raw-nz/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-nz.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { NzSamsungService } from "pi-durable-samsung/nz";

const DIR = new URL("../ground-truth/raw-nz/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const nz = new NzSamsungService();
// galaxy-s26's buy page also sells Galaxy S26+ and Galaxy S26 FE as model options.
// galaxy-a57's buy page sits flat at /smartphones/galaxy-a57/buy/ (not under the galaxy-a series) and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-z-flip9 is expected to fail: the model is not sold in New Zealand (its buy page answers 404, so it is not a family either).
// galaxy-a17 has no family buy page (404); it is only reachable through per-SKU pages, whose schema.org offers carry prices in NZ.
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-a57", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await nz.getProduct({ family: f }).catch(err));
save("lib_galaxy-a17_product.json", await nz.getProduct({ family: "galaxy-a17" }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy flip9"]) searches[q] = await nz.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "s26 fe"]) skuSearches[q] = await nz.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKHXNZ", "SM-A176BZBHXNZ", "SM-A175FZKNXNZ", "SM-A175FLBNXNZ", "SM-A576BDBSXNZ", "SM-S741BZKBXNZ"]) save(`lib_sku_${code}.json`, await nz.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
