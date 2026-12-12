/** GET-only snapshot of the samsung.com/my data behind tasks-my/, through the same MySamsungService the agent's tools run.
 * Writes ground-truth/raw-my/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-my.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { MySamsungService } from "pi-durable-samsung/my";

const DIR = new URL("../ground-truth/raw-my/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const my = new MySamsungService();
// galaxy-a57: its buy page sits at /smartphones/galaxy-a57/buy/ and is listed in im-sitemap.xml, so search and getProduct find it.
// galaxy-z-flip9 is expected to fail: the model is not sold in Malaysia (its buy page answers 404, so it is not a family either).
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await my.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await my.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "galaxy s26 fe"]) skuSearches[q] = await my.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKJXME", "SM-A176BZBJXME", "SM-A576BDBSXME", "SM-A576BDBUXME", "SM-S741BZVCXME"]) save(`lib_sku_${code}.json`, await my.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
