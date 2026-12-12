/**
 * pi-durable integration for Samsung UK: tools.samsung_uk_* in a `samsung_uk` namespace. Family buy pages through the
 * shared AEM + Toko tools, per-SKU pages for models with no family buy page, and the GPV trade-in price map.
 */
import { defineExtension, defineTool, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { arr, int, num, obj, opt, str } from "@earendil-works/pi-schema";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools, runTool, withError } from "../../platforms/aem-toko/tools.ts";
import { UkSamsungService, type UkSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_UK_NAMESPACE = {
  name: "samsung_uk",
  description: "Samsung UK (samsung.com/uk) products: family buy pages and per-SKU pages with live GBP prices (20 % VAT included), stock and trade-in credit per old device.",
  instructions: [
    "Flow: samsung_uk_search({ query }) -> samsung_uk_get_product({ family }) -> pick a Samsung.com SKU (modelCode ends in EUB, has live.price) -> samsung_uk_get_trade_in({ sku, query }).",
    "Flagships (Galaxy S26, S26 Ultra, Z Flip8, Z Fold8) have family buy pages; Galaxy A families (A57, A37 …) sit under /galaxy-a/ (h.series), h.buyUrl is the page. Some models are only sold from per-SKU pages: samsung_uk_search_sku_pages({ query: \"galaxy a17\" }) -> samsung_uk_get_sku_page({ modelCode }). Try it when samsung_uk_search finds nothing. A SKU page's schema.org offer price is the store's current (promotion) price; Toko's live.price is the list price and live.promotionPrice, when below it, is what the store charges.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced).",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (Device), OPT-007 storage (Storage), colour OPT-031, or OPT-027 on Galaxy A pages. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (Mint, Awesome Navy …).",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26 FE and S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family.",
    "live.price.value is the list price in GBP including 20 % VAT (live.taxInfos uk-vat-tax 20). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written.",
    "samsung_uk_get_trade_in lists old devices Samsung takes toward that SKU: estimated_discount.total is the maximum credit (= discount_range.max); discount_range.min is the floor for the worst accepted condition. The UK map has no per-condition good / fair tiers: do not quote them.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_UK_CODEMODE_TIPS = [
  "Samsung UK: take family slugs from samsung_uk_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_uk_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_uk_get_product({ family: \"galaxy-z-flip8\", storage: \"512\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

const tradeInAmount = obj({ amount: num(), currency: str() });
const ukRange = obj({ min: tradeInAmount, max: tradeInAmount });
const gpvDeviceSchema = obj(
  {
    id: str(),
    category: str(),
    brand: str(),
    name: str(),
    memory: str(),
    model: str(),
    estimated_discount: obj({ exchange_value: tradeInAmount, exchange_discount: ukRange, total: tradeInAmount }, { open: true }),
    discount_range: ukRange,
    tenant_id: str(),
  },
  { open: true },
);
export const ukTradeInSchema = obj({ siteCode: str(), sku: str(), fetchedAt: str(), total: num(), matched: num(), brands: arr(str()), devices: arr(gpvDeviceSchema) });

export function createUkSamsungTools(service: UkSamsungService) {
  return [
    ...aemTokoTools(service, "samsung_uk", "Samsung UK"),
    ...aemSkuPageTools(service, "samsung_uk", "Samsung UK", { query: "galaxy a17", modelCode: "SM-A176BZKAEUB" }),
    defineTool({
      name: "samsung_uk_get_trade_in",
      description: "Trade-in credit toward one Samsung.com SKU (…EUB) for old devices Samsung UK accepts. query (e.g. 'iPhone 15 Pro', 'Galaxy Z Flip7') narrows to matching devices, best match first; without it, highest credit first. discount_range.max is the maximum credit, discount_range.min the floor.",
      parameters: obj({
        sku: str({ pattern: "^[A-Za-z0-9][A-Za-z0-9-]*$", description: "Samsung.com SKU from samsung_uk_get_product products[].modelCode, e.g. SM-F776BZKGEUB" }),
        query: opt(str({ minLength: 1, maxLength: 80, description: "Old device name, e.g. iPhone 15 Pro 1TB" })),
        limit: opt(int({ minimum: 1, maximum: 50 })),
      }),
      structuredOutputSchema: withError(ukTradeInSchema),
      replay: "safe",
      execute: async (a, _api, ctx) =>
        runTool(service, "samsung_uk_get_trade_in", ctx, () =>
          service.getTradeInDevices(a.sku, { ...(a.query ? { query: a.query } : {}), ...(a.limit ? { limit: a.limit } : {}), ...(ctx.abortSignal ? { signal: ctx.abortSignal } : {}) }),
        ),
    }),
  ] as const;
}

export type UkSamsungExtensionOptions = UkSamsungServiceOptions & { service?: UkSamsungService };

/** `registry.install(createUkSamsungExtension())` */
export function createUkSamsungExtension(options: UkSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new UkSamsungService(options);
  return defineExtension({
    name: "samsung_uk",
    namespace: SAMSUNG_UK_NAMESPACE,
    tools: createUkSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_uk", () => SAMSUNG_UK_CODEMODE_TIPS)],
  });
}
