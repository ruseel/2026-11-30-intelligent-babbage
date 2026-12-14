/** GET-only snapshot of the samsung.com/iq_ar data behind tasks-iq_ar/, through the same IqArSamsungService the agent's tools run.
 * Writes ground-truth/raw-iq_ar/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-iq_ar.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { IqArSamsungService } from "pi-durable-samsung/iq_ar";

const DIR = new URL("../ground-truth/raw-iq_ar/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const iq = new IqArSamsungService();
// galaxy-z-flip7: the newest Flip with a priced buy page in Iraq. galaxy-z-flip8 and galaxy-z-flip9 are expected
// to fail: neither model is sold in Iraq (their buy pages answer 404, so they are not families either).
// galaxy-a57-5g has no family buy page (404): getProduct is expected to fail with the per-SKU pages as the
// didYouMean note. The Toko store code is "iq_ar": the service fetches v2/iq_ar/products.
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-z-flip7", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await iq.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await iq.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await iq.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKGMEA", "SM-A576BZAPMEA", "SM-S741BZVVMEA", "SM-S942BZDOMEA", "SM-S948BZVOMEA"]) save(`lib_sku_${code}.json`, await iq.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
