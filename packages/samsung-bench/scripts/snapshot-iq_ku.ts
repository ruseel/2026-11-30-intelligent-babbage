/** GET-only snapshot of the samsung.com/iq_ku data behind tasks-iq_ku/, through the same IqKuSamsungService the agent's tools run.
 * Writes ground-truth/raw-iq_ku/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-iq_ku.ts
 * Since 2026-12-13 Akamai broadly 403s this VM's IP on samsung.com and api.shop.samsung.com, so the first
 * snapshot was generated offline by replaying the 2026-12-13 raw capture through the service (injected fetch,
 * clock pinned to the capture day); re-run this live once the block lifts. */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { IqKuSamsungService } from "pi-durable-samsung/iq_ku";

const DIR = new URL("../ground-truth/raw-iq_ku/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const iq = new IqKuSamsungService();
// galaxy-z-flip8 and galaxy-z-flip9 are expected to fail: neither model is sold in Iraq (their family and buy
// pages answer 404 and they have zero sitemap entries; the newest Flip with a buy page is the Galaxy Z Flip7).
// The S26 FE, A57 5G and A17 have no family buy page either; they appear only as per-SKU pages with no offer.
// The Toko store code is "iq_ku" itself: the service fetches v2/iq_ku/products.
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-z-flip7", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await iq.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await iq.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await iq.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-S741BZVVMEA", "SM-A176BZKGMEA"]) save(`lib_sku_${code}.json`, await iq.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
