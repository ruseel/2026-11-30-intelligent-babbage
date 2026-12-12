/** GET-only snapshot of the samsung.com/n_africa data behind tasks-n_africa/, through the same NAfricaSamsungService the agent's tools run.
 * Writes ground-truth/raw-n_africa/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-n_africa.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { NAfricaSamsungService } from "pi-durable-samsung/n_africa";

const DIR = new URL("../ground-truth/raw-n_africa/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const n_africa = new NAfricaSamsungService();
// galaxy-a57-5g: its buy page sits under /smartphones/galaxy-a/ and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-z-flip8 and galaxy-z-flip9 are expected to fail: neither model is sold on the North Africa storefront (their buy pages answer 404, so they are not families either).
// galaxy-s25: the trade-in task's bonus headline is tied to buying a Galaxy S25 series phone.
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-a57-5g", "galaxy-s25", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await n_africa.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy s26 plus", "galaxy a17", "galaxy z flip9"]) searches[q] = await n_africa.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await n_africa.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKEMWD", "SM-A576BDBPMWD", "SM-S741BLGVMWD"]) save(`lib_sku_${code}.json`, await n_africa.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
