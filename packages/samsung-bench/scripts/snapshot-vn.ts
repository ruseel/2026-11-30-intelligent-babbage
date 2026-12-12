/** GET-only snapshot of the samsung.com/vn data behind tasks-vn/, through the same VnSamsungService the agent's tools run.
 * Writes ground-truth/raw-vn/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-vn.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { VnSamsungService } from "pi-durable-samsung/vn";

const DIR = new URL("../ground-truth/raw-vn/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const vn = new VnSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await vn.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await vn.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "s26 fe"]) skuSearches[q] = await vn.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
// A17 Gray 128 GB (page offer 5.189.000 ₫, outOfStock; no Toko entry) and A57 Navy 128 GB (promo 12.990.000 ₫, inStock).
for (const code of ["SM-A176BZAHXXV", "SM-A576BDBQXXV"]) save(`lib_sku_${code}.json`, await vn.getSkuPage(code).catch(err));
// S26 FE Pistachio 256 GB: its per-SKU page has no schema.org Product with a sku, so getSkuPage throws no_data; record that deliberately.
save("lib_sku_SM-S741BLGCXXV.json", await vn.getSkuPage("SM-S741BLGCXXV").catch(err));
console.log("done", new Date().toISOString());
