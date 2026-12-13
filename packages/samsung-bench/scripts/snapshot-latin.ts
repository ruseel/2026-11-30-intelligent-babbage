/** Live snapshot of the shop.samsung.com/latin/ecu/ec data behind tasks-latin/, through the same LatinSamsungService the agent's tools run.
 * Writes ground-truth/raw-latin/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-latin.ts */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LatinSamsungService } from "pi-durable-samsung/latin";

const DIR = new URL("../ground-truth/raw-latin/", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });
const is403 = (v: unknown) => typeof v === "object" && v !== null && "error" in v && typeof (v as { error: { message?: string } }).error.message === "string" && (v as { error: { message: string } }).error.message.includes("403");
/** Akamai intermittently 403s this IP: a 403 capture must never overwrite an earlier good one. */
const save = (name: string, v: unknown) => {
  const p = join(DIR, name);
  if (is403(v) && existsSync(p)) return;
  writeFileSync(p, JSON.stringify(v, null, 1));
};
/** Merge lib_search.json with the earlier capture, keeping good entries a 403 run would otherwise erase. */
const saveSearch = (v: { fetchedAt: string; searches: Record<string, unknown>; tradeIns: Record<string, unknown> }) => {
  const p = join(DIR, "lib_search.json");
  if (existsSync(p)) {
    const prev = JSON.parse(readFileSync(p, "utf8")) as typeof v;
    for (const [k, x] of Object.entries(v.searches)) if (!is403(x) || is403(prev.searches[k])) prev.searches[k] = x;
    for (const [k, x] of Object.entries(v.tradeIns)) if (!is403(x) || is403(prev.tradeIns[k])) prev.tradeIns[k] = x;
    v = prev;
  }
  writeFileSync(p, JSON.stringify(v, null, 1));
};
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const latin = new LatinSamsungService();
// galaxy-s26-5g-512gb-ec is the base S26 512 GB; galaxy-s26-5g-512gb (no -ec) is the S26+ 512 GB.
// galaxy-z-flip9 is expected to fail: the model is not sold in Ecuador (catalogsearch finds no Flip9 phone, AEM /buy/ 404).
// galaxy-s26-fe and galaxy-a17 are likewise not sold in the Ecuador store.
// The S26/S26+/S26 Ultra/A57/A37 PDPs carry the Rapicart trade-in table (164 devices); the Flip8/Fold8/Fold8 Ultra/A27 PDPs carry none.
for (const f of ["galaxy-s26-5g-512gb-ec", "galaxy-s26-5g-512gb", "galaxy-s26-ultra-5g-512gb", "galaxy-z-flip8-256gb", "galaxy-a57-5g-12gb-256gb", "galaxy-z-flip9"]) save(`lib_${f}_product.json`, await latin.getProduct({ family: f }).catch(err));
const searches: Record<string, unknown> = {};
for (const q of ["galaxy s26", "galaxy s26 plus", "galaxy s26 ultra", "galaxy z flip8", "galaxy a57", "galaxy s26 fe", "galaxy a17", "galaxy z flip9"]) searches[q] = await latin.search(q).catch(err);
const tradeIns: Record<string, unknown> = {};
for (const [f, d] of [["galaxy-s26-ultra-5g-512gb", "Galaxy S24 Ultra 256 GB"], ["galaxy-s26-5g-512gb-ec", "Galaxy S23 256 GB"], ["galaxy-z-flip8-256gb", "Galaxy S24 Ultra 256 GB"]] as const) tradeIns[`${f} + ${d}`] = await latin.getTradeIn({ family: f, device: d }).catch(err);
saveSearch({ fetchedAt: new Date().toISOString(), searches, tradeIns });
for (const code of ["SM-S942BZKUGTO", "SM-S947BZKKGTO", "SM-S948BZKKGTO", "SM-F776BZKJGTO", "SM-A576BZAGGTO"]) save(`lib_sku_${code}.json`, await latin.getSkuPage(code).catch(err));
console.log("done", new Date().toISOString());
