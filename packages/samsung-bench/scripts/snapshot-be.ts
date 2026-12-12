/** GET-only snapshot of the samsung.com/be data behind tasks-be/, through the same BeSamsungService the agent's tools run.
 * Writes ground-truth/raw-be/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-be.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BeSamsungService } from "pi-durable-samsung/be";

const DIR = new URL("../ground-truth/raw-be/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const be = new BeSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await be.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await be.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "s26 fe"]) skuSearches[q] = await be.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZAAEUB", "SM-A576BDBBEUB", "SM-A576BZADEUB", "SM-S741BZVGEUB"]) save(`lib_sku_${code}.json`, await be.getSkuPage(code).catch(err));
save("lib_trade-in_SM-F776BZKGEUB_all.json", await be.getTradeInDevices("SM-F776BZKGEUB", { limit: 400 }).catch(err));
console.log("done", new Date().toISOString());
