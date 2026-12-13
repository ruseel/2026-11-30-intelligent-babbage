/** GET-only snapshot of the samsung.com/levant_ar data behind tasks-levant_ar/, through the same LevantArSamsungService the agent's tools run.
 * Writes ground-truth/raw-levant_ar/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-levant_ar.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LevantArSamsungService } from "pi-durable-samsung/levant_ar";

const DIR = new URL("../ground-truth/raw-levant_ar/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const lv = new LevantArSamsungService();
// galaxy-a57-5g: its buy page sits under /smartphones/galaxy-a/ and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-z-flip8 and galaxy-z-flip9 are expected to fail: neither model is sold in Jordan (their buy pages answer 404,
// so they are not families either; the newest Flip with a buy page is the Galaxy Z Flip7, whose SKUs are all unpriced).
// The Toko store code is "jo": the service fetches v2/jo/products, not v2/levant_ar/products.
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await lv.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await lv.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await lv.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKGMEA", "SM-A576BDBVMEA", "SM-A576BLBPMEA", "SM-S741BZVVMEA", "SM-S948BZVIMEA"]) save(`lib_sku_${code}.json`, await lv.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
