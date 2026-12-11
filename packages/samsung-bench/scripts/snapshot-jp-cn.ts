/** GET-only snapshot of the samsung.com/jp and samsung.com.cn data behind tasks-jp/ and tasks-cn/, through the same
 * JpSamsungService / CnSamsungService the agent's tools run. Writes ground-truth/raw-jp/ and raw-cn/ (Samsung content, not committed).
 *    node --experimental-strip-types scripts/snapshot-jp-cn.ts */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { JpSamsungService } from "pi-durable-samsung/jp";
import { CnSamsungService } from "pi-durable-samsung/cn";

const GT = new URL("../ground-truth/", import.meta.url).pathname;
const save = (dir: string, name: string, v: unknown) => {
  mkdirSync(join(GT, dir), { recursive: true });
  writeFileSync(join(GT, dir, name), JSON.stringify(v, null, 1));
};
const err = (e: { code?: string; message?: string; didYouMean?: unknown }) => ({ error: { code: e.code, message: e.message, didYouMean: e.didYouMean } });

const jp = new JpSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-s26-ultra", "galaxy-a57-5g", "galaxy-z-flip9"]) save("raw-jp", `lib_${f}_product.json`, await jp.getProduct({ family: f }).catch(err));
const jpSearches: Record<string, unknown> = {};
for (const q of ["ギャラクシー フリップ8", "S26 ウルトラ", "SM-A576", "galaxy z fold8"]) jpSearches[q] = await jp.search(q);
save("raw-jp", "lib_search.json", { fetchedAt: new Date().toISOString(), searches: jpSearches });
save("raw-jp", "lib_trade-in_SM-F776QLGASJP_all.json", await jp.getTradeInDevices("SM-F776QLGASJP", { limit: 300 }));

const cn = new CnSamsungService();
for (const f of ["galaxy-z-flip8", "galaxy-s26-ultra", "samsung-w26", "galaxy-z-flip9"]) save("raw-cn", `lib_${f}_product.json`, await cn.getProduct({ family: f }).catch(err));
const cnSearches: Record<string, unknown> = {};
for (const q of ["小折叠8", "盖乐世 S26 Ultra", "心系天下 W26"]) cnSearches[q] = await cn.search(q);
save("raw-cn", "lib_search.json", { fetchedAt: new Date().toISOString(), searches: cnSearches });
console.log("done", new Date().toISOString());
