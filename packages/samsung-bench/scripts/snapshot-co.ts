/** GET-only snapshot of the samsung.com/co data behind tasks-co/, through the same CoSamsungService the agent's tools run.
 * Writes ground-truth/raw-co/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-co.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CoSamsungService } from "pi-durable-samsung/co";

const DIR = new URL("../ground-truth/raw-co/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const co = new CoSamsungService();
// galaxy-z-flip8 and galaxy-z-flip9 are expected to fail: neither model is sold in Colombia (their buy pages answer 404,
// so they are not families either). galaxy-z-flip7 is the current Flip model on samsung.com/co.
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-z-flip7", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await co.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy s26", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9", "galaxy z flip7"]) searches[q] = await co.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await co.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
// SM-A175FZKHLTC is expected to fail: the A17 per-SKU pages are in no sitemap and not linked from the home page,
// so get_sku_page cannot reach them (unknown_sku). The A17 prices in tasks-co/ come from direct Toko GETs instead.
for (const code of ["SM-A576BDBFLTC", "SM-S741BLGPLTC", "SM-A175FZKHLTC"]) save(`lib_sku_${code}.json`, await co.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
