/** Offline routes for the JP, CN, CA, CA_FR, DE, FR, IN, IT, MX, ES, AU, TR, CH, CH_FR, ID, SA, SA_EN, UK, PL, NL, BE, SE, IL, AE, AE_AR, AT, NO, SG, PH, VN, MY, HK, HK_EN, ZA, RO, PK and TH, CO, TW, DK, FI, CZ, PE, N_AFRICA, EG, CL, PT, KZ, HR, BE_FR, LT, LEVANT_AR, GR, HU, UA, SI, LEVANT, LV, EE, IQ_AR, IQ_KU, NZ, SK and BG services: sitemap tree, home page, buy pages, Toko and sku-devices fixtures. */
import { readFileSync } from "node:fs";

export const fixture = (name: string) => readFileSync(new URL(`./fixtures/aem-toko/${name}`, import.meta.url), "utf8");

/** Exact URL → [status, body]; a route ending in "*" matches by prefix. Records every URL asked for. */
export function routedFetch(routes: Record<string, [number, string]>) {
  const asked: string[] = [];
  const fetch = async (input: RequestInfo | URL) => {
    const url = String(input);
    asked.push(url);
    const hit = routes[url] ?? Object.entries(routes).find(([k]) => k.endsWith("*") && url.startsWith(k.slice(0, -1)))?.[1];
    const [status, body] = hit ?? [404, "not found"];
    return new Response(body, { status });
  };
  return { fetch: fetch as typeof globalThis.fetch, asked };
}

export const JP_ROOT = "https://www.samsung.com/jp/";
export const CN_ROOT = "https://www.samsung.com.cn/";
export const CH_FR_ROOT = "https://www.samsung.com/ch_fr/";
export const CA_ROOT = "https://www.samsung.com/ca/";
export const CA_FR_ROOT = "https://www.samsung.com/ca_fr/";
export const DE_ROOT = "https://www.samsung.com/de/";
export const FR_ROOT = "https://www.samsung.com/fr/";
export const IL_ROOT = "https://www.samsung.com/il/";
export const IN_ROOT = "https://www.samsung.com/in/";
export const IT_ROOT = "https://www.samsung.com/it/";
export const AU_ROOT = "https://www.samsung.com/au/";
export const ES_ROOT = "https://www.samsung.com/es/";
export const TR_ROOT = "https://www.samsung.com/tr/";
export const ID_ROOT = "https://www.samsung.com/id/";
export const SA_ROOT = "https://www.samsung.com/sa/";
export const SA_EN_ROOT = "https://www.samsung.com/sa_en/";
export const MX_ROOT = "https://www.samsung.com/mx/";
export const CH_ROOT = "https://www.samsung.com/ch/";
export const SE_ROOT = "https://www.samsung.com/se/";
export const AE_ROOT = "https://www.samsung.com/ae/";
export const AE_AR_ROOT = "https://www.samsung.com/ae_ar/";
export const NO_ROOT = "https://www.samsung.com/no/";
export const SG_ROOT = "https://www.samsung.com/sg/";
export const UK_ROOT = "https://www.samsung.com/uk/";
export const NL_ROOT = "https://www.samsung.com/nl/";
export const PL_ROOT = "https://www.samsung.com/pl/";
export const BE_ROOT = "https://www.samsung.com/be/";
export const BE_FR_ROOT = "https://www.samsung.com/be_fr/";
export const AT_ROOT = "https://www.samsung.com/at/";
export const PH_ROOT = "https://www.samsung.com/ph/";
export const VN_ROOT = "https://www.samsung.com/vn/";
export const MY_ROOT = "https://www.samsung.com/my/";
export const HK_ROOT = "https://www.samsung.com/hk/";
export const HK_EN_ROOT = "https://www.samsung.com/hk_en/";
export const ZA_ROOT = "https://www.samsung.com/za/";
export const RO_ROOT = "https://www.samsung.com/ro/";
export const PE_ROOT = "https://www.samsung.com/pe/";
export const PK_ROOT = "https://www.samsung.com/pk/";
export const TH_ROOT = "https://www.samsung.com/th/";
export const CO_ROOT = "https://www.samsung.com/co/";
export const TW_ROOT = "https://www.samsung.com/tw/";
export const DK_ROOT = "https://www.samsung.com/dk/";
export const FI_ROOT = "https://www.samsung.com/fi/";
export const CZ_ROOT = "https://www.samsung.com/cz/";
export const NA_ROOT = "https://www.samsung.com/n_africa/";
export const EG_ROOT = "https://www.samsung.com/eg/";
export const CL_ROOT = "https://www.samsung.com/cl/";
export const PT_ROOT = "https://www.samsung.com/pt/";
export const KZ_ROOT = "https://www.samsung.com/kz_ru/";
export const HR_ROOT = "https://www.samsung.com/hr/";
export const LT_ROOT = "https://www.samsung.com/lt/";
export const LEVANT_AR_ROOT = "https://www.samsung.com/levant_ar/";
export const GR_ROOT = "https://www.samsung.com/gr/";
export const HU_ROOT = "https://www.samsung.com/hu/";
export const UA_ROOT = "https://www.samsung.com/ua/";
export const SI_ROOT = "https://www.samsung.com/si/";
export const LEVANT_ROOT = "https://www.samsung.com/levant/";
export const LV_ROOT = "https://www.samsung.com/lv/";
export const EE_ROOT = "https://www.samsung.com/ee/";
export const IQ_AR_ROOT = "https://www.samsung.com/iq_ar/";
export const IQ_KU_ROOT = "https://www.samsung.com/iq_ku/";
export const NZ_ROOT = "https://www.samsung.com/nz/";
export const SK_ROOT = "https://www.samsung.com/sk/";
export const BG_ROOT = "https://www.samsung.com/bg/";

export const jpRoutes = (): Record<string, [number, string]> => ({
  [`${JP_ROOT}sitemap.xml`]: [200, fixture("jp-sitemap.xml")],
  [`${JP_ROOT}b2c-sitemap.xml`]: [200, fixture("jp-b2c-sitemap.xml")],
  [`${JP_ROOT}im-sitemap.xml`]: [200, fixture("jp-im-sitemap.xml")],
  [JP_ROOT]: [200, fixture("jp-home.html")],
  [`${JP_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("jp-buy-galaxy-z-flip8.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/jp/products?*": [200, fixture("jp-products-simple-info.json")],
  "https://p1.ecom.samsung.com/v1/exchange/api/jpn/trade-in/sku-devices/jp/SM-F776QLGASJP": [200, fixture("jp-sku-devices-SM-F776QLGASJP.json")],
});

export const cnRoutes = (): Record<string, [number, string]> => ({
  [`${CN_ROOT}sitemap.xml`]: [200, fixture("cn-sitemap.xml")],
  [`${CN_ROOT}b2c-sitemap.xml`]: [200, fixture("cn-b2c-sitemap.xml")],
  [`${CN_ROOT}im-sitemap.xml`]: [200, fixture("cn-im-sitemap.xml")],
  [CN_ROOT]: [200, fixture("cn-home.html")],
  [`${CN_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("cn-buy-galaxy-z-flip8.html")],
  "https://p1-smz-api-cdn.shop.samsung.com.cn/tokocommercewebservices/v2/cn/products?*": [200, fixture("cn-products-simple-info.json")],
});

export const caRoutes = (): Record<string, [number, string]> => ({
  [`${CA_ROOT}sitemap.xml`]: [200, fixture("ca-sitemap.xml")],
  [`${CA_ROOT}b2c-sitemap.xml`]: [200, fixture("ca-b2c-sitemap.xml")],
  [`${CA_ROOT}top_sitemap.xml`]: [200, fixture("ca-top-sitemap.xml")],
  [`${CA_ROOT}im-sitemap.xml`]: [200, fixture("ca-im-sitemap.xml")],
  [CA_ROOT]: [200, fixture("ca-home.html")],
  [`${CA_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("ca-buy-galaxy-s26-ultra.html")],
  [`${CA_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-8gb-sm-a576wdbaxac/`]: [200, fixture("ca-sku-sm-a576wdbaxac.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ca/products?productCodes=SM-A576WDBAXAC&fields=SIMPLE_INFO": [200, fixture("ca-products-a576.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ca/products?*": [200, fixture("ca-products-simple-info.json")],
});

export const caFrRoutes = (): Record<string, [number, string]> => ({
  [`${CA_FR_ROOT}sitemap.xml`]: [200, fixture("ca_fr-sitemap.xml")],
  [`${CA_FR_ROOT}b2c-sitemap.xml`]: [200, fixture("ca_fr-b2c-sitemap.xml")],
  [`${CA_FR_ROOT}top_sitemap.xml`]: [200, fixture("ca_fr-top-sitemap.xml")],
  [`${CA_FR_ROOT}im-sitemap.xml`]: [200, fixture("ca_fr-im-sitemap.xml")],
  [CA_FR_ROOT]: [200, fixture("ca_fr-home.html")],
  [`${CA_FR_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("ca_fr-buy-galaxy-z-flip8.html")],
  [`${CA_FR_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("ca_fr-buy-galaxy-s26.html")],
  [`${CA_FR_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("ca_fr-buy-galaxy-s26-ultra.html")],
  [`${CA_FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-8gb-sm-a576wdbaxac/`]: [200, fixture("ca_fr-sku-sm-a576wdbaxac.html")],
  [`${CA_FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-8gb-sm-a576wdbfxac/`]: [200, fixture("ca_fr-sku-sm-a576wdbfxac.html")],
  [`${CA_FR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176wzkaxac/`]: [200, fixture("ca_fr-sku-sm-a176wzkaxac.html")],
  [`${CA_FR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741wzvexac/`]: [200, fixture("ca_fr-sku-sm-s741wzvexac.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ca_fr/products?productCodes=SM-A176WZKAXAC&fields=SIMPLE_INFO": [200, fixture("ca_fr-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ca_fr/products?productCodes=SM-A576WDBAXAC&fields=SIMPLE_INFO": [200, fixture("ca_fr-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ca_fr/products?*": [200, fixture("ca_fr-products-simple-info.json")],
});

export const deRoutes = (): Record<string, [number, string]> => ({
  [`${DE_ROOT}sitemap.xml`]: [200, fixture("de-sitemap.xml")],
  [`${DE_ROOT}b2c-sitemap.xml`]: [200, fixture("de-b2c-sitemap.xml")],
  [`${DE_ROOT}top_sitemap.xml`]: [200, fixture("de-top-sitemap.xml")],
  [`${DE_ROOT}im-sitemap.xml`]: [200, fixture("de-im-sitemap.xml")],
  [DE_ROOT]: [200, fixture("de-home.html")],
  [`${DE_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("de-buy-galaxy-z-flip8.html")],
  [`${DE_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("de-buy-galaxy-a57-5g.html")],
  [`${DE_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/`]: [200, fixture("de-sku-sm-a176bzkaeub.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/de/products?productCodes=SM-A176BZKAEUB&fields=SIMPLE_INFO": [200, fixture("de-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/de/products?*": [200, fixture("de-products-simple-info.json")],
});

export const frRoutes = (): Record<string, [number, string]> => ({
  [`${FR_ROOT}sitemap.xml`]: [200, fixture("fr-sitemap.xml")],
  [`${FR_ROOT}b2c-sitemap.xml`]: [200, fixture("fr-b2c-sitemap.xml")],
  [`${FR_ROOT}top_sitemap.xml`]: [200, fixture("fr-top-sitemap.xml")],
  [`${FR_ROOT}im-sitemap.xml`]: [200, fixture("fr-im-sitemap.xml")],
  [FR_ROOT]: [200, fixture("fr-home.html")],
  [`${FR_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("fr-buy-galaxy-z-flip8.html")],
  [`${FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("fr-buy-galaxy-a57-5g.html")],
  [`${FR_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("fr-buy-galaxy-s26.html")],
  [`${FR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/`]: [200, fixture("fr-sku-sm-a176bzkaeub.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/fr/products?productCodes=SM-A176BZKAEUB&fields=SIMPLE_INFO": [200, fixture("fr-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/fr/products?*": [200, fixture("fr-products-simple-info.json")],
});

export const ilRoutes = (): Record<string, [number, string]> => ({
  [`${IL_ROOT}sitemap.xml`]: [200, fixture("il-sitemap.xml")],
  [`${IL_ROOT}b2c-sitemap.xml`]: [200, fixture("il-b2c-sitemap.xml")],
  [`${IL_ROOT}top_sitemap.xml`]: [200, fixture("il-top-sitemap.xml")],
  [`${IL_ROOT}im-sitemap.xml`]: [200, fixture("il-im-sitemap.xml")],
  [IL_ROOT]: [200, fixture("il-home.html")],
  [`${IL_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("il-buy-galaxy-z-flip8.html")],
  [`${IL_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("il-buy-galaxy-s26.html")],
  [`${IL_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("il-buy-galaxy-a57-5g.html")],
  [`${IL_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzknmec/`]: [200, fixture("il-sku-sm-a175fzknmec.html")],
  [`${IL_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzammec/`]: [200, fixture("il-sku-sm-a576bzammec.html")],
  [`${IL_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgmec/`]: [200, fixture("il-sku-sm-s741bzvgmec.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/il/products?productCodes=SM-A175FZKNMEC&fields=SIMPLE_INFO": [200, fixture("il-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/il/products?productCodes=SM-A576BZAMMEC&fields=SIMPLE_INFO": [200, fixture("il-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/il/products?*": [200, fixture("il-products-simple-info.json")],
});

export const inRoutes = (): Record<string, [number, string]> => ({
  [`${IN_ROOT}sitemap.xml`]: [200, fixture("in-sitemap.xml")],
  [`${IN_ROOT}b2c-sitemap.xml`]: [200, fixture("in-b2c-sitemap.xml")],
  [`${IN_ROOT}top_sitemap.xml`]: [200, fixture("in-top-sitemap.xml")],
  [`${IN_ROOT}im-sitemap.xml`]: [200, fixture("in-im-sitemap.xml")],
  [IN_ROOT]: [200, fixture("in-home.html")],
  [`${IN_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("in-buy-galaxy-z-flip8.html")],
  [`${IN_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("in-buy-galaxy-s26.html")],
  [`${IN_ROOT}smartphones/galaxy-a17/buy/`]: [200, fixture("in-buy-galaxy-a17.html")],
  [`${IN_ROOT}smartphones/galaxy-a57/buy/`]: [200, fixture("in-buy-galaxy-a57.html")],
  [`${IN_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-icyblue-256gb-sm-a576blbfins/`]: [200, fixture("in-sku-sm-a576blbfins.html")],
  "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/in/products?productCodes=SM-A576BLBFINS&fields=SIMPLE_INFO": [200, fixture("in-products-a57.json")],
  "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/in/products?*": [200, fixture("in-products-simple-info.json")],
});

export const itRoutes = (): Record<string, [number, string]> => ({
  [`${IT_ROOT}sitemap.xml`]: [200, fixture("it-sitemap.xml")],
  [`${IT_ROOT}b2c-sitemap.xml`]: [200, fixture("it-b2c-sitemap.xml")],
  [`${IT_ROOT}top_sitemap.xml`]: [200, fixture("it-top-sitemap.xml")],
  [`${IT_ROOT}im-sitemap.xml`]: [200, fixture("it-im-sitemap.xml")],
  [IT_ROOT]: [200, fixture("it-home.html")],
  [`${IT_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("it-buy-galaxy-z-flip8.html")],
  [`${IT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("it-buy-galaxy-a57-5g.html")],
  [`${IT_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("it-buy-galaxy-s26.html")],
  [`${IT_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`]: [200, fixture("it-sku-sm-a176bzkaeue.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/it/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO": [200, fixture("it-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/it/products?*": [200, fixture("it-products-simple-info.json")],});

export const auRoutes = (): Record<string, [number, string]> => ({
  [`${AU_ROOT}sitemap.xml`]: [200, fixture("au-sitemap.xml")],
  [`${AU_ROOT}b2c-sitemap.xml`]: [200, fixture("au-b2c-sitemap.xml")],
  [`${AU_ROOT}top_sitemap.xml`]: [200, fixture("au-top-sitemap.xml")],
  [`${AU_ROOT}im-sitemap.xml`]: [200, fixture("au-im-sitemap.xml")],
  [AU_ROOT]: [200, fixture("au-home.html")],
  [`${AU_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("au-buy-galaxy-z-flip8.html")],
  [`${AU_ROOT}smartphones/galaxy-a57/buy/`]: [200, fixture("au-buy-galaxy-a57.html")],
  [`${AU_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("au-buy-galaxy-s26.html")],
  [`${AU_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkcats/`]: [200, fixture("au-sku-sm-a176bzkcats.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/au/products?productCodes=SM-A176BZKCATS&fields=SIMPLE_INFO": [200, fixture("au-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/au/products?*": [200, fixture("au-products-simple-info.json")],
});

export const trRoutes = (): Record<string, [number, string]> => ({
  [`${TR_ROOT}sitemap.xml`]: [200, fixture("tr-sitemap.xml")],
  [`${TR_ROOT}b2c-sitemap.xml`]: [200, fixture("tr-b2c-sitemap.xml")],
  [`${TR_ROOT}top_sitemap.xml`]: [200, fixture("tr-top-sitemap.xml")],
  [`${TR_ROOT}im-sitemap.xml`]: [200, fixture("tr-im-sitemap.xml")],
  [TR_ROOT]: [200, fixture("tr-home.html")],
  [`${TR_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("tr-buy-galaxy-z-flip8.html")],
  [`${TR_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("tr-buy-galaxy-s26.html")],
  [`${TR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzabtur/`]: [200, fixture("tr-sku-sm-a176bzabtur.html")],
  [`${TR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbbtur/`]: [200, fixture("tr-sku-sm-a576bdbbtur.html")],
  [`${TR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgtur/`]: [200, fixture("tr-sku-sm-s741bzvgtur.html")],
  "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/tr/products?productCodes=SM-A176BZABTUR&fields=SIMPLE_INFO": [200, fixture("tr-products-a17.json")],
  "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/tr/products?productCodes=SM-A576BDBBTUR&fields=SIMPLE_INFO": [200, fixture("tr-products-a57.json")],
  "https://p1-smi-api-cdn.shop.samsung.com/tokocommercewebservices/v2/tr/products?*": [200, fixture("tr-products-simple-info.json")],
});
export const esRoutes = (): Record<string, [number, string]> => ({
  [`${ES_ROOT}sitemap.xml`]: [200, fixture("es-sitemap.xml")],
  [`${ES_ROOT}b2c-sitemap.xml`]: [200, fixture("es-b2c-sitemap.xml")],
  [`${ES_ROOT}top_sitemap.xml`]: [200, fixture("es-top-sitemap.xml")],
  [`${ES_ROOT}im-sitemap.xml`]: [200, fixture("es-im-sitemap.xml")],
  [ES_ROOT]: [200, fixture("es-home.html")],
  [`${ES_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("es-buy-galaxy-z-flip8.html")],
  [`${ES_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("es-buy-galaxy-a57-5g.html")],
  [`${ES_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("es-buy-galaxy-s26.html")],
  [`${ES_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeub/`]: [200, fixture("es-sku-sm-a176bzkdeub.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/es/products?productCodes=SM-A176BZKDEUB&fields=SIMPLE_INFO": [200, fixture("es-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/es/products?*": [200, fixture("es-products-simple-info.json")],});

export const idRoutes = (): Record<string, [number, string]> => ({
  [`${ID_ROOT}sitemap.xml`]: [200, fixture("id-sitemap.xml")],
  [`${ID_ROOT}b2c-sitemap.xml`]: [200, fixture("id-b2c-sitemap.xml")],
  [`${ID_ROOT}top_sitemap.xml`]: [200, fixture("id-top-sitemap.xml")],
  [`${ID_ROOT}im-sitemap.xml`]: [200, fixture("id-im-sitemap.xml")],
  [ID_ROOT]: [200, fixture("id-home.html")],
  [`${ID_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("id-buy-galaxy-flip8.html")],
  [`${ID_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("id-buy-galaxy-s26.html")],
  [`${ID_ROOT}smartphones/galaxy-a57/buy/`]: [200, fixture("id-buy-galaxy-a57.html")],
  [`${ID_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzajxid/`]: [200, fixture("id-sku-sm-a176bzajxid.html")],
  [`${ID_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-sm-a176bzajxid/`]: [200, fixture("id-sku-sm-a176bzajxid.html")],
  [`${ID_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbtxid/`]: [200, fixture("id-sku-sm-a576bdbtxid.html")],
  [`${ID_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-sm-a576bdbtxid/`]: [200, fixture("id-sku-sm-a576bdbtxid.html")],
  [`${ID_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzasxid/`]: [200, fixture("id-sku-sm-a576bzasxid.html")],
  [`${ID_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-sm-a576bzasxid/`]: [200, fixture("id-sku-sm-a576bzasxid.html")],
  [`${ID_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-128gb-sm-s741bzvbxid/`]: [200, fixture("id-sku-sm-s741bzvbxid.html")],
  [`${ID_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-128gb-sm-sm-s741bzvbxid/`]: [200, fixture("id-sku-sm-s741bzvbxid.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/id/products?productCodes=SM-A176BZAJXID&fields=SIMPLE_INFO": [200, fixture("id-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/id/products?productCodes=SM-A576BDBTXID&fields=SIMPLE_INFO": [200, fixture("id-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/id/products?productCodes=SM-A576BZASXID&fields=SIMPLE_INFO": [200, fixture("id-products-a57-gray256.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/id/products?productCodes=SM-S741BZVBXID&fields=SIMPLE_INFO": [200, fixture("id-products-s26fe.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/id/products?*": [200, fixture("id-products-simple-info.json")],
});

export const saRoutes = (): Record<string, [number, string]> => ({
  [`${SA_ROOT}sitemap.xml`]: [200, fixture("sa-sitemap.xml")],
  [`${SA_ROOT}b2c-sitemap.xml`]: [200, fixture("sa-b2c-sitemap.xml")],
  [`${SA_ROOT}top_sitemap.xml`]: [200, fixture("sa-top-sitemap.xml")],
  [`${SA_ROOT}im-sitemap.xml`]: [200, fixture("sa-im-sitemap.xml")],
  [SA_ROOT]: [200, fixture("sa-home.html")],
  [`${SA_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("sa-buy-galaxy-z-flip8.html")],
  [`${SA_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("sa-buy-galaxy-s26.html")],
  [`${SA_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("sa-buy-galaxy-a57-5g.html")],
  [`${SA_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaemea/`]: [200, fixture("sa-sku-sm-a176bzaemea.html")],
  [`${SA_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbmmea/`]: [200, fixture("sa-sku-sm-a576bdbmmea.html")],
  [`${SA_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/`]: [200, fixture("sa-sku-sm-s741bzvvmea.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/sa/products?productCodes=SM-A176BZAEMEA&fields=SIMPLE_INFO": [200, fixture("sa-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/sa/products?productCodes=SM-A576BDBMMEA&fields=SIMPLE_INFO": [200, fixture("sa-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/sa/products?*": [200, fixture("sa-products-simple-info.json")],
});

export const saEnRoutes = (): Record<string, [number, string]> => ({
  [`${SA_EN_ROOT}sitemap.xml`]: [200, fixture("sa_en-sitemap.xml")],
  [`${SA_EN_ROOT}b2c-sitemap.xml`]: [200, fixture("sa_en-b2c-sitemap.xml")],
  [`${SA_EN_ROOT}top_sitemap.xml`]: [200, fixture("sa_en-top-sitemap.xml")],
  [`${SA_EN_ROOT}im-sitemap.xml`]: [200, fixture("sa_en-im-sitemap.xml")],
  [SA_EN_ROOT]: [200, fixture("sa_en-home.html")],
  [`${SA_EN_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("sa_en-buy-galaxy-z-flip8.html")],
  [`${SA_EN_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("sa_en-buy-galaxy-s26.html")],
  [`${SA_EN_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("sa_en-buy-galaxy-a57-5g.html")],
  [`${SA_EN_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaemea/`]: [200, fixture("sa_en-sku-sm-a176bzaemea.html")],
  [`${SA_EN_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbmmea/`]: [200, fixture("sa_en-sku-sm-a576bdbmmea.html")],
  [`${SA_EN_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/`]: [200, fixture("sa_en-sku-sm-s741bzvvmea.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/sa_en/products?productCodes=SM-A176BZAEMEA&fields=SIMPLE_INFO": [200, fixture("sa_en-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/sa_en/products?productCodes=SM-A576BDBMMEA&fields=SIMPLE_INFO": [200, fixture("sa_en-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/sa_en/products?*": [200, fixture("sa_en-products-simple-info.json")],
});

export const mxRoutes = (): Record<string, [number, string]> => ({
  [`${MX_ROOT}sitemap.xml`]: [200, fixture("mx-sitemap.xml")],
  [`${MX_ROOT}b2c-sitemap.xml`]: [200, fixture("mx-b2c-sitemap.xml")],
  [`${MX_ROOT}top_sitemap.xml`]: [200, fixture("mx-top-sitemap.xml")],
  [`${MX_ROOT}im-sitemap.xml`]: [200, fixture("mx-im-sitemap.xml")],
  [MX_ROOT]: [200, fixture("mx-home.html")],
  [`${MX_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("mx-buy-galaxy-z-flip8.html")],
  [`${MX_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("mx-buy-galaxy-s26.html")],
  [`${MX_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkrltm/`]: [200, fixture("mx-sku-sm-a176bzkrltm.html")],
  [`${MX_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-128gb-sm-a576bzajltm/`]: [200, fixture("mx-sku-sm-a576bzajltm.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/mx/products?productCodes=SM-A176BZKRLTM&fields=SIMPLE_INFO": [200, fixture("mx-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/mx/products?productCodes=SM-A576BZAJLTM&fields=SIMPLE_INFO": [200, fixture("mx-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/mx/products?*": [200, fixture("mx-products-simple-info.json")],
});

export const chRoutes = (): Record<string, [number, string]> => ({
  [`${CH_ROOT}sitemap.xml`]: [200, fixture("ch-sitemap.xml")],
  [`${CH_ROOT}b2c-sitemap.xml`]: [200, fixture("ch-b2c-sitemap.xml")],
  [`${CH_ROOT}top_sitemap.xml`]: [200, fixture("ch-top-sitemap.xml")],
  [`${CH_ROOT}im-sitemap.xml`]: [200, fixture("ch-im-sitemap.xml")],
  [CH_ROOT]: [200, fixture("ch-home.html")],
  [`${CH_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("ch-buy-galaxy-z-flip8.html")],
  [`${CH_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("ch-buy-galaxy-s26.html")],
  [`${CH_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("ch-buy-galaxy-a57-5g.html")],
  [`${CH_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`]: [200, fixture("ch-sku-sm-a176bzkaeue.html")],
  [`${CH_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbbeue/`]: [200, fixture("ch-sku-sm-a576bdbbeue.html")],
  [`${CH_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/`]: [200, fixture("ch-sku-sm-s741bzvgeue.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ch/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO": [200, fixture("ch-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ch/products?productCodes=SM-A576BDBBEUE&fields=SIMPLE_INFO": [200, fixture("ch-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ch/products?*": [200, fixture("ch-products-simple-info.json")],
});

export const chFrRoutes = (): Record<string, [number, string]> => ({
  [`${CH_FR_ROOT}sitemap.xml`]: [200, fixture("ch_fr-sitemap.xml")],
  [`${CH_FR_ROOT}b2c-sitemap.xml`]: [200, fixture("ch_fr-b2c-sitemap.xml")],
  [`${CH_FR_ROOT}top_sitemap.xml`]: [200, fixture("ch_fr-top-sitemap.xml")],
  [`${CH_FR_ROOT}im-sitemap.xml`]: [200, fixture("ch_fr-im-sitemap.xml")],
  [CH_FR_ROOT]: [200, fixture("ch_fr-home.html")],
  [`${CH_FR_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("ch_fr-buy-galaxy-z-flip8.html")],
  [`${CH_FR_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("ch_fr-buy-galaxy-s26.html")],
  [`${CH_FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("ch_fr-buy-galaxy-a57-5g.html")],
  [`${CH_FR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`]: [200, fixture("ch_fr-sku-sm-a176bzkaeue.html")],
  [`${CH_FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbbeue/`]: [200, fixture("ch_fr-sku-sm-a576bdbbeue.html")],
  [`${CH_FR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/`]: [200, fixture("ch_fr-sku-sm-s741bzvgeue.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ch_fr/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO": [200, fixture("ch_fr-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ch_fr/products?productCodes=SM-A576BDBBEUE&fields=SIMPLE_INFO": [200, fixture("ch_fr-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ch_fr/products?*": [200, fixture("ch_fr-products-simple-info.json")],
});

export const seRoutes = (): Record<string, [number, string]> => ({
  [`${SE_ROOT}sitemap.xml`]: [200, fixture("se-sitemap.xml")],
  [`${SE_ROOT}b2c-sitemap.xml`]: [200, fixture("se-b2c-sitemap.xml")],
  [`${SE_ROOT}top_sitemap.xml`]: [200, fixture("se-top-sitemap.xml")],
  [`${SE_ROOT}im-sitemap.xml`]: [200, fixture("se-im-sitemap.xml")],
  [SE_ROOT]: [200, fixture("se-home.html")],
  [`${SE_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("se-buy-galaxy-z-flip8.html")],
  [`${SE_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("se-buy-galaxy-s26.html")],
  [`${SE_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/`]: [200, fixture("se-sku-sm-a176bzkaeub.html")],
  [`${SE_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbbeub/`]: [200, fixture("se-sku-sm-a576bdbbeub.html")],
  [`${SE_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeub/`]: [200, fixture("se-sku-sm-s741bzvgeub.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/se/products?productCodes=SM-A176BZKAEUB&fields=SIMPLE_INFO": [200, fixture("se-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/se/products?productCodes=SM-A576BDBBEUB&fields=SIMPLE_INFO": [200, fixture("se-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/se/products?*": [200, fixture("se-products-simple-info.json")],
});

export const aeRoutes = (): Record<string, [number, string]> => ({
  [`${AE_ROOT}sitemap.xml`]: [200, fixture("ae-sitemap.xml")],
  [`${AE_ROOT}b2c-sitemap.xml`]: [200, fixture("ae-b2c-sitemap.xml")],
  [`${AE_ROOT}top_sitemap.xml`]: [200, fixture("ae-top-sitemap.xml")],
  [`${AE_ROOT}im-sitemap.xml`]: [200, fixture("ae-im-sitemap.xml")],
  [AE_ROOT]: [200, fixture("ae-home.html")],
  [`${AE_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("ae-buy-galaxy-z-flip8.html")],
  [`${AE_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("ae-buy-galaxy-s26.html")],
  [`${AE_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("ae-buy-galaxy-a57-5g.html")],
  [`${AE_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaemea/`]: [200, fixture("ae-sku-sm-a176bzaemea.html")],
  [`${AE_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbmmea/`]: [200, fixture("ae-sku-sm-a576bdbmmea.html")],
  [`${AE_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/`]: [200, fixture("ae-sku-sm-s741bzvvmea.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ae/products?productCodes=SM-A176BZAEMEA&fields=SIMPLE_INFO": [200, fixture("ae-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ae/products?productCodes=SM-A576BDBMMEA&fields=SIMPLE_INFO": [200, fixture("ae-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ae/products?*": [200, fixture("ae-products-simple-info.json")],
});

export const aeArRoutes = (): Record<string, [number, string]> => ({
  [`${AE_AR_ROOT}sitemap.xml`]: [200, fixture("ae_ar-sitemap.xml")],
  [`${AE_AR_ROOT}b2c-sitemap.xml`]: [200, fixture("ae_ar-b2c-sitemap.xml")],
  [`${AE_AR_ROOT}top_sitemap.xml`]: [200, fixture("ae_ar-top-sitemap.xml")],
  [`${AE_AR_ROOT}im-sitemap.xml`]: [200, fixture("ae_ar-im-sitemap.xml")],
  [AE_AR_ROOT]: [200, fixture("ae_ar-home.html")],
  [`${AE_AR_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("ae_ar-buy-galaxy-z-flip8.html")],
  [`${AE_AR_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("ae_ar-buy-galaxy-s26.html")],
  [`${AE_AR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("ae_ar-buy-galaxy-a57-5g.html")],
  [`${AE_AR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaemea/`]: [200, fixture("ae_ar-sku-sm-a176bzaemea.html")],
  [`${AE_AR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbmmea/`]: [200, fixture("ae_ar-sku-sm-a576bdbmmea.html")],
  [`${AE_AR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/`]: [200, fixture("ae_ar-sku-sm-s741bzvvmea.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ae_ar/products?productCodes=SM-A176BZAEMEA&fields=SIMPLE_INFO": [200, fixture("ae_ar-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ae_ar/products?productCodes=SM-A576BDBMMEA&fields=SIMPLE_INFO": [200, fixture("ae_ar-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ae_ar/products?*": [200, fixture("ae_ar-products-simple-info.json")],
});

export const noRoutes = (): Record<string, [number, string]> => ({
  [`${NO_ROOT}sitemap.xml`]: [200, fixture("no-sitemap.xml")],
  [`${NO_ROOT}b2c-sitemap.xml`]: [200, fixture("no-b2c-sitemap.xml")],
  [`${NO_ROOT}top_sitemap.xml`]: [200, fixture("no-top-sitemap.xml")],
  [`${NO_ROOT}im-sitemap.xml`]: [200, fixture("no-im-sitemap.xml")],
  [NO_ROOT]: [200, fixture("no-home.html")],
  [`${NO_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("no-buy-galaxy-z-flip8.html")],
  [`${NO_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("no-buy-galaxy-s26.html")],
  [`${NO_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("no-buy-galaxy-a57-5g.html")],
  [`${NO_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/`]: [200, fixture("no-sku-sm-a176bzkaeub.html")],
  [`${NO_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-icyblue-128gb-sm-a576blbbeub/`]: [200, fixture("no-sku-sm-a576blbbeub.html")],
  [`${NO_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeub/`]: [200, fixture("no-sku-sm-s741bzvgeub.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/no/products?productCodes=SM-A176BZKAEUB&fields=SIMPLE_INFO": [200, fixture("no-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/no/products?productCodes=SM-A576BLBBEUB&fields=SIMPLE_INFO": [200, fixture("no-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/no/products?*": [200, fixture("no-products-simple-info.json")],
});

export const sgRoutes = (): Record<string, [number, string]> => ({
  [`${SG_ROOT}sitemap.xml`]: [200, fixture("sg-sitemap.xml")],
  [`${SG_ROOT}b2c-sitemap.xml`]: [200, fixture("sg-b2c-sitemap.xml")],
  [`${SG_ROOT}top_sitemap.xml`]: [200, fixture("sg-top-sitemap.xml")],
  [`${SG_ROOT}im-sitemap.xml`]: [200, fixture("sg-im-sitemap.xml")],
  [SG_ROOT]: [200, fixture("sg-home.html")],
  [`${SG_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("sg-buy-galaxy-z-flip8.html")],
  [`${SG_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("sg-buy-galaxy-s26.html")],
  [`${SG_ROOT}smartphones/galaxy-a57/buy/`]: [200, fixture("sg-buy-galaxy-a57.html")],
  [`${SG_ROOT}smartphones/galaxy-a/galaxy-a17-5g-blue-128gb-sm-a176bzbjxsp/`]: [200, fixture("sg-sku-sm-a176bzbjxsp.html")],
  [`${SG_ROOT}smartphones/galaxy-a/galaxy-a17-5g-blue-128gb-sm-a176bzbhxsp/`]: [200, fixture("sg-sku-sm-a176bzbhxsp.html")],
  [`${SG_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkjxsp/`]: [200, fixture("sg-sku-sm-a176bzkjxsp.html")],
  [`${SG_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbqxsp/`]: [200, fixture("sg-sku-sm-a576bdbqxsp.html")],
  [`${SG_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvcxsp/`]: [200, fixture("sg-sku-sm-s741bzvcxsp.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/sg/products?productCodes=SM-A176BZBJXSP&fields=SIMPLE_INFO": [200, fixture("sg-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/sg/products?productCodes=SM-A576BDBQXSP&fields=SIMPLE_INFO": [200, fixture("sg-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/sg/products?*": [200, fixture("sg-products-simple-info.json")],
});
export const roRoutes = (): Record<string, [number, string]> => ({
  [`${RO_ROOT}sitemap.xml`]: [200, fixture("ro-sitemap.xml")],
  [`${RO_ROOT}b2c-sitemap.xml`]: [200, fixture("ro-b2c-sitemap.xml")],
  [`${RO_ROOT}top_sitemap.xml`]: [200, fixture("ro-top-sitemap.xml")],
  [`${RO_ROOT}im-sitemap.xml`]: [200, fixture("ro-im-sitemap.xml")],
  [RO_ROOT]: [200, fixture("ro-home.html")],
  [`${RO_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("ro-buy-galaxy-z-flip8.html")],
  [`${RO_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("ro-buy-galaxy-s26.html")],
  [`${RO_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("ro-buy-galaxy-a57-5g.html")],
  [`${RO_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`]: [200, fixture("ro-sku-sm-a176bzkaeue.html")],
  [`${RO_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeue/`]: [200, fixture("ro-sku-sm-a176bzkdeue.html")],
  [`${RO_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-icyblue-128gb-sm-a576blbbeue/`]: [200, fixture("ro-sku-sm-a576blbbeue.html")],
  [`${RO_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/`]: [200, fixture("ro-sku-sm-s741bzvgeue.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ro/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO": [200, fixture("ro-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ro/products?productCodes=SM-A576BLBBEUE&fields=SIMPLE_INFO": [200, fixture("ro-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ro/products?*": [200, fixture("ro-products-simple-info.json")],
});

export const ukRoutes = (): Record<string, [number, string]> => ({
  [`${UK_ROOT}sitemap.xml`]: [200, fixture("uk-sitemap.xml")],
  [`${UK_ROOT}b2c-sitemap.xml`]: [200, fixture("uk-b2c-sitemap.xml")],
  [`${UK_ROOT}top_sitemap.xml`]: [200, fixture("uk-top-sitemap.xml")],
  [`${UK_ROOT}im-sitemap.xml`]: [200, fixture("uk-im-sitemap.xml")],
  [UK_ROOT]: [200, fixture("uk-home.html")],
  [`${UK_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("uk-buy-galaxy-z-flip8.html")],
  [`${UK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("uk-buy-galaxy-a57-5g.html")],
  [`${UK_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/`]: [200, fixture("uk-sku-sm-a176bzkaeub.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/uk/products?productCodes=SM-A176BZKAEUB&fields=SIMPLE_INFO": [200, fixture("uk-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/uk/products?*": [200, fixture("uk-products-simple-info.json")],
  "https://p1.ecom.samsung.com/v1/exchange/api/gbr/trade-in/sku-devices/uk/SM-F776BZKGEUB": [200, fixture("uk-sku-devices-SM-F776BZKGEUB.json")],
});

export const thRoutes = (): Record<string, [number, string]> => ({
  [`${TH_ROOT}sitemap.xml`]: [200, fixture("th-sitemap.xml")],
  [`${TH_ROOT}b2c-sitemap.xml`]: [200, fixture("th-b2c-sitemap.xml")],
  [`${TH_ROOT}top_sitemap.xml`]: [200, fixture("th-top-sitemap.xml")],
  [`${TH_ROOT}im-sitemap.xml`]: [200, fixture("th-im-sitemap.xml")],
  [TH_ROOT]: [200, fixture("th-home.html")],
  [`${TH_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("th-buy-galaxy-z-flip8.html")],
  [`${TH_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("th-buy-galaxy-s26.html")],
  [`${TH_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("th-buy-galaxy-s26-ultra.html")],
  [`${TH_ROOT}smartphones/galaxy-a57/buy/`]: [200, fixture("th-buy-galaxy-a57.html")],
  [`${TH_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkjthl/`]: [200, fixture("th-sku-sm-a176bzkjthl.html")],
  [`${TH_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkjthl/buy/`]: [200, fixture("th-sku-sm-a176bzkjthl.html")],
  [`${TH_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkkthl/`]: [200, fixture("th-sku-sm-a176bzkkthl.html")],
  [`${TH_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkkthl/buy/`]: [200, fixture("th-sku-sm-a176bzkkthl.html")],
  [`${TH_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbtthl/`]: [200, fixture("th-sku-sm-a576bdbtthl.html")],
  [`${TH_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzasthl/`]: [200, fixture("th-sku-sm-a576bzasthl.html")],
  [`${TH_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-128gb-sm-s741bzvbthl/`]: [200, fixture("th-sku-sm-s741bzvbthl.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/th/products?productCodes=SM-A176BZKJTHL&fields=SIMPLE_INFO": [200, fixture("th-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/th/products?productCodes=SM-A576BDBTTHL&fields=SIMPLE_INFO": [200, fixture("th-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/th/products?productCodes=SM-S741BZVBTHL&fields=SIMPLE_INFO": [200, fixture("th-products-s26fe.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/th/products?*": [200, fixture("th-products-simple-info.json")],
});

export const clRoutes = (): Record<string, [number, string]> => ({
  [`${CL_ROOT}sitemap.xml`]: [200, fixture("cl-sitemap.xml")],
  [`${CL_ROOT}b2c-sitemap.xml`]: [200, fixture("cl-b2c-sitemap.xml")],
  [`${CL_ROOT}top_sitemap.xml`]: [200, fixture("cl-top-sitemap.xml")],
  [`${CL_ROOT}im-sitemap.xml`]: [200, fixture("cl-im-sitemap.xml")],
  [CL_ROOT]: [200, fixture("cl-home.html")],
  [`${CL_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("cl-buy-galaxy-s26.html")],
  [`${CL_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("cl-buy-galaxy-s26-ultra.html")],
  [`${CL_ROOT}smartphones/galaxy-z-flip7/buy/`]: [200, fixture("cl-buy-galaxy-z-flip7.html")],
  [`${CL_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkoltl/`]: [200, fixture("cl-sku-sm-a176bzkoltl.html")],
  [`${CL_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkoltl/buy/`]: [200, fixture("cl-sku-sm-a176bzkoltl.html")],
  [`${CL_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkqltl/`]: [200, fixture("cl-sku-sm-a176bzkqltl.html")],
  [`${CL_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkqltl/buy/`]: [200, fixture("cl-sku-sm-a176bzkqltl.html")],
  [`${CL_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbfltl/`]: [200, fixture("cl-sku-sm-a576bdbfltl.html")],
  [`${CL_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbfltl/buy/`]: [200, fixture("cl-sku-sm-a576bdbfltl.html")],
  [`${CL_ROOT}smartphones/galaxy-s/galaxy-s26-fe-pistachio-512gb-sm-s741blgpltl/`]: [200, fixture("cl-sku-sm-s741blgpltl.html")],
  [`${CL_ROOT}smartphones/galaxy-s/galaxy-s26-fe-pistachio-512gb-sm-s741blgpltl/buy/`]: [200, fixture("cl-sku-sm-s741blgpltl.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/cl/products?productCodes=SM-A176BZKOLTL&fields=SIMPLE_INFO": [200, fixture("cl-products-a17-128.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/cl/products?productCodes=SM-A176BZKQLTL&fields=SIMPLE_INFO": [200, fixture("cl-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/cl/products?productCodes=SM-A576BDBFLTL&fields=SIMPLE_INFO": [200, fixture("cl-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/cl/products?productCodes=SM-S741BLGPLTL&fields=SIMPLE_INFO": [200, fixture("cl-products-s26fe.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/cl/products?*": [200, fixture("cl-products-simple-info.json")],
    });

export const kzRoutes = (): Record<string, [number, string]> => ({
  [`${KZ_ROOT}sitemap.xml`]: [200, fixture("kz-sitemap.xml")],
  [`${KZ_ROOT}b2c-sitemap.xml`]: [200, fixture("kz-b2c-sitemap.xml")],
  [`${KZ_ROOT}top_sitemap.xml`]: [200, fixture("kz-top-sitemap.xml")],
  [`${KZ_ROOT}im-sitemap.xml`]: [200, fixture("kz-im-sitemap.xml")],
  [KZ_ROOT]: [200, fixture("kz-home.html")],
  [`${KZ_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("kz-buy-galaxy-z-flip8.html")],
  [`${KZ_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("kz-buy-galaxy-s26.html")],
  [`${KZ_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("kz-buy-galaxy-s26-ultra.html")],
  [`${KZ_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("kz-buy-galaxy-a57.html")],
  [`${KZ_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkcskz/`]: [200, fixture("kz-sku-sm-a175fzkcskz.html")],
  [`${KZ_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkcskz/buy/`]: [200, fixture("kz-sku-sm-a175fzkcskz.html")],
  [`${KZ_ROOT}smartphones/galaxy-a/galaxy-a17-black-256gb-sm-a175fzkoskz/`]: [200, fixture("kz-sku-sm-a175fzkoskz.html")],
  [`${KZ_ROOT}smartphones/galaxy-a/galaxy-a17-black-256gb-sm-a175fzkoskz/buy/`]: [200, fixture("kz-sku-sm-a175fzkoskz.html")],
  [`${KZ_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzafskz/`]: [200, fixture("kz-sku-sm-a576bzafskz.html")],
  [`${KZ_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbfskz/`]: [200, fixture("kz-sku-sm-a576bdbfskz.html")],
  [`${KZ_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-128gb-sm-s741bzvbskz/`]: [200, fixture("kz-sku-sm-s741bzvbskz.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/kz/products?productCodes=SM-A175FZKOSKZ&fields=SIMPLE_INFO": [200, fixture("kz-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/kz/products?productCodes=SM-A576BZAFSKZ&fields=SIMPLE_INFO": [200, fixture("kz-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/kz/products?*": [200, fixture("kz-products-simple-info.json")],
});
export const siRoutes = (): Record<string, [number, string]> => ({
  [`${SI_ROOT}sitemap.xml`]: [200, fixture("si-sitemap.xml")],
  [`${SI_ROOT}b2c-sitemap.xml`]: [200, fixture("si-b2c-sitemap.xml")],
  [`${SI_ROOT}top_sitemap.xml`]: [200, fixture("si-top-sitemap.xml")],
  [`${SI_ROOT}im-sitemap.xml`]: [200, fixture("si-im-sitemap.xml")],
  [SI_ROOT]: [200, fixture("si-home.html")],
  [`${SI_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("si-buy-galaxy-z-flip8.html")],
  [`${SI_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("si-buy-galaxy-s26.html")],
  [`${SI_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("si-buy-galaxy-s26-ultra.html")],
  [`${SI_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("si-buy-galaxy-a57.html")],
  [`${SI_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeue/`]: [200, fixture("si-sku-sm-a176bzkdeue.html")],
  [`${SI_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeue/buy/`]: [200, fixture("si-sku-sm-a176bzkdeue.html")],
  [`${SI_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbdeue/`]: [200, fixture("si-sku-sm-a576bdbdeue.html")],
  [`${SI_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzadeue/`]: [200, fixture("si-sku-sm-a576bzadeue.html")],
  [`${SI_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/`]: [200, fixture("si-sku-sm-s741bzvgeue.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/si/products?productCodes=SM-A176BZKDEUE&fields=SIMPLE_INFO": [200, fixture("si-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/si/products?productCodes=SM-A576BZADEUE&fields=SIMPLE_INFO": [200, fixture("si-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/si/products?*": [200, fixture("si-products-simple-info.json")],
});

export const hrRoutes = (): Record<string, [number, string]> => ({
  [`${HR_ROOT}sitemap.xml`]: [200, fixture("hr-sitemap.xml")],
  [`${HR_ROOT}b2c-sitemap.xml`]: [200, fixture("hr-b2c-sitemap.xml")],
  [`${HR_ROOT}top_sitemap.xml`]: [200, fixture("hr-top-sitemap.xml")],
  [`${HR_ROOT}im-sitemap.xml`]: [200, fixture("hr-im-sitemap.xml")],
  [HR_ROOT]: [200, fixture("hr-home.html")],
  [`${HR_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("hr-buy-galaxy-z-flip8.html")],
  [`${HR_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("hr-buy-galaxy-s26.html")],
  [`${HR_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("hr-buy-galaxy-s26-ultra.html")],
  [`${HR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("hr-buy-galaxy-a57-5g.html")],
  [`${HR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`]: [200, fixture("hr-sku-sm-a176bzkaeue.html")],
  [`${HR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/buy/`]: [200, fixture("hr-sku-sm-a176bzkaeue.html")],
  [`${HR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeue/`]: [200, fixture("hr-sku-sm-a176bzkdeue.html")],
  [`${HR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeue/buy/`]: [200, fixture("hr-sku-sm-a176bzkdeue.html")],
  [`${HR_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeue/`]: [200, fixture("hr-sku-sm-a175fzkbeue.html")],
  [`${HR_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeue/buy/`]: [200, fixture("hr-sku-sm-a175fzkbeue.html")],
  [`${HR_ROOT}smartphones/galaxy-a/galaxy-a17-black-256gb-sm-a175fzkeeue/`]: [200, fixture("hr-sku-sm-a175fzkeeue.html")],
  [`${HR_ROOT}smartphones/galaxy-a/galaxy-a17-black-256gb-sm-a175fzkeeue/buy/`]: [200, fixture("hr-sku-sm-a175fzkeeue.html")],
  [`${HR_ROOT}smartphones/galaxy-a/galaxy-a17-gray-128gb-sm-a175fzabeue/`]: [200, fixture("hr-sku-sm-a175fzabeue.html")],
  [`${HR_ROOT}smartphones/galaxy-a/galaxy-a17-gray-128gb-sm-a175fzabeue/buy/`]: [200, fixture("hr-sku-sm-a175fzabeue.html")],
  [`${HR_ROOT}smartphones/galaxy-a/galaxy-a17-light-blue-128gb-sm-a175flbbeue/`]: [200, fixture("hr-sku-sm-a175flbbeue.html")],
  [`${HR_ROOT}smartphones/galaxy-a/galaxy-a17-light-blue-128gb-sm-a175flbbeue/buy/`]: [200, fixture("hr-sku-sm-a175flbbeue.html")],
  [`${HR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbbeue/`]: [200, fixture("hr-sku-sm-a576bdbbeue.html")],
  [`${HR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzadeue/`]: [200, fixture("hr-sku-sm-a576bzadeue.html")],
  [`${HR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-128gb-sm-s741bzvdeue/`]: [200, fixture("hr-sku-sm-s741bzvdeue.html")],
  [`${HR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/`]: [200, fixture("hr-sku-sm-s741bzvgeue.html")],
  [`${HR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-pistachio-256gb-sm-s741blggeue/`]: [200, fixture("hr-sku-sm-s741blggeue.html")],
  [`${HR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-graphite-128gb-sm-s741bzkdeue/`]: [200, fixture("hr-sku-sm-s741bzkdeue.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/hr/products?productCodes=SM-A175FZKBEUE&fields=SIMPLE_INFO": [200, fixture("hr-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/hr/products?productCodes=SM-A576BDBBEUE&fields=SIMPLE_INFO": [200, fixture("hr-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/hr/products?productCodes=SM-S741BZVGEUB&fields=SIMPLE_INFO": [200, fixture("hr-products-s26fe.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/hr/products?*": [200, fixture("hr-products-simple-info.json")],
});

export const ltRoutes = (): Record<string, [number, string]> => ({
  [`${LT_ROOT}sitemap.xml`]: [200, fixture("lt-sitemap.xml")],
  [`${LT_ROOT}b2c-sitemap.xml`]: [200, fixture("lt-b2c-sitemap.xml")],
  [`${LT_ROOT}top_sitemap.xml`]: [200, fixture("lt-top-sitemap.xml")],
  [`${LT_ROOT}im-sitemap.xml`]: [200, fixture("lt-im-sitemap.xml")],
  [LT_ROOT]: [200, fixture("lt-home.html")],
  [`${LT_ROOT}smartphones/galaxy-flip8/buy/`]: [200, fixture("lt-buy-galaxy-flip8.html")],
  [`${LT_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("lt-buy-galaxy-s26.html")],
  [`${LT_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("lt-buy-galaxy-s26-ultra.html")],
  [`${LT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("lt-buy-galaxy-a57.html")],
  [`${LT_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`]: [200, fixture("lt-sku-sm-a176bzkaeue.html")],
  [`${LT_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/buy/`]: [200, fixture("lt-sku-sm-a176bzkaeue.html")],
  [`${LT_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeue/`]: [200, fixture("lt-sku-sm-a175fzkbeue.html")],
  [`${LT_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeue/buy/`]: [200, fixture("lt-sku-sm-a175fzkbeue.html")],
  [`${LT_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzadeue/`]: [200, fixture("lt-sku-sm-a576bzadeue.html")],
  [`${LT_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-icyblue-256gb-sm-a576blbdeue/`]: [200, fixture("lt-sku-sm-a576blbdeue.html")],
  [`${LT_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-128gb-sm-s741bzvdeue/`]: [200, fixture("lt-sku-sm-s741bzvdeue.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/lt/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO": [200, fixture("lt-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/lt/products?productCodes=SM-A175FZKBEUE&fields=SIMPLE_INFO": [200, fixture("lt-products-a17-4g.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/lt/products?productCodes=SM-A576BZADEUE&fields=SIMPLE_INFO": [200, fixture("lt-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/lt/products?productCodes=SM-A576BLBDEUE&fields=SIMPLE_INFO": [200, fixture("lt-products-a57-icy.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/lt/products?productCodes=SM-S741BZVDEUE&fields=SIMPLE_INFO": [200, fixture("lt-products-s26fe.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/lt/products?*": [200, fixture("lt-products-simple-info.json")],
});

export const grRoutes = (): Record<string, [number, string]> => ({
  [`${GR_ROOT}sitemap.xml`]: [200, fixture("gr-sitemap.xml")],
  [`${GR_ROOT}b2c-sitemap.xml`]: [200, fixture("gr-b2c-sitemap.xml")],
  [`${GR_ROOT}top_sitemap.xml`]: [200, fixture("gr-top-sitemap.xml")],
  [`${GR_ROOT}im-sitemap.xml`]: [200, fixture("gr-im-sitemap.xml")],
  [GR_ROOT]: [200, fixture("gr-home.html")],
  [`${GR_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("gr-buy-galaxy-z-flip8.html")],
  [`${GR_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("gr-buy-galaxy-s26.html")],
  [`${GR_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("gr-buy-galaxy-s26-ultra.html")],
  [`${GR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("gr-buy-galaxy-a57.html")],
  [`${GR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`]: [200, fixture("gr-sku-sm-a176bzkaeue.html")],
  [`${GR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/buy/`]: [200, fixture("gr-sku-sm-a176bzkaeue.html")],
  [`${GR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeue/`]: [200, fixture("gr-sku-sm-a176bzkdeue.html")],
  [`${GR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeue/buy/`]: [200, fixture("gr-sku-sm-a176bzkdeue.html")],
  [`${GR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbdeue/`]: [200, fixture("gr-sku-sm-a576bdbdeue.html")],
  [`${GR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-128gb-sm-s741bzvdeue/`]: [200, fixture("gr-sku-sm-s741bzvdeue.html")],
  [`${GR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-graphite-256gb-sm-s741bzkgeue/`]: [200, fixture("gr-sku-sm-s741bzkgeue.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/gr/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO": [200, fixture("gr-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/gr/products?productCodes=SM-A576BDBDEUE&fields=SIMPLE_INFO": [200, fixture("gr-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/gr/products?*": [200, fixture("gr-products-simple-info.json")],
});

export const huRoutes = (): Record<string, [number, string]> => ({
  [`${HU_ROOT}sitemap.xml`]: [200, fixture("hu-sitemap.xml")],
  [`${HU_ROOT}b2c-sitemap.xml`]: [200, fixture("hu-b2c-sitemap.xml")],
  [`${HU_ROOT}top_sitemap.xml`]: [200, fixture("hu-top-sitemap.xml")],
  [`${HU_ROOT}im-sitemap.xml`]: [200, fixture("hu-im-sitemap.xml")],
  [HU_ROOT]: [200, fixture("hu-home.html")],
  [`${HU_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("hu-buy-galaxy-z-flip8.html")],
  [`${HU_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("hu-buy-galaxy-s26.html")],
  [`${HU_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("hu-buy-galaxy-s26-ultra.html")],
  [`${HU_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("hu-buy-galaxy-a57.html")],
  [`${HU_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`]: [200, fixture("hu-sku-sm-a176bzkaeue.html")],
  [`${HU_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/buy/`]: [200, fixture("hu-sku-sm-a176bzkaeue.html")],
  [`${HU_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeue/`]: [200, fixture("hu-sku-sm-a176bzkdeue.html")],
  [`${HU_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeue/buy/`]: [200, fixture("hu-sku-sm-a176bzkdeue.html")],
  [`${HU_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-256gb-sm-a176bzadeue/`]: [200, fixture("hu-sku-sm-a176bzadeue.html")],
  [`${HU_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-256gb-sm-a176bzadeue/buy/`]: [200, fixture("hu-sku-sm-a176bzadeue.html")],
  [`${HU_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzadeue/`]: [200, fixture("hu-sku-sm-a576bzadeue.html")],
  [`${HU_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzadeue/buy/`]: [200, fixture("hu-sku-sm-a576bzadeue.html")],
  [`${HU_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-128gb-sm-s741bzvdeue/`]: [200, fixture("hu-sku-sm-s741bzvdeue.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/hu/products?productCodes=SM-A176BZKDEUE&fields=SIMPLE_INFO": [200, fixture("hu-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/hu/products?productCodes=SM-A576BZADEUE&fields=SIMPLE_INFO": [200, fixture("hu-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/hu/products?*": [200, fixture("hu-products-simple-info.json")],
});

export const uaRoutes = (): Record<string, [number, string]> => ({
  [`${UA_ROOT}sitemap.xml`]: [200, fixture("ua-sitemap.xml")],
  [`${UA_ROOT}b2c-sitemap.xml`]: [200, fixture("ua-b2c-sitemap.xml")],
  [`${UA_ROOT}top_sitemap.xml`]: [200, fixture("ua-top-sitemap.xml")],
  [`${UA_ROOT}im-sitemap.xml`]: [200, fixture("ua-im-sitemap.xml")],
  [UA_ROOT]: [200, fixture("ua-home.html")],
  // No galaxy-z-flip8/buy/ route: the page answers 404 in Ukraine, so getProduct rejects unknown_family.
  [`${UA_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("ua-buy-galaxy-s26.html")],
  [`${UA_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("ua-buy-galaxy-s26-ultra.html")],
  [`${UA_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("ua-buy-galaxy-a57.html")],
  [`${UA_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeuc/`]: [200, fixture("ua-sku-sm-a175fzkbeuc.html")],
  [`${UA_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeuc/buy/`]: [200, fixture("ua-sku-sm-a175fzkbeuc.html")],
  [`${UA_ROOT}smartphones/galaxy-a/galaxy-a17-gray-256gb-sm-a175fzaeeuc/`]: [200, fixture("ua-sku-sm-a175fzaeeuc.html")],
  [`${UA_ROOT}smartphones/galaxy-a/galaxy-a17-gray-256gb-sm-a175fzaeeuc/buy/`]: [200, fixture("ua-sku-sm-a175fzaeeuc.html")],
  [`${UA_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzadeuc/`]: [200, fixture("ua-sku-sm-a576bzadeuc.html")],
  [`${UA_ROOT}smartphones/galaxy-s/galaxy-s26-fe-graphite-128gb-sm-s741bzkdeuc/`]: [200, fixture("ua-sku-sm-s741bzkdeuc.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ua/products?productCodes=SM-A175FZAEEUC&fields=SIMPLE_INFO": [200, fixture("ua-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ua/products?productCodes=SM-A576BZADEUC&fields=SIMPLE_INFO": [200, fixture("ua-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ua/products?*": [200, fixture("ua-products-simple-info.json")],
});

export const lvRoutes = (): Record<string, [number, string]> => ({
  [`${LV_ROOT}sitemap.xml`]: [200, fixture("lv-sitemap.xml")],
  [`${LV_ROOT}b2c-sitemap.xml`]: [200, fixture("lv-b2c-sitemap.xml")],
  [`${LV_ROOT}top_sitemap.xml`]: [200, fixture("lv-top-sitemap.xml")],
  [`${LV_ROOT}im-sitemap.xml`]: [200, fixture("lv-im-sitemap.xml")],
  [LV_ROOT]: [200, fixture("lv-home.html")],
  [`${LV_ROOT}smartphones/galaxy-flip8/buy/`]: [200, fixture("lv-buy-galaxy-flip8.html")],
  [`${LV_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("lv-buy-galaxy-s26.html")],
  [`${LV_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("lv-buy-galaxy-s26-ultra.html")],
  [`${LV_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("lv-buy-galaxy-a57.html")],
  [`${LV_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`]: [200, fixture("lv-sku-sm-a176bzkaeue.html")],
  [`${LV_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/buy/`]: [200, fixture("lv-sku-sm-a176bzkaeue.html")],
  [`${LV_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeue/`]: [200, fixture("lv-sku-sm-a175fzkbeue.html")],
  [`${LV_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeue/buy/`]: [200, fixture("lv-sku-sm-a175fzkbeue.html")],
  [`${LV_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzadeue/`]: [200, fixture("lv-sku-sm-a576bzadeue.html")],
  [`${LV_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-icyblue-256gb-sm-a576blbdeue/`]: [200, fixture("lv-sku-sm-a576blbdeue.html")],
  [`${LV_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-128gb-sm-s741bzvdeue/`]: [200, fixture("lv-sku-sm-s741bzvdeue.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/lv/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO": [200, fixture("lv-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/lv/products?productCodes=SM-A175FZKBEUE&fields=SIMPLE_INFO": [200, fixture("lv-products-a17-4g.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/lv/products?productCodes=SM-A576BZADEUE&fields=SIMPLE_INFO": [200, fixture("lv-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/lv/products?productCodes=SM-A576BLBDEUE&fields=SIMPLE_INFO": [200, fixture("lv-products-a57-icy.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/lv/products?productCodes=SM-S741BZVDEUE&fields=SIMPLE_INFO": [200, fixture("lv-products-s26fe.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/lv/products?*": [200, fixture("lv-products-simple-info.json")],
});

export const eeRoutes = (): Record<string, [number, string]> => ({
  [`${EE_ROOT}sitemap.xml`]: [200, fixture("ee-sitemap.xml")],
  [`${EE_ROOT}b2c-sitemap.xml`]: [200, fixture("ee-b2c-sitemap.xml")],
  [`${EE_ROOT}top_sitemap.xml`]: [200, fixture("ee-top-sitemap.xml")],
  [`${EE_ROOT}im-sitemap.xml`]: [200, fixture("ee-im-sitemap.xml")],
  [EE_ROOT]: [200, fixture("ee-home.html")],
  [`${EE_ROOT}smartphones/galaxy-flip8/buy/`]: [200, fixture("ee-buy-galaxy-flip8.html")],
  [`${EE_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("ee-buy-galaxy-s26.html")],
  [`${EE_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("ee-buy-galaxy-s26-ultra.html")],
  [`${EE_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("ee-buy-galaxy-a57.html")],
  [`${EE_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`]: [200, fixture("ee-sku-sm-a176bzkaeue.html")],
  [`${EE_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/buy/`]: [200, fixture("ee-sku-sm-a176bzkaeue.html")],
  [`${EE_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeue/`]: [200, fixture("ee-sku-sm-a175fzkbeue.html")],
  [`${EE_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeue/buy/`]: [200, fixture("ee-sku-sm-a175fzkbeue.html")],
  [`${EE_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzadeue/`]: [200, fixture("ee-sku-sm-a576bzadeue.html")],
  [`${EE_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-icyblue-256gb-sm-a576blbdeue/`]: [200, fixture("ee-sku-sm-a576blbdeue.html")],
  [`${EE_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-128gb-sm-s741bzvdeue/`]: [200, fixture("ee-sku-sm-s741bzvdeue.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ee/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO": [200, fixture("ee-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ee/products?productCodes=SM-A175FZKBEUE&fields=SIMPLE_INFO": [200, fixture("ee-products-a17-4g.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ee/products?productCodes=SM-A576BZADEUE&fields=SIMPLE_INFO": [200, fixture("ee-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ee/products?productCodes=SM-A576BLBDEUE&fields=SIMPLE_INFO": [200, fixture("ee-products-a57-icy.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ee/products?productCodes=SM-S741BZVDEUE&fields=SIMPLE_INFO": [200, fixture("ee-products-s26fe.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ee/products?*": [200, fixture("ee-products-simple-info.json")],
});

export const iqKuRoutes = (): Record<string, [number, string]> => ({
  [`${IQ_KU_ROOT}sitemap.xml`]: [200, fixture("iq_ku-sitemap.xml")],
  [`${IQ_KU_ROOT}b2c-sitemap.xml`]: [200, fixture("iq_ku-b2c-sitemap.xml")],
  [`${IQ_KU_ROOT}top_sitemap.xml`]: [200, fixture("iq_ku-top-sitemap.xml")],
  [`${IQ_KU_ROOT}im-sitemap.xml`]: [200, fixture("iq_ku-im-sitemap.xml")],
  [IQ_KU_ROOT]: [200, fixture("iq_ku-home.html")],
  [`${IQ_KU_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("iq_ku-buy-galaxy-s26.html")],
  [`${IQ_KU_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("iq_ku-buy-galaxy-s26-ultra.html")],
  [`${IQ_KU_ROOT}smartphones/galaxy-z-flip7/buy/`]: [200, fixture("iq_ku-buy-galaxy-z-flip7.html")],
  [`${IQ_KU_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/`]: [200, fixture("iq_ku-sku-sm-s741bzvvmea.html")],
  [`${IQ_KU_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/buy/`]: [200, fixture("iq_ku-sku-sm-s741bzvvmea.html")],
  [`${IQ_KU_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkgmea/`]: [200, fixture("iq_ku-sku-sm-a176bzkgmea.html")],
  [`${IQ_KU_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkgmea/buy/`]: [200, fixture("iq_ku-sku-sm-a176bzkgmea.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ku/products?productCodes=SM-A576BZAPMEA&fields=SIMPLE_INFO": [200, fixture("iq_ku-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ku/products?productCodes=SM-A176BZKGMEA&fields=SIMPLE_INFO": [200, fixture("iq_ku-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ku/products?productCodes=SM-S741BZVVMEA&fields=SIMPLE_INFO": [200, fixture("iq_ku-products-s26fe.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ku/products?*": [200, fixture("iq_ku-products-simple-info.json")],
});

export const nzRoutes = (): Record<string, [number, string]> => ({
  [`${NZ_ROOT}sitemap.xml`]: [200, fixture("nz-sitemap.xml")],
  [`${NZ_ROOT}b2c-sitemap.xml`]: [200, fixture("nz-b2c-sitemap.xml")],
  [`${NZ_ROOT}top_sitemap.xml`]: [200, fixture("nz-top-sitemap.xml")],
  [`${NZ_ROOT}im-sitemap.xml`]: [200, fixture("nz-im-sitemap.xml")],
  [NZ_ROOT]: [200, fixture("nz-home.html")],
  [`${NZ_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("nz-buy-galaxy-z-flip8.html")],
  [`${NZ_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("nz-buy-galaxy-s26.html")],
  [`${NZ_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("nz-buy-galaxy-s26-ultra.html")],
  [`${NZ_ROOT}smartphones/galaxy-a57/buy/`]: [200, fixture("nz-buy-galaxy-a57.html")],
  [`${NZ_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkhxnz/`]: [200, fixture("nz-sku-sm-a176bzkhxnz.html")],
  [`${NZ_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkhxnz/buy/`]: [200, fixture("nz-sku-sm-a176bzkhxnz.html")],
  [`${NZ_ROOT}smartphones/galaxy-a/galaxy-a17-5g-blue-128gb-sm-a176bzbhxnz/`]: [200, fixture("nz-sku-sm-a176bzbhxnz.html")],
  [`${NZ_ROOT}smartphones/galaxy-a/galaxy-a17-5g-blue-128gb-sm-a176bzbhxnz/buy/`]: [200, fixture("nz-sku-sm-a176bzbhxnz.html")],
  [`${NZ_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzknxnz/`]: [200, fixture("nz-sku-sm-a175fzknxnz.html")],
  [`${NZ_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzknxnz/buy/`]: [200, fixture("nz-sku-sm-a175fzknxnz.html")],
  [`${NZ_ROOT}smartphones/galaxy-a/galaxy-a17-light-blue-128gb-sm-a175flbnxnz/`]: [200, fixture("nz-sku-sm-a175flbnxnz.html")],
  [`${NZ_ROOT}smartphones/galaxy-a/galaxy-a17-light-blue-128gb-sm-a175flbnxnz/buy/`]: [200, fixture("nz-sku-sm-a175flbnxnz.html")],
  [`${NZ_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbsxnz/`]: [200, fixture("nz-sku-sm-a576bdbsxnz.html")],
  [`${NZ_ROOT}smartphones/galaxy-s/galaxy-s26-fe-graphite-128gb-sm-s741bzkbxnz/`]: [200, fixture("nz-sku-sm-s741bzkbxnz.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/nz/products?*": [200, fixture("nz-products-simple-info.json")],
});

export const skRoutes = (): Record<string, [number, string]> => ({
  [`${SK_ROOT}sitemap.xml`]: [200, fixture("sk-sitemap.xml")],
  [`${SK_ROOT}b2c-sitemap.xml`]: [200, fixture("sk-b2c-sitemap.xml")],
  [`${SK_ROOT}top_sitemap.xml`]: [200, fixture("sk-top-sitemap.xml")],
  [`${SK_ROOT}im-sitemap.xml`]: [200, fixture("sk-im-sitemap.xml")],
  [SK_ROOT]: [200, fixture("sk-home.html")],
  [`${SK_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("sk-buy-galaxy-z-flip8.html")],
  [`${SK_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("sk-buy-galaxy-s26.html")],
  [`${SK_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("sk-buy-galaxy-s26-ultra.html")],
  [`${SK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("sk-buy-galaxy-a57.html")],
  [`${SK_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`]: [200, fixture("sk-sku-sm-a176bzkaeue.html")],
  [`${SK_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/buy/`]: [200, fixture("sk-sku-sm-a176bzkaeue.html")],
  [`${SK_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeue/`]: [200, fixture("sk-sku-sm-a175fzkbeue.html")],
  [`${SK_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeue/buy/`]: [200, fixture("sk-sku-sm-a175fzkbeue.html")],
  [`${SK_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbdeue/`]: [200, fixture("sk-sku-sm-a576bdbdeue.html")],
  [`${SK_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/`]: [200, fixture("sk-sku-sm-s741bzvgeue.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/sk/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO": [200, fixture("sk-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/sk/products?productCodes=SM-A175FZKBEUE&fields=SIMPLE_INFO": [200, fixture("sk-products-a17-4g.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/sk/products?productCodes=SM-A576BDBDEUE&fields=SIMPLE_INFO": [200, fixture("sk-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/sk/products?productCodes=SM-S741BZVGEUE&fields=SIMPLE_INFO": [200, fixture("sk-products-s26fe.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/sk/products?*": [200, fixture("sk-products-simple-info.json")],
});

export const bgRoutes = (): Record<string, [number, string]> => ({
  [`${BG_ROOT}sitemap.xml`]: [200, fixture("bg-sitemap.xml")],
  [`${BG_ROOT}b2c-sitemap.xml`]: [200, fixture("bg-b2c-sitemap.xml")],
  [`${BG_ROOT}top_sitemap.xml`]: [200, fixture("bg-top-sitemap.xml")],
  [`${BG_ROOT}im-sitemap.xml`]: [200, fixture("bg-im-sitemap.xml")],
  [BG_ROOT]: [200, fixture("bg-home.html")],
  [`${BG_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("bg-buy-galaxy-z-flip8.html")],
  [`${BG_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("bg-buy-galaxy-s26.html")],
  [`${BG_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("bg-buy-galaxy-s26-ultra.html")],
  [`${BG_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("bg-buy-galaxy-a57.html")],
  [`${BG_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`]: [200, fixture("bg-sku-sm-a176bzkaeue.html")],
  [`${BG_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkdeue/`]: [200, fixture("bg-sku-sm-a176bzkdeue.html")],
  [`${BG_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzadeue/`]: [200, fixture("bg-sku-sm-a576bzadeue.html")],
  [`${BG_ROOT}smartphones/galaxy-s/galaxy-s26-fe-graphite-256gb-sm-s741bzkgeue/`]: [200, fixture("bg-sku-sm-s741bzkgeue.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/bg/products?productCodes=SM-A176BZKDEUE&fields=SIMPLE_INFO": [200, fixture("bg-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/bg/products?productCodes=SM-A576BZADEUE&fields=SIMPLE_INFO": [200, fixture("bg-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/bg/products?*": [200, fixture("bg-products-simple-info.json")],
});

export const nlRoutes = (): Record<string, [number, string]> => ({
  [`${NL_ROOT}sitemap.xml`]: [200, fixture("nl-sitemap.xml")],
  [`${NL_ROOT}b2c-sitemap.xml`]: [200, fixture("nl-b2c-sitemap.xml")],
  [`${NL_ROOT}top_sitemap.xml`]: [200, fixture("nl-top-sitemap.xml")],
  [`${NL_ROOT}im-sitemap.xml`]: [200, fixture("nl-im-sitemap.xml")],
  [NL_ROOT]: [200, fixture("nl-home.html")],
  [`${NL_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("nl-buy-galaxy-z-flip8.html")],
  [`${NL_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("nl-buy-galaxy-s26.html")],
  [`${NL_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("nl-buy-galaxy-a57-5g.html")],
  [`${NL_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaaeub/`]: [200, fixture("nl-sku-sm-a176bzaaeub.html")],
  [`${NL_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbbeub/`]: [200, fixture("nl-sku-sm-a576bdbbeub.html")],
  [`${NL_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeub/`]: [200, fixture("nl-sku-sm-s741bzvgeub.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/nl/products?productCodes=SM-A176BZAAEUB&fields=SIMPLE_INFO": [200, fixture("nl-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/nl/products?productCodes=SM-A576BDBBEUB&fields=SIMPLE_INFO": [200, fixture("nl-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/nl/products?*": [200, fixture("nl-products-simple-info.json")],
  "https://p1.ecom.samsung.com/v1/exchange/api/nld/trade-in/sku-devices/nl/SM-F776BZKGEUB": [200, fixture("nl-sku-devices-SM-F776BZKGEUB.json")],
});

export const plRoutes = (): Record<string, [number, string]> => ({
  [`${PL_ROOT}sitemap.xml`]: [200, fixture("pl-sitemap.xml")],
  [`${PL_ROOT}b2c-sitemap.xml`]: [200, fixture("pl-b2c-sitemap.xml")],
  [`${PL_ROOT}top_sitemap.xml`]: [200, fixture("pl-top-sitemap.xml")],
  [`${PL_ROOT}im-sitemap.xml`]: [200, fixture("pl-im-sitemap.xml")],
  [PL_ROOT]: [200, fixture("pl-home.html")],
  [`${PL_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("pl-buy-galaxy-z-flip8.html")],
  [`${PL_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("pl-buy-galaxy-s26.html")],
  [`${PL_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("pl-buy-galaxy-a57-5g.html")],
  [`${PL_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaaeue/`]: [200, fixture("pl-sku-sm-a176bzaaeue.html")],
  [`${PL_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`]: [200, fixture("pl-sku-sm-a176bzkaeue.html")],
  [`${PL_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-256gb-sm-a176bzadeue/`]: [200, fixture("pl-sku-sm-a176bzadeue.html")],
  [`${PL_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbbeue/`]: [200, fixture("pl-sku-sm-a576bdbbeue.html")],
  [`${PL_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/`]: [200, fixture("pl-sku-sm-s741bzvgeue.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/pl/products?productCodes=SM-A176BZAAEUE&fields=SIMPLE_INFO": [200, fixture("pl-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/pl/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO": [200, fixture("pl-products-a17-black.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/pl/products?productCodes=SM-A576BDBBEUE&fields=SIMPLE_INFO": [200, fixture("pl-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/pl/products?*": [200, fixture("pl-products-simple-info.json")],
});

export const beRoutes = (): Record<string, [number, string]> => ({
  [`${BE_ROOT}sitemap.xml`]: [200, fixture("be-sitemap.xml")],
  [`${BE_ROOT}b2c-sitemap.xml`]: [200, fixture("be-b2c-sitemap.xml")],
  [`${BE_ROOT}top_sitemap.xml`]: [200, fixture("be-top-sitemap.xml")],
  [`${BE_ROOT}im-sitemap.xml`]: [200, fixture("be-im-sitemap.xml")],
  [BE_ROOT]: [200, fixture("be-home.html")],
  [`${BE_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("be-buy-galaxy-z-flip8.html")],
  [`${BE_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("be-buy-galaxy-s26.html")],
  [`${BE_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("be-buy-galaxy-a57-5g.html")],
  [`${BE_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaaeub/`]: [200, fixture("be-sku-sm-a176bzaaeub.html")],
  [`${BE_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbbeub/`]: [200, fixture("be-sku-sm-a576bdbbeub.html")],
  [`${BE_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeub/`]: [200, fixture("be-sku-sm-s741bzvgeub.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/be/products?productCodes=SM-A176BZAAEUB&fields=SIMPLE_INFO": [200, fixture("be-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/be/products?productCodes=SM-A576BDBBEUB&fields=SIMPLE_INFO": [200, fixture("be-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/be/products?*": [200, fixture("be-products-simple-info.json")],
  "https://p1.ecom.samsung.com/v1/exchange/api/bel/trade-in/sku-devices/be/SM-F776BZKGEUB": [200, fixture("be-sku-devices-SM-F776BZKGEUB.json")],
});

export const beFrRoutes = (): Record<string, [number, string]> => ({
  [`${BE_FR_ROOT}sitemap.xml`]: [200, fixture("be_fr-sitemap.xml")],
  [`${BE_FR_ROOT}b2c-sitemap.xml`]: [200, fixture("be_fr-b2c-sitemap.xml")],
  [`${BE_FR_ROOT}top_sitemap.xml`]: [200, fixture("be_fr-top-sitemap.xml")],
  [`${BE_FR_ROOT}im-sitemap.xml`]: [200, fixture("be_fr-im-sitemap.xml")],
  [BE_FR_ROOT]: [200, fixture("be_fr-home.html")],
  [`${BE_FR_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("be_fr-buy-galaxy-z-flip8.html")],
  [`${BE_FR_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("be_fr-buy-galaxy-s26.html")],
  [`${BE_FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("be_fr-buy-galaxy-a57-5g.html")],
  [`${BE_FR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaaeub/`]: [200, fixture("be_fr-sku-sm-a176bzaaeub.html")],
  [`${BE_FR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbbeub/`]: [200, fixture("be_fr-sku-sm-a576bdbbeub.html")],
  [`${BE_FR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeub/`]: [200, fixture("be_fr-sku-sm-s741bzvgeub.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/be_fr/products?productCodes=SM-A176BZAAEUB&fields=SIMPLE_INFO": [200, fixture("be_fr-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/be_fr/products?productCodes=SM-A576BDBBEUB&fields=SIMPLE_INFO": [200, fixture("be_fr-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/be_fr/products?*": [200, fixture("be_fr-products-simple-info.json")],
});

export const atRoutes = (): Record<string, [number, string]> => ({
  [`${AT_ROOT}sitemap.xml`]: [200, fixture("at-sitemap.xml")],
  [`${AT_ROOT}b2c-sitemap.xml`]: [200, fixture("at-b2c-sitemap.xml")],
  [`${AT_ROOT}top_sitemap.xml`]: [200, fixture("at-top-sitemap.xml")],
  [`${AT_ROOT}im-sitemap.xml`]: [200, fixture("at-im-sitemap.xml")],
  [AT_ROOT]: [200, fixture("at-home.html")],
  [`${AT_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("at-buy-galaxy-z-flip8.html")],
  [`${AT_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("at-buy-galaxy-s26.html")],
  [`${AT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("at-buy-galaxy-a57-5g.html")],
  [`${AT_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaaeue/`]: [200, fixture("at-sku-sm-a176bzaaeue.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/at/products?productCodes=SM-A176BZAAEUE&fields=SIMPLE_INFO": [200, fixture("at-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/at/products?productCodes=SM-A576BDBBEUE&fields=SIMPLE_INFO": [200, fixture("at-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/at/products?*": [200, fixture("at-products-simple-info.json")],
});
export const phRoutes = (): Record<string, [number, string]> => ({
  [`${PH_ROOT}sitemap.xml`]: [200, fixture("ph-sitemap.xml")],
  [`${PH_ROOT}b2c-sitemap.xml`]: [200, fixture("ph-b2c-sitemap.xml")],
  [`${PH_ROOT}top_sitemap.xml`]: [200, fixture("ph-top-sitemap.xml")],
  [`${PH_ROOT}im-sitemap.xml`]: [200, fixture("ph-im-sitemap.xml")],
  [PH_ROOT]: [200, fixture("ph-home.html")],
  [`${PH_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("ph-buy-galaxy-z-flip8.html")],
  [`${PH_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("ph-buy-galaxy-s26.html")],
  [`${PH_ROOT}smartphones/galaxy-a57/buy/`]: [200, fixture("ph-buy-galaxy-a57.html")],
  [`${PH_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkhphl/`]: [200, fixture("ph-sku-sm-a176bzkhphl.html")],
  [`${PH_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbsphl/`]: [200, fixture("ph-sku-sm-a576bdbsphl.html")],
  [`${PH_ROOT}smartphones/galaxy-s/galaxy-s26-fe-pistachio-256gb-sm-s741blgcphl/`]: [200, fixture("ph-sku-sm-s741blgcphl.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ph/products?productCodes=SM-A176BZKHPHL&fields=SIMPLE_INFO": [200, fixture("ph-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ph/products?productCodes=SM-A576BDBSPHL&fields=SIMPLE_INFO": [200, fixture("ph-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ph/products?*": [200, fixture("ph-products-simple-info.json")],
});
export const vnRoutes = (): Record<string, [number, string]> => ({
  [`${VN_ROOT}sitemap.xml`]: [200, fixture("vn-sitemap.xml")],
  [`${VN_ROOT}b2c-sitemap.xml`]: [200, fixture("vn-b2c-sitemap.xml")],
  [`${VN_ROOT}top_sitemap.xml`]: [200, fixture("vn-top-sitemap.xml")],
  [`${VN_ROOT}im-sitemap.xml`]: [200, fixture("vn-im-sitemap.xml")],
  [VN_ROOT]: [200, fixture("vn-home.html")],
  [`${VN_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("vn-buy-galaxy-z-flip8.html")],
  [`${VN_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("vn-buy-galaxy-s26.html")],
  [`${VN_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzahxxv/`]: [200, fixture("vn-sku-sm-a176bzahxxv.html")],
  [`${VN_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbqxxv/`]: [200, fixture("vn-sku-sm-a576bdbqxxv.html")],
  [`${VN_ROOT}smartphones/galaxy-s/galaxy-s26-fe-pistachio-256gb-sm-s741blgcxxv/`]: [200, fixture("vn-sku-sm-s741blgcxxv.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/vn/products?productCodes=SM-A176BZAHXXV&fields=SIMPLE_INFO": [200, fixture("vn-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/vn/products?productCodes=SM-A576BDBQXXV&fields=SIMPLE_INFO": [200, fixture("vn-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/vn/products?*": [200, fixture("vn-products-simple-info.json")],
});
export const myRoutes = (): Record<string, [number, string]> => ({
  [`${MY_ROOT}sitemap.xml`]: [200, fixture("my-sitemap.xml")],
  [`${MY_ROOT}b2c-sitemap.xml`]: [200, fixture("my-b2c-sitemap.xml")],
  [`${MY_ROOT}top_sitemap.xml`]: [200, fixture("my-top-sitemap.xml")],
  [`${MY_ROOT}im-sitemap.xml`]: [200, fixture("my-im-sitemap.xml")],
  [MY_ROOT]: [200, fixture("my-home.html")],
  [`${MY_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("my-buy-galaxy-z-flip8.html")],
  [`${MY_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("my-buy-galaxy-s26.html")],
  [`${MY_ROOT}smartphones/galaxy-a57/buy/`]: [200, fixture("my-buy-galaxy-a57.html")],
  [`${MY_ROOT}smartphones/galaxy-a/galaxy-a17-5g-blue-128gb-sm-a176bzbjxme/`]: [200, fixture("my-sku-sm-a176bzbjxme.html")],
  [`${MY_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkjxme/`]: [200, fixture("my-sku-sm-a176bzkjxme.html")],
  [`${MY_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-512gb-sm-a576bdbuxme/`]: [200, fixture("my-sku-sm-a576bdbuxme.html")],
  [`${MY_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvcxme/`]: [200, fixture("my-sku-sm-s741bzvcxme.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/my/products?productCodes=SM-A176BZBJXME&fields=SIMPLE_INFO": [200, fixture("my-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/my/products?productCodes=SM-A576BDBUXME&fields=SIMPLE_INFO": [200, fixture("my-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/my/products?*": [200, fixture("my-products-simple-info.json")],
});
export const hkRoutes = (): Record<string, [number, string]> => ({
  [`${HK_ROOT}sitemap.xml`]: [200, fixture("hk-sitemap.xml")],
  [`${HK_ROOT}b2c-sitemap.xml`]: [200, fixture("hk-b2c-sitemap.xml")],
  [`${HK_ROOT}top_sitemap.xml`]: [200, fixture("hk-top-sitemap.xml")],
  [`${HK_ROOT}im-sitemap.xml`]: [200, fixture("hk-im-sitemap.xml")],
  [HK_ROOT]: [200, fixture("hk-home.html")],
  [`${HK_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("hk-buy-galaxy-z-flip8.html")],
  [`${HK_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("hk-buy-galaxy-s26.html")],
  [`${HK_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("hk-buy-galaxy-s26-ultra.html")],
  [`${HK_ROOT}smartphones/galaxy-a57-5g/buy/`]: [200, fixture("hk-buy-galaxy-a57-5g.html")],
  [`${HK_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a1760zkbtgy/`]: [200, fixture("hk-sku-sm-a1760zkbtgy.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/hk/products?productCodes=SM-A1760ZKBTGY&fields=SIMPLE_INFO": [200, fixture("hk-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/hk/products?*": [200, fixture("hk-products-simple-info.json")],
});
export const hkEnRoutes = (): Record<string, [number, string]> => ({
  [`${HK_EN_ROOT}sitemap.xml`]: [200, fixture("hk_en-sitemap.xml")],
  [`${HK_EN_ROOT}b2c-sitemap.xml`]: [200, fixture("hk_en-b2c-sitemap.xml")],
  [`${HK_EN_ROOT}top_sitemap.xml`]: [200, fixture("hk_en-top-sitemap.xml")],
  [`${HK_EN_ROOT}im-sitemap.xml`]: [200, fixture("hk_en-im-sitemap.xml")],
  [HK_EN_ROOT]: [200, fixture("hk_en-home.html")],
  [`${HK_EN_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("hk_en-buy-galaxy-z-flip8.html")],
  [`${HK_EN_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("hk_en-buy-galaxy-s26.html")],
  [`${HK_EN_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("hk_en-buy-galaxy-s26-ultra.html")],
  [`${HK_EN_ROOT}smartphones/galaxy-a57-5g/buy/`]: [200, fixture("hk_en-buy-galaxy-a57-5g.html")],
  [`${HK_EN_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a1760zkbtgy/`]: [200, fixture("hk_en-sku-sm-a1760zkbtgy.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/hk_en/products?productCodes=SM-A1760ZKBTGY&fields=SIMPLE_INFO": [200, fixture("hk_en-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/hk_en/products?*": [200, fixture("hk_en-products-simple-info.json")],
});
export const zaRoutes = (): Record<string, [number, string]> => ({
  [`${ZA_ROOT}sitemap.xml`]: [200, fixture("za-sitemap.xml")],
  [`${ZA_ROOT}b2c-sitemap.xml`]: [200, fixture("za-b2c-sitemap.xml")],
  [`${ZA_ROOT}top_sitemap.xml`]: [200, fixture("za-top-sitemap.xml")],
  [`${ZA_ROOT}im-sitemap.xml`]: [200, fixture("za-im-sitemap.xml")],
  [ZA_ROOT]: [200, fixture("za-home.html")],
  [`${ZA_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("za-buy-galaxy-z-flip8.html")],
  [`${ZA_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("za-buy-galaxy-s26.html")],
  [`${ZA_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("za-buy-galaxy-a57-5g.html")],
  [`${ZA_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkeafa/`]: [200, fixture("za-sku-sm-a176bzkeafa.html")],
  [`${ZA_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-8gb-sm-a576bdbpafa/`]: [200, fixture("za-sku-sm-a576bdbpafa.html")],
  [`${ZA_ROOT}smartphones/galaxy-s/galaxy-s26-fe-graphite-256gb-sm-s741bzkvafa/`]: [200, fixture("za-sku-sm-s741bzkvafa.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/za/products?productCodes=SM-A176BZKEAFA&fields=SIMPLE_INFO": [200, fixture("za-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/za/products?productCodes=SM-A576BDBPAFA&fields=SIMPLE_INFO": [200, fixture("za-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/za/products?productCodes=SM-S741BZKVAFA&fields=SIMPLE_INFO": [200, fixture("za-products-s26fe.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/za/products?*": [200, fixture("za-products-simple-info.json")],
});
export const dkRoutes = (): Record<string, [number, string]> => ({
  [`${DK_ROOT}sitemap.xml`]: [200, fixture("dk-sitemap.xml")],
  [`${DK_ROOT}b2c-sitemap.xml`]: [200, fixture("dk-b2c-sitemap.xml")],
  [`${DK_ROOT}top_sitemap.xml`]: [200, fixture("dk-top-sitemap.xml")],
  [`${DK_ROOT}im-sitemap.xml`]: [200, fixture("dk-im-sitemap.xml")],
  [DK_ROOT]: [200, fixture("dk-home.html")],
  [`${DK_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("dk-buy-galaxy-z-flip8.html")],
  [`${DK_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("dk-buy-galaxy-s26.html")],
  [`${DK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("dk-buy-galaxy-a57-5g.html")],
  [`${DK_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/`]: [200, fixture("dk-sku-sm-a176bzkaeub.html")],
  [`${DK_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-icyblue-128gb-sm-a576blbbeub/`]: [200, fixture("dk-sku-sm-a576blbbeub.html")],
  [`${DK_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeub/`]: [200, fixture("dk-sku-sm-s741bzvgeub.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/dk/products?productCodes=SM-A176BZKAEUB&fields=SIMPLE_INFO": [200, fixture("dk-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/dk/products?productCodes=SM-A576BLBBEUB&fields=SIMPLE_INFO": [200, fixture("dk-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/dk/products?*": [200, fixture("dk-products-simple-info.json")],
});

export const pkRoutes = (): Record<string, [number, string]> => ({
  [`${PK_ROOT}sitemap.xml`]: [200, fixture("pk-sitemap.xml")],
  [`${PK_ROOT}b2c-sitemap.xml`]: [200, fixture("pk-b2c-sitemap.xml")],
  [`${PK_ROOT}top_sitemap.xml`]: [200, fixture("pk-top-sitemap.xml")],
  [`${PK_ROOT}im-sitemap.xml`]: [200, fixture("pk-im-sitemap.xml")],
  [PK_ROOT]: [200, fixture("pk-home.html")],
  [`${PK_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("pk-buy-galaxy-s26.html")],
  [`${PK_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("pk-buy-galaxy-s26-ultra.html")],
  [`${PK_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("pk-buy-galaxy-a57-5g.html")],
  [`${PK_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkgpkd/`]: [200, fixture("pk-sku-sm-a176bzkgpkd.html")],
  [`${PK_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbvpkd/`]: [200, fixture("pk-sku-sm-a576bdbvpkd.html")],
  [`${PK_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgpkd/`]: [200, fixture("pk-sku-sm-s741bzvgpkd.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/pk/products?productCodes=SM-A176BZKGPKD&fields=SIMPLE_INFO": [200, fixture("pk-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/pk/products?productCodes=SM-A576BDBVPKD&fields=SIMPLE_INFO": [200, fixture("pk-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/pk/products?*": [200, fixture("pk-products-simple-info.json")],
});
export const coRoutes = (): Record<string, [number, string]> => ({
  [`${CO_ROOT}sitemap.xml`]: [200, fixture("co-sitemap.xml")],
  [`${CO_ROOT}b2c-sitemap.xml`]: [200, fixture("co-b2c-sitemap.xml")],
  [`${CO_ROOT}top_sitemap.xml`]: [200, fixture("co-top-sitemap.xml")],
  [`${CO_ROOT}im-sitemap.xml`]: [200, fixture("co-im-sitemap.xml")],
  [CO_ROOT]: [200, fixture("co-home.html")],
  [`${CO_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("co-buy-galaxy-s26.html")],
  [`${CO_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbfltc/`]: [200, fixture("co-sku-sm-a576bdbfltc.html")],
  [`${CO_ROOT}smartphones/galaxy-s/galaxy-s26-fe-pistachio-512gb-sm-s741blgpltc/`]: [200, fixture("co-sku-sm-s741blgpltc.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/co/products?productCodes=SM-A576BDBFLTC&fields=SIMPLE_INFO": [200, fixture("co-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/co/products?productCodes=SM-S741BLGPLTC&fields=SIMPLE_INFO": [200, fixture("co-products-s26fe.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/co/products?*": [200, fixture("co-products-simple-info.json")],
});
export const twRoutes = (): Record<string, [number, string]> => ({
  [`${TW_ROOT}sitemap.xml`]: [200, fixture("tw-sitemap.xml")],
  [`${TW_ROOT}b2c-sitemap.xml`]: [200, fixture("tw-b2c-sitemap.xml")],
  [`${TW_ROOT}top_sitemap.xml`]: [200, fixture("tw-top-sitemap.xml")],
  [`${TW_ROOT}im-sitemap.xml`]: [200, fixture("tw-im-sitemap.xml")],
  [TW_ROOT]: [200, fixture("tw-home.html")],
  [`${TW_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("tw-buy-galaxy-z-flip8.html")],
  [`${TW_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("tw-buy-galaxy-s26.html")],
  [`${TW_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("tw-buy-galaxy-s26-ultra.html")],
  [`${TW_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbtbri/`]: [200, fixture("tw-sku-sm-a576bdbtbri.html")],
  [`${TW_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a1760zkcbri/`]: [200, fixture("tw-sku-sm-a1760zkcbri.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/tw/products?productCodes=SM-A576BDBTBRI&fields=SIMPLE_INFO": [200, fixture("tw-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/tw/products?productCodes=SM-A1760ZKCBRI&fields=SIMPLE_INFO": [200, fixture("tw-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/tw/products?*": [200, fixture("tw-products-simple-info.json")],
  });

export const fiRoutes = (): Record<string, [number, string]> => ({
  [`${FI_ROOT}sitemap.xml`]: [200, fixture("fi-sitemap.xml")],
  [`${FI_ROOT}b2c-sitemap.xml`]: [200, fixture("fi-b2c-sitemap.xml")],
  [`${FI_ROOT}top_sitemap.xml`]: [200, fixture("fi-top-sitemap.xml")],
  [`${FI_ROOT}im-sitemap.xml`]: [200, fixture("fi-im-sitemap.xml")],
  [FI_ROOT]: [200, fixture("fi-home.html")],
  [`${FI_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("fi-buy-galaxy-z-flip8.html")],
  [`${FI_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("fi-buy-galaxy-s26.html")],
  [`${FI_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("fi-buy-galaxy-s26-ultra.html")],
  [`${FI_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("fi-buy-galaxy-a57.html")],
  [`${FI_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/`]: [200, fixture("fi-sku-sm-a176bzkaeub.html")],
  [`${FI_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeub/buy/`]: [200, fixture("fi-sku-sm-a176bzkaeub.html")],
  [`${FI_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-256gb-sm-a176bzadeub/`]: [200, fixture("fi-sku-sm-a176bzadeub.html")],
  [`${FI_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-256gb-sm-a176bzadeub/buy/`]: [200, fixture("fi-sku-sm-a176bzadeub.html")],
  [`${FI_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbdeub/`]: [200, fixture("fi-sku-sm-a576bdbdeub.html")],
  [`${FI_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-icyblue-128gb-sm-a576blbbeub/`]: [200, fixture("fi-sku-sm-a576blbbeub.html")],
  [`${FI_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-128gb-sm-s741bzvdeub/`]: [200, fixture("fi-sku-sm-s741bzvdeub.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/fi/products?productCodes=SM-A176BZKAEUB&fields=SIMPLE_INFO": [200, fixture("fi-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/fi/products?productCodes=SM-A576BDBDEUB&fields=SIMPLE_INFO": [200, fixture("fi-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/fi/products?productCodes=SM-S741BZVDEUB&fields=SIMPLE_INFO": [200, fixture("fi-products-s26fe.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/fi/products?*": [200, fixture("fi-products-simple-info.json")],
  });

export const czRoutes = (): Record<string, [number, string]> => ({
  [`${CZ_ROOT}sitemap.xml`]: [200, fixture("cz-sitemap.xml")],
  [`${CZ_ROOT}b2c-sitemap.xml`]: [200, fixture("cz-b2c-sitemap.xml")],
  [`${CZ_ROOT}top_sitemap.xml`]: [200, fixture("cz-top-sitemap.xml")],
  [`${CZ_ROOT}im-sitemap.xml`]: [200, fixture("cz-im-sitemap.xml")],
  [CZ_ROOT]: [200, fixture("cz-home.html")],
  [`${CZ_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("cz-buy-galaxy-z-flip8.html")],
  [`${CZ_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("cz-buy-galaxy-s26.html")],
  [`${CZ_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("cz-buy-galaxy-s26-ultra.html")],
  [`${CZ_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("cz-buy-galaxy-a57-5g.html")],
  [`${CZ_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkaeue/`]: [200, fixture("cz-sku-sm-a176bzkaeue.html")],
  [`${CZ_ROOT}smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaaeue/`]: [200, fixture("cz-sku-sm-a176bzaaeue.html")],
  [`${CZ_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbdeue/`]: [200, fixture("cz-sku-sm-a576bdbdeue.html")],
  [`${CZ_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeue/`]: [200, fixture("cz-sku-sm-s741bzvgeue.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/cz/products?productCodes=SM-A176BZKAEUE&fields=SIMPLE_INFO": [200, fixture("cz-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/cz/products?productCodes=SM-A576BDBDEUE&fields=SIMPLE_INFO": [200, fixture("cz-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/cz/products?*": [200, fixture("cz-products-simple-info.json")],
  });

export const peRoutes = (): Record<string, [number, string]> => ({
  [`${PE_ROOT}sitemap.xml`]: [200, fixture("pe-sitemap.xml")],
  [`${PE_ROOT}b2c-sitemap.xml`]: [200, fixture("pe-b2c-sitemap.xml")],
  [`${PE_ROOT}top_sitemap.xml`]: [200, fixture("pe-top-sitemap.xml")],
  [`${PE_ROOT}im-sitemap.xml`]: [200, fixture("pe-im-sitemap.xml")],
  [PE_ROOT]: [200, fixture("pe-home.html")],
  [`${PE_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("pe-buy-galaxy-s26.html")],
  [`${PE_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("pe-buy-galaxy-s26-ultra.html")],
  [`${PE_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzanltp/`]: [200, fixture("pe-sku-sm-a576bzanltp.html")],
  [`${PE_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbnltp/`]: [200, fixture("pe-sku-sm-a576bdbnltp.html")],
  [`${PE_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-512gb-sm-a576bdbzltp/`]: [200, fixture("pe-sku-sm-a576bdbzltp.html")],
  [`${PE_ROOT}smartphones/galaxy-a/galaxy-a17-black-256gb-sm-a175fzkkltp/`]: [200, fixture("pe-sku-sm-a175fzkkltp.html")],
  [`${PE_ROOT}smartphones/galaxy-s/galaxy-s26-fe-pistachio-256gb-sm-s741blgmltp/`]: [200, fixture("pe-sku-sm-s741blgmltp.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/pe/products?productCodes=SM-A576BZANLTP&fields=SIMPLE_INFO": [200, fixture("pe-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/pe/products?productCodes=SM-A576BDBZLTP&fields=SIMPLE_INFO": [200, fixture("pe-products-a57-512.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/pe/products?productCodes=SM-A175FZKKLTP&fields=SIMPLE_INFO": [200, fixture("pe-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/pe/products?productCodes=SM-S741BLGMLTP&fields=SIMPLE_INFO": [200, fixture("pe-products-s26fe.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/pe/products?*": [200, fixture("pe-products-simple-info.json")],
  });

export const naRoutes = (): Record<string, [number, string]> => ({
  [`${NA_ROOT}sitemap.xml`]: [200, fixture("n_africa-sitemap.xml")],
  [`${NA_ROOT}b2c-sitemap.xml`]: [200, fixture("n_africa-b2c-sitemap.xml")],
  [`${NA_ROOT}top_sitemap.xml`]: [200, fixture("n_africa-top-sitemap.xml")],
  [`${NA_ROOT}im-sitemap.xml`]: [200, fixture("n_africa-im-sitemap.xml")],
  [NA_ROOT]: [200, fixture("n_africa-home.html")],
  [`${NA_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("n_africa-buy-galaxy-s26.html")],
  [`${NA_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("n_africa-buy-galaxy-s26-ultra.html")],
  [`${NA_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("n_africa-buy-galaxy-a57-5g.html")],
  [`${NA_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-128gb-sm-a176bzkemwd/`]: [200, fixture("n_africa-sku-sm-a176bzkemwd.html")],
  [`${NA_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbpmwd/`]: [200, fixture("n_africa-sku-sm-a576bdbpmwd.html")],
  [`${NA_ROOT}smartphones/galaxy-s/galaxy-s26-fe-pistachio-256gb-sm-s741blgvmwd/`]: [200, fixture("n_africa-sku-sm-s741blgvmwd.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ma/products?productCodes=SM-A176BZKEMWD&fields=SIMPLE_INFO": [200, fixture("n_africa-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ma/products?productCodes=SM-A576BDBPMWD&fields=SIMPLE_INFO": [200, fixture("n_africa-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ma/products?productCodes=SM-S741BLGVMWD&fields=SIMPLE_INFO": [200, fixture("n_africa-products-s26fe.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/ma/products?*": [200, fixture("n_africa-products-simple-info.json")],
  });

export const egRoutes = (): Record<string, [number, string]> => ({
  [`${EG_ROOT}sitemap.xml`]: [200, fixture("eg-sitemap.xml")],
  [`${EG_ROOT}b2c-sitemap.xml`]: [200, fixture("eg-b2c-sitemap.xml")],
  [`${EG_ROOT}top_sitemap.xml`]: [200, fixture("eg-top-sitemap.xml")],
  [`${EG_ROOT}im-sitemap.xml`]: [200, fixture("eg-im-sitemap.xml")],
  [EG_ROOT]: [200, fixture("eg-home.html")],
  [`${EG_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("eg-buy-galaxy-s26.html")],
  [`${EG_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("eg-buy-galaxy-s26-ultra.html")],
  [`${EG_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("eg-buy-galaxy-a57-5g.html")],
  [`${EG_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkgmea/`]: [200, fixture("eg-sku-sm-a176bzkgmea.html")],
  [`${EG_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbvmea/`]: [200, fixture("eg-sku-sm-a576bdbvmea.html")],
  [`${EG_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgegy/`]: [200, fixture("eg-sku-sm-s741bzvgegy.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/eg/products?productCodes=SM-A176BZKGMEA&fields=SIMPLE_INFO": [200, fixture("eg-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/eg/products?productCodes=SM-A576BDBVMEA&fields=SIMPLE_INFO": [200, fixture("eg-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/eg/products?*": [200, fixture("eg-products-simple-info.json")],
});

export const ptRoutes = (): Record<string, [number, string]> => ({
  [`${PT_ROOT}sitemap.xml`]: [200, fixture("pt-sitemap.xml")],
  [`${PT_ROOT}b2c-sitemap.xml`]: [200, fixture("pt-b2c-sitemap.xml")],
  [`${PT_ROOT}top_sitemap.xml`]: [200, fixture("pt-top-sitemap.xml")],
  [`${PT_ROOT}im-sitemap.xml`]: [200, fixture("pt-im-sitemap.xml")],
  [PT_ROOT]: [200, fixture("pt-home.html")],
  [`${PT_ROOT}smartphones/galaxy-z-flip8/buy/`]: [200, fixture("pt-buy-galaxy-z-flip8.html")],
  [`${PT_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("pt-buy-galaxy-s26.html")],
  [`${PT_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("pt-buy-galaxy-s26-ultra.html")],
  [`${PT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("pt-buy-galaxy-a57-5g.html")],
  [`${PT_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeub/`]: [200, fixture("pt-sku-sm-a175fzkbeub.html")],
  [`${PT_ROOT}smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzkbeub/buy/`]: [200, fixture("pt-sku-sm-a175fzkbeub.html")],
  [`${PT_ROOT}smartphones/galaxy-a/galaxy-a17-black-256gb-sm-a175fzkeeub/`]: [200, fixture("pt-sku-sm-a175fzkeeub.html")],
  [`${PT_ROOT}smartphones/galaxy-a/galaxy-a17-black-256gb-sm-a175fzkeeub/buy/`]: [200, fixture("pt-sku-sm-a175fzkeeub.html")],
  [`${PT_ROOT}smartphones/galaxy-a/galaxy-a17-gray-128gb-sm-a175fzabeub/`]: [200, fixture("pt-sku-sm-a175fzabeub.html")],
  [`${PT_ROOT}smartphones/galaxy-a/galaxy-a17-gray-128gb-sm-a175fzabeub/buy/`]: [200, fixture("pt-sku-sm-a175fzabeub.html")],
  [`${PT_ROOT}smartphones/galaxy-a/galaxy-a17-gray-256gb-sm-a175fzaeeub/`]: [200, fixture("pt-sku-sm-a175fzaeeub.html")],
  [`${PT_ROOT}smartphones/galaxy-a/galaxy-a17-gray-256gb-sm-a175fzaeeub/buy/`]: [200, fixture("pt-sku-sm-a175fzaeeub.html")],
  [`${PT_ROOT}smartphones/galaxy-a/galaxy-a17-light-blue-128gb-sm-a175flbbeub/`]: [200, fixture("pt-sku-sm-a175flbbeub.html")],
  [`${PT_ROOT}smartphones/galaxy-a/galaxy-a17-light-blue-128gb-sm-a175flbbeub/buy/`]: [200, fixture("pt-sku-sm-a175flbbeub.html")],
  [`${PT_ROOT}smartphones/galaxy-a/galaxy-a17-light-blue-256gb-sm-a175flbeeub/`]: [200, fixture("pt-sku-sm-a175flbeeub.html")],
  [`${PT_ROOT}smartphones/galaxy-a/galaxy-a17-light-blue-256gb-sm-a175flbeeub/buy/`]: [200, fixture("pt-sku-sm-a175flbeeub.html")],
  [`${PT_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbbeub/`]: [200, fixture("pt-sku-sm-a576bdbbeub.html")],
  [`${PT_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvgeub/`]: [200, fixture("pt-sku-sm-s741bzvgeub.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/pt/products?productCodes=SM-A175FZKBEUB&fields=SIMPLE_INFO": [200, fixture("pt-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/pt/products?productCodes=SM-A576BDBBEUB&fields=SIMPLE_INFO": [200, fixture("pt-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/pt/products?productCodes=SM-S741BZVGEUB&fields=SIMPLE_INFO": [200, fixture("pt-products-s26fe.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/pt/products?*": [200, fixture("pt-products-simple-info.json")],
});

export const levantArRoutes = (): Record<string, [number, string]> => ({
  [`${LEVANT_AR_ROOT}sitemap.xml`]: [200, fixture("levant_ar-sitemap.xml")],
  [`${LEVANT_AR_ROOT}b2c-sitemap.xml`]: [200, fixture("levant_ar-b2c-sitemap.xml")],
  [`${LEVANT_AR_ROOT}top_sitemap.xml`]: [200, fixture("levant_ar-top-sitemap.xml")],
  [`${LEVANT_AR_ROOT}im-sitemap.xml`]: [200, fixture("levant_ar-im-sitemap.xml")],
  [LEVANT_AR_ROOT]: [200, fixture("levant_ar-home.html")],
  [`${LEVANT_AR_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("levant_ar-buy-galaxy-s26.html")],
  [`${LEVANT_AR_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("levant_ar-buy-galaxy-s26-ultra.html")],
  [`${LEVANT_AR_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("levant_ar-buy-galaxy-a57-5g.html")],
  [`${LEVANT_AR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkgmea/`]: [200, fixture("levant_ar-sku-sm-a176bzkgmea.html")],
  [`${LEVANT_AR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbvmea/`]: [200, fixture("levant_ar-sku-sm-a576bdbvmea.html")],
  [`${LEVANT_AR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/`]: [200, fixture("levant_ar-sku-sm-s741bzvvmea.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-A176BZKGMEA&fields=SIMPLE_INFO": [200, fixture("levant_ar-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-A576BDBVMEA&fields=SIMPLE_INFO": [200, fixture("levant_ar-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?*": [200, fixture("levant_ar-products-simple-info.json")],
});

export const levantRoutes = (): Record<string, [number, string]> => ({
  [`${LEVANT_ROOT}sitemap.xml`]: [200, fixture("levant-sitemap.xml")],
  [`${LEVANT_ROOT}b2c-sitemap.xml`]: [200, fixture("levant-b2c-sitemap.xml")],
  [`${LEVANT_ROOT}top_sitemap.xml`]: [200, fixture("levant-top-sitemap.xml")],
  [`${LEVANT_ROOT}im-sitemap.xml`]: [200, fixture("levant-im-sitemap.xml")],
  [LEVANT_ROOT]: [200, fixture("levant-home.html")],
  [`${LEVANT_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("levant-buy-galaxy-s26.html")],
  [`${LEVANT_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("levant-buy-galaxy-s26-ultra.html")],
  [`${LEVANT_ROOT}smartphones/galaxy-a/galaxy-a57-5g/buy/`]: [200, fixture("levant-buy-galaxy-a57-5g.html")],
  [`${LEVANT_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkgmea/`]: [200, fixture("levant-sku-sm-a176bzkgmea.html")],
  [`${LEVANT_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-256gb-sm-a576bdbvmea/`]: [200, fixture("levant-sku-sm-a576bdbvmea.html")],
  [`${LEVANT_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/`]: [200, fixture("levant-sku-sm-s741bzvvmea.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-A176BZKGMEA&fields=SIMPLE_INFO": [200, fixture("levant-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?productCodes=SM-A576BDBVMEA&fields=SIMPLE_INFO": [200, fixture("levant-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/jo/products?*": [200, fixture("levant-products-simple-info.json")],
});

export const iqArRoutes = (): Record<string, [number, string]> => ({
  [`${IQ_AR_ROOT}sitemap.xml`]: [200, fixture("iq_ar-sitemap.xml")],
  [`${IQ_AR_ROOT}b2c-sitemap.xml`]: [200, fixture("iq_ar-b2c-sitemap.xml")],
  [`${IQ_AR_ROOT}top_sitemap.xml`]: [200, fixture("iq_ar-top-sitemap.xml")],
  [`${IQ_AR_ROOT}im-sitemap.xml`]: [200, fixture("iq_ar-im-sitemap.xml")],
  [IQ_AR_ROOT]: [200, fixture("iq_ar-home.html")],
  [`${IQ_AR_ROOT}smartphones/galaxy-s26/buy/`]: [200, fixture("iq_ar-buy-galaxy-s26.html")],
  [`${IQ_AR_ROOT}smartphones/galaxy-s26-ultra/buy/`]: [200, fixture("iq_ar-buy-galaxy-s26-ultra.html")],
  [`${IQ_AR_ROOT}smartphones/galaxy-z-flip7/buy/`]: [200, fixture("iq_ar-buy-galaxy-z-flip7.html")],
  [`${IQ_AR_ROOT}smartphones/galaxy-a/galaxy-a17-5g-black-256gb-sm-a176bzkgmea/`]: [200, fixture("iq_ar-sku-sm-a176bzkgmea.html")],
  [`${IQ_AR_ROOT}smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzapmea/`]: [200, fixture("iq_ar-sku-sm-a576bzapmea.html")],
  [`${IQ_AR_ROOT}smartphones/galaxy-s/galaxy-s26-fe-blueberry-256gb-sm-s741bzvvmea/`]: [200, fixture("iq_ar-sku-sm-s741bzvvmea.html")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ar/products?productCodes=SM-A176BZKGMEA&fields=SIMPLE_INFO": [200, fixture("iq_ar-products-a17.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ar/products?productCodes=SM-A576BZAPMEA&fields=SIMPLE_INFO": [200, fixture("iq_ar-products-a57.json")],
  "https://api.shop.samsung.com/tokocommercewebservices/v2/iq_ar/products?*": [200, fixture("iq_ar-products-simple-info.json")],
});
