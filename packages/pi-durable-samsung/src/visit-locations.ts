/**
 * Every Samsung "Visit Locations" site code, represented exactly once.
 *
 * The code list was read live on 2026-12-15 from the visit-your-country markup Samsung serves
 * (samsung.com/visitlocationsite/ itself answered 404; its 404 page carries the markup): 91 codes.
 * Each code maps to its checked state — a readable storefront (by platform), a confirmed
 * brochure-only site (no online store, `never`), or a suspended store shell (ru: not never, not a
 * service). Paraguay (py) is a Magento storefront: its store exists, so it is not brochure-only.
 * Kazakhstan's two codes (kz_kz, kz_ru) are one AEM store (registry key kz, pageRoot /kz_ru/);
 * sec (Korea) and us are bespoke services outside the platform registries.
 *
 * Completeness is compile-time: VISIT_LOCATION_SITES is `satisfies Record<VisitLocationCode, …>`,
 * so adding a code to VISIT_LOCATION_CODES without a registry entry (or vice versa) fails `tsc`,
 * and the _Assert checks below pin the registry keys and each platform's key subset. This file is
 * in src, which the typecheck covers; test files are not typechecked.
 */
import { AEM_TOKO_SITES, NO_ONLINE_STORE_SITES, SUSPENDED_SITES, type AemTokoSite, type BrochureOnlySite, type SuspendedSite } from "./platforms/aem-toko/site.ts";
import { MAGENTO_SITES, type MagentoSite } from "./platforms/magento/site.ts";
import { SHOP_SITES, type ShopSite } from "./platforms/shop/site.ts";
import { VTEX_SITES, type VtexSite } from "./platforms/vtex/site.ts";

export const VISIT_LOCATION_CODES = ["ae", "ae_ar", "africa_en", "africa_fr", "africa_pt", "al", "ar", "at", "au", "az", "ba", "bd", "be", "be_fr", "bg", "br", "ca", "ca_fr", "ch", "ch_fr", "cl", "cn", "co", "cz", "de", "dk", "ee", "eg", "es", "fi", "fr", "gr", "hk", "hk_en", "hr", "hu", "id", "ie", "il", "in", "iq_ar", "iq_ku", "iran", "it", "jp", "kz_kz", "kz_ru", "latin", "latin_en", "lb", "levant", "levant_ar", "lt", "lv", "mk", "mm", "mn", "mx", "my", "n_africa", "nl", "no", "nz", "pe", "ph", "pk", "pl", "ps", "pt", "py", "ro", "rs", "ru", "sa", "sa_en", "se", "sec", "sg", "si", "sk", "th", "tr", "tw", "ua", "uk", "us", "uy", "uz_ru", "uz_uz", "vn", "za"] as const;
export type VisitLocationCode = (typeof VISIT_LOCATION_CODES)[number];

export type VisitLocationSite =
  | { status: "storefront"; platform: "aem-toko"; site: AemTokoSite }
  | { status: "storefront"; platform: "magento"; site: MagentoSite }
  | { status: "storefront"; platform: "shop"; site: ShopSite }
  | { status: "storefront"; platform: "vtex"; site: VtexSite }
  | { status: "storefront"; platform: "bespoke"; registryCode: "us" | "sec" }
  | { status: "brochure-only"; site: BrochureOnlySite }
  | { status: "suspended"; site: SuspendedSite };

export const VISIT_LOCATION_SITES = {
  ae: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.ae },
  ae_ar: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.ae_ar },
  africa_en: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.africa_en },
  africa_fr: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.africa_fr },
  africa_pt: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.africa_pt },
  al: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.al },
  ar: { status: "storefront", platform: "vtex", site: VTEX_SITES.ar },
  at: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.at },
  au: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.au },
  az: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.az },
  ba: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.ba },
  bd: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.bd },
  be: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.be },
  be_fr: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.be_fr },
  bg: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.bg },
  br: { status: "storefront", platform: "vtex", site: VTEX_SITES.br },
  ca: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.ca },
  ca_fr: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.ca_fr },
  ch: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.ch },
  ch_fr: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.ch_fr },
  cl: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.cl },
  cn: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.cn },
  co: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.co },
  cz: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.cz },
  de: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.de },
  dk: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.dk },
  ee: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.ee },
  eg: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.eg },
  es: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.es },
  fi: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.fi },
  fr: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.fr },
  gr: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.gr },
  hk: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.hk },
  hk_en: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.hk_en },
  hr: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.hr },
  hu: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.hu },
  id: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.id },
  ie: { status: "storefront", platform: "shop", site: SHOP_SITES.ie },
  il: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.il },
  in: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.in },
  iq_ar: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.iq_ar },
  iq_ku: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.iq_ku },
  iran: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.iran },
  it: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.it },
  jp: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.jp },
  kz_kz: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.kz },
  kz_ru: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.kz },
  latin: { status: "storefront", platform: "magento", site: MAGENTO_SITES.latin },
  latin_en: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.latin_en },
  lb: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.lb },
  levant: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.levant },
  levant_ar: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.levant_ar },
  lt: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.lt },
  lv: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.lv },
  mk: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.mk },
  mm: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.mm },
  mn: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.mn },
  mx: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.mx },
  my: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.my },
  n_africa: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.n_africa },
  nl: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.nl },
  no: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.no },
  nz: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.nz },
  pe: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.pe },
  ph: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.ph },
  pk: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.pk },
  pl: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.pl },
  ps: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.ps },
  pt: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.pt },
  py: { status: "storefront", platform: "magento", site: MAGENTO_SITES.py },
  ro: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.ro },
  rs: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.rs },
  ru: { status: "suspended", site: SUSPENDED_SITES.ru },
  sa: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.sa },
  sa_en: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.sa_en },
  se: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.se },
  sec: { status: "storefront", platform: "bespoke", registryCode: "sec" },
  sg: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.sg },
  si: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.si },
  sk: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.sk },
  th: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.th },
  tr: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.tr },
  tw: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.tw },
  ua: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.ua },
  uk: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.uk },
  us: { status: "storefront", platform: "bespoke", registryCode: "us" },
  uy: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.uy },
  uz_ru: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.uz_ru },
  uz_uz: { status: "brochure-only", site: NO_ONLINE_STORE_SITES.uz_uz },
  vn: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.vn },
  za: { status: "storefront", platform: "aem-toko", site: AEM_TOKO_SITES.za },
} as const satisfies Record<VisitLocationCode, VisitLocationSite>;

/** The checked state of one Visit Locations code, as a type. */
export type VisitLocationFor<Code extends VisitLocationCode> = (typeof VISIT_LOCATION_SITES)[Code];

type _Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type _Assert<T extends true> = T;
type _RegistryKeysAreExactlyTheCodes = _Assert<_Equal<keyof typeof VISIT_LOCATION_SITES, VisitLocationCode>>;
type _BrochureKeysAreCodes = _Assert<keyof typeof NO_ONLINE_STORE_SITES extends VisitLocationCode ? true : false>;
type _SuspendedKeysAreCodes = _Assert<keyof typeof SUSPENDED_SITES extends VisitLocationCode ? true : false>;
type _MagentoKeysAreCodes = _Assert<keyof typeof MAGENTO_SITES extends VisitLocationCode ? true : false>;
type _ShopKeysAreCodes = _Assert<keyof typeof SHOP_SITES extends VisitLocationCode ? true : false>;
type _VtexKeysAreCodes = _Assert<keyof typeof VTEX_SITES extends VisitLocationCode ? true : false>;
/** AEM registry keys are Visit Locations codes except kz, which covers kz_kz and kz_ru. */
type _AemKeysAreCodes = _Assert<Exclude<keyof typeof AEM_TOKO_SITES, "kz"> extends VisitLocationCode ? true : false>;
type _PyIsMagentoStorefront = _Assert<_Equal<VisitLocationFor<"py">["status"], "storefront">>;
type _IranIsBrochureOnly = _Assert<_Equal<VisitLocationFor<"iran">["status"], "brochure-only">>;
type _RuIsSuspended = _Assert<_Equal<VisitLocationFor<"ru">["status"], "suspended">>;
