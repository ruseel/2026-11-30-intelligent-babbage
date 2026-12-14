/**
 * Schemas and tool builders shared by the AEM + Toko market extensions (JP, CN, CA, CA_FR, DE, FR, IL, IN, IT, MX, ES, AU, TR, CH, CH_FR, ID, SA, SA_EN, UK, PL, SE, AE, AE_AR, AT, NO, SG, PH, VN, MY, HK, HK_EN, ZA, RO, PK, TH, CO, TW, DK, FI, CZ, PE, N_AFRICA, EG, CL, PT, KZ, HR, BE_FR, LT, LEVANT_AR, GR, HU, UA, SI, LEVANT, LV, EE, IQ_AR, IQ_KU, NZ, SK, BG). Each market names its own tools
 * (samsung_jp_*, samsung_cn_*, samsung_ca_*, samsung_ca_fr_*, samsung_de_*, samsung_fr_*, samsung_il_*, samsung_in_*, samsung_it_*, samsung_mx_*, samsung_es_*, samsung_au_*, samsung_tr_*, samsung_ch_*, samsung_ch_fr_*, samsung_id_*, samsung_sa_*, samsung_sa_en_*, samsung_uk_*, samsung_pl_*, samsung_se_*, samsung_ae_*, samsung_ae_ar_*, samsung_at_*, samsung_no_*, samsung_sg_*, samsung_ph_*, samsung_vn_*, samsung_my_*, samsung_hk_*, samsung_hk_en_*, samsung_za_*, samsung_ro_*, samsung_pk_*, samsung_th_*, samsung_co_*, samsung_tw_*, samsung_dk_*, samsung_fi_*, samsung_cz_*, samsung_pe_*, samsung_n_africa_*, samsung_eg_*, samsung_cl_*, samsung_pt_*, samsung_kz_*, samsung_hr_*, samsung_be_fr_*, samsung_lt_*, samsung_levant_ar_*, samsung_gr_*, samsung_hu_*, samsung_ua_*, samsung_si_*, samsung_levant_*, samsung_lv_*, samsung_ee_*, samsung_iq_ar_*, samsung_iq_ku_*, samsung_nz_*, samsung_sk_*, samsung_bg_*) and writes its own namespace text; the shapes are the platform's native ones. */
import { defineTool } from "@earendil-works/pi-durable";
import { arr, bool, int, nullable, num, obj, opt, str, union, type Schema } from "@earendil-works/pi-schema";
import { toToolError } from "../../core/errors.ts";
import type { AemTokoService } from "./service.ts";

const toolErrorSchema = obj({ code: str(), message: str(), didYouMean: opt(arr(str())) });
/** A tool's value is its result or `{ error }`: a failed call resolves in a script, so `Promise.all` siblings keep their results. */
export const withError = <T>(schema: Schema<T>) => union([schema, obj({ error: toolErrorSchema })]);

export async function runTool<T>(service: AemTokoService, tool: string, ctx: { abortSignal?: AbortSignal | undefined }, call: () => Promise<T>) {
  try {
    const value = await call();
    return { output: [{ type: "text" as const, text: JSON.stringify(value) }], structuredOutput: value as never };
  } catch (e) {
    if (ctx.abortSignal?.aborted) throw e; // cancelled: not an answer
    const value = { error: toToolError(e) };
    service.http.observe?.({ type: "tool_error", tool, code: value.error.code });
    return { output: [{ type: "text" as const, text: JSON.stringify(value) }], structuredOutput: value as never, isError: true };
  }
}

const open = { open: true } as const;

/** Namespace instruction lines every AEM + Toko market shares. */
export const AEM_TOKO_GUIDANCE = [
  "get_product takes sku, color or storage to return only the SKUs asked about (smaller output, fewer live lookups).",
  "products[].live (Toko, at most 60 s old) is current: use live.price / live.stock / live.salesStatus first; the page's price and stockLevelStatus can be 10 min old and lose when they differ.",
  "deliveryMsg, tradeInText, tradeInDiscountPrice, eipUse/eipMonth and outOfStockMsg are the page's own notices as text: quote deliveryMsg for delivery questions instead of guessing dates.",
].join("\n");

export const familyHitSchema = obj({
  category: str(),
  family: str(),
  series: opt(str({ description: "Series page the family sits under (DE galaxy-a); buyUrl already includes it" })),
  listedBuyPage: bool({ description: "The sitemap or home page links the /buy/ page itself" }),
  name: str(),
  buyUrl: str(),
  score: num(),
  modelCodes: opt(arr(str(), { description: "Model codes that matched a model-code query" })),
});

export const familySearchSchema = obj({
  hits: arr(familyHitSchema),
  note: opt(str({ description: "Why hits is empty, or how a model code was matched" })),
  didYouMean: opt(arr(str(), { description: "Family slugs sharing some query words" })),
});

const optionItemSchema = obj({ itemId: str(), displayName: str(), englishName: opt(str()), modelCode: opt(str()), price: opt(str()), promotionPrice: opt(str()), priceCurrency: opt(str()), stockLevelStatus: opt(str()) }, open);
export const tokoLiveSchema = obj(
  {
    stock: opt(obj({ stockLevelStatus: str(), stockLevel: opt(num()), isValueRounded: opt(bool()) }, open)),
    price: opt(obj({ currencyIso: str(), value: num({ description: "Live Samsung.com list price (JP, CN, DE, FR, IL, IN, IT, MX, ES, AU, TR, CH, CH_FR, SA, SA_EN, UK, PL, SE, AE, AE_AR, AT, NO, SG, PH, VN, MY, HK, HK_EN, ZA, RO, PK, TH, CO, TW, DK, FI, CZ, PE, N_AFRICA, EG, CL, PT, KZ, HR, BE_FR, LT, GR, HU, UA, SI, LV, EE, IQ_AR, IQ_KU, NZ, SK, BG: tax included; CA, CA_FR: before sales tax)" }), priceType: str(), formattedValue: str() }, open)),
    promotionPrice: opt(obj({ currencyIso: str(), value: num({ description: "Price during a running store promotion; what the store charges when it is below price.value" }), formattedValue: str() }, open)),
    salesStatus: opt(str({ description: "PURCHASABLE when it can be bought now" })),
    isComingSoon: opt(bool()),
    timeSalePromotion: opt(bool({ description: "A time-limited sale price applies" })),
    taxInfos: opt(arr(obj({ code: str(), value: num(), absolute: opt(bool()) }, open))),
    lowestInstallmentAmount: opt(str()),
    lowestInstallmentAmountTenure: opt(num()),
    lowestInstallmentInterest: opt(num()),
    availableCoupons: opt(arr(obj({ name: nullable(str()), code: str(), couponCode: opt(nullable(str())), amount: opt(nullable(num())), endDate: opt(nullable(str())), exclusive: opt(bool()) }, open))),
    shippingETA: opt(str({ description: "CN delivery promise or DE/FR pre-order shipping note, as written; empty when none" })),
    aemAdditionalInfoTypes: opt(arr(obj({ type: str(), aemAdditionalInfos: arr(obj({ key: str(), value: str(), description: opt(nullable(str())) }, open)) }, open))),
    availableServices: opt(arr(obj({ serviceCategory: obj({ code: str(), name: str() }, open), validity: bool({ description: "Whether the service (e.g. tradein) can be added to this SKU now" }) }, open))),
    supportedAvailableServices: opt(arr(str())),
    buyBackPrice: opt(num()),
    freeMonths: opt(num()),
  },
  open,
);

export const aemProductSchema = obj({
  siteCode: str(),
  category: str(),
  family: str(),
  url: str(),
  groupId: str(),
  groupName: str(),
  storeType: opt(str()),
  tradeinUse: opt(str()),
  presetModel: opt(str({ description: "Default SKU of the page" })),
  priceTaxIncluded: bool({ description: "Whether page and live prices include tax" }),
  deliveryMsg: opt(str({ description: "The page's shipping notes as text, e.g. no shipping on weekends, holidays or the year end" })),
  tradeInText: opt(str({ description: "The page's trade-in conditions as text" })),
  tradeInDiscountPrice: opt(str({ description: "The page's headline trade-in amount" })),
  eipUse: opt(str({ description: "Y when installments are offered" })),
  eipMonth: opt(str({ description: "Installment months" })),
  outOfStockMsg: opt(str()),
  buyingOptions: arr(obj({ typeCode: str({ description: "OPT-015 model, OPT-007 storage, OPT-031 color, OPT-002 sales site (JP)" }), displayName: str(), optionItems: arr(optionItemSchema) }, open)),
  services: arr(obj({ serviceType: str(), displayName: opt(str()), serviceDescription: opt(str()), carrierYn: opt(str()), leaseYn: opt(str()), optionItems: opt(arr(obj({ title: opt(str()), description: opt(str()) }, open))) }, open)),
  products: arr(
    obj(
      {
        modelCode: str(),
        modelName: str(),
        displayYn: str(),
        spModelYn: str(),
        optionMappings: arr(obj({ typeCode: str(), itemId: str(), displayName: opt(str()) }, open)),
        price: opt(str({ description: "Page price as a string (page cached up to 10 min; live.price is current); absent on carrier SKUs" })),
        priceDisplay: opt(str()),
        promotionPrice: opt(str()),
        promotionPriceDisplay: opt(str()),
        priceCurrency: opt(str()),
        stockLevelStatus: opt(str()),
        reviewStarScore: opt(str()),
        reviewCount: opt(str()),
        live: opt(tokoLiveSchema),
      },
      open,
    ),
  ),
  skuCount: opt(num({ description: "SKUs on the page when a filter left out some" })),
  fetchedAt: str(),
  liveFetchedAt: opt(str()),
  liveUnknown: opt(arr(str())),
  liveError: opt(str()),
});

const familyParam = str({ pattern: "^[a-z0-9][a-z0-9-]*$", description: "Family slug from search hits[].family, e.g. galaxy-z-flip8" });
const categoryParam = opt(str({ pattern: "^[a-z0-9][a-z0-9-]*$", description: "URL category, default smartphones (also tablets, watches, audio-sound, rings)" }));

/** samsung_<market>_search and samsung_<market>_get_product. */
export function aemTokoTools(service: AemTokoService, prefix: string, label: string) {
  return [
    defineTool({
      name: `${prefix}_search`,
      description: `Find ${label} product families by name (English or local words) or by model-code prefix (SM-F776…). Returns { hits } with family slugs and buy URLs from the sitemap and home page; an empty hits comes with a note (and didYouMean slugs) saying why.`,
      parameters: obj({ query: str({ minLength: 1, maxLength: 120 }), category: categoryParam, limit: opt(int({ minimum: 1, maximum: 20 })) }),
      structuredOutputSchema: withError(familySearchSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        runTool(service, `${prefix}_search`, ctx, () => service.search(a.query, { ...(a.category ? { category: a.category } : {}), ...(a.limit ? { limit: a.limit } : {}), ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) })),
    }),
    defineTool({
      name: `${prefix}_get_product`,
      description: [
        `${label} buy page for one family: option axes (buyingOptions), services, page notices and the SKUs (products[]: modelCode, optionMappings[].displayName, page price strings). Pass sku, color or storage to get only the SKUs you need.`,
        "For SKUs sold on Samsung.com, products[].live holds Toko's current fields (price.value, stock.stockLevelStatus, salesStatus, coupons, installments, availableServices). Use live first: it is at most 60 s old, while the page price/stockLevelStatus can be 10 min old; when they differ, live is right.",
        "priceTaxIncluded says whether prices include tax. Notices keep the page's names, as text: deliveryMsg (shipping notes such as no shipping on weekends, holidays or the year end), tradeInText, tradeInDiscountPrice, eipUse/eipMonth, outOfStockMsg; quote deliveryMsg for delivery questions.",
        "SKUs without price are sold elsewhere (carriers) or not priced; keep them.",
      ].join(" "),
      parameters: obj({
        family: familyParam,
        category: categoryParam,
        live: opt(bool({ description: "Refresh Samsung.com SKUs from Toko (default true)" })),
        sku: opt(str({ minLength: 3, maxLength: 40, description: "Only SKUs whose modelCode starts with this" })),
        color: opt(str({ minLength: 1, maxLength: 40, description: "Only SKUs whose colour option contains this (local or English name)" })),
        storage: opt(str({ minLength: 1, maxLength: 20, description: "Only SKUs whose storage option starts with this, e.g. 256GB, 1TB" })),
      }),
      structuredOutputSchema: withError(aemProductSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        runTool(service, `${prefix}_get_product`, ctx, () =>
          service.getProduct(
            { family: a.family, ...(a.category ? { category: a.category } : {}) },
            {
              ...(a.live === false ? { live: false } : {}),
              ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}),
              ...(a.sku || a.color || a.storage ? { filter: { ...(a.sku ? { sku: a.sku } : {}), ...(a.color ? { color: a.color } : {}), ...(a.storage ? { storage: a.storage } : {}) } } : {}),
            },
          ),
        ),
    }),
  ] as const;
}

const skuCategoryParam = opt(str({ pattern: "^[a-z0-9][a-z0-9-]*$", description: "URL category, default all (smartphones, tablets, watches, audio-sound, rings)" }));
const skuPageHitSchema = obj({
  category: str(),
  family: opt(str()),
  modelCode: str(),
  url: str(),
  name: str({ description: "From the URL slug: model, colour and a size (storage or RAM)" }),
  score: num(),
});
const skuPageSchema = obj(
  {
    siteCode: str(),
    category: str(),
    modelCode: str(),
    url: str(),
    name: str(),
    offers: opt(obj({ price: opt(str({ description: "Page price as a string" })), priceCurrency: opt(str()), availability: opt(str()), url: opt(str()) }, open)),
    fetchedAt: str(),
    live: opt(tokoLiveSchema),
    liveFetchedAt: opt(str()),
    liveError: opt(str()),
  },
  open,
);

/** samsung_<market>_search_sku_pages and samsung_<market>_get_sku_page, for stores that sell some models from per-SKU pages only (CA, DE). */
export function aemSkuPageTools(service: AemTokoService, prefix: string, label: string, example: { query: string; modelCode: string }) {
  return [
    defineTool({
      name: `${prefix}_search_sku_pages`,
      description: `Find ${label} per-SKU product pages (models sold without a family buy page) by name words (${example.query}) or model-code prefix (${example.modelCode.slice(0, 7)}). Returns modelCode, url and a name from the URL.`,
      parameters: obj({ query: str({ minLength: 1, maxLength: 120 }), category: skuCategoryParam, limit: opt(int({ minimum: 1, maximum: 40 })) }),
      structuredOutputSchema: withError(arr(skuPageHitSchema)),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        runTool(service, `${prefix}_search_sku_pages`, ctx, () =>
          service.searchSkuPages(a.query, { ...(a.category ? { category: a.category } : {}), ...(a.limit ? { limit: a.limit } : {}), ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) }),
        ),
    }),
    defineTool({
      name: `${prefix}_get_sku_page`,
      description: `One ${label} SKU from its own product page: the schema.org Product (name, and the offer price/availability when the page embeds one) and live Toko fields (live.price.value, live.promotionPrice, live.stock, salesStatus). No live means Toko does not sell the code online.`,
      parameters: obj({ modelCode: str({ pattern: "^[A-Za-z0-9][A-Za-z0-9-]*$", description: `Model code from ${prefix}_search_sku_pages, e.g. ${example.modelCode}` }), live: opt(bool({ description: "Add Toko live fields (default true)" })) }),
      structuredOutputSchema: withError(skuPageSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        runTool(service, `${prefix}_get_sku_page`, ctx, () => service.getSkuPage(a.modelCode, { ...(a.live === false ? { live: false } : {}), ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) })),
    }),
  ] as const;
}
