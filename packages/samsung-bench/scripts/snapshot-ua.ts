/** GET-only snapshot of the samsung.com/ua data behind tasks-ua/, through the same UaSamsungService the agent's tools run.
 * Writes ground-truth/raw-ua/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-ua.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { UaSamsungService } from "pi-durable-samsung/ua";

const DIR = new URL("../ground-truth/raw-ua/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const ua = new UaSamsungService();
// galaxy-s26's buy page also sells Galaxy S26+ and Galaxy S26 FE as model options.
// galaxy-fold8 is the current foldable: its buy page answers 200 and its SKUs carry prices.
// galaxy-z-flip8 is expected to fail: its buy page answers 404 (still listed in top_sitemap.xml), so it is not a family.
// galaxy-z-flip9 is expected to fail: the model is not sold in Ukraine (its buy page answers 404, no sitemap entry).
// galaxy-a17 has no family buy page (404); it is only reachable through per-SKU pages, which DO carry a schema.org Product offer.
// galaxy-s26-fe per-SKU pages carry a schema.org Product with an offer at the promotion price.
for (const f of ["galaxy-z-flip8", "galaxy-s26", "galaxy-s26-ultra", "galaxy-a57-5g", "galaxy-fold8", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await ua.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await ua.search(q);
const skuSearches: Record<string, unknown> = {};
for (const q of ["galaxy a17", "galaxy a57", "s26 fe"]) skuSearches[q] = await ua.searchSkuPages(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches, skuSearches });
for (const code of ["SM-A175FZKBEUC", "SM-A175FZAEEUC", "SM-A576BZADEUC", "SM-S741BZKDEUC"]) save(`lib_sku_${code}.json`, await ua.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
