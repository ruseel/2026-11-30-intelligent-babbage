/**
 * The real agent: a pi-durable Harness with the codemode extension (QuickJS sandbox) and pi-durable-samsung's
 * Samsung extension, driven by a real model. One fresh in-memory harness per question.
 *
 *   PI_PROVIDER=openai PI_MODEL_ID=<model id> OPENAI_API_KEY=... bun run bench -- --adapter pi-durable
 *   PI_PROVIDER=faux  (offline wiring check: the model just replies PI_FAUX_TEXT, no tools; with PI_FAUX_CODE=<codemode script> it
 *                      first runs that script against live samsung.com, a model-free way to profile the samsung side)
 *
 *   Default (no PI_PROVIDER): Fireworks DeepSeek V4.1 Flash, PI_MODEL_ID=accounts/fireworks/models/deepseek-v4p1-flash-1017,
 *     PI_BASE_URL=https://api.fireworks.ai/inference/v1, PI_API_KEY_ENV=FIREWORKS_API_KEY.
 *   PI_PROVIDER=upstage PI_MODEL_ID=<id> still talks to https://api.upstage.ai/v1 (UPSTAGE_API_KEY).
 *   Any other OpenAI-compatible endpoint: set PI_PROVIDER, PI_MODEL_ID, PI_BASE_URL, and optional PI_API_KEY_ENV
 *     (optional PI_CONTEXT_WINDOW, PI_MAX_TOKENS, PI_REASONING=1, PI_COST_IN/PI_COST_OUT in USD per 1M tokens).
 *
 * Codemode prompt: pi-durable lists tool declarations in a `codemode` section within a token budget (default 3000, which dropped
 * samsung_get_product); the bench raises it with PI_CODEMODE_BUDGET (default 12000). Usage and "print only needed fields" guidance
 * live on the samsung extension (SAMSUNG_CODEMODE_TIPS prompt section), not in this preamble. PI_DUMP_REQUESTS=<dir> dumps the real model requests.
 *
 * PI_TOOL_MODE=codemode (default): the model is offered ONLY the `codemode` tool; the samsung_* tools stay callable from its
 * scripts (`await tools.samsung_get_product(...)`) via root.configure({ modelTools: [codemode] }). PI_TOOL_MODE=direct: the model
 * is also offered every samsung_* tool as a direct tool call.
 *
 * Default cacheScope is `task`: each question gets a fresh SamsungService, so page and doc caches are not shared across tasks. Use `repeat` or `run` to reuse a service and its caches.
 *
 * Storefronts: a request's `site` picks the tool set. us (the us and kr suites) = SamsungService + createSamsungExtension() as
 * before; jp = JpSamsungService + createJpSamsungExtension() (tools.samsung_jp_*); cn = CnSamsungService + createCnSamsungExtension()
 * (tools.samsung_cn_*); ca = CaSamsungService + createCaSamsungExtension() (tools.samsung_ca_*); de = DeSamsungService +
 * createDeSamsungExtension() (tools.samsung_de_*); fr = FrSamsungService + createFrSamsungExtension() (tools.samsung_fr_*); il = IlSamsungService + createIlSamsungExtension() (tools.samsung_il_*); in = InSamsungService + createInSamsungExtension() (tools.samsung_in_*); it = ItSamsungService + createItSamsungExtension() (tools.samsung_it_*); mx = MxSamsungService + createMxSamsungExtension() (tools.samsung_mx_*); es = EsSamsungService + createEsSamsungExtension() (tools.samsung_es_*); au = AuSamsungService + createAuSamsungExtension() (tools.samsung_au_*); tr = TrSamsungService + createTrSamsungExtension() (tools.samsung_tr_*); ch = ChSamsungService + createChSamsungExtension() (tools.samsung_ch_*); ch_fr = ChFrSamsungService + createChFrSamsungExtension() (tools.samsung_ch_fr_*); ca_fr = CaFrSamsungService + createCaFrSamsungExtension() (tools.samsung_ca_fr_*); sa = SaSamsungService + createSaSamsungExtension() (tools.samsung_sa_*); sa_en = SaEnSamsungService + createSaEnSamsungExtension() (tools.samsung_sa_en_*); uk = UkSamsungService + createUkSamsungExtension() (tools.samsung_uk_*); pl = PlSamsungService + createPlSamsungExtension() (tools.samsung_pl_*); id = IdSamsungService + createIdSamsungExtension() (tools.samsung_id_*); nl = NlSamsungService + createNlSamsungExtension() (tools.samsung_nl_*); be = BeSamsungService + createBeSamsungExtension() (tools.samsung_be_*); se = SeSamsungService + createSeSamsungExtension() (tools.samsung_se_*); ie = IeSamsungService + createIeSamsungExtension() (tools.samsung_ie_*); ae = AeSamsungService + createAeSamsungExtension() (tools.samsung_ae_*); ae_ar = AeArSamsungService + createAeArSamsungExtension() (tools.samsung_ae_ar_*); at = AtSamsungService + createAtSamsungExtension() (tools.samsung_at_*); no = NoSamsungService + createNoSamsungExtension() (tools.samsung_no_*); sg = SgSamsungService + createSgSamsungExtension() (tools.samsung_sg_*); ph = PhSamsungService + createPhSamsungExtension() (tools.samsung_ph_*); vn = VnSamsungService + createVnSamsungExtension() (tools.samsung_vn_*); my = MySamsungService + createMySamsungExtension() (tools.samsung_my_*); hk = HkSamsungService + createHkSamsungExtension() (tools.samsung_hk_*); hk_en = HkEnSamsungService + createHkEnSamsungExtension() (tools.samsung_hk_en_*); za = ZaSamsungService + createZaSamsungExtension() (tools.samsung_za_*); ro = RoSamsungService + createRoSamsungExtension() (tools.samsung_ro_*); pk = PkSamsungService + createPkSamsungExtension() (tools.samsung_pk_*); tw = TwSamsungService + createTwSamsungExtension() (tools.samsung_tw_*).
 * A market is set up on its first request with its own limiter and service
 * scope, so jp/cn/ca/ca_fr/de/fr/il/in/it/mx/es/au/tr/ch/ch_fr/sa/sa_en/uk/br/id/nl/pl/be/se/ie/ae/ae_ar/at/no/sg/ph/vn/my/hk/hk_en/za/ro/pk/th/co/tw/ar/dk/fi/cz/pe/n_africa/eg/cl/pt/kz/hr/be_fr/lt/levant_ar/gr/hu/ua/latin/si/levant/lv/ee/iq_ar/iq_ku/nz/sk/bg/py share no cache,
 * limiter or catalog with us or with each other. Only the optional on-disk HTTP cache (keyed by URL) is shared.
 *
 * Profiling (options.profile, on in the bench CLI and scripts/ask.ts): each question runs with an in-memory pi-telemetry recorder
 * handed to Harness.open, and every samsung.com client reports to profile.ts's observer; the response carries a QuestionProfile.
 *
 * Env: PI_SAMSUNG_DIR (optional other checkout of the library; default is the workspace package), PI_PROVIDER, PI_MODEL_ID, PI_SYSTEM (preamble override).
 * Provider modules come from @earendil-works/pi-ai/providers/<PI_PROVIDER> (export `<name>Provider`); API keys are
 * read by pi-ai from the provider's usual env var (e.g. OPENAI_API_KEY, ANTHROPIC_API_KEY).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BACKGROUND_CONTEXT as context } from "@earendil-works/chord/context";
import * as ai from "@earendil-works/pi-ai";
import { CodemodeSandbox } from "@earendil-works/pi-codemode";
import * as durable from "@earendil-works/pi-durable";
import { createCodemodeExtension } from "@earendil-works/pi-durable/codemode";
import { InMemoryTelemetryContext, type TelemetryContext } from "@earendil-works/pi-telemetry";
import type { Adapter, AdapterOptions, AgentResponse, Site } from "../types.ts";
import { importMarketLib, importSamsungLib, samsungHttpFetch, type SamsungLib } from "./pi-import.ts";
import { createServiceScope, type ServiceScope } from "./samsung-scope.ts";
import { isTurnLimitReached, noteModelRetry, observeSamsung, profileQuestion, type Span } from "../profile.ts";
import { resolveModelSettings } from "../provider.ts";

const PREAMBLE =
  "You answer shopping questions about Samsung products on samsung.com/us. Use code mode and the samsung_* tools to look things up; never guess prices or specs. Prices live on /buy/ pages. Quote prices in USD with the fetchedAt time, cite the samsung.com URLs you used, and say when something could not be verified.";

/** Preambles for the non-US storefronts (the US one above stays as it was). */
const MARKET_PREAMBLE: Record<Exclude<Site, "us">, string> = {
  jp: "You answer shopping questions about Samsung products on samsung.com/jp (Samsung Japan). Use code mode and the samsung_jp_* tools to look things up; never guess prices, SKUs or trade-in values. Quote prices in JPY (tax included) with the fetchedAt time, cite the samsung.com/jp URLs you used, say when something could not be verified, and answer in the user's language.",
  ca: "You answer shopping questions about Samsung products on samsung.com/ca (Samsung Canada). Use code mode and the samsung_ca_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in CAD (before sales tax) with the fetchedAt time, cite the samsung.com/ca URLs you used, and say when something could not be verified.",
  ca_fr: "You answer shopping questions about Samsung products on samsung.com/ca_fr (Samsung Canada, French storefront; the same store and prices as samsung.com/ca, in French). Use code mode and the samsung_ca_fr_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in CAD (before sales tax) with the fetchedAt time, cite the samsung.com/ca_fr URLs you used, say when something could not be verified, and answer in French.",
  de: "You answer shopping questions about Samsung products on samsung.com/de (Samsung Germany). Use code mode and the samsung_de_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 19 % VAT) with the fetchedAt time, cite the samsung.com/de URLs you used, say when something could not be verified, and answer in the user's language.",
  fr: "You answer shopping questions about Samsung products on samsung.com/fr (Samsung France). Use code mode and the samsung_fr_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 20 % VAT) with the fetchedAt time, cite the samsung.com/fr URLs you used, say when something could not be verified, and answer in the user's language.",
  il: "You answer shopping questions about Samsung products on samsung.com/il (Samsung Israel). Use code mode and the samsung_il_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in ILS (including 18 % VAT) with the fetchedAt time, cite the samsung.com/il URLs you used, say when something could not be verified, and answer in the user's language.",
  in: "You answer shopping questions about Samsung products on samsung.com/in (Samsung India). Use code mode and the samsung_in_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in INR (including 18 % GST) with the fetchedAt time, cite the samsung.com/in URLs you used, say when something could not be verified, and answer in the user's language.",
  it: "You answer shopping questions about Samsung products on samsung.com/it (Samsung Italy). Use code mode and the samsung_it_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 22 % VAT) with the fetchedAt time, cite the samsung.com/it URLs you used, say when something could not be verified, and answer in the user's language.",
  au: "You answer shopping questions about Samsung products on samsung.com/au (Samsung Australia). Use code mode and the samsung_au_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in AUD (including 10 % GST) with the fetchedAt time, cite the samsung.com/au URLs you used, say when something could not be verified, and answer in the user's language.",
  tr: "You answer shopping questions about Samsung products on samsung.com/tr (Samsung Türkiye). Use code mode and the samsung_tr_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in TRY (including 20 % KDV) with the fetchedAt time, cite the samsung.com/tr URLs you used, say when something could not be verified, and answer in the user's language.",
  za: "You answer shopping questions about Samsung products on samsung.com/za (Samsung South Africa). Use code mode and the samsung_za_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in ZAR (including 15 % VAT) with the fetchedAt time, cite the samsung.com/za URLs you used, say when something could not be verified, and answer in the user's language.",
  es: "You answer shopping questions about Samsung products on samsung.com/es (Samsung Spain). Use code mode and the samsung_es_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 21 % VAT) with the fetchedAt time, cite the samsung.com/es URLs you used, say when something could not be verified, and answer in the user's language.",
  sa: "You answer shopping questions about Samsung products on samsung.com/sa (Samsung Saudi Arabia). Use code mode and the samsung_sa_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in SAR (including 15 % VAT) with the fetchedAt time, cite the samsung.com/sa URLs you used, say when something could not be verified, and answer in the user's language.",
  sa_en: "You answer shopping questions about Samsung products on samsung.com/sa_en (Samsung Saudi Arabia, English). Use code mode and the samsung_sa_en_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in SAR (including 15 % VAT) with the fetchedAt time, cite the samsung.com/sa_en URLs you used, say when something could not be verified, and answer in the user's language.",
  mx: "You answer shopping questions about Samsung products on samsung.com/mx (Samsung México). Use code mode and the samsung_mx_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in MXN (including 16 % IVA) with the fetchedAt time, cite the samsung.com/mx URLs you used, say when something could not be verified, and answer in the user's language.",
  ch: "You answer shopping questions about Samsung products on samsung.com/ch (Samsung Switzerland). Use code mode and the samsung_ch_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in CHF (including 8.1 % VAT) with the fetchedAt time, cite the samsung.com/ch URLs you used, say when something could not be verified, and answer in the user's language.",
  ch_fr: "You answer shopping questions about Samsung products on samsung.com/ch_fr (Samsung Switzerland, French storefront; the same store and prices as samsung.com/ch, in French). Use code mode and the samsung_ch_fr_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in CHF (including 8.1 % VAT) with the fetchedAt time, cite the samsung.com/ch_fr URLs you used, say when something could not be verified, and answer in French.",
  se: "You answer shopping questions about Samsung products on samsung.com/se (Samsung Sverige). Use code mode and the samsung_se_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in SEK (including 25 % moms) with the fetchedAt time, cite the samsung.com/se URLs you used, say when something could not be verified, and answer in the user's language.",
  ae: "You answer shopping questions about Samsung products on samsung.com/ae (Samsung United Arab Emirates). Use code mode and the samsung_ae_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in AED (including 5 % VAT) with the fetchedAt time, cite the samsung.com/ae URLs you used, say when something could not be verified, and answer in the user's language.",
  ae_ar: "You answer shopping questions about Samsung products on samsung.com/ae_ar (Samsung United Arab Emirates, Arabic). Use code mode and the samsung_ae_ar_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in AED (including 5 % VAT) with the fetchedAt time, cite the samsung.com/ae_ar URLs you used, say when something could not be verified, and answer in the user's language.",
  no: "You answer shopping questions about Samsung products on samsung.com/no (Samsung Norway). Use code mode and the samsung_no_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in NOK (including 25 % VAT) with the fetchedAt time, cite the samsung.com/no URLs you used, say when something could not be verified, and answer in the user's language.",
  sg: "You answer shopping questions about Samsung products on samsung.com/sg (Samsung Singapore). Use code mode and the samsung_sg_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in SGD (including 9 % GST) with the fetchedAt time, cite the samsung.com/sg URLs you used, say when something could not be verified, and answer in the user's language.",
  uk: "You answer shopping questions about Samsung products on samsung.com/uk (Samsung UK). Use code mode and the samsung_uk_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in GBP (including 20 % VAT) with the fetchedAt time, cite the samsung.com/uk URLs you used, and say when something could not be verified.",
  cn: "You answer shopping questions about Samsung products on samsung.com.cn (Samsung China). Use code mode and the samsung_cn_* tools to look things up; never guess prices, SKUs or stock. Quote prices in CNY with the fetchedAt time, cite the samsung.com.cn URLs you used, say when something could not be verified, and answer in the user's language.",
  br: "You answer shopping questions about Samsung products on shop.samsung.com/br (Samsung Brazil). Use code mode and the samsung_br_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in BRL (Brazilian taxes embedded) with the fetchedAt time, cite the shop.samsung.com/br URLs you used, say when something could not be verified, and answer in the user's language.",
  id: "You answer shopping questions about Samsung products on samsung.com/id (Samsung Indonesia). Use code mode and the samsung_id_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in IDR (including 11 % PPN) with the fetchedAt time, cite the samsung.com/id URLs you used, say when something could not be verified, and answer in the user's language.",
  nl: "You answer shopping questions about Samsung products on samsung.com/nl (Samsung Netherlands). Use code mode and the samsung_nl_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 21 % VAT) with the fetchedAt time, cite the samsung.com/nl URLs you used, say when something could not be verified, and answer in the user's language.",
  pl: "You answer shopping questions about Samsung products on samsung.com/pl (Samsung Poland). Use code mode and the samsung_pl_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in PLN (including 23 % VAT) with the fetchedAt time, cite the samsung.com/pl URLs you used, say when something could not be verified, and answer in the user's language.",
  be: "You answer shopping questions about Samsung products on samsung.com/be (Samsung Belgium). Use code mode and the samsung_be_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 21 % VAT) with the fetchedAt time, cite the samsung.com/be URLs you used, say when something could not be verified, and answer in the user's language.",
  ie: "You answer shopping questions about Samsung products on shop.samsung.com/ie (Samsung Ireland). Use code mode and the samsung_ie_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 23 % VAT) with the fetchedAt time, cite the shop.samsung.com/ie URLs you used, say when something could not be verified, and answer in the user's language.",
  at: "You answer shopping questions about Samsung products on samsung.com/at (Samsung Austria). Use code mode and the samsung_at_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 20 % VAT) with the fetchedAt time, cite the samsung.com/at URLs you used, say when something could not be verified, and answer in the user's language.",
  ph: "You answer shopping questions about Samsung products on samsung.com/ph (Samsung Philippines). Use code mode and the samsung_ph_* tools to look things up; never guess prices, SKUs or stock. Quote prices in PHP (including 12 % VAT) with the fetchedAt time, cite the samsung.com/ph URLs you used, and say when something could not be verified.",
  vn: "You answer shopping questions about Samsung products on samsung.com/vn (Samsung Vietnam). Use code mode and the samsung_vn_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in VND (including 8 % VAT) with the fetchedAt time, cite the samsung.com/vn URLs you used, say when something could not be verified, and answer in the user's language.",
  my: "You answer shopping questions about Samsung products on samsung.com/my (Samsung Malaysia). Use code mode and the samsung_my_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in MYR with the fetchedAt time, cite the samsung.com/my URLs you used, say when something could not be verified, and answer in the user's language.",
  hk: "You answer shopping questions about Samsung products on samsung.com/hk (Samsung Hong Kong). Use code mode and the samsung_hk_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in HKD (Hong Kong levies no sales tax) with the fetchedAt time, cite the samsung.com/hk URLs you used, say when something could not be verified, and answer in the user's language.",
  hk_en: "You answer shopping questions about Samsung products on samsung.com/hk_en (Samsung Hong Kong, English). Use code mode and the samsung_hk_en_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in HKD (Hong Kong levies no sales tax) with the fetchedAt time, cite the samsung.com/hk_en URLs you used, say when something could not be verified, and answer in English.",
  ro: "You answer shopping questions about Samsung products on samsung.com/ro (Samsung Romania). Use code mode and the samsung_ro_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in RON (including 21 % VAT) with the fetchedAt time, cite the samsung.com/ro URLs you used, say when something could not be verified, and answer in the user's language.",
  pk: "You answer shopping questions about Samsung products on samsung.com/pk (Samsung Pakistan). Use code mode and the samsung_pk_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in PKR (including 17 % GST) with the fetchedAt time, cite the samsung.com/pk URLs you used, say when something could not be verified, and answer in the user's language.",
  th: "You answer shopping questions about Samsung products on samsung.com/th (Samsung Thailand). Use code mode and the samsung_th_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in THB (including 7 % VAT) with the fetchedAt time, cite the samsung.com/th URLs you used, say when something could not be verified, and answer in the user's language.",
  co: "You answer shopping questions about Samsung products on samsung.com/co (Samsung Colombia). Use code mode and the samsung_co_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in COP (including 19 % IVA) with the fetchedAt time, cite the samsung.com/co URLs you used, say when something could not be verified, and answer in the user's language.",
  tw: "You answer shopping questions about Samsung products on samsung.com/tw (Samsung Taiwan). Use code mode and the samsung_tw_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in TWD (including 5 % VAT) with the fetchedAt time, cite the samsung.com/tw URLs you used, say when something could not be verified, and answer in the user's language.",
  ar: "You answer shopping questions about Samsung products on shop.samsung.com/ar (Samsung Argentina). Use code mode and the samsung_ar_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in ARS (including 21 % IVA) with the fetchedAt time, cite the shop.samsung.com/ar URLs you used, say when something could not be verified, and answer in the user's language.",
  dk: "You answer shopping questions about Samsung products on samsung.com/dk (Samsung Denmark). Use code mode and the samsung_dk_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in DKK (including 25 % moms) with the fetchedAt time, cite the samsung.com/dk URLs you used, say when something could not be verified, and answer in the user's language.",
  fi: "You answer shopping questions about Samsung products on samsung.com/fi (Samsung Suomi). Use code mode and the samsung_fi_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 25.5 % ALV) with the fetchedAt time, cite the samsung.com/fi URLs you used, say when something could not be verified, and answer in the user's language.",
  cz: "You answer shopping questions about Samsung products on samsung.com/cz (Samsung Czechia). Use code mode and the samsung_cz_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in CZK (including 21 % VAT) with the fetchedAt time, cite the samsung.com/cz URLs you used, say when something could not be verified, and answer in the user's language.",
  pe: "You answer shopping questions about Samsung products on samsung.com/pe (Samsung Perú). Use code mode and the samsung_pe_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in PEN (including 18 % IGV) with the fetchedAt time, cite the samsung.com/pe URLs you used, say when something could not be verified, and answer in the user's language.",
  n_africa: "You answer shopping questions about Samsung products on samsung.com/n_africa (Samsung North Africa: Algeria, Morocco and Tunisia share this French-language storefront; the online store prices in MAD including 20 % VAT). Use code mode and the samsung_n_africa_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in MAD (including 20 % VAT) with the fetchedAt time, cite the samsung.com/n_africa URLs you used, say when something could not be verified, and answer in the user's language (French).",
  eg: "You answer shopping questions about Samsung products on samsung.com/eg (Samsung Egypt). Use code mode and the samsung_eg_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EGP (including 14 % VAT) with the fetchedAt time, cite the samsung.com/eg URLs you used, say when something could not be verified, and answer in the user's language.",
  cl: "You answer shopping questions about Samsung products on samsung.com/cl (Samsung Chile). Use code mode and the samsung_cl_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in CLP (including 19 % IVA) with the fetchedAt time, cite the samsung.com/cl URLs you used, say when something could not be verified, and answer in the user's language.",
  pt: "You answer shopping questions about Samsung products on samsung.com/pt (Samsung Portugal). Use code mode and the samsung_pt_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 23 % VAT) with the fetchedAt time, cite the samsung.com/pt URLs you used, say when something could not be verified, and answer in the user's language.",
  kz: "You answer shopping questions about Samsung products on samsung.com/kz_ru (Samsung Kazakhstan). Use code mode and the samsung_kz_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in KZT (including 16 % VAT) with the fetchedAt time, cite the samsung.com/kz_ru URLs you used, say when something could not be verified, and answer in the user's language.",
  hr: "You answer shopping questions about Samsung products on samsung.com/hr (Samsung Croatia). Use code mode and the samsung_hr_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 25 % VAT) with the fetchedAt time, cite the samsung.com/hr URLs you used, say when something could not be verified, and answer in the user's language.",
  be_fr: "You answer shopping questions about Samsung products on samsung.com/be_fr (Samsung Belgium, French storefront; the reference storefront for Luxembourg, which has no own Samsung site). Use code mode and the samsung_be_fr_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 21 % VAT) with the fetchedAt time, cite the samsung.com/be_fr URLs you used, say when something could not be verified, and answer in French.",
  lt: "You answer shopping questions about Samsung products on samsung.com/lt (Samsung Lithuania). Use code mode and the samsung_lt_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 21 % VAT) with the fetchedAt time, cite the samsung.com/lt URLs you used, say when something could not be verified, and answer in the user's language.",
  levant_ar: "You answer shopping questions about Samsung products on samsung.com/levant_ar (Samsung Jordan). Use code mode and the samsung_levant_ar_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in JOD (no VAT rate evidenced on the live pages; do not present a price as VAT-inclusive and do not state a VAT rate) with the fetchedAt time, cite the samsung.com/levant_ar URLs you used, say when something could not be verified, and answer in the user's language.",
  gr: "You answer shopping questions about Samsung products on samsung.com/gr (Samsung Greece). Use code mode and the samsung_gr_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 24 % VAT) with the fetchedAt time, cite the samsung.com/gr URLs you used, say when something could not be verified, and answer in the user's language.",
  hu: "You answer shopping questions about Samsung products on samsung.com/hu (Samsung Hungary). Use code mode and the samsung_hu_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in HUF (including 27 % VAT) with the fetchedAt time, cite the samsung.com/hu URLs you used, say when something could not be verified, and answer in the user's language.",
  ua: "You answer shopping questions about Samsung products on samsung.com/ua (Samsung Ukraine). Use code mode and the samsung_ua_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in UAH (including 20 % VAT) with the fetchedAt time, cite the samsung.com/ua URLs you used, say when something could not be verified, and answer in the user's language.",
  latin: "You answer shopping questions about Samsung products on shop.samsung.com/latin/ecu/ec (Samsung Latin America, Ecuador view). Use code mode and the samsung_latin_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in USD (including IVA) with the fetchedAt time, cite the shop.samsung.com/latin/ecu/ec URLs you used, say when something could not be verified, and answer in the user's language (Spanish).",
  si: "You answer shopping questions about Samsung products on samsung.com/si (Samsung Slovenia). Use code mode and the samsung_si_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 22 % VAT) with the fetchedAt time, cite the samsung.com/si URLs you used, say when something could not be verified, and answer in the user's language.",
  levant: "You answer shopping questions about Samsung products on samsung.com/levant (Samsung Jordan). Use code mode and the samsung_levant_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in JOD (no VAT rate evidenced on the live pages; do not present a price as VAT-inclusive and do not state a VAT rate) with the fetchedAt time, cite the samsung.com/levant URLs you used, say when something could not be verified, and answer in the user's language.",
  lv: "You answer shopping questions about Samsung products on samsung.com/lv (Samsung Latvia). Use code mode and the samsung_lv_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 21 % VAT) with the fetchedAt time, cite the samsung.com/lv URLs you used, say when something could not be verified, and answer in the user's language.",
  ee: "You answer shopping questions about Samsung products on samsung.com/ee (Samsung Estonia). Use code mode and the samsung_ee_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 24 % VAT) with the fetchedAt time, cite the samsung.com/ee URLs you used, say when something could not be verified, and answer in the user's language.",
  iq_ar: "You answer shopping questions about Samsung products on samsung.com/iq_ar (Samsung Iraq, Arabic). Use code mode and the samsung_iq_ar_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in IQD (Toko records iq-vat-tax 0.0; no VAT is added, do not state a positive VAT rate) with the fetchedAt time, cite the samsung.com/iq_ar URLs you used, say when something could not be verified, and answer in the user's language.",
  iq_ku: "You answer shopping questions about Samsung products on samsung.com/iq_ku (Samsung Iraq, Kurdish edition). Use code mode and the samsung_iq_ku_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in IQD (no VAT in Iraq; do not present a price as VAT-inclusive and do not state a VAT rate) with the fetchedAt time, cite the samsung.com/iq_ku URLs you used, say when something could not be verified, and answer in the user's language.",
  nz: "You answer shopping questions about Samsung products on samsung.com/nz (Samsung New Zealand). Use code mode and the samsung_nz_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in NZD (including 15 % GST) with the fetchedAt time, cite the samsung.com/nz URLs you used, say when something could not be verified, and answer in the user's language.",
  sk: "You answer shopping questions about Samsung products on samsung.com/sk (Samsung Slovakia). Use code mode and the samsung_sk_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 23 % VAT) with the fetchedAt time, cite the samsung.com/sk URLs you used, say when something could not be verified, and answer in the user's language.",
  bg: "You answer shopping questions about Samsung products on samsung.com/bg (Samsung Bulgaria). Use code mode and the samsung_bg_* tools to look things up; never guess prices, SKUs, stock or trade-in values. Quote prices in EUR (including 20 % VAT) with the fetchedAt time, cite the samsung.com/bg URLs you used, say when something could not be verified, and answer in the user's language.",
  py: "You answer shopping questions about Samsung products on shop.samsung.com/latin/py (Samsung Paraguay). Use code mode and the samsung_py_* tools to look things up; never guess prices, SKUs, stock or colours. Quote prices in PYG (Gs., IVA included) with the fetchedAt time, cite the shop.samsung.com/latin/py URLs you used, say when something could not be verified, and never state a trade-in value or cuotas plan: this store has neither (trade-in_no).",
};

/** One storefront's tool set for a request: the extension to install and the scope that hands out its service. */
type Market = { install(registry: ReturnType<typeof durable.createRegistry>): () => void; scope: ServiceScope<unknown>; limiter: { stats: { waitedMs: number; penalties: number; peakInFlight: number } } };

/** JP, CN, CA, DE, FR, IN, IT, MX, AU, TR, CH, SA, UK, BR, ID, NL, PL, BE, SE, IE, AE, AT, NO, SG, PH, VN, MY, HK, ZA, RO, PK, TH, CO, TW and AR, CZ, PE, N_AFRICA, EG, CL, PT, KZ, HR, BE_FR, LT, LEVANT_AR, GR, HU, UA, LATIN, SI, LEVANT, LV, EE, IQ_AR, IQ_KU, NZ, SK, BG markets, made on first use: each has its own limiter and service scope (no state shared with us or each other). */
async function createMarket(site: Exclude<Site, "us">, lib: SamsungLib, opt: AdapterOptions, fetch: typeof globalThis.fetch | undefined): Promise<Market> {
  const o = opt.samsung;
  const limiter = new lib.RequestLimiter({ ratePerSec: o.ratePerSec, burst: o.burst, maxConcurrent: o.maxConcurrent });
  const options = { limiter, retry: { retries: o.retries }, observe: observeSamsung, ...(fetch ? { fetch } : {}) };
  const stats = (svc: { http: { stats: { requests: number; retries: number; failures: number } } }) => ({ requests: svc.http.stats.requests, retries: svc.http.stats.retries, failures: svc.http.stats.failures });
  if (site === "jp") {
    const jp = await importMarketLib("jp");
    const scope = createServiceScope(opt.cacheScope, () => new jp.JpSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(jp.createJpSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "ca") {
    const ca = await importMarketLib("ca");
    const scope = createServiceScope(opt.cacheScope, () => new ca.CaSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(ca.createCaSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "ca_fr") {
    const caFr = await importMarketLib("ca_fr");
    const scope = createServiceScope(opt.cacheScope, () => new caFr.CaFrSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(caFr.createCaFrSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "de") {
    const de = await importMarketLib("de");
    const scope = createServiceScope(opt.cacheScope, () => new de.DeSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(de.createDeSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "fr") {
    const fr = await importMarketLib("fr");
    const scope = createServiceScope(opt.cacheScope, () => new fr.FrSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(fr.createFrSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "il") {
    const il = await importMarketLib("il");
    const scope = createServiceScope(opt.cacheScope, () => new il.IlSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(il.createIlSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "in") {
    const inLib = await importMarketLib("in");
    const scope = createServiceScope(opt.cacheScope, () => new inLib.InSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(inLib.createInSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "it") {
    const it = await importMarketLib("it");
    const scope = createServiceScope(opt.cacheScope, () => new it.ItSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(it.createItSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "au") {
    const au = await importMarketLib("au");
    const scope = createServiceScope(opt.cacheScope, () => new au.AuSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(au.createAuSamsungExtension({ service: lease.service })); return lease.release; } };
  }

  if (site === "tr") {
    const tr = await importMarketLib("tr");
    const scope = createServiceScope(opt.cacheScope, () => new tr.TrSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(tr.createTrSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "es") {
    const es = await importMarketLib("es");
    const scope = createServiceScope(opt.cacheScope, () => new es.EsSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(es.createEsSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "sa") {
    const sa = await importMarketLib("sa");
    const scope = createServiceScope(opt.cacheScope, () => new sa.SaSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(sa.createSaSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "sa_en") {
    const sa_en = await importMarketLib("sa_en");
    const scope = createServiceScope(opt.cacheScope, () => new sa_en.SaEnSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(sa_en.createSaEnSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "mx") {
    const mx = await importMarketLib("mx");
    const scope = createServiceScope(opt.cacheScope, () => new mx.MxSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(mx.createMxSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "ch") {
    const ch = await importMarketLib("ch");
    const scope = createServiceScope(opt.cacheScope, () => new ch.ChSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(ch.createChSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "ch_fr") {
    const chFr = await importMarketLib("ch_fr");
    const scope = createServiceScope(opt.cacheScope, () => new chFr.ChFrSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(chFr.createChFrSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "ae") {
    const ae = await importMarketLib("ae");
    const scope = createServiceScope(opt.cacheScope, () => new ae.AeSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(ae.createAeSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "ae_ar") {
    const aeAr = await importMarketLib("ae_ar");
    const scope = createServiceScope(opt.cacheScope, () => new aeAr.AeArSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(aeAr.createAeArSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "no") {
    const no = await importMarketLib("no");
    const scope = createServiceScope(opt.cacheScope, () => new no.NoSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(no.createNoSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "sg") {
    const sg = await importMarketLib("sg");
    const scope = createServiceScope(opt.cacheScope, () => new sg.SgSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(sg.createSgSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "uk") {
    const uk = await importMarketLib("uk");
    const scope = createServiceScope(opt.cacheScope, () => new uk.UkSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(uk.createUkSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "br") {
    const br = await importMarketLib("br");
    const scope = createServiceScope(opt.cacheScope, () => new br.BrSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(br.createBrSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "id") {
    const id = await importMarketLib("id");
    const scope = createServiceScope(opt.cacheScope, () => new id.IdSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(id.createIdSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "nl") {
    const nl = await importMarketLib("nl");
    const scope = createServiceScope(opt.cacheScope, () => new nl.NlSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(nl.createNlSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "pl") {
    const pl = await importMarketLib("pl");
    const scope = createServiceScope(opt.cacheScope, () => new pl.PlSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(pl.createPlSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "be") {
    const be = await importMarketLib("be");
    const scope = createServiceScope(opt.cacheScope, () => new be.BeSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(be.createBeSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "se") {
    const se = await importMarketLib("se");
    const scope = createServiceScope(opt.cacheScope, () => new se.SeSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(se.createSeSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "ie") {
    const ie = await importMarketLib("ie");
    const scope = createServiceScope(opt.cacheScope, () => new ie.IeSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(ie.createIeSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "at") {
    const at = await importMarketLib("at");
    const scope = createServiceScope(opt.cacheScope, () => new at.AtSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(at.createAtSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "ph") {
    const ph = await importMarketLib("ph");
    const scope = createServiceScope(opt.cacheScope, () => new ph.PhSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(ph.createPhSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "vn") {
    const vn = await importMarketLib("vn");
    const scope = createServiceScope(opt.cacheScope, () => new vn.VnSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(vn.createVnSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "my") {
    const my = await importMarketLib("my");
    const scope = createServiceScope(opt.cacheScope, () => new my.MySamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(my.createMySamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "hk") {
    const hk = await importMarketLib("hk");
    const scope = createServiceScope(opt.cacheScope, () => new hk.HkSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(hk.createHkSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "hk_en") {
    const hk_en = await importMarketLib("hk_en");
    const scope = createServiceScope(opt.cacheScope, () => new hk_en.HkEnSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(hk_en.createHkEnSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "za") {
    const za = await importMarketLib("za");
    const scope = createServiceScope(opt.cacheScope, () => new za.ZaSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(za.createZaSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "ro") {
    const ro = await importMarketLib("ro");
    const scope = createServiceScope(opt.cacheScope, () => new ro.RoSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(ro.createRoSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "pk") {
    const pk = await importMarketLib("pk");
    const scope = createServiceScope(opt.cacheScope, () => new pk.PkSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(pk.createPkSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "th") {
    const th = await importMarketLib("th");
    const scope = createServiceScope(opt.cacheScope, () => new th.ThSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(th.createThSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "co") {
    const co = await importMarketLib("co");
    const scope = createServiceScope(opt.cacheScope, () => new co.CoSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(co.createCoSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "tw") {
    const tw = await importMarketLib("tw");
    const scope = createServiceScope(opt.cacheScope, () => new tw.TwSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(tw.createTwSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "ar") {
    const ar = await importMarketLib("ar");
    const scope = createServiceScope(opt.cacheScope, () => new ar.ArSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(ar.createArSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "dk") {
    const dk = await importMarketLib("dk");
    const scope = createServiceScope(opt.cacheScope, () => new dk.DkSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(dk.createDkSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "fi") {
    const fi = await importMarketLib("fi");
    const scope = createServiceScope(opt.cacheScope, () => new fi.FiSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(fi.createFiSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "cz") {
    const cz = await importMarketLib("cz");
    const scope = createServiceScope(opt.cacheScope, () => new cz.CzSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(cz.createCzSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "pe") {
    const pe = await importMarketLib("pe");
    const scope = createServiceScope(opt.cacheScope, () => new pe.PeSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(pe.createPeSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "n_africa") {
    const n_africa = await importMarketLib("n_africa");
    const scope = createServiceScope(opt.cacheScope, () => new n_africa.NAfricaSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(n_africa.createNAfricaSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "eg") {
    const eg = await importMarketLib("eg");
    const scope = createServiceScope(opt.cacheScope, () => new eg.EgSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(eg.createEgSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "cl") {
    const cl = await importMarketLib("cl");
    const scope = createServiceScope(opt.cacheScope, () => new cl.ClSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(cl.createClSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "pt") {
    const pt = await importMarketLib("pt");
    const scope = createServiceScope(opt.cacheScope, () => new pt.PtSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(pt.createPtSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "kz") {
    const kz = await importMarketLib("kz");
    const scope = createServiceScope(opt.cacheScope, () => new kz.KzSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(kz.createKzSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "hr") {
    const hr = await importMarketLib("hr");
    const scope = createServiceScope(opt.cacheScope, () => new hr.HrSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(hr.createHrSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "be_fr") {
    const be_fr = await importMarketLib("be_fr");
    const scope = createServiceScope(opt.cacheScope, () => new be_fr.BeFrSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(be_fr.createBeFrSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "lt") {
    const lt = await importMarketLib("lt");
    const scope = createServiceScope(opt.cacheScope, () => new lt.LtSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(lt.createLtSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "levant_ar") {
    const levantAr = await importMarketLib("levant_ar");
    const scope = createServiceScope(opt.cacheScope, () => new levantAr.LevantArSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(levantAr.createLevantArSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "gr") {
    const gr = await importMarketLib("gr");
    const scope = createServiceScope(opt.cacheScope, () => new gr.GrSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(gr.createGrSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "hu") {
    const hu = await importMarketLib("hu");
    const scope = createServiceScope(opt.cacheScope, () => new hu.HuSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(hu.createHuSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "ua") {
    const ua = await importMarketLib("ua");
    const scope = createServiceScope(opt.cacheScope, () => new ua.UaSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(ua.createUaSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "latin") {
    const latin = await importMarketLib("latin");
    const scope = createServiceScope(opt.cacheScope, () => new latin.LatinSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(latin.createLatinSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "si") {
    const si = await importMarketLib("si");
    const scope = createServiceScope(opt.cacheScope, () => new si.SiSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(si.createSiSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "levant") {
    const levant = await importMarketLib("levant");
    const scope = createServiceScope(opt.cacheScope, () => new levant.LevantSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(levant.createLevantSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "lv") {
    const lv = await importMarketLib("lv");
    const scope = createServiceScope(opt.cacheScope, () => new lv.LvSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(lv.createLvSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "ee") {
    const ee = await importMarketLib("ee");
    const scope = createServiceScope(opt.cacheScope, () => new ee.EeSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(ee.createEeSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "iq_ar") {
    const iqAr = await importMarketLib("iq_ar");
    const scope = createServiceScope(opt.cacheScope, () => new iqAr.IqArSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(iqAr.createIqArSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "iq_ku") {
    const iqKu = await importMarketLib("iq_ku");
    const scope = createServiceScope(opt.cacheScope, () => new iqKu.IqKuSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(iqKu.createIqKuSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "nz") {
    const nz = await importMarketLib("nz");
    const scope = createServiceScope(opt.cacheScope, () => new nz.NzSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(nz.createNzSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "sk") {
    const sk = await importMarketLib("sk");
    const scope = createServiceScope(opt.cacheScope, () => new sk.SkSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(sk.createSkSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "bg") {
    const bg = await importMarketLib("bg");
    const scope = createServiceScope(opt.cacheScope, () => new bg.BgSamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(bg.createBgSamsungExtension({ service: lease.service })); return lease.release; } };
  }
  if (site === "py") {
    const py = await importMarketLib("py");
    const scope = createServiceScope(opt.cacheScope, () => new py.PySamsungService(options), stats);
    return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(py.createPySamsungExtension({ service: lease.service })); return lease.release; } };
  }
  const cn = await importMarketLib("cn");
  const scope = createServiceScope(opt.cacheScope, () => new cn.CnSamsungService(options), stats);
  return { scope, limiter, install: (registry) => { const lease = scope.acquire(); registry.install(cn.createCnSamsungExtension({ service: lease.service })); return lease.release; } };
}

const DEFAULTS: AdapterOptions = { cacheScope: "task", maxTurns: 12, samsung: { ratePerSec: 4, burst: 12, maxConcurrent: 4, retries: 2 } };

/** One limiter, one family catalog (sitemap) and one BuySpaIds index for the process: parallel tasks share the samsung.com rate
 *  budget and global lookup tables (same for every task, not a cache-scope leak). Page and doc caches follow the cache scope instead. */
let shared: { limiter: InstanceType<SamsungLib["RequestLimiter"]>; catalog: InstanceType<SamsungLib["Catalog"]>; buySpa: InstanceType<SamsungLib["BuySpaCatalog"]>; fetch?: typeof fetch } | undefined;
async function sharedInfra(lib: SamsungLib, o: AdapterOptions["samsung"]) {
  if (!shared) {
    const fetch = await samsungHttpFetch();
    const limiter = new lib.RequestLimiter({ ratePerSec: o.ratePerSec, burst: o.burst, maxConcurrent: o.maxConcurrent });
    const client = { limiter, retry: { retries: o.retries }, observe: observeSamsung, ...(fetch ? { fetch } : {}) };
    const catalog = new lib.Catalog(new lib.SamsungUsApi(client));
    const buySpa = new lib.BuySpaCatalog(new lib.SamsungUsApi(client));
    shared = { limiter, catalog, buySpa, fetch };
  }
  return shared;
}

/** PI_DUMP_REQUESTS=<dir>: write every model request body (system prompt, tools, messages) sent to the model API as JSON files. */
function installRequestDump(baseUrl?: string) {
  const dir = process.env.PI_DUMP_REQUESTS;
  const base = baseUrl ?? process.env.PI_BASE_URL;
  if (!dir || !base || (globalThis as any).__piDumpInstalled) return;
  (globalThis as any).__piDumpInstalled = true;
  mkdirSync(dir, { recursive: true });
  const orig = globalThis.fetch;
  let n = 0;
  globalThis.fetch = (async (input: any, init?: any) => {
    const url = typeof input === "string" ? input : input?.url ?? String(input);
    if (url.startsWith(base) && typeof init?.body === "string") writeFileSync(join(dir, `req-${String(++n).padStart(2, "0")}.json`), init.body);
    return orig(input, init);
  }) as typeof fetch;
}

/** Model-API retries seen by this process (reported in meta.json next to the samsung.com request stats). */
const modelRetryStats = { requests: 0, retries: 0, failures: 0 };

/**
 * Retry a model request that the provider's edge rejected before streaming anything: a bare HTML 403 (Upstage returns these at
 * random, ~1 in 3 in practice), 429 and 5xx. Without it one blip ends a task as "unanswered" and the score measures the
 * provider's availability instead of the agent. Backoff with jitter, 8 attempts, never retried once a body has started.
 */
function installModelRetry(baseUrl?: string) {
  const base = baseUrl ?? process.env.PI_BASE_URL;
  if (!base || (globalThis as any).__piModelRetryInstalled) return;
  (globalThis as any).__piModelRetryInstalled = true;
  const orig = globalThis.fetch;
  const attempts = Math.max(1, Number(process.env.PI_MODEL_RETRIES ?? 8));
  globalThis.fetch = (async (input: any, init?: any) => {
    const url = typeof input === "string" ? input : input?.url ?? String(input);
    if (!url.startsWith(base)) return orig(input, init);
    modelRetryStats.requests++;
    for (let attempt = 1; ; attempt++) {
      const res = await orig(input, init);
      const transient = res.status === 403 || res.status === 429 || res.status >= 500;
      if (!transient || attempt >= attempts || init?.signal?.aborted) {
        if (transient) modelRetryStats.failures++;
        return res;
      }
      modelRetryStats.retries++;
      noteModelRetry();
      await res.body?.cancel().catch(() => undefined);
      await new Promise((r) => setTimeout(r, Math.floor(Math.random() * Math.min(3000, 400 * 2 ** attempt))));
    }
  }) as typeof fetch;
}

export async function createPiDurableAdapter(options: Partial<AdapterOptions> = {}): Promise<Adapter> {
  const opt: AdapterOptions = { ...DEFAULTS, ...options, samsung: { ...DEFAULTS.samsung, ...options.samsung } };
  const settings = resolveModelSettings(process.env);
  const { provider, modelId } = settings;
  installRequestDump(settings.baseUrl);
  // The model-API retry wraps fetch to the model base URL; faux never calls it, and a leftover PI_BASE_URL from a live shell must not hook the unit test.
  if (provider !== "faux") installModelRetry(settings.baseUrl);
  const lib = await importSamsungLib();
  const { createSamsungExtension } = lib;
  const infra = await sharedInfra(lib, opt.samsung);
  const scope = createServiceScope(
    opt.cacheScope,
    () => new lib.SamsungService({ limiter: infra.limiter, retry: { retries: opt.samsung.retries }, catalog: infra.catalog, buySpa: infra.buySpa, observe: observeSamsung, ...(infra.fetch ? { fetch: infra.fetch } : {}) }),
    (svc: InstanceType<SamsungLib["SamsungService"]>) => ({ requests: svc.api.stats.requests, retries: svc.api.stats.retries, failures: svc.api.stats.failures }),
  );
  const markets = new Map<Exclude<Site, "us">, Promise<Market>>();
  const marketFor = (site: Exclude<Site, "us">) => {
    let m = markets.get(site);
    if (!m) markets.set(site, (m = createMarket(site, lib, opt, infra.fetch)));
    return m;
  };
  const settledMarkets: [Exclude<Site, "us">, Market][] = [];

  const adapter = {
    ...(opt.cacheScope === "repeat" ? { newRepeat: (r: number) => { scope.newRepeat(r); for (const [, m] of settledMarkets) m.scope.newRepeat(r); } } : {}),
    summary: () => ({
      cacheScope: opt.cacheScope, model: { ...modelRetryStats },
      samsung: { ...scope.totals(), catalogRequests: infra.catalog.api.stats.requests, limiterWaitedMs: infra.limiter.stats.waitedMs, limiterPenalties: infra.limiter.stats.penalties, peakInFlight: infra.limiter.stats.peakInFlight },
      ...(settledMarkets.length ? { markets: Object.fromEntries(settledMarkets.map(([site, m]) => [site, { ...m.scope.totals(), limiterWaitedMs: m.limiter.stats.waitedMs, limiterPenalties: m.limiter.stats.penalties, peakInFlight: m.limiter.stats.peakInFlight }])) } : {}),
    }),
    name: `pi-durable:${provider}/${modelId}${process.env.PI_TOOL_MODE === "direct" ? "+direct" : ""}`,
    /** `telemetry` is the question's recorder when profiling. */
    async ask(req: Parameters<Adapter["ask"]>[0], { signal }: { signal: AbortSignal }, telemetry?: TelemetryContext): Promise<AgentResponse> {
      const models = ai.createModels();
      if (provider === "faux") {
        const faux = ai.fauxProvider();
        models.setProvider(faux.provider);
        const text = ai.fauxAssistantMessage([ai.fauxText(process.env.PI_FAUX_TEXT ?? `faux answer to: ${req.question}`)]);
        // PI_FAUX_CODE: the scripted model first runs this codemode script (live samsung.com), so the samsung side can be profiled with no model key or model variance
        const code = process.env.PI_FAUX_CODE;
        faux.setResponses(code ? [ai.fauxAssistantMessage([ai.fauxToolCall("codemode", { code }, { id: "faux-1" })], { stopReason: "toolUse" }), text] : [text]);
      } else if (settings.baseUrl) {
        const { createProvider } = await import("@earendil-works/pi-ai/models");
        const { openAICompletionsApi } = await import("@earendil-works/pi-ai/api/openai-completions.lazy");
        const baseUrl = settings.baseUrl;
        const keyEnv = settings.apiKeyEnv;
        const num = (v: string | undefined, d: number) => (v && Number.isFinite(Number(v)) ? Number(v) : d);
        models.setProvider(createProvider({
          id: provider,
          name: provider,
          baseUrl,
          auth: {
            apiKey: {
              name: `${provider} API key`,
              login: async () => { throw new Error(`set ${keyEnv}`); },
              resolve: async ({ ctx, credential }: any) => {
                const v = credential?.key ?? (await ctx.env(keyEnv)) ?? process.env[keyEnv];
                return v ? { auth: { apiKey: v }, source: keyEnv } : undefined;
              },
            },
          },
          models: [{
            id: modelId, name: modelId, api: "openai-completions", provider, baseUrl,
            reasoning: process.env.PI_REASONING === "1", input: ["text"],
            cost: { input: num(process.env.PI_COST_IN, 0), output: num(process.env.PI_COST_OUT, 0), cacheRead: 0, cacheWrite: 0 },
            contextWindow: num(process.env.PI_CONTEXT_WINDOW, 131072), maxTokens: num(process.env.PI_MAX_TOKENS, 8192),
            compat: { supportsStore: false, supportsReasoningEffort: false, maxTokensField: "max_tokens", supportsLongCacheRetention: false, supportsStrictMode: false, supportsDeveloperRole: false },
            type: "chat",
          }],
          api: openAICompletionsApi(),
        }));
      } else {
        const mod = (await import(`@earendil-works/pi-ai/providers/${provider}`)) as Record<string, unknown>;
        const factory = mod[`${provider.replace(/-([a-z])/g, (_: string, c: string) => c.toUpperCase())}Provider`];
        if (typeof factory !== "function") throw new Error(`no ${provider}Provider export in pi-ai/providers/${provider}`);
        models.setProvider(factory());
      }
      const sandbox = new CodemodeSandbox({ memoryLimitBytes: 64 * 1024 * 1024 });
      const registry = durable.createRegistry();
      registry.install(createCodemodeExtension({ sandbox, models: false, inlineBudget: Number(process.env.PI_CODEMODE_BUDGET ?? 12000) }));
      const site: Site = req.site ?? "us";
      let release: () => void;
      if (site === "us") {
        const lease = scope.acquire();
        registry.install(createSamsungExtension({ service: lease.service }));
        release = lease.release;
      } else {
        const market = await marketFor(site);
        if (!settledMarkets.some(([s]) => s === site)) settledMarkets.push([site, market]);
        release = market.install(registry);
      }
      const preamble = site === "us" ? PREAMBLE : MARKET_PREAMBLE[site];
      registry.install(durable.defineExtension({ name: "bench-persona", sections: [durable.section("preamble", () => process.env.PI_SYSTEM ?? preamble, { tag: false })] }));
      const harness = await durable.Harness.open(new durable.MemoryStorage(), { models, registry, ...(telemetry ? { telemetry } : {}) }, context);
      try {
        const root = await harness.root(context, { agent: { model: { provider, modelId } } });
        const toolMode = process.env.PI_TOOL_MODE ?? "codemode";
        if (toolMode === "codemode") {
          const agent = await root.agent(context);
          const cm = (agent.tools as any[]).find((t) => t.name === "codemode");
          if (!cm) throw new Error("codemode tool not found among agent tools");
          await root.configure({ modelTools: [cm], maxTurns: opt.maxTurns }, context);
        } else if (toolMode === "direct") await root.configure({ maxTurns: opt.maxTurns }, context);
        else throw new Error(`PI_TOOL_MODE must be codemode or direct, got ${toolMode}`);
        const submission = await root.submit({ type: "input", content: req.question }, context);
        const done = submission.wait(context);
        const aborted = new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason ?? new Error("aborted")), { once: true }));
        const outcome: any = await Promise.race([done, aborted]);
        const page = await root.entries({}, 500, undefined, context);
        const messages = page.items.flatMap((e: any) => e.model ?? []);
        // entries() pages newest-first in pi-durable 1.6 (observed); detect the order from where the user turn sits.
        const textOf = (m: any) => (Array.isArray(m?.content) ? m.content : []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("\n").trim();
        const userIdx = messages.findIndex((m: any) => m.role === "user");
        const newestFirst = userIdx > 0 && messages.slice(0, userIdx).some((m: any) => m.role === "assistant");
        const assistant = messages.filter((m: any) => m.role === "assistant" && textOf(m));
        const answer = textOf(newestFirst ? assistant[0] : assistant[assistant.length - 1]);
        const lastAssistant = newestFirst ? messages.find((m: any) => m.role === "assistant") : [...messages].reverse().find((m: any) => m.role === "assistant");
        const trace: unknown[] = messages.map((m: any) => ({ role: m.role, content: JSON.stringify(m.content).slice(0, 4000) }));
        // Full codemode scripts, untruncated: the spec suite grades the filtering code from the trace,
        // and a script over several families does not fit the 4000-char message slice above.
        for (const m of messages) for (const c of (Array.isArray(m?.content) ? m.content : [])) {
          if (c?.type === "toolCall" && c?.name === "codemode" && typeof c?.arguments?.code === "string") {
            trace.push({ type: "codemode_script", code: c.arguments.code });
          }
        }
        if (outcome?.status && outcome.status !== "done") trace.push({ submissionStatus: outcome.status });
        const usage = messages.filter((m: any) => m.role === "assistant" && m.usage).reduce(
          (a: any, m: any) => ({ inputTokens: a.inputTokens + (m.usage.input ?? 0) + (m.usage.cacheRead ?? 0), outputTokens: a.outputTokens + (m.usage.output ?? 0), costUsd: a.costUsd + (m.usage.cost?.total ?? 0) }),
          { inputTokens: 0, outputTokens: 0, costUsd: 0 });
        const reason = outcome?.failure?.reason ?? outcome?.reason;
        const submissionStatus = outcome?.status ? (reason && outcome.status !== "done" ? `${outcome.status} (${reason})` : String(outcome.status)) : undefined;
        const turnLimitReached = isTurnLimitReached({ submissionStatus });
        return {
          answer, trace, usage,
          ...(lastAssistant?.stopReason ? { finishReason: String(lastAssistant.stopReason) } : {}),
          ...(submissionStatus ? { submissionStatus } : {}),
          ...(turnLimitReached ? { turnLimitReached: true } : {}),
        };
      } finally {
        release();
        await harness.close(context).catch(() => {});
        await sandbox.close().catch(() => {});
      }
    },
  };
  if (!opt.profile) return adapter;
  return {
    ...adapter,
    async ask(req, o) {
      const r = await profileQuestion(req.taskId, new InMemoryTelemetryContext(), spansOf, (tel) => adapter.ask(req, o, tel));
      if ("error" in r) throw r.error;
      const turnLimitReached = isTurnLimitReached(r.value) || r.profile.turnLimitReached;
      return { ...r.value!, profile: { ...r.profile, turnLimitReached } };
    },
  };
}

/** Every settled span of a recorder (one recorder per question, so these are that question's spans). */
async function spansOf(tel: any): Promise<Span[]> {
  const out: Span[] = [];
  for (let cursor: string | undefined; ; ) {
    const page = await tel.findTraces({ limit: 100, ...(cursor ? { cursor } : {}) });
    for (const t of page.traces) out.push(...t.spans);
    if (!(cursor = page.cursor)) return out;
  }
}
