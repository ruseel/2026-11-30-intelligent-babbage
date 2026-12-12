/** GET-only snapshot of the samsung.com/pk data behind tasks-pk/, through the same PkSamsungService the agent's tools run.
 * Writes ground-truth/raw-pk/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-pk.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PkSamsungService } from "pi-durable-samsung/pk";

const DIR = new URL("../ground-truth/raw-pk/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const pk = new PkSamsungService();
// galaxy-a57-5g: its buy page sits under /smartphones/galaxy-a/ and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-z-flip8 and galaxy-z-flip9 are expected to fail: neither model is sold in Pakistan (their buy pages answer 404,
// so they are not families either; the newest Flip sold is the Galaxy Z Flip6).
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await pk.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await pk.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await pk.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKGPKD", "SM-A576BDBVPKD", "SM-A576BLBPPKD", "SM-A176BZAGPKD", "SM-S741BZVGPKD"]) save(`lib_sku_${code}.json`, await pk.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
