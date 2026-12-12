/** GET-only snapshot of the samsung.com/pe data behind tasks-pe/, through the same PeSamsungService the agent's tools run.
 * Writes ground-truth/raw-pe/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-pe.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PeSamsungService } from "pi-durable-samsung/pe";

const DIR = new URL("../ground-truth/raw-pe/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const pe = new PeSamsungService();
// galaxy-z-flip8 and galaxy-z-flip9 are expected to fail: neither model is sold in Peru (their buy pages answer 404,
// so they are not families either). galaxy-z-flip7 is the current Flip model on samsung.com/pe.
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-z-flip7", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await pe.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy s26", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9", "galaxy z flip7"]) searches[q] = await pe.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await pe.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
// SM-A576BDBNLTP is expected to fail: the A57 Navy 256 GB per-SKU page embeds no schema.org Product, so get_sku_page
// answers no_data even though Toko lists the code. The other codes are the per-SKU pages tasks-pe/ grades.
for (const code of ["SM-A576BZANLTP", "SM-A576BDBZLTP", "SM-A576BDBNLTP", "SM-A175FZKKLTP", "SM-S741BLGMLTP"]) save(`lib_sku_${code}.json`, await pe.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
