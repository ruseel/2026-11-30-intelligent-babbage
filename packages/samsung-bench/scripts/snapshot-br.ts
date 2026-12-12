/** GET-only snapshot of the shop.samsung.com/br data behind tasks-br/, through the same BrSamsungService the agent's tools run.
 * Writes ground-truth/raw-br/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-br.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BrSamsungService } from "pi-durable-samsung/br";

const DIR = new URL("../ground-truth/raw-br/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const save = (name: string, v: unknown) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const br = new BrSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-z-flip8-512gb", "galaxy-s26", "galaxy-s26-512gb", "galaxy-s26-fe", "galaxy-s26-fe-256gb", "galaxy-a57", "galaxy-a57-256gb", "galaxy-a17-5g", "galaxy-a17-5g-256gb", "galaxy-a17", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await br.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9", "SM-F776BZKXZTO"]) searches[q] = await br.search(q);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches });
console.log("done", new Date().toISOString());
