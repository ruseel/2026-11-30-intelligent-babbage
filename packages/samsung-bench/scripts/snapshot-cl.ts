/** GET-only snapshot of the samsung.com/cl data behind tasks-cl/, through the same ClSamsungService the agent's tools run.
 * Writes ground-truth/raw-cl/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-cl.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ClSamsungService } from "pi-durable-samsung/cl";

const DIR = new URL("../ground-truth/raw-cl/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const cl = new ClSamsungService();
// galaxy-z-flip8 and galaxy-z-flip9 are expected to fail: neither model is sold in Chile (their buy pages answer 404,
// so they are not families either). galaxy-z-flip7 is the current Flip model on samsung.com/cl.
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-z-flip7", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await cl.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy s26", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9", "galaxy z flip7"]) searches[q] = await cl.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await cl.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
// The A57/A17 per-SKU pages are listed in im-sitemap.xml, so getSkuPage is expected to reach them (unlike CO's A17).
for (const code of ["SM-A576BDBFLTL", "SM-S741BLGPLTL", "SM-A176BZKQLTL"]) save(`lib_sku_${code}.json`, await cl.getSkuPage(code).catch(err));
// The A57 per-SKU pages carry no schema.org Product, so getSkuPage answers no_data for them and the A17 128 GB
// price was not snapshotted above: fetch the Toko SIMPLE_INFO entries for those codes directly (GET only).
// SM-A176BZAQLTL (A17 5G Gray 256 GB) is expected to answer a skeleton entry with no price: that code has no
// per-SKU page and no online price.
for (const code of ["SM-A576BDBFLTL", "SM-A576BDBELTL", "SM-A176BZKOLTL", "SM-A176BZAQLTL"]) {
  const r = await fetch(`https://api.shop.samsung.com/tokocommercewebservices/v2/cl/products?productCodes=${code}&fields=SIMPLE_INFO`, { headers: { "Accept-Language": "es-CL,es;q=0.9" } });
  save(`lib_toko_${code}.json`, await r.json());
}
console.log("done", new Date().toISOString());
