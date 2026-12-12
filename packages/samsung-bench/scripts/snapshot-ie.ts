/** GET-only snapshot of the shop.samsung.com/ie data behind tasks-ie/, through the same IeSamsungService the agent's tools run.
 * Writes ground-truth/raw-ie/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-ie.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { IeSamsungService } from "pi-durable-samsung/ie";

const DIR = new URL("../ground-truth/raw-ie/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const ie = new IeSamsungService();
// galaxy-z-flip9 is expected to fail: the model is not sold in Ireland (its shop page answers 404, so it is not a family either).
for (const f of ["galaxy-z-flip8-mint-256gb", "galaxy-z-flip8-graphite-512gb", "galaxy-s26-black-256gb", "galaxy-s26-plus-black-256gb", "galaxy-s26-plus-black-512gb", "galaxy-s26-fe-pistachio-128-gb", "galaxy-s26-fe-blueberry-256-gb", "galaxy-a57-5g-awesome-navy-256-gb", "galaxy-a57-5g-awesome-grey-128-gb", "galaxy-a17-5g-black-128gb", "galaxy-a17-5g-blue-128gb", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await ie.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy s26", "galaxy s26 fe", "galaxy a57", "galaxy a17", "galaxy z flip9"]) searches[q] = await ie.search(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches });
console.log("done", new Date().toISOString());
