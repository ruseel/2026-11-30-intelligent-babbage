/** GET-only snapshot of the samsung.com/nl data behind tasks-nl/, through the same NlSamsungService the agent's tools run.
 * Writes ground-truth/raw-nl/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-nl.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { NlSamsungService } from "pi-durable-samsung/nl";

const DIR = new URL("../ground-truth/raw-nl/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const nl = new NlSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await nl.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await nl.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "s26 fe"]) skuSearches[q] = await nl.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZAAEUB", "SM-A576BDBBEUB", "SM-A576BZADEUB", "SM-S741BZVGEUB"]) save(`lib_sku_${code}.json`, await nl.getSkuPage(code).catch(err));
save("lib_trade-in_SM-F776BZKGEUB_all.json", await nl.getTradeInDevices("SM-F776BZKGEUB", { limit: 400 }).catch(err));
console.log("done", new Date().toISOString());
