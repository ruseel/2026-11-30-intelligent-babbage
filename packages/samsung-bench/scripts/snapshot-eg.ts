/** GET-only snapshot of the samsung.com/eg data behind tasks-eg/, through the same EgSamsungService the agent's tools run.
 * Writes ground-truth/raw-eg/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-eg.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { EgSamsungService } from "pi-durable-samsung/eg";

const DIR = new URL("../ground-truth/raw-eg/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const eg = new EgSamsungService();
// galaxy-a57-5g: its buy page sits under /smartphones/galaxy-a/ and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-z-flip8 and galaxy-z-flip9 are expected to fail: neither model is sold in Egypt (their buy pages answer 404,
// so they are not families either; the newest Flip with a buy page is the Galaxy Z Flip5, whose SKUs are all unpriced,
// and the Galaxy Z Flip6 is sold only from a per-SKU page, which carries no price).
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await eg.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await eg.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await eg.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKGMEA", "SM-A576BDBVMEA", "SM-A576BLBPMEA", "SM-A176BZAGMEA", "SM-S741BZVGEGY"]) save(`lib_sku_${code}.json`, await eg.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
