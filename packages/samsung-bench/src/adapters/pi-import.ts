/** Load the samsung library (the workspace package, or another checkout via PI_SAMSUNG_DIR). */
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as defaultLib from "pi-durable-samsung";
import * as defaultJp from "pi-durable-samsung/jp";
import * as defaultCn from "pi-durable-samsung/cn";
import * as defaultCa from "pi-durable-samsung/ca";
import * as defaultCaFr from "pi-durable-samsung/ca_fr";
import * as defaultDe from "pi-durable-samsung/de";
import * as defaultFr from "pi-durable-samsung/fr";
import * as defaultIl from "pi-durable-samsung/il";
import * as defaultIn from "pi-durable-samsung/in";
import * as defaultIt from "pi-durable-samsung/it";
import * as defaultEs from "pi-durable-samsung/es";
import * as defaultAu from "pi-durable-samsung/au";
import * as defaultTr from "pi-durable-samsung/tr";
import * as defaultSa from "pi-durable-samsung/sa";
import * as defaultSaEn from "pi-durable-samsung/sa_en";
import * as defaultMx from "pi-durable-samsung/mx";
import * as defaultCh from "pi-durable-samsung/ch";
import * as defaultChFr from "pi-durable-samsung/ch_fr";
import * as defaultAe from "pi-durable-samsung/ae";
import * as defaultAeAr from "pi-durable-samsung/ae_ar";
import * as defaultNo from "pi-durable-samsung/no";
import * as defaultSg from "pi-durable-samsung/sg";
import * as defaultUk from "pi-durable-samsung/uk";
import * as defaultBr from "pi-durable-samsung/br";
import * as defaultId from "pi-durable-samsung/id";
import * as defaultNl from "pi-durable-samsung/nl";
import * as defaultPl from "pi-durable-samsung/pl";
import * as defaultBe from "pi-durable-samsung/be";
import * as defaultBeFr from "pi-durable-samsung/be_fr";
import * as defaultSe from "pi-durable-samsung/se";
import * as defaultIe from "pi-durable-samsung/ie";
import * as defaultAt from "pi-durable-samsung/at";
import * as defaultPh from "pi-durable-samsung/ph";
import * as defaultVn from "pi-durable-samsung/vn";
import * as defaultMy from "pi-durable-samsung/my";
import * as defaultHk from "pi-durable-samsung/hk";
import * as defaultHkEn from "pi-durable-samsung/hk_en";
import * as defaultZa from "pi-durable-samsung/za";
import * as defaultRo from "pi-durable-samsung/ro";
import * as defaultPk from "pi-durable-samsung/pk";
import * as defaultTh from "pi-durable-samsung/th";
import * as defaultCo from "pi-durable-samsung/co";
import * as defaultTw from "pi-durable-samsung/tw";
import * as defaultAr from "pi-durable-samsung/ar";
import * as defaultDk from "pi-durable-samsung/dk";
import * as defaultFi from "pi-durable-samsung/fi";
import * as defaultCz from "pi-durable-samsung/cz";
import * as defaultPe from "pi-durable-samsung/pe";
import * as defaultNAfrica from "pi-durable-samsung/n_africa";
import * as defaultEg from "pi-durable-samsung/eg";
import * as defaultCl from "pi-durable-samsung/cl";
import * as defaultPt from "pi-durable-samsung/pt";
import * as defaultKz from "pi-durable-samsung/kz";
import * as defaultHr from "pi-durable-samsung/hr";
import * as defaultLt from "pi-durable-samsung/lt";
import * as defaultLevantAr from "pi-durable-samsung/levant_ar";
import * as defaultGr from "pi-durable-samsung/gr";
import * as defaultHu from "pi-durable-samsung/hu";
import * as defaultUa from "pi-durable-samsung/ua";
import * as defaultLatin from "pi-durable-samsung/latin";
import * as defaultSi from "pi-durable-samsung/si";
import * as defaultLevant from "pi-durable-samsung/levant";
import * as defaultLv from "pi-durable-samsung/lv";
import * as defaultEe from "pi-durable-samsung/ee";
import * as defaultIqAr from "pi-durable-samsung/iq_ar";
import * as defaultIqKu from "pi-durable-samsung/iq_ku";
import * as defaultNz from "pi-durable-samsung/nz";
import * as defaultSk from "pi-durable-samsung/sk";
import * as defaultBg from "pi-durable-samsung/bg";
import * as defaultPy from "pi-durable-samsung/py";
import { createHttpCache } from "pi-durable-samsung/http-cache";

export type SamsungLib = typeof defaultLib;
export type JpSamsungLib = typeof defaultJp;
export type CnSamsungLib = typeof defaultCn;
export type CaSamsungLib = typeof defaultCa;
export type CaFrSamsungLib = typeof defaultCaFr;
export type DeSamsungLib = typeof defaultDe;
export type FrSamsungLib = typeof defaultFr;
export type IlSamsungLib = typeof defaultIl;
export type InSamsungLib = typeof defaultIn;
export type ItSamsungLib = typeof defaultIt;
export type EsSamsungLib = typeof defaultEs;
export type AuSamsungLib = typeof defaultAu;
export type TrSamsungLib = typeof defaultTr;
export type SaSamsungLib = typeof defaultSa;
export type SaEnSamsungLib = typeof defaultSaEn;
export type MxSamsungLib = typeof defaultMx;
export type ChSamsungLib = typeof defaultCh;
export type ChFrSamsungLib = typeof defaultChFr;
export type AeSamsungLib = typeof defaultAe;
export type AeArSamsungLib = typeof defaultAeAr;
export type NoSamsungLib = typeof defaultNo;
export type SgSamsungLib = typeof defaultSg;
export type UkSamsungLib = typeof defaultUk;
export type BrSamsungLib = typeof defaultBr;
export type IdSamsungLib = typeof defaultId;
export type PhSamsungLib = typeof defaultPh;
export type NlSamsungLib = typeof defaultNl;
export type PlSamsungLib = typeof defaultPl;
export type BeSamsungLib = typeof defaultBe;
export type BeFrSamsungLib = typeof defaultBeFr;
export type SeSamsungLib = typeof defaultSe;
export type IeSamsungLib = typeof defaultIe;
export type AtSamsungLib = typeof defaultAt;
export type VnSamsungLib = typeof defaultVn;
export type MySamsungLib = typeof defaultMy;
export type HkSamsungLib = typeof defaultHk;
export type HkEnSamsungLib = typeof defaultHkEn;
export type ZaSamsungLib = typeof defaultZa;
export type RoSamsungLib = typeof defaultRo;
export type PkSamsungLib = typeof defaultPk;
export type ThSamsungLib = typeof defaultTh;
export type CoSamsungLib = typeof defaultCo;
export type TwSamsungLib = typeof defaultTw;
export type ArSamsungLib = typeof defaultAr;
export type DkSamsungLib = typeof defaultDk;
export type FiSamsungLib = typeof defaultFi;
export type CzSamsungLib = typeof defaultCz;
type PeSamsungLib = typeof defaultPe;
export type NAfricaSamsungLib = typeof defaultNAfrica;
export type EgSamsungLib = typeof defaultEg;
export type ClSamsungLib = typeof defaultCl;
export type PtSamsungLib = typeof defaultPt;
export type KzSamsungLib = typeof defaultKz;
export type HrSamsungLib = typeof defaultHr;
export type LtSamsungLib = typeof defaultLt;
export type LevantArSamsungLib = typeof defaultLevantAr;
export type GrSamsungLib = typeof defaultGr;
export type HuSamsungLib = typeof defaultHu;
export type UaSamsungLib = typeof defaultUa;
export type LatinSamsungLib = typeof defaultLatin;
export type SiSamsungLib = typeof defaultSi;
export type LevantSamsungLib = typeof defaultLevant;
export type LvSamsungLib = typeof defaultLv;
export type EeSamsungLib = typeof defaultEe;
export type IqArSamsungLib = typeof defaultIqAr;
export type IqKuSamsungLib = typeof defaultIqKu;
export type NzSamsungLib = typeof defaultNz;
export type SkSamsungLib = typeof defaultSk;
export type BgSamsungLib = typeof defaultBg;
export type PySamsungLib = typeof defaultPy;
export type SamsungHttpCache = { createHttpCache: typeof createHttpCache };

const HERE = dirname(fileURLToPath(import.meta.url));

/** Checkout used when PI_SAMSUNG_DIR is set; otherwise the workspace package path (tests use it for fixtures). */
export const PI_DIR = process.env.PI_SAMSUNG_DIR ?? resolve(HERE, "..", "..", "..", "pi-durable-samsung");

export async function importSamsungLib(): Promise<SamsungLib> {
  if (!process.env.PI_SAMSUNG_DIR) return defaultLib;
  const p = join(process.env.PI_SAMSUNG_DIR, "src", "index.ts");
  if (!existsSync(p)) throw new Error(`pi-durable-samsung not found at ${p} (set PI_SAMSUNG_DIR)`);
  return import(pathToFileURL(p).href) as Promise<SamsungLib>;
}

/** The JP, CN, CA, DE, FR, IN, IT, MX, ES, AU, TR, CH, SA, UK, BR, ID, NL or PL market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, AU, TR, UK, BR, NL or BE market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, AU, TR, UK, BR or SE market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, AU, TR, UK, BR or IE market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IL, IN, IT, AU, TR, UK or BR market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, AU, TR, AE, UK or BR market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, AU, TR, UK, BR, NL or AT market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, AU, TR, NO, UK or BR market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, AU, TR, SG, UK or BR market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, AU, TR, UK, BR, NL or PH market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, AU, TR, UK, BR, NL or VN market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, ES, AU, TR, SA, UK, BR, ID, NL or MY market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, ES, AU, TR, SA, UK, BR, ID, NL or HK market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, ES, AU, TR, SA, UK, BR, ID, NL or ZA market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, ES, AU, TR, SA, UK, BR, ID, NL or RO market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, ES, AU, TR, SA, UK, BR, ID, NL or PK market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, ES, AU, TR, SA, UK, BR, ID, NL or TH market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, ES, AU, TR, SA, UK, BR, ID, NL or CO market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, ES, AU, TR, SA, UK, BR, ID, NL or TW market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, ES, AU, TR, SA, UK, BR, ID, NL or AR market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, ES, AU, TR, SA, UK, BR, ID, NL or DK market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
    /** The JP, CN, CA, DE, FR, IN, IT, ES, AU, TR, SA, UK, BR, ID, NL or FI market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
    /** The JP, CN, CA, DE, FR, IN, IT, ES, AU, TR, SA, UK, BR, ID, NL or CZ market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, ES, AU, TR, SA, UK, BR, ID, NL, PK or PE market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, ES, AU, TR, SA, UK, BR, ID, NL or CL market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, ES, AU, TR, SA, UK, BR, ID, NL or PT market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
/** The JP, CN, CA, DE, FR, IN, IT, ES, AU, TR, SA, UK, BR, ID, NL, KZ, LT, LV, EE or NZ market module (src/markets/<site>/) of the workspace package, or of PI_SAMSUNG_DIR when set. */
export async function importMarketLib(site: "jp"): Promise<JpSamsungLib>;
export async function importMarketLib(site: "cn"): Promise<CnSamsungLib>;
export async function importMarketLib(site: "ca"): Promise<CaSamsungLib>;
export async function importMarketLib(site: "ca_fr"): Promise<CaFrSamsungLib>;
export async function importMarketLib(site: "de"): Promise<DeSamsungLib>;
export async function importMarketLib(site: "fr"): Promise<FrSamsungLib>;
export async function importMarketLib(site: "il"): Promise<IlSamsungLib>;
export async function importMarketLib(site: "in"): Promise<InSamsungLib>;
export async function importMarketLib(site: "it"): Promise<ItSamsungLib>;
export async function importMarketLib(site: "mx"): Promise<MxSamsungLib>;
export async function importMarketLib(site: "es"): Promise<EsSamsungLib>;
export async function importMarketLib(site: "au"): Promise<AuSamsungLib>;
export async function importMarketLib(site: "tr"): Promise<TrSamsungLib>;
export async function importMarketLib(site: "ch"): Promise<ChSamsungLib>;
export async function importMarketLib(site: "ch_fr"): Promise<ChFrSamsungLib>;
export async function importMarketLib(site: "sa"): Promise<SaSamsungLib>;
export async function importMarketLib(site: "sa_en"): Promise<SaEnSamsungLib>;
export async function importMarketLib(site: "uk"): Promise<UkSamsungLib>;
export async function importMarketLib(site: "br"): Promise<BrSamsungLib>;
export async function importMarketLib(site: "pl"): Promise<PlSamsungLib>;
export async function importMarketLib(site: "id"): Promise<IdSamsungLib>;
export async function importMarketLib(site: "nl"): Promise<NlSamsungLib>;
export async function importMarketLib(site: "be"): Promise<BeSamsungLib>;
export async function importMarketLib(site: "be_fr"): Promise<BeFrSamsungLib>;
export async function importMarketLib(site: "se"): Promise<SeSamsungLib>;
export async function importMarketLib(site: "ie"): Promise<IeSamsungLib>;
export async function importMarketLib(site: "il"): Promise<IlSamsungLib>;
export async function importMarketLib(site: "ae"): Promise<AeSamsungLib>;
export async function importMarketLib(site: "ae_ar"): Promise<AeArSamsungLib>;
export async function importMarketLib(site: "at"): Promise<AtSamsungLib>;
export async function importMarketLib(site: "no"): Promise<NoSamsungLib>;
export async function importMarketLib(site: "sg"): Promise<SgSamsungLib>;
export async function importMarketLib(site: "ph"): Promise<PhSamsungLib>;
export async function importMarketLib(site: "vn"): Promise<VnSamsungLib>;
export async function importMarketLib(site: "my"): Promise<MySamsungLib>;
export async function importMarketLib(site: "hk"): Promise<HkSamsungLib>;
export async function importMarketLib(site: "hk_en"): Promise<HkEnSamsungLib>;
export async function importMarketLib(site: "za"): Promise<ZaSamsungLib>;
export async function importMarketLib(site: "ro"): Promise<RoSamsungLib>;
export async function importMarketLib(site: "pk"): Promise<PkSamsungLib>;
export async function importMarketLib(site: "th"): Promise<ThSamsungLib>;
export async function importMarketLib(site: "co"): Promise<CoSamsungLib>;
export async function importMarketLib(site: "tw"): Promise<TwSamsungLib>;
export async function importMarketLib(site: "ar"): Promise<ArSamsungLib>;
export async function importMarketLib(site: "dk"): Promise<DkSamsungLib>;
export async function importMarketLib(site: "fi"): Promise<FiSamsungLib>;
export async function importMarketLib(site: "cz"): Promise<CzSamsungLib>;
export async function importMarketLib(site: "pe"): Promise<PeSamsungLib>;
export async function importMarketLib(site: "n_africa"): Promise<NAfricaSamsungLib>;
export async function importMarketLib(site: "eg"): Promise<EgSamsungLib>;
export async function importMarketLib(site: "cl"): Promise<ClSamsungLib>;
export async function importMarketLib(site: "pt"): Promise<PtSamsungLib>;
export async function importMarketLib(site: "kz"): Promise<KzSamsungLib>;
export async function importMarketLib(site: "hr"): Promise<HrSamsungLib>;
export async function importMarketLib(site: "lt"): Promise<LtSamsungLib>;
export async function importMarketLib(site: "levant_ar"): Promise<LevantArSamsungLib>;
export async function importMarketLib(site: "gr"): Promise<GrSamsungLib>;
export async function importMarketLib(site: "hu"): Promise<HuSamsungLib>;
export async function importMarketLib(site: "ua"): Promise<UaSamsungLib>;
export async function importMarketLib(site: "latin"): Promise<LatinSamsungLib>;
export async function importMarketLib(site: "si"): Promise<SiSamsungLib>;
export async function importMarketLib(site: "levant"): Promise<LevantSamsungLib>;
export async function importMarketLib(site: "lv"): Promise<LvSamsungLib>;
export async function importMarketLib(site: "ee"): Promise<EeSamsungLib>;
export async function importMarketLib(site: "iq_ar"): Promise<IqArSamsungLib>;
export async function importMarketLib(site: "iq_ku"): Promise<IqKuSamsungLib>;
export async function importMarketLib(site: "nz"): Promise<NzSamsungLib>;
export async function importMarketLib(site: "sk"): Promise<SkSamsungLib>;
export async function importMarketLib(site: "bg"): Promise<BgSamsungLib>;
export async function importMarketLib(site: "py"): Promise<PySamsungLib>;
export async function importMarketLib(site: "jp" | "cn" | "ca" | "ca_fr" | "de" | "fr" | "il" | "in" | "it" | "mx" | "es" | "au" | "tr" | "ch" | "ch_fr" | "sa" | "sa_en" | "uk" | "br" | "id" | "nl" | "pl" | "be" | "be_fr" | "se" | "ie" | "ae" | "ae_ar" | "at" | "no" | "sg" | "ph" | "vn" | "my" | "hk" | "hk_en" | "za" | "ro" | "pk" | "th" | "co" | "tw" | "ar" | "dk" | "fi" | "cz" | "pe" | "n_africa" | "eg" | "cl" | "pt" | "kz" | "hr" | "lt" | "levant_ar" | "gr" | "hu" | "ua" | "latin" | "si" | "levant" | "lv" | "ee" | "iq_ar" | "iq_ku" | "nz" | "sk" | "bg" | "py"): Promise<JpSamsungLib | CnSamsungLib | CaSamsungLib | CaFrSamsungLib | DeSamsungLib | FrSamsungLib | IlSamsungLib | InSamsungLib | ItSamsungLib | MxSamsungLib | EsSamsungLib | AuSamsungLib | TrSamsungLib | ChSamsungLib | ChFrSamsungLib | SaSamsungLib | SaEnSamsungLib | UkSamsungLib | BrSamsungLib | IdSamsungLib | NlSamsungLib | PlSamsungLib | BeSamsungLib | BeFrSamsungLib | SeSamsungLib | IeSamsungLib | AeSamsungLib | AeArSamsungLib | AtSamsungLib | NoSamsungLib | SgSamsungLib | PhSamsungLib | VnSamsungLib | MySamsungLib | HkSamsungLib | HkEnSamsungLib | ZaSamsungLib | RoSamsungLib | PkSamsungLib | ThSamsungLib | CoSamsungLib | TwSamsungLib | ArSamsungLib | DkSamsungLib | FiSamsungLib | CzSamsungLib | PeSamsungLib | NAfricaSamsungLib | EgSamsungLib | ClSamsungLib | PtSamsungLib | KzSamsungLib | HrSamsungLib | LtSamsungLib | LevantArSamsungLib | GrSamsungLib | HuSamsungLib | UaSamsungLib | LatinSamsungLib | SiSamsungLib | LevantSamsungLib | LvSamsungLib | EeSamsungLib | IqArSamsungLib | IqKuSamsungLib | NzSamsungLib | SkSamsungLib | BgSamsungLib | PySamsungLib> {
  if (!process.env.PI_SAMSUNG_DIR) return { jp: defaultJp, cn: defaultCn, ca: defaultCa, ca_fr: defaultCaFr, de: defaultDe, fr: defaultFr, il: defaultIl, in: defaultIn, it: defaultIt, mx: defaultMx, es: defaultEs, au: defaultAu, tr: defaultTr, ch: defaultCh, ch_fr: defaultChFr, sa: defaultSa, sa_en: defaultSaEn, uk: defaultUk, br: defaultBr, id: defaultId, nl: defaultNl, pl: defaultPl, be: defaultBe, be_fr: defaultBeFr, se: defaultSe, ie: defaultIe, ae: defaultAe, ae_ar: defaultAeAr, at: defaultAt, no: defaultNo, sg: defaultSg, ph: defaultPh, vn: defaultVn, my: defaultMy, hk: defaultHk, hk_en: defaultHkEn, za: defaultZa, ro: defaultRo, pk: defaultPk, th: defaultTh, co: defaultCo, tw: defaultTw, ar: defaultAr, dk: defaultDk, fi: defaultFi, cz: defaultCz, pe: defaultPe, n_africa: defaultNAfrica, eg: defaultEg, cl: defaultCl, pt: defaultPt, kz: defaultKz, hr: defaultHr, lt: defaultLt, levant_ar: defaultLevantAr, gr: defaultGr, hu: defaultHu, ua: defaultUa, latin: defaultLatin, si: defaultSi, levant: defaultLevant, lv: defaultLv, ee: defaultEe, iq_ar: defaultIqAr, iq_ku: defaultIqKu, nz: defaultNz, sk: defaultSk, bg: defaultBg, py: defaultPy }[site];
  const p = join(process.env.PI_SAMSUNG_DIR, "src", "markets", site, "index.ts");
  if (!existsSync(p)) throw new Error(`${site} market not found at ${p} (that checkout predates the ${site} market)`);
  return import(pathToFileURL(p).href);
}

/** Node-only undici HTTP cache from the library. An older override checkout may not have it: callers fall back to plain fetch. */
export async function importSamsungHttpCache(): Promise<SamsungHttpCache | undefined> {
  if (!process.env.PI_SAMSUNG_DIR) return { createHttpCache };
  // src/core/ since the core split; older checkouts keep it in src/api/.
  const p = ["core", "api"].map((d) => join(process.env.PI_SAMSUNG_DIR!, "src", d, "http-cache.ts")).find((f) => existsSync(f));
  if (!p) return undefined;
  return import(pathToFileURL(p).href) as Promise<SamsungHttpCache>;
}

/** A process-wide cached `fetch` for samsung.com. `SAMSUNG_HTTP_CACHE` is a SQLite path; `SAMSUNG_HTTP_CACHE_TTL` is seconds (default 86400). */
export async function samsungHttpFetch(): Promise<typeof fetch | undefined> {
  const mod = await importSamsungHttpCache();
  if (typeof mod?.createHttpCache !== "function") return undefined;
  const path = process.env.SAMSUNG_HTTP_CACHE;
  const ttl = process.env.SAMSUNG_HTTP_CACHE_TTL;
  const cache = mod.createHttpCache({
    ...(path ? { path } : {}),
    ...(ttl !== undefined && Number.isFinite(Number(ttl)) && Number(ttl) >= 0 ? { ttlSeconds: Number(ttl) } : {}),
  });
  return cache.fetch;
}
