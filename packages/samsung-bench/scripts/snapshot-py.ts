/** Live snapshot of the shop.samsung.com/latin/py data behind tasks-py/, through the same PySamsungService the agent's tools run.
 * Writes ground-truth/raw-py/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-py.ts */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PySamsungService } from "pi-durable-samsung/py";

const DIR = new URL("../ground-truth/raw-py/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const is403 = (v: unknown) => typeof v === "object" && v !== null && "error" in v && typeof (v as { error: { message?: string } }).error.message === "string" && (v as { error: { message: string } }).error.message.includes("403");
/** Akamai intermittently 403s this IP: a 403 capture must never overwrite an earlier good one. */
const save = (name: string, v: unknown) => {
  const p = join(DIR, name);
  if (is403(v) && existsSync(p)) return;
  writeFileSync(p, JSON.stringify(v, null, 1));
};
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const py = new PySamsungService();
// The shop home page is the index (category pages are JS shells); galaxy-s26-5g-256gb-py is expected to fail:
// the S26 is not sold in Paraguay (PDP slug 404, not in the index). No trade-in table exists (trade-in_no).
for (const f of ["galaxy-s25-5g-256gb-py", "galaxy-s25-ultra-5g-256gb-py", "galaxy-z-flip7-5g-512gb-py", "galaxy-a56-5g-8gb-256gb-py", "galaxy-a36-5g-8gb-256gb", "galaxy-s26-5g-256gb-py"]) save(`lib_${f}_product.json`, await py.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy s25", "galaxy s25 ultra", "galaxy z flip7", "galaxy a56", "galaxy s26"]) searches[q] = await py.search(q).catch(err);
save("lib_search.json", { fetchedAt: new Date().toISOString(), searches });
for (const code of ["SM-S931BDBKLTY", "SM-S938BZBJLTY", "SM-F766BDBKLTY"]) save(`lib_sku_${code}.json`, await py.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
