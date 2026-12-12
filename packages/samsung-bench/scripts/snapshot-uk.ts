/** GET-only snapshot of the samsung.com/uk data behind tasks-uk/, through the same UkSamsungService the agent's tools run.
 * Writes ground-truth/raw-uk/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-uk.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { UkSamsungService } from "pi-durable-samsung/uk";

const DIR = new URL("../ground-truth/raw-uk/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const uk = new UkSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-a57-5g", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await uk.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await uk.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "s26 fe"]) skuSearches[q] = await uk.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A176BZKAEUB"]) save(`lib_sku_${code}.json`, await uk.getSkuPage(code).catch(err));
save("lib_trade-in_SM-F776BZKGEUB_all.json", await uk.getTradeInDevices("SM-F776BZKGEUB", { limit: 400 }).catch(err));
console.log("done", new Date().toISOString());
